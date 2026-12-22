# POWER MONITOR – Frontend API Contract

This document defines the REST API contract between the **POWER MONITOR** React frontend (`src/services/apiAdapter.js`) and the **FastAPI** backend serving the six trained ML models.

All responses MUST use **meter aliases** (e.g., `"Meter 001"`), never real consumer names, phone numbers, or addresses. Every prediction payload MUST include `source`: `"model" | "rule" | "mock"`.

---

## Global Conventions

- **Base URL**: Configured via `VITE_API_BASE_URL` (default: `http://localhost:8000/api`)
- **Mode**: `backend` (default, falls back automatically to `mock` if unreachable) or `mock`
- **Auth Header**: `Authorization: Bearer <jwt_token>`
- **Prediction Source Values**:
  - `"model"` — Output from one of the six trained FastAPI ML models (*label: "model estimate"*)
  - `"rule"` — Deterministic business/safety/SLA rule (*label: "rule"*)
  - `"mock"` — Sample fallback record when offline (*label: "Sample data"*)
- **Allowed Complaint Statuses**:
  - `Pending`
  - `Verified`
  - `Assigned`
  - `In Progress`
  - `Awaiting Confirmation`
  - `Resolved` *(strictly only when both `fieldWorkerConfirmed` and `consumerConfirmed` are `true`, or officer formally accepts an `Under Review` case)*
  - `Under Review` *(entered when consumer clicks "Not fixed")*
- **Allowed Wording**:
  - Use `"needs investigation"` / `"Check meter"` — never `"theft"` or `"fraud"`.
  - Use `"may exceed target time"` — never `"breach risk"`.
  - Use `"Urgent"` — never `"Urgent / Risk"`.

---

## Endpoints

### 1. Health / Connection Test
`GET /health`

**Response `200`**
```json
{
  "status": "ok",
  "service": "power-monitor-fastapi",
  "modelsLoaded": 6,
  "timestamp": "2026-12-21T03:45:00Z"
}
```

### 2. Bootstrap Initial Portal State
`GET /bootstrap`

**Response `200`**
```json
{
  "state": {
    "version": 2,
    "pilotSummary": {
      "totalSmartMeters": 1091,
      "dailyEnergyMWh": 46.6,
      "eveningPeakMW": 2.5,
      "divisionCount": 5
    },
    "divisions": [],
    "transformers": [],
    "consumers": [],
    "complaints": [],
    "users": [],
    "rolePermissions": {},
    "slaConfig": {
      "approachingHours": 4,
      "assumed": true,
      "Critical": 2,
      "High": 6,
      "Medium": 16,
      "Low": 36
    },
    "smartMeterTelemetry": {},
    "exportHistory": []
  },
  "activeUserId": "EMP-001"
}
```

### 3. Authentication
`POST /auth/login`
```json
{ "email": "admin01@example.test", "password": "..." }
```
**Response `200`**
```json
{
  "token": "eyJhbGciOi...",
  "user": {
    "id": "EMP-001",
    "fullName": "A. Pattnaik (Demo)",
    "employeeId": "EMP-001",
    "role": "super_admin",
    "divisionId": "ALL",
    "status": "Active"
  }
}
```

`POST /auth/logout` → `200 { "ok": true }`

### 4. Divisions & Transformers
`GET /divisions`
```json
[
  {
    "id": "DIV-01",
    "code": "BBSR-N",
    "name": "Bhubaneswar North (Demo)",
    "circle": "Bhubaneswar Circle (Demo)",
    "subDivision": "Patia Sub-Division (Demo)",
    "section": "InfoCity Section (Demo)",
    "areaType": "Urban",
    "meterCount": 248,
    "dailyEnergyKWh": 10840,
    "eveningPeakMW": 0.58,
    "capacityMW": 1.2,
    "demoCoords": { "lat": 20.3555, "lng": 85.8189 }
  }
]
```

### 5. Consumers (Aliases Only)
`GET /consumers`
```json
[
  {
    "id": "MTR-001",
    "alias": "Meter 001",
    "registrationNo": "REG-OD-0001",
    "connectionNo": "CN-01-0001",
    "circle": "Bhubaneswar Circle (Demo)",
    "divisionId": "DIV-01",
    "divisionName": "Bhubaneswar North (Demo)",
    "subDivision": "Patia Sub-Division (Demo)",
    "section": "InfoCity Section (Demo)",
    "areaType": "Urban",
    "tariffCategory": "LT-Domestic",
    "criticalFacility": "None",
    "transformerId": "TRF-01",
    "meterHealth": "Normal",
    "healthSource": "model",
    "segmentId": "SEG-1",
    "monthlyConsumptionKWh": 1820,
    "billIllustrativeINR": 11466,
    "demoCoords": { "lat": 20.3533, "lng": 85.8266 }
  }
]
```

