"""Minimal demo API for the trained PS6 complaint models + critical rule.

    uvicorn api:app --port 8000

POST /complaints  - complaint-create route; runs the ML models AND the
                    critical-facility rule; response includes
                    is_critical_facility, critical_reason, target_hours.
GET  /health      - liveness.

See docs/frontend_api_contract.md for the response contract.
Models load lazily on first request; all inputs in this demo are synthetic.
"""
from __future__ import annotations

from pathlib import Path

import numpy as np
import pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel

from backend.config import MODELS_DIR
from backend.ps6.critical_rules import triage
from backend.ps6.office_rules import office_for_type
from backend.ps6.predict import load_all, predict_all
from backend.ps6.type_model.predict import type_probabilities
from backend.ps6.labels import COMPLAINT_TYPES
from ps6_demo import build_synthetic_history, features_for_row

app = FastAPI(title="Odisha Energy Demo API", version="0.1")

_state: dict = {}


def _load():
    if "arts" not in _state:
        final = MODELS_DIR.parent / "models_ps6_final"
        d = final if (final / "ps6_type_model.joblib").exists() else MODELS_DIR
        _state["arts"] = load_all(d)
        _state["hist"] = build_synthetic_history()
    return _state["arts"], _state["hist"]


class ComplaintIn(BaseModel):
    complaint_date: str                      # YYYY-MM-DD
    complaint_time: str                      # HH:MM or HH:MM:SS
    source: str = ""
    circle_name: str = ""
    division_name: str = ""
    sub_division_name: str = ""
    section_name: str = ""
    segment_rural_urban: str = ""
    category: str = ""
    consumer_ref: str = ""                   # demo registry lookup (RULE)
    complaint_words: str = ""                # keyword scan (RULE, not ML)
    fallen_live_wire: bool = False           # hard human escalation


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/complaints")
def create_complaint(c: ComplaintIn):
    arts, hist = _load()
    vals = {
        "complaint_date": pd.Timestamp(c.complaint_date),
        "complaint_time": c.complaint_time,
        "source": c.source, "circle_name": c.circle_name,
        "division_name": c.division_name,
        "sub_division_name": c.sub_division_name,
        "section_name": c.section_name,
        "segment_rural_urban": c.segment_rural_urban,
        "category": c.category,
    }
    feat = features_for_row(vals, hist)
    out = predict_all(feat, arts)
    i = 0
    ptype = str(out["pred_type"][i])
    probs = type_probabilities(feat, arts["type"])[0]
    hours = float(out["pred_hours"][i])

    # critical-facility rule (RULE-based triage override)
    tri = triage(float(out["priority_score"][i]), c.consumer_ref,
                 c.complaint_words)
    crit = tri["critical"]

    is_critical = crit is not None
    live_wire = bool(c.fallen_live_wire)
    return {
        # ---- ML model outputs ----
        "pred_complaint_type": ptype,
        "pred_office": office_for_type(pd.Series([ptype])).iloc[0],
        "pred_resolution_hours": round(hours, 2),
        "predicted_impact": round(float(out["pred_impact"][i]), 3),
        "p_emergency": round(float(out["p_emergency"][i]), 4),
        "p_supply_issues": round(
            float(probs[COMPLAINT_TYPES.index("Supply Issues")]), 4),
        "model_priority_score": round(float(out["priority_score"][i]), 2),
        # ---- triage fields the frontend needs ----
        "priority_score": round(tri["priority_score"], 2),
        "tier": tri["tier"],
        "is_critical_facility": is_critical,
        "critical_reason": (crit["critical_reason"] if crit else None),
        "target_hours": (crit["target_hours"] if crit else round(hours, 2)),
        "emergency_flag": bool(is_critical or live_wire
                               or out["p_emergency"][i] >= 0.5),
        "safety_lane": bool(is_critical),
        "notify": (crit["notify"] if crit else None),
        "escalated_to_person": bool(live_wire or is_critical),
        "escalation_reason": (
            "fallen live wire" if live_wire
            else (crit["critical_reason"] if crit else None)),
        # model estimate kept separate - never used for a critical target
        "model_estimate": {
            "priority_score": round(float(out["priority_score"][i]), 2),
            "resolution_hours": round(hours, 2),
            "used_for_target": not is_critical,
        },
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
