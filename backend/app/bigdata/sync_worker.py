from datetime import datetime
from app.database import SessionLocal
from app import models
from .hdfs_service import hdfs_service
from .kafka_service import kafka_service
from .hive_service import hive_service

def sync_existing_db_to_hdfs():
    """
    Seeds initial HDFS date-partitioned Parquet files using transactions from the main database.
    Ensures Hive has data immediately upon startup.
    """
    with SessionLocal() as db:
        txs = db.query(models.Transaction).all()
        if not txs:
            return 0

        batch = []
        for t in txs:
            batch.append({
                "tx_id": t.id,
                "user_id": t.user_id,
                "payee": t.payee,
                "amount": float(t.amount),
                "currency": t.currency,
                "method": t.method,
                "device": t.device,
                "city": t.city,
                "risk_score": float(t.risk_score),
                "status": t.status,
                "reasons": t.reasons,
                "created_at": t.created_at
            })

        hdfs_service.write_transactions_batch(batch)
        hive_service.sync_catalog()
        return len(batch)
