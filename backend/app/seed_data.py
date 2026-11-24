import datetime
from .database import SessionLocal, Base, engine
from .models import User, Transaction, Case, AuditLog, PolicyThreshold, ModelMetrics
from .auth import hash_password
from .fraud_engine.trainer import train_and_save_model

def seed_database():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Check if already seeded
    if db.query(User).first():
        print("Database already contains data. Skipping initial seeding.")
        db.close()
        return

    print("Seeding initial database data...")

    # 1. Users
    customer = User(
        email="priya.sharma@example.com",
        hashed_password=hash_password("Password123!"),
        full_name="Priya Sharma",
        role="customer",
        avg_transaction_amount=2500.0
    )
    analyst = User(
        email="analyst@smartpay.com",
        hashed_password=hash_password("Password123!"),
        full_name="Alex Chen",
        role="analyst",
        avg_transaction_amount=5000.0
    )
    admin = User(
        email="admin@smartpay.com",
        hashed_password=hash_password("Password123!"),
        full_name="Sarah Vance",
        role="admin",
        avg_transaction_amount=5000.0
    )
    db.add_all([customer, analyst, admin])
    db.commit()

    # 2. Policy & Metrics
    policy = PolicyThreshold(
        id=1,
        review_threshold=0.40,
        block_threshold=0.75,
        auto_block_enabled=True,
        updated_at=datetime.datetime.utcnow()
    )
    metrics = ModelMetrics(
        id=1,
        accuracy=98.7,
        recall=94.2,
        fpr=1.6,
        cases_retrained=32,
        last_retrained_at=datetime.datetime.utcnow()
    )
    db.add_all([policy, metrics])
    db.commit()

    # 3. Seeded transactions & cases matching Figures 4 & 5
    now = datetime.datetime.utcnow()
    seed_cases_data = [
        {
            "id": 8841,
            "amount": 48000.0,
            "payee": "Unknown",
            "category": "UNKNOWN",
            "method": "UPI",
            "risk_score": 0.94,
            "status": "BLOCKED",
            "reasons": [
                {"impact": "+0.35", "text": "Amount 9x above average", "feature": "amount_spike"},
                {"impact": "+0.25", "text": "New device, new city", "feature": "device_geo"},
                {"impact": "+0.20", "text": "3 attempts in 4 minutes", "feature": "velocity"},
                {"impact": "+0.14", "text": "Payee never paid before", "feature": "payee_novelty"}
            ],
            "city": "Mumbai",
            "device": "Android Chrome v124 (New)",
            "minutes_ago": 2
        },
        {
            "id": 8839,
            "amount": 25000.0,
            "payee": "Intl site",
            "category": "INTERNATIONAL",
            "method": "CARD",
            "risk_score": 0.88,
            "status": "BLOCKED",
            "reasons": [
                {"impact": "+0.35", "text": "Amount 10x above normal", "feature": "amount_spike"},
                {"impact": "+0.25", "text": "New device, new country IP", "feature": "device_geo"},
                {"impact": "+0.18", "text": "High-risk cross-border merchant category", "feature": "merchant_risk"}
            ],
            "city": "London (Proxy)",
            "device": "macOS Safari (New)",
            "minutes_ago": 8
        },
        {
            "id": 8832,
            "amount": 9800.0,
            "payee": "New payee",
            "category": "P2P",
            "method": "UPI",
            "risk_score": 0.68,
            "status": "REVIEW",
            "reasons": [
                {"impact": "+0.20", "text": "Amount 4x higher than recent normal", "feature": "amount_elevated"},
                {"impact": "+0.14", "text": "Payee never paid before", "feature": "payee_novelty"},
                {"impact": "+0.12", "text": "Unrecognized browser device fingerprint", "feature": "device"}
            ],
            "city": "Bengaluru",
            "device": "Windows Edge",
            "minutes_ago": 15
        },
        {
            "id": 8830,
            "amount": 7450.0,
            "payee": "Gift cards",
            "category": "VOUCHER",
            "method": "CARD",
            "risk_score": 0.62,
            "status": "REVIEW",
            "reasons": [
                {"impact": "+0.20", "text": "3 attempts in 4 minutes", "feature": "velocity"},
                {"impact": "+0.18", "text": "High-risk gift voucher category", "feature": "merchant_risk"}
            ],
            "city": "Delhi",
            "device": "iOS Chrome",
            "minutes_ago": 24
        },
        {
            "id": 8827,
            "amount": 3200.0,
            "payee": "Crypto",
            "category": "CRYPTO",
            "method": "UPI",
            "risk_score": 0.55,
            "status": "REVIEW",
            "reasons": [
                {"impact": "+0.18", "text": "High-risk crypto exchange deposit", "feature": "merchant_risk"},
                {"impact": "+0.14", "text": "Payee never paid before", "feature": "payee_novelty"}
            ],
            "city": "Pune",
            "device": "Android App",
            "minutes_ago": 40
        },
        {
            "id": 8821,
            "amount": 1100.0,
            "payee": "Grocery",
            "category": "GROCERY",
            "method": "UPI",
            "risk_score": 0.15,
            "status": "APPROVED",
            "reasons": [
                {"impact": "-0.10", "text": "Habitual grocery merchant", "feature": "trusted_merchant"}
            ],
            "city": "Bengaluru",
            "device": "Primary Phone",
            "minutes_ago": 58
        },
        # Additional live feed items from Figure 4
        {
            "id": 8845,
            "amount": 1299.0,
            "payee": "Swiggy",
            "category": "FOOD",
            "method": "UPI",
            "risk_score": 0.08,
            "status": "APPROVED",
            "reasons": [],
            "city": "Bengaluru",
            "device": "Primary Phone",
            "minutes_ago": 1
        },
        {
            "id": 8843,
            "amount": 2450.0,
            "payee": "Amazon",
            "category": "ECOMMERCE",
            "method": "CARD",
            "risk_score": 0.12,
            "status": "APPROVED",
            "reasons": [],
            "city": "Bengaluru",
            "device": "Primary Chrome",
            "minutes_ago": 4
        },
        {
            "id": 8835,
            "amount": 640.0,
            "payee": "Uber",
            "category": "RIDESHARE",
            "method": "WALLET",
            "risk_score": 0.05,
            "status": "APPROVED",
            "reasons": [],
            "city": "Bengaluru",
            "device": "Primary Phone",
            "minutes_ago": 19
        }
    ]

    for item in seed_cases_data:
        created_time = now - datetime.timedelta(minutes=item["minutes_ago"])
        tx = Transaction(
            id=item["id"],
            user_id=customer.id,
            amount=item["amount"],
            currency="Rs",
            payee=item["payee"],
            payee_category=item["category"],
            payment_method=item["method"],
            risk_score=item["risk_score"],
            status=item["status"],
            latency_ms=round(24.5 + (item["id"] % 15), 1),
            device_fingerprint=item["device"],
            city=item["city"],
            created_at=created_time,
            otp_verified=(item["status"] == "APPROVED")
        )
        tx.reasons = item["reasons"]
        db.add(tx)
        db.commit()

        # If REVIEW or BLOCKED, add case
        if item["status"] in ["REVIEW", "BLOCKED"]:
            c = Case(
                id=item["id"],
                transaction_id=tx.id,
                risk_score=item["risk_score"],
                status="PENDING",
                reasons_json=tx.reasons_json,
                assigned_analyst=None,
                created_at=created_time
            )
            db.add(c)
            db.commit()

    # Initial audit log
    audit1 = AuditLog(
        case_id=8841,
        transaction_id=8841,
        analyst_name="System Engine",
        action="BLOCK",
        note="Automated high-risk block triggered: Score 0.94 exceeds threshold 0.75",
        timestamp=now - datetime.timedelta(minutes=2)
    )
    audit2 = AuditLog(
        case_id=8832,
        transaction_id=8832,
        analyst_name="System Engine",
        action="REVIEW",
        note="Automated challenge issued: Score 0.68 queued for analyst inspection",
        timestamp=now - datetime.timedelta(minutes=15)
    )
    db.add_all([audit1, audit2])
    db.commit()

    # Ensure model is trained & saved
    train_and_save_model()

    db.close()
    print("Database seeding completed.")

if __name__ == "__main__":
    seed_database()