`POST /consumers` — register a new aliased meter record.  
`PATCH /consumers/:id/meter` — `{ "meterReading": 18420 }`

### 6. Complaints (Full ML + Rule + Closure Flow)
`GET /complaints`  
`POST /complaints`

**POST Request**
```json
{
  "consumerId": "MTR-001",
  "uiCategory": "No Supply / Outage",
  "description": "Power went out on feeder line since 18:30.",
  "isFallenWireDanger": false,
  "isEmergency": false,
  "criticalFacility": "None",
  "channel": "Web/App"
}
```

**Complaint Object Response**
```json
{
  "id": "CMP-2026-0001",
  "consumerId": "MTR-001",
  "consumerAlias": "Meter 001",
  "registrationNo": "REG-OD-0001",
  "divisionId": "DIV-01",
  "divisionName": "Bhubaneswar North (Demo)",
  "transformerId": "TRF-01",
  "circle": "Bhubaneswar Circle (Demo)",
  "subDivision": "Patia Sub-Division (Demo)",
  "section": "InfoCity Section (Demo)",
  "areaType": "Urban",
  "tariffCategory": "LT-Domestic",
  "channel": "Web/App",
  "uiCategory": "No Supply / Outage",
  "description": "...",
  "isFallenWireDanger": false,
  "isEmergency": false,
  "criticalFacility": "None",
  "status": "Pending",
  "priority": "High",
  "priorityScore": 78,
  "targetHours": 6,
  "expectedHours": 7.5,
  "mayExceedTarget": true,
  "mayExceedSource": "rule",
  "prediction": {
    "predictedType": "Feeder Outage",
    "confidence": 0.89,
    "assignedOffice": "Patia Sub-Division (Demo)",
    "expectedHours": 7.5,
    "predictedImpactMeters": 42,
    "clusterCount": 4,
    "priorityScore": 78,
    "priorityTier": "High",
    "safetyLane": false,
    "topReasons": [
      "Multiple reports on TRF-01 within 30 minutes",
      "Evening peak load window increases restoration time"
    ],
    "source": "model"
  },
  "assignedOfficerId": "EMP-003",
  "assignedOfficerName": "R. Mohanty (Demo)",
  "fieldWorkerConfirmed": false,
  "consumerConfirmed": false,
  "overrideHistory": [
    {
      "timestamp": "2026-12-21T03:45:00Z",
      "actor": "R. Mohanty (Demo)",
      "field": "priority",
      "previousValue": "High",
      "newValue": "Critical",
      "reason": "Hospital feeder downstream requires escalation"
    }
  ],
  "history": []
}
```

`PATCH /complaints/:id` — update officer, status, remarks, deadline.  
`POST /complaints/:id/override` — **requires non-empty `reason`**:
```json
{
  "predictedType": "Transformer Failure",
  "priority": "Critical",
  "assignedOffice": "Patia Sub-Division (Demo)",
  "expectedHours": 4,
  "reason": "Field crew confirmed bushing damage"
}
```
`POST /complaints/:id/confirm-work-done` — Field worker clicks `"Work done"`.  
`POST /complaints/:id/consumer-feedback` — `{ "outcome": "solved" | "not_fixed", "note": "..." }`.  
`POST /complaints/:id/officer-review` — `{ "action": "accept" | "reopen" | "reassign", "assignedOfficerId": "EMP-004", "reason": "..." }`.

### 7. Smart Meter Analytics & Forecast
`GET /smart-meters/telemetry`
```json
{
  "source": "model",
  "intervalMinutes": 15,
  "totalSmartMeters": 1091,
  "profile24h": [{ "label": "00:00", "demandMW": 1.42, "kwh": 355 }],
  "peakDemandMW": 2.5,
  "peakTime": "19:30",
  "lowTime": "03:45",
  "peakToAverageRatio": 1.29,
  "octoberForecast": {
    "source": "model",
    "backtest": [{ "label": "Aug W1", "actualMWh": 322, "predictedMWh": 318 }],
    "forecast": [{ "label": "Oct W1", "predictedMWh": 334 }]
  },
  "segments": [
    { "id": "SEG-1", "name": "Heavy steady users", "count": 297, "pct": 27, "eveningEnergySharePct": 67, "recommendation": "..." }
  ],
  "meterHealthSummary": { "Normal": 1012, "Check meter": 58, "Data missing": 21 }
}
```

### 8. Users, Roles, SLA Settings, Export History & Demo Reset
- `GET /users`, `POST /users`, `PATCH /users/:id`
- `PUT /roles/:roleId/permissions`
- `PUT /settings/sla` (`{ "approachingHours": 4, "assumed": true, ... }`)
- `GET /reports/history`, `POST /reports/history`
- `POST /demo/reset`
