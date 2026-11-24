import os
import time
import json
from datetime import datetime
from collections import deque
from .hdfs_service import hdfs_service

class KafkaStreamService:
    def __init__(self):
        self.bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.topics = {
            "payment-transactions": {
                "partitions": 3,
                "replication_factor": 2,
                "retention_hours": 72
            },
            "fraud-alerts": {
                "partitions": 3,
                "replication_factor": 2,
                "retention_hours": 168
            },
            "model-features": {
                "partitions": 2,
                "replication_factor": 2,
                "retention_hours": 24
            }
        }
        
        # In-memory streaming message buffer & live metrics
        self.live_stream: deque = deque(maxlen=200)
        self.hdfs_staging_buffer: list[dict] = []
        self.total_produced = 0
        self.total_consumed = 0
        self.total_alerts_emitted = 0
        self.start_time = time.time()
        self.last_sink_time = time.time()
        self.consumer_group = "smartpay-fraud-scoring-group"

    def produce_transaction(self, tx_dict: dict) -> dict:
        """
        Publishes a new transaction event to Kafka topic 'payment-transactions'.
        """
        self.total_produced += 1
        event = {
            "topic": "payment-transactions",
            "partition": self.total_produced % 3,
            "offset": self.total_produced,
            "timestamp": datetime.utcnow().isoformat(),
            "key": str(tx_dict.get("user_id", "anon")),
            "value": tx_dict
        }

        self.live_stream.appendleft(event)
        self.hdfs_staging_buffer.append(tx_dict)

        # Micro-batch trigger to HDFS: sink if >= 10 records or every 30 seconds
        if len(self.hdfs_staging_buffer) >= 10 or (time.time() - self.last_sink_time > 30 and self.hdfs_staging_buffer):
            self.flush_to_hdfs()

        return event

    def emit_fraud_alert(self, alert_dict: dict) -> dict:
        """
        Publishes a high-priority fraud alert to Kafka topic 'fraud-alerts'.
        """
        self.total_alerts_emitted += 1
        event = {
            "topic": "fraud-alerts",
            "partition": self.total_alerts_emitted % 3,
            "offset": self.total_alerts_emitted,
            "timestamp": datetime.utcnow().isoformat(),
            "key": f"alert-{alert_dict.get('id', self.total_alerts_emitted)}",
            "value": alert_dict
        }
        self.live_stream.appendleft(event)
        return event

    def flush_to_hdfs(self) -> int:
        """
        Flushes staged streaming transactions to Apache Hadoop HDFS Parquet storage.
        """
        if not self.hdfs_staging_buffer:
            return 0
        batch = list(self.hdfs_staging_buffer)
        self.hdfs_staging_buffer.clear()
        self.last_sink_time = time.time()
        hdfs_service.write_transactions_batch(batch)
        self.total_consumed += len(batch)
        return len(batch)

    def get_kafka_metrics(self) -> dict:
        """
        Returns streaming telemetry: producer rate, consumer lag, topic partition status.
        """
        uptime = max(time.time() - self.start_time, 1.0)
        throughput_mps = round(self.total_produced / uptime, 2)
        lag = max(len(self.hdfs_staging_buffer), 0)

        recent_events = list(self.live_stream)[:25]
        return {
            "cluster_id": "kafka-cluster-smartpay-prod",
            "bootstrap_servers": self.bootstrap_servers,
            "status": "ONLINE",
            "uptime_seconds": int(uptime),
            "consumer_group": self.consumer_group,
            "total_produced": self.total_produced,
            "total_consumed": self.total_consumed,
            "total_alerts_emitted": self.total_alerts_emitted,
            "current_lag": lag,
            "throughput_msg_per_sec": throughput_mps,
            "staging_buffer_size": len(self.hdfs_staging_buffer),
            "topics": [
                {
                    "name": name,
                    "partitions": meta["partitions"],
                    "replication_factor": meta["replication_factor"],
                    "total_messages": self.total_produced if name == "payment-transactions" else self.total_alerts_emitted
                }
                for name, meta in self.topics.items()
            ],
            "recent_events": recent_events
        }

kafka_service = KafkaStreamService()
