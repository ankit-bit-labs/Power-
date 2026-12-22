import test from 'node:test';
import assert from 'node:assert/strict';

import { createSeedState, PILOT_SCALE } from '../src/data/demoData.js';
import {
  applyFieldWorkDone,
  applyConsumerFeedback,
  applyOfficerReview,
  applyComplaintOverride,
  computePilotAggregates,
  formatEnergy,
} from '../src/utils/calculations.js';
import { createApiAdapter } from '../src/services/apiAdapter.js';

function createBaseComplaint() {
  return {
    id: 'CMP-TEST-0001',
    consumerId: 'MTR-001',
    consumerAlias: 'Meter 001',
    uiCategory: 'No Supply / Outage',
    subDivision: 'Patia Sub-Division (Demo)',
    status: 'In Progress',
    priority: 'High',
    priorityScore: 76,
    expectedHours: 4,
    targetHours: 6,
    mayExceedTarget: false,
    fieldWorkerConfirmed: false,
    consumerConfirmed: false,
    assignedOfficerId: 'EMP-003',
    assignedOfficer: 'R. Mohanty (Demo)',
    prediction: {
      predictedType: 'No Supply / Outage',
      assignedOffice: 'Patia Sub-Division (Demo)',
      expectedHours: 4,
      targetHours: 6,
      source: 'mock',
    },
    overrideHistory: [],
    history: [],
  };
}

test('Dual confirmation: Resolved ONLY when BOTH field worker and consumer confirm', () => {
  const c0 = createBaseComplaint();

  // Only field worker confirms -> Awaiting Confirmation (NOT Resolved)
  const c1 = applyFieldWorkDone(c0, 'M. Behera (Demo)');
  assert.equal(c1.fieldWorkerConfirmed, true);
  assert.equal(c1.consumerConfirmed, false);
  assert.equal(c1.status, 'Awaiting Confirmation');
  assert.equal(c1.resolutionDate, null);

  // Consumer confirms Solved after field worker -> Resolved!
  const c2 = applyConsumerFeedback(c1, 'solved', 'Meter 001');
  assert.equal(c2.fieldWorkerConfirmed, true);
  assert.equal(c2.consumerConfirmed, true);
  assert.equal(c2.status, 'Resolved');
  assert.ok(c2.resolutionDate);

  // Reverse order: only consumer confirms first -> Awaiting Confirmation
  const r1 = applyConsumerFeedback(c0, 'solved', 'Meter 001');
  assert.equal(r1.status, 'Awaiting Confirmation');
  const r2 = applyFieldWorkDone(r1, 'M. Behera (Demo)');
  assert.equal(r2.status, 'Resolved');

  // Consumer clicks "Not fixed" -> moves to Under Review
  const nf = applyConsumerFeedback(c1, 'not_fixed', 'Meter 001');
  assert.equal(nf.status, 'Under Review');
  assert.equal(nf.consumerConfirmed, false);

  // Officer review actions: reopen, reassign, accept
  const reopened = applyOfficerReview(nf, { action: 'reopen', reason: 'Check feeder' });
  assert.equal(reopened.status, 'In Progress');
  assert.equal(reopened.fieldWorkerConfirmed, false);

  const reassigned = applyOfficerReview(nf, { action: 'reassign', assignedOfficerId: 'EMP-005' });
  assert.equal(reassigned.status, 'Assigned');
  assert.equal(reassigned.assignedOfficerId, 'EMP-005');

  const accepted = applyOfficerReview(nf, { action: 'accept', reason: 'Verified restored' });
  assert.equal(accepted.status, 'Resolved');
});

