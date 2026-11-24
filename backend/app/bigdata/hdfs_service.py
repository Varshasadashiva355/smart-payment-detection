import os
import time
from pathlib import Path
from datetime import datetime
import pyarrow as pa
import pyarrow.parquet as pq

BASE_DIR = Path(__file__).resolve().parent.parent.parent
HDFS_ROOT = BASE_DIR / "data" / "hdfs" / "user" / "smartpay" / "transactions"

SCHEMA = pa.schema([
    ("tx_id", pa.int64()),
    ("user_id", pa.int32()),
    ("payee", pa.string()),
    ("amount", pa.float64()),
    ("currency", pa.string()),
    ("method", pa.string()),
    ("device", pa.string()),
    ("city", pa.string()),
    ("risk_score", pa.float64()),
    ("status", pa.string()),
    ("reasons", pa.string()),
    ("created_at", pa.string()),
    ("dt", pa.string())
])

class HDFSService:
    def __init__(self):
        self.root_path = HDFS_ROOT
        self.root_path.mkdir(parents=True, exist_ok=True)
        self.block_size_bytes = 128 * 1024 * 1024  # 128 MB default HDFS block
        self.replication_factor = 3
        self.datanodes = ["datanode-01.smartpay.internal:9866", "datanode-02.smartpay.internal:9866", "datanode-03.smartpay.internal:9866"]

    def write_transactions_batch(self, transactions: list[dict]) -> str:
        """
        Sinks a batch of transactions into HDFS date-partitioned Parquet files (dt=YYYY-MM-DD).
        """
        if not transactions:
            return ""

        by_date: dict[str, list[dict]] = {}
        for tx in transactions:
            raw_dt = tx.get("created_at", "")
            if isinstance(raw_dt, datetime):
                dt_str = raw_dt.strftime("%Y-%m-%d")
            elif isinstance(raw_dt, str) and len(raw_dt) >= 10:
                dt_str = raw_dt[:10]
            else:
                dt_str = datetime.utcnow().strftime("%Y-%m-%d")

            tx_copy = dict(tx)
            tx_copy["dt"] = dt_str
            if isinstance(tx_copy.get("reasons"), list):
                tx_copy["reasons"] = " | ".join(tx_copy["reasons"])
            if isinstance(tx_copy.get("created_at"), datetime):
                tx_copy["created_at"] = tx_copy["created_at"].isoformat()

            by_date.setdefault(dt_str, []).append(tx_copy)

        written_files = []
        for dt_str, records in by_date.items():
            partition_dir = self.root_path / f"dt={dt_str}"
            partition_dir.mkdir(parents=True, exist_ok=True)

            part_filename = f"part-{int(time.time() * 1000)}-{len(records)}.parquet"
            target_file = partition_dir / part_filename

            # Build PyArrow Table
            table = pa.Table.from_pylist(records, schema=SCHEMA)
            pq.write_table(
                table,
                target_file,
                compression="snappy",
                version="2.6"
            )
            written_files.append(str(target_file))

        return written_files[0] if written_files else ""

    def get_hdfs_metadata(self) -> dict:
        """
        Returns full HDFS cluster status, partitions, blocks, and file inventory.
        """
        total_size = 0
        total_records = 0
        partitions = []

        if self.root_path.exists():
            for p_dir in sorted(self.root_path.glob("dt=*"), reverse=True):
                part_files = list(p_dir.glob("*.parquet"))
                part_size = sum(f.stat().st_size for f in part_files)
                total_size += part_size

                records_in_part = 0
                for f in part_files:
                    try:
                        meta = pq.read_metadata(f)
                        records_in_part += meta.num_rows
                    except Exception:
                        pass
                total_records += records_in_part

                partitions.append({
                    "partition": p_dir.name,
                    "date": p_dir.name.replace("dt=", ""),
                    "file_count": len(part_files),
                    "size_bytes": part_size,
                    "size_kb": round(part_size / 1024, 2),
                    "records_count": records_in_part,
                    "hdfs_path": f"/user/smartpay/transactions/{p_dir.name}"
                })

        estimated_blocks = max(len(partitions), 1)
        return {
            "cluster_name": "SmartPay-HDFS-Cluster",
            "namenode": "hdfs://namenode:9000",
            "status": "HEALTHY",
            "replication_factor": self.replication_factor,
            "block_size_mb": 128,
            "active_datanodes": self.datanodes,
            "total_capacity_gb": 1024.0,
            "used_storage_mb": round((total_size * self.replication_factor) / (1024 * 1024), 3),
            "raw_storage_kb": round(total_size / 1024, 2),
            "total_blocks": estimated_blocks * self.replication_factor,
            "total_transactions_stored": total_records,
            "partitions_count": len(partitions),
            "partitions": partitions
        }

hdfs_service = HDFSService()
