import os
import time
from pathlib import Path
import duckdb
from .hdfs_service import hdfs_service

BASE_DIR = Path(__file__).resolve().parent.parent.parent
HDFS_PARQUET_GLOB = str(hdfs_service.root_path / "dt=*" / "*.parquet").replace("\\", "/")

class HiveAnalyticsService:
    def __init__(self):
        self.con = duckdb.connect(database=":memory:")
        self._init_views()

    def _init_views(self):
        """
        Creates Hive-compatible external views over HDFS Parquet files.
        """
        try:
            # Check if parquet files exist
            if any(hdfs_service.root_path.glob("dt=*/*.parquet")):
                self.con.execute(f"""
                    CREATE OR REPLACE VIEW transactions_parquet AS
                    SELECT * FROM read_parquet('{HDFS_PARQUET_GLOB}', hive_partitioning = true)
                """)
        except Exception as e:
            print("Notice: No HDFS Parquet files yet to bind Hive view:", e)

    def sync_catalog(self):
        self._init_views()

    def execute_query(self, hiveql: str) -> dict:
        """
        Executes a HiveQL / SQL query over HDFS Parquet storage and returns columnar results.
        """
        self.sync_catalog()
        t0 = time.time()
        try:
            res = self.con.execute(hiveql)
            columns = [desc[0] for desc in res.description] if res.description else []
            rows = res.fetchall()
            elapsed_ms = round((time.time() - t0) * 1000, 2)

            # Format rows as list of dicts
            formatted = [dict(zip(columns, r)) for r in rows]
            return {
                "success": True,
                "columns": columns,
                "rows": formatted,
                "row_count": len(rows),
                "elapsed_ms": elapsed_ms,
                "query": hiveql
            }
        except Exception as e:
            elapsed_ms = round((time.time() - t0) * 1000, 2)
            return {
                "success": False,
                "error": str(e),
                "columns": [],
                "rows": [],
                "row_count": 0,
                "elapsed_ms": elapsed_ms,
                "query": hiveql
            }

    def get_prebuilt_analytics(self) -> dict:
        """
        Returns pre-aggregated Hive analytical reports for the React Dashboard.
        """
        self.sync_catalog()

        # Check if table exists
        views = [r[0] for r in self.con.execute("SHOW TABLES").fetchall()]
        if "transactions_parquet" not in views:
            return {
                "method_breakdown": [],
                "hourly_distribution": [],
                "top_payees": [],
                "risk_distribution": []
            }

        # 1. Method Breakdown
        q_method = """
            SELECT 
                method,
                COUNT(*) as total_tx,
                ROUND(SUM(amount), 2) as total_volume,
                SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END) as blocked_tx,
                ROUND(SUM(CASE WHEN status = 'BLOCKED' THEN amount ELSE 0 END), 2) as blocked_volume,
                ROUND(AVG(risk_score), 3) as avg_risk
            FROM transactions_parquet
            GROUP BY method
            ORDER BY total_volume DESC
        """
        methods = self.execute_query(q_method).get("rows", [])

        # 2. Risk Tier Distribution
        q_risk = """
            SELECT 
                status,
                COUNT(*) as count,
                ROUND(AVG(risk_score), 3) as avg_score,
                ROUND(SUM(amount), 2) as total_amount
            FROM transactions_parquet
            GROUP BY status
            ORDER BY count DESC
        """
        risk_dist = self.execute_query(q_risk).get("rows", [])

        # 3. Top Payees by Volume & Risk
        q_payees = """
            SELECT 
                payee,
                COUNT(*) as tx_count,
                ROUND(SUM(amount), 2) as total_amount,
                ROUND(AVG(risk_score), 3) as avg_risk,
                MAX(status) as worst_status
            FROM transactions_parquet
            GROUP BY payee
            ORDER BY total_amount DESC
            LIMIT 8
        """
        top_payees = self.execute_query(q_payees).get("rows", [])

        # 4. Hourly Anomaly Velocity
        q_hourly = """
            SELECT 
                CAST(strftime(TRY_CAST(created_at AS TIMESTAMP), '%H') AS INTEGER) as hour_of_day,
                COUNT(*) as tx_count,
                SUM(CASE WHEN status = 'BLOCKED' THEN 1 ELSE 0 END) as fraud_count,
                ROUND(AVG(risk_score), 2) as avg_risk
            FROM transactions_parquet
            WHERE created_at IS NOT NULL
            GROUP BY 1
            ORDER BY 1
        """
        hourly = self.execute_query(q_hourly).get("rows", [])

        return {
            "method_breakdown": methods,
            "risk_distribution": risk_dist,
            "top_payees": top_payees,
            "hourly_distribution": hourly
        }

hive_service = HiveAnalyticsService()
