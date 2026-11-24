# backend/ml/train.py
# Blueprint Section 8: Machine-Learning Model
import os
import joblib
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, average_precision_score

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "data"
DATA_PATH = DATA_DIR / "transactions_prepared.csv"
MODEL_DIR = BASE_DIR / "ml"
MODEL_PATH = MODEL_DIR / "model.joblib"

FEATURES = ["amount", "ratio", "velocity", "new_payee", "new_device", "night"]

def generate_prepared_dataset(n_samples=4000) -> pd.DataFrame:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    np.random.seed(42)
    rows = []

    for _ in range(n_samples):
        is_fraud = int(np.random.rand() < 0.12)  # ~12% fraud incidence

        if not is_fraud:
            amount = float(np.random.exponential(scale=1800) + 150)
            ratio = float(amount / 2200.0)
            velocity = int(np.random.choice([0, 1, 2, 3], p=[0.6, 0.25, 0.1, 0.05]))
            new_payee = int(np.random.rand() < 0.15)
            new_device = int(np.random.rand() < 0.08)
            night = int(np.random.choice([0, 1], p=[0.92, 0.08]))
        else:
            scenario = np.random.choice(["takeover", "burst", "spike"])
            if scenario == "takeover":
                amount = float(np.random.uniform(25000, 95000))
                ratio = float(amount / 2200.0)
                velocity = int(np.random.choice([2, 3, 4, 5]))
                new_payee = 1
                new_device = 1
                night = int(np.random.rand() < 0.45)
            elif scenario == "burst":
                amount = float(np.random.uniform(5000, 20000))
                ratio = float(amount / 2200.0)
                velocity = int(np.random.choice([4, 5, 6, 7]))
                new_payee = int(np.random.rand() < 0.7)
                new_device = int(np.random.rand() < 0.5)
                night = int(np.random.rand() < 0.3)
            else:
                amount = float(np.random.uniform(40000, 120000))
                ratio = float(amount / 2200.0)
                velocity = int(np.random.choice([1, 2, 3]))
                new_payee = 1
                new_device = int(np.random.rand() < 0.6)
                night = int(np.random.rand() < 0.4)

        rows.append({
            "amount": amount,
            "ratio": ratio,
            "velocity": velocity,
            "new_payee": new_payee,
            "new_device": new_device,
            "night": night,
            "is_fraud": is_fraud
        })

    df = pd.DataFrame(rows)
    df.to_csv(DATA_PATH, index=False)
    return df

def train_and_save_model(n_samples=4000, n_estimators=100):
    MODEL_DIR.mkdir(parents=True, exist_ok=True)
    
    if not DATA_PATH.exists():
        df = generate_prepared_dataset(n_samples)
    else:
        df = pd.read_csv(DATA_PATH)
        # Ensure columns exist
        if not set(FEATURES + ["is_fraud"]).issubset(df.columns):
            df = generate_prepared_dataset(n_samples)

    X = df[FEATURES]
    y = df["is_fraud"]

    Xtr, Xte, ytr, yte = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)

    model = RandomForestClassifier(
        n_estimators=n_estimators,
        max_depth=12,
        min_samples_leaf=3,
        class_weight="balanced_subsample",
        n_jobs=1,
        random_state=42
    )
    model.fit(Xtr, ytr)

    proba = model.predict_proba(Xte)[:, 1]
    print(classification_report(yte, proba > 0.5, digits=3))
    pr_auc = round(average_precision_score(yte, proba), 4)
    print("PR-AUC:", pr_auc)

    joblib.dump(model, MODEL_PATH)
    print("saved ml/model.joblib")
    return model

if __name__ == "__main__":
    train_and_save_model()
