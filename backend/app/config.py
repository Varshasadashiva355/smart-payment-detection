import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DB_PATH = BASE_DIR / "smartpay.db"
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_PATH}")

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "smartpay-guard-super-secret-production-key-2026")
JWT_ALGORITHM = "HS256"
JWT_ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24  # 24 hours

MODEL_PATH = BASE_DIR / "model.joblib"

DEFAULT_REVIEW_THRESHOLD = 0.40
DEFAULT_BLOCK_THRESHOLD = 0.75