test('Override requires a non-empty reason and records overrideHistory', async () => {
  const c = createBaseComplaint();

  assert.throws(() => applyComplaintOverride(c, { priority: 'Critical', reason: '' }), /required/i);
  assert.throws(() => applyComplaintOverride(c, { priority: 'Critical', reason: '   ' }), /required/i);

  const updated = applyComplaintOverride(
    c,
    {
      predictedType: 'Transformer Failure',
      priority: 'Critical',
      expectedHours: 8,
      reason: 'Field inspection found oil leak.',
    },
    'P. Swain (Demo)'
  );
  assert.equal(updated.priority, 'Critical');
  assert.equal(updated.expectedHours, 8);
  assert.equal(updated.mayExceedTarget, true); // 8 > 6 (rule)
  assert.equal(updated.overrideHistory.length, 1);
  assert.equal(updated.overrideHistory[0].reason, 'Field inspection found oil leak.');

  // Also test through apiAdapter
  const adapter = createApiAdapter({ mode: 'mock' });
  const boot = await adapter.bootstrap();
  const sampleId = boot.state.complaints[0].id;
  await assert.rejects(
    () => adapter.overrideComplaint(sampleId, { priority: 'High', reason: '  ' }),
    /required/i
  );
});

test('Emergency button creates Critical Safety-lane complaint on Web/App', async () => {
  const adapter = createApiAdapter({ mode: 'mock' });
  const rec = await adapter.createComplaint(
    {
      consumerId: 'MTR-001',
      isEmergency: true,
      description: 'Live fallen wire on road',
    },
    'Meter 001'
  );
  assert.equal(rec.priority, 'Critical');
  assert.equal(rec.prediction.safetyLane, true);
  assert.ok(rec.expectedHours <= 2);
  assert.equal(rec.channel, 'Web/App');
  assert.equal(rec.consumerAlias, 'Meter 001');
});

test('Backend-offline fallback switches automatically to mock and serves pilot scale data', async () => {
  const adapter = createApiAdapter({
    mode: 'backend',
    fetchImpl: () => Promise.reject(new Error('ECONNREFUSED')),
  });

  const health = await adapter.testConnection();
  assert.equal(health.ok, false);
  const status = adapter.getStatus();
  assert.equal(status.connectionStatus, 'offline_fallback');
  assert.equal(status.activeMode, 'mock');

  const boot = await adapter.bootstrap();
  assert.equal(boot.source, 'mock');
  assert.equal(boot.state.divisions.length, 5);

  const pilot = computePilotAggregates(
    boot.state.divisions,
    boot.state.consumers,
    boot.state.smartMeterTelemetry.profile24h
  );
  assert.equal(pilot.totalSmartMeters, 1091);
  assert.equal(pilot.dailyEnergyMWh, 46.6);
  assert.ok(pilot.peakDemandMW >= 2.4 && pilot.peakDemandMW <= 2.6);
  assert.equal(formatEnergy(46600), '46.6 MWh');
  assert.equal(formatEnergy(17000000), '17.00 GWh');
});

test('Privacy & wording hygiene: no real-looking phones, emails, or forbidden terms in mock data', () => {
  const seed = createSeedState();
  const serialized = JSON.stringify(seed);

  // No Indian 10-digit mobile numbers or +91
  assert.equal(/\+91/.test(serialized), false, 'Found +91 phone prefix in seed data');
  assert.equal(/\b[6-9]\d{9}\b/.test(serialized), false, 'Found real-looking 10-digit phone in seed data');

  // No common real email domains
  assert.equal(
    /@(gmail|yahoo|outlook|hotmail|icloud|proton|rediffmail|live|msn)\./i.test(serialized),
    false,
    'Found real email domain in seed data'
  );

  // No forbidden terms or old scale numbers
  assert.equal(/\b(theft|fraud)\b/i.test(serialized), false, 'Found forbidden word theft/fraud');
  assert.equal(/breach risk/i.test(serialized), false, 'Found forbidden phrase breach risk');
  assert.equal(/34,450|34450|39\.83/.test(serialized), false, 'Found old non-pilot scale numbers');

  // Consumers use aliases only
  for (const c of seed.consumers) {
    assert.match(c.alias, /^Meter \d{3}$/);
    assert.equal(c.name, c.alias);
  }
  assert.equal(PILOT_SCALE.totalSmartMeters, 1091);
  assert.equal(seed.slaConfig.approachingHours, 4);
  assert.equal(seed.slaConfig.assumed, true);
});
