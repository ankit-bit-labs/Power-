# Pro27 - Odisha Energy Innovation Hackathon 2027, Problem 2

Smart-meter analytics for ~1,094 consumers. Three models are built one at a time:
consumer segmentation (K-Means), anomaly detection (rules + Isolation Forest),
and October-2026 demand forecasting (LightGBM).

## Hard rules
- Code lives here in the repo root (`<repo>`).
- Data, features, models and reports live ONLY in `C:\Hackathon\data` and
  `C:\Hackathon\work` (never inside OneDrive).
- Never print rows, meter IDs, consumer IDs or contract accounts. Print only
  aggregates through `backend.common.safe.safe_summary`.
- October 2026 is the hidden test month: never fit or tune on it.

## Layout
- `backend/config.py` - paths (from `.env`) and column names.
- `backend/common/` - DuckDB helpers, metrics, and `safe_summary()`.
- `backend/ps2/segmentation|anomaly_detection|demand_forecasting/` - the three models.
- `tools/` - data inventory / preparation helpers; `tools/archive/` holds
  historical one-off scripts (logic now lives in `backend/ps2/*`).
- `tests/` - pytest tests on tiny FAKE data only.

## Setup
```
python -m venv C:\Hackathon\venv
C:\Hackathon\venv\Scripts\python.exe -m pip install -r backend\requirements.txt
copy .env.example .env
```

## Data preparation status
Run the read-only inventory (aggregates only):
```
C:\Hackathon\venv\Scripts\python.exe tools\inventory_data.py
```
It writes `C:\Hackathon\work\reports\data_inventory.json`.

## Demand-forecasting pipeline (run order, one command each)
All commands use `C:\Hackathon\venv\Scripts\python.exe` from the repo root.
Paths come from `.env`/`config.py`; pass `--out/--report/--submission` to write
to a fresh folder (defaults write under `C:\Hackathon\work`).

1. Build origin features + train the final model (raw kWh, L1, no segment):
   `python -m backend.ps2.demand_forecasting.train --out <feat_dir> --model <model.joblib>`
   - origins = month-ends 2025-11..2026-08 (Jul/Aug meter-day sampled ~1M rows each);
     features use only data on/before each origin (no leakage).
2. Origin-based validation (origins -> Aug & Sep) + baselines A/A2/A3/B/C:
   `python -m backend.ps2.demand_forecasting.validate --out <feat_dir> --report <report_dir>`
3. Predict every October test key + checks + submission:
   `python -m backend.ps2.demand_forecasting.predict_october --model <model.joblib> --feat-out <feat_dir> --submission <out.parquet> --report <report_dir>`

Helpers: `backend/ps2/demand_forecasting/features.py` (leakage-safe origin
lookups), `predict.py` (`forecast_meter`, `forecast_segment`, `forecast_system`).

## Segmentation pipeline (Task 1, final K=5)
One command reproduces the final result:
```
python -m backend.ps2.segmentation.train
```
- `features.py` - per-meter behavioural features (DuckDB, 15-min shift applied);
  cached as `work/features/seg_*.parquet`.
- `train.py` - K sweep 2..8, selection rule (stability>=0.70 and every group
  >=5% of meters OR >=80% one tariff; best silhouette in K=3..5), final
  KMeans(n_init=20, random_state=42) on log1p+StandardScaler features,
  names matched to saved profiles in `segment_names.json` (by median-feature
  signature, not cluster number), saves `work/models/segmentation.joblib`,
  `work/features/segments_train.parquet`, `work/reports/segmentation_results.json`.
  `SEG_FIXED_K` (default 5) pins K so reruns do not change the result.
- `analytics.py` - `run_analytics` (peak tables + 2 charts) and `group_stats`
  (median profile, tariff/division mix, evening-peak shape).
- `recommendations.py` - per-segment actions with illustrative kW/rupee effects.
- `predict.py` - `segment_for_meter`, `segment_for_features`, `segment_summary`.

To write to fresh folders, set `FEATURES_DIR`, `MODELS_DIR`, `REPORTS_DIR`
environment variables before running (they default under `C:\Hackathon\work`).

## Anomaly-detection pipeline (Task 2)
One command each, using `C:\Hackathon\venv\Scripts\python.exe`:

