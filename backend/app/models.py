from datetime import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Boolean, Index
from sqlalchemy.orm import relationship
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, default="customer")  # customer | analyst | admin
    created_at = Column(DateTime, default=datetime.utcnow)

    transactions = relationship("Transaction", back_populates="user")
    devices = relationship("Device", back_populates="user")


class Device(Base):
    __tablename__ = "devices"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    fingerprint = Column(String, nullable=False)
    first_seen = Column(DateTime, default=datetime.utcnow)
    last_seen = Column(DateTime, default=datetime.utcnow)
    trusted = Column(Boolean, default=True)

    user = relationship("User", back_populates="devices")

    __table_args__ = (
        Index("ix_devices_user_fingerprint", "user_id", "fingerprint"),
    )


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True, nullable=False)
    payee = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    currency = Column(String, default="Rs")
    method = Column(String, default="UPI")  # UPI | Card | Wallet
    device = Column(String, default="unknown")
    city = Column(String, default="unknown")
    risk_score = Column(Float, nullable=False)
    status = Column(String, index=True, nullable=False)  # APPROVED | REVIEW | BLOCKED
    reasons = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)

    user = relationship("User", back_populates="transactions")
    alert = relationship("Alert", back_populates="transaction", uselist=False)

    __table_args__ = (
        Index("ix_tx_user_created", "user_id", created_at.desc()),
        Index("ix_tx_status_created", "status", created_at.desc()),
    )


class Alert(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    transaction_id = Column(Integer, ForeignKey("transactions.id"), unique=True, nullable=False)
    severity = Column(String, default="MEDIUM")  # HIGH | MEDIUM | LOW
    state = Column(String, default="open", index=True)  # open | approved | blocked | escalated
    assigned_to = Column(Integer, ForeignKey("users.id"), nullable=True)
    note = Column(String, nullable=True)
    resolved_by = Column(Integer, ForeignKey("users.id"), nullable=True)
    resolved_at = Column(DateTime, nullable=True)

    transaction = relationship("Transaction", back_populates="alert")
    decisions = relationship("Decision", back_populates="alert")

    __table_args__ = (
        Index("ix_alerts_state_severity", "state", "severity"),
    )


class Decision(Base):
    __tablename__ = "decisions"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(Integer, ForeignKey("alerts.id"), nullable=False)
    analyst_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    action = Column(String, nullable=False)  # approve | block | escalate | undo
    note = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    alert = relationship("Alert", back_populates="decisions")


class AuditLog(Base):
    __tablename__ = "audit_log"

    id = Column(Integer, primary_key=True, index=True)
    actor_id = Column(Integer, nullable=True)
    action = Column(String, nullable=False)
    entity = Column(String, nullable=False)
    entity_id = Column(Integer, nullable=False)
    meta = Column(JSON, default=dict)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class Settings(Base):
    __tablename__ = "settings"

    key = Column(String, primary_key=True)
    value = Column(JSON, nullable=False)
    updated_by = Column(Integer, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow)
