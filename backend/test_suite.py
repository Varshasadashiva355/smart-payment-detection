import os
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
if str(BASE_DIR) not in sys.path:
    sys.path.insert(0, str(BASE_DIR))

from app.database import SessionLocal
from app.schemas import LoginIn, PaymentIn, DecisionIn
from app import auth, models
from app.main import login, pay, my_payments, get_alerts, decide_alert, stats
from app.fraud_engine import score_transaction
from ml.train import train_and_save_model

def run_tests():
    print("==================================================================", flush=True)
    print("   SMARTPAY GUARD E2E VERIFICATION (BLUEPRINT PAGES 6 - 11)", flush=True)
    print("==================================================================", flush=True)

    # 1. Test Auth Login & JWT Token
    with SessionLocal() as db:
        token = login(LoginIn(email="analyst@smartpay.com", password="Password123!"), db=db)
        assert token.access_token and token.role == "analyst"
        print(f"[PASS] 1. Auth Login: Analyst token issued (role={token.role})", flush=True)

    # 2. Test Scoring Engine with 6 Features [amount, ratio, velocity, new_payee, new_device, night]
    with SessionLocal() as db:
        customer = db.query(models.User).filter_by(role="customer").first()
        p_low = PaymentIn(payee="Swiggy", amount=640.0, method="UPI", device="Primary Phone", city="Bengaluru")
        risk_low = score_transaction(p_low, customer, db)
        assert risk_low.score < 0.40
        print(f"[PASS] 2. Low-Risk Scoring: Score={risk_low.score} -> APPROVED ({risk_low.reasons[0]})", flush=True)

    # 3. Test High-Risk Scoring with Rule Spike & ML
    with SessionLocal() as db:
        customer = db.query(models.User).filter_by(role="customer").first()
        # Seed velocity burst matching Blueprint Case #8841 (3 rapid attempts)
        for _ in range(4):
            db.add(models.Transaction(
                user_id=customer.id,
                payee="Test Rapid",
                amount=100.0,
                method="UPI",
                device="rapid_bot",
                city="Unknown",
                risk_score=0.2,
                status="APPROVED",
                reasons=[]
            ))
        db.commit()

        p_high = PaymentIn(payee="Unknown VPA", amount=48000.0, method="CARD", device="unrecognized_device", city="London")
        risk_high = score_transaction(p_high, customer, db)
        assert risk_high.score >= 0.75
        print(f"[PASS] 3. High-Risk Scoring: Score={risk_high.score} -> BLOCKED", flush=True)
        print(f"       Reasons: {', '.join(risk_high.reasons)}", flush=True)

    # 4. Test Customer Payments List (/api/v1/payments/mine)
    with SessionLocal() as db:
        customer = db.query(models.User).filter_by(role="customer").first()
        txs = my_payments(db=db, user=customer)
        assert len(txs) > 0
        print(f"[PASS] 4. Customer Payments: {len(txs)} transactions retrieved", flush=True)

    # 5. Test Alerts Queue (/api/v1/alerts)
    target_alert_id = None
    with SessionLocal() as db:
        alerts = get_alerts(filter_val="all", db=db, user=None)
        assert len(alerts) > 0
        target_alert_id = alerts[0]['alert_id']
        print(f"[PASS] 5. Analyst Work Queue: {len(alerts)} alerts retrieved. Top Alert #{target_alert_id} ({alerts[0]['payee']} - Rs {alerts[0]['amount']:,.0f})", flush=True)

    # 6. Test Analyst One-Click Decision (/api/v1/alerts/{id}/decision)
    with SessionLocal() as db:
        dec_res = decide_alert(target_alert_id, DecisionIn(action="block", note="Verified fraud attempt"), db=db, user=None)
        assert dec_res["ok"] is True and dec_res["state"] == "blocked"
        print(f"[PASS] 6. Analyst Decision Recorded: Alert #{target_alert_id} marked as '{dec_res['state']}'", flush=True)

    # 7. Verify Decision Saved in 'decisions' Table for Retraining
    with SessionLocal() as db:
        dec_record = db.query(models.Decision).filter_by(alert_id=target_alert_id).first()
        assert dec_record is not None
        print(f"[PASS] 7. Database 'decisions' Record Created: Action={dec_record.action}, Note='{dec_record.note}'", flush=True)

    # 8. Test 7-Day Stats (/api/v1/stats)
    with SessionLocal() as db:
        st = stats(db=db)
        assert "total" in st and "blocked" in st
        print(f"[PASS] 8. Platform Stats: Total Tx={st['total']}, Blocked={st['blocked']}, Avg Risk={st['avg_risk']}", flush=True)

    # 9. Test ML Retraining Trigger (Blueprint Section 6 & 8)
    new_model = train_and_save_model(n_samples=500, n_estimators=20)
    assert new_model is not None
    print(f"[PASS] 9. ML Retraining: Model retrained and saved to ml/model.joblib successfully", flush=True)

    print("==================================================================", flush=True)
    print(" >>> ALL BLUEPRINT SECTIONS 6 - 11 TESTS PASSED WITH ZERO ERRORS! <<<", flush=True)
    print("==================================================================", flush=True)

if __name__ == "__main__":
    run_tests()
