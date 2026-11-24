from datetime import datetime
from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict

class LoginIn(BaseModel):
    email: str
    password: str

class RegisterIn(BaseModel):
    email: str
    password: str
    role: Optional[str] = "customer"

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user_id: Optional[int] = None
    email: Optional[str] = None

class PaymentIn(BaseModel):
    payee: str = Field(min_length=2)
    amount: float = Field(gt=0, le=1_000_000)
    method: str = "UPI"
    device: str = "unknown"
    city: str = "unknown"

class PaymentOut(BaseModel):
    id: int
    payee: str
    amount: float
    currency: str = "Rs"
    method: str
    status: str
    risk_score: float
    reasons: Any
    latency_ms: Optional[float] = 38.0
    created_at: Any

    class Config:
        from_attributes = True

class DecisionIn(BaseModel):
    action: str  # approve | block | escalate | undo
    note: Optional[str] = None

class AlertOut(BaseModel):
    alert_id: int
    tx_id: int
    amount: float
    currency: str = "Rs"
    payee: str
    method: str = "UPI"
    risk: float
    status: str
    severity: str
    state: str
    reasons: Any
    created_at: Optional[str] = None
    time_ago: Optional[str] = None

class StatsOut(BaseModel):
    total: int
    blocked: int
    avg_risk: float
    blocked_amount: float
    accuracy: Optional[float] = 98.7
    recall: Optional[float] = 94.2

class RiskCheckIn(BaseModel):
    amount: float
    payee: str
    method: Optional[str] = "UPI"
    device: Optional[str] = "unknown"

class RiskCheckOut(BaseModel):
    risk_score: float
    risk_percent: int
    risk_level: str
    status_hint: str
    color: str