1. Build daily features + rules + Isolation Forest, save model/flags/report:
   `python -m backend.ps2.anomaly_detection.train [--segments PATH]`
   - monthly base features cached in `work/features/anom_base/`, assembled to
     `work/features/anom_daily.parquet`, flags to `anomaly_flags.parquet`,
     model to `work/models/anomaly.joblib`, report to `reports/anomaly_results.json`.
2. Planted-fault proof on a COPY of the validation months:
   `python -m backend.ps2.anomaly_detection.validate`
   - writes `work/planted/` + `work/planted_truth.parquet` (never printed; redirect
     with `--planted-dir/--truth`), merges step-5 AND `health_and_priority`
     results into `anomaly_results.json`.
3. Query helpers: `backend/ps2/anomaly_detection/predict.py`
   (`health_for`, `anomalies_for`, `area_summary` - aggregates only) and
   `health.py` (both-months "Check meter" rule, priority score = HIGH-day share
   x mean score_01, HIGH-in-all-months segment breakdown; runnable as
   `python -m backend.ps2.anomaly_detection.health`).

Wording rule: flags mean "needs investigation" only - never theft/tampering/
fraud, and event-description meanings are unconfirmed.

## PS6 pipeline: complaint intelligence (Task 6)
Data lives in `C:\Hackathon\data\statement_6\{train,val,test,reference}`
(parquet). All commands use `C:\Hackathon\venv\Scripts\python.exe`.

1. Train the three models on TRAIN (Apr-Nov 2025), pick settings on VAL
   (Dec 2025-Jan 2026). Each prints aggregate metrics only:
   - `python -m backend.ps6.type_model.train` - sub-type (11-class) vs direct
     type (7-class) LightGBM; keeps better type macro-F1; saves
     `work/models/ps6_type_model.joblib`
   - `python -m backend.ps6.resolution_time.train` - log-hours regression on
     completed/not-cancelled complaints; saves `ps6_resolution_time.joblib`
   - `python -m backend.ps6.impact.train` - Poisson regression for same-section
     complaints in the next 120 min; saves `ps6_impact.joblib`
   First run builds cached features under `work/features/ps6/` (counts are
   past-only, all splits sorted by intake time).
2. Validation report (baselines, office mapping, priority/queue eval,
   breakdowns, no-count-features ablation):
   `python -m backend.ps6.validate` -> `work/reports/ps6_validation.json`
3. Final models on train+validation, then test predictions + checks:
   - `python -m backend.ps6.type_model.train --include-val --models-dir <dir>`
   - `python -m backend.ps6.resolution_time.train --include-val --models-dir <dir>`
   - `python -m backend.ps6.impact.train --include-val --models-dir <dir>`
   - `python -m backend.ps6.predict_test --models-dir <dir>` ->
     `work/reports/submissions/TEAMID_S6_predictions.csv` and
     `TEAMID_S6_priority.csv` (+ `ps6_test_report.json` with pass/fail checks)

Helpers: `backend/ps6/predict.py` (`predict_all`, `explain` via pred_contrib,
`feature_importance`), `office_rules.py` (office = exact function of type),
`priority.py`/`queue.py` (formula scores, weights ASSUMED - see config.py),
`emergency_rules.py` (threshold + safe-automation rules).

## Demo app (Streamlit)
One command, no API/DB/login; uses the saved models read-only and synthetic
inputs only:

    C:\Hackathon\venv\Scripts\python.exe -m streamlit run demo_app.py

Tab 1 = PS6 complaint triage (type, office, hours, priority, reason;
"fallen live wire" always escalates). Tab 2 = PS2 segments, load profiles,
synthetic Check-meter simulator and recommendations.

Priority score note: `priority_score` supports an optional Emergency
percentile-rank variant (`rank_emergency=True`, reference stored in the type
artifact as `train_p_emergency_sorted`). It was evaluated on validation and
rejected - the raw-probability score has better NDCG (0.944 vs 0.918),
Spearman (0.426 vs 0.004) and large-outage recall; Emergency-prob-only ranking
is kept as the safety-lane baseline (top-10%/20% recall 72.9%/84.0%).
