import os
import joblib
from pathlib import Path
from dataclasses import dataclass, field
from datetime import datetime, timedelta
from sqlalchemy import func
from . import models

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = os.getenv("MODEL_PATH", str(BASE_DIR / "ml" / "model.joblib"))

_model = None

def get_model():
    global _model
    if _model is not None:
        return _model
    if os.path.exists(MODEL_PATH):
        try:
            with open(MODEL_PATH, "rb") as f:
                _model = joblib.load(f)
            return _model
        except Exception:
            return None
    return None

def set_model(new_model):
    global _model
    _model = new_model

@dataclass
class Risk:
    score: float
    reasons: list = field(default_factory=list)

import pandas as pd

FEATURES = ["amount", "ratio", "velocity", "new_payee", "new_device", "night"]

def build_features(p, user, db):
    now = datetime.utcnow()
    user_id = user.id if user else 1
    q = db.query(models.Transaction).filter(models.Transaction.user_id == user_id)
    # Average based on approved transaction history baseline
    avg = q.filter(models.Transaction.status == "APPROVED").with_entities(func.avg(models.Transaction.amount)).scalar() or 1800.0
    last_hr = q.filter(models.Transaction.created_at > now - timedelta(hours=1)).count()
    known_payee = q.filter(models.Transaction.payee == p.payee).count() > 0
    device_name = getattr(p, "device", "unknown")
    known_dev = q.filter(models.Transaction.device == device_name).count() > 0 if device_name != "unknown" else False

    return {
        "amount": p.amount,
        "ratio": p.amount / max(avg, 1.0),
        "velocity": last_hr,
        "new_payee": int(not known_payee),
        "new_device": int(not known_dev),
        "night": int(now.hour < 5 or now.hour >= 23)
    }

def score_transaction(p, user, db) -> Risk:
    f = build_features(p, user, db)
    score, why = 0.0, []

    # Heuristic Rule Checks from Blueprint
    if f["ratio"] >= 5:
        score += 0.30
        why.append("Amount %.0fx above your average" % f["ratio"])
    if f["velocity"] >= 4:
        score += 0.20
        why.append("%d payments in the last hour" % f["velocity"])
    if f["new_device"]:
        score += 0.15
        why.append("Payment from a new device")
    if f["new_payee"] and p.amount > 10000:
        score += 0.15
        why.append("Large amount to a new payee")
    if f["night"]:
        score += 0.05
        why.append("Unusual time of day")

    rule_score = min(score, 1.0)
    model = get_model()

    if model is not None:
        X = pd.DataFrame([[f["amount"], f["ratio"], f["velocity"], f["new_payee"], f["new_device"], f["night"]]], columns=FEATURES)
        ml = float(model.predict_proba(X)[0][1])
        final = 0.6 * ml + 0.4 * rule_score
        if ml > 0.7:
            why.append("Pattern matches known fraud (model)")
    else:
        final = rule_score

    final_score = round(min(final, 1.0), 3)
    return Risk(final_score, why or ["No unusual signals"])
