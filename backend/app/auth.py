import os
from datetime import datetime, timedelta
import bcrypt
import jwt
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from .database import SessionLocal
from . import models

SECRET = os.getenv("JWT_SECRET", "smartpay-guard-production-key-2026")
oauth2 = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/login", auto_error=False)

def hash_pw(p: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(p.encode("utf-8"), salt).decode("utf-8")

def verify_pw(p: str, h: str) -> bool:
    try:
        return bcrypt.checkpw(p.encode("utf-8"), h.encode("utf-8"))
    except Exception:
        return False

def make_token(user: models.User) -> str:
    exp = datetime.utcnow() + timedelta(hours=12)
    payload = {
        "sub": str(user.id),
        "email": user.email,
        "role": user.role,
        "exp": exp
    }
    return jwt.encode(payload, SECRET, algorithm="HS256")

def current_user(token: str = Depends(oauth2)):
    if not token:
        raise HTTPException(status_code=401, detail="Authentication token required")
    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        uid = int(payload["sub"])
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    db = SessionLocal()
    try:
        user = db.get(models.User, uid)
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    finally:
        db.close()

def current_user_optional(token: str = Depends(oauth2)):
    if not token:
        return None
    try:
        payload = jwt.decode(token, SECRET, algorithms=["HS256"])
        uid = int(payload["sub"])
    except Exception:
        return None

    db = SessionLocal()
    try:
        return db.get(models.User, uid)
    finally:
        db.close()

def require_role(*roles):
    def dep(user=Depends(current_user)):
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Not allowed")
        return user
    return dep
