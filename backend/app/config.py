"""Konfigurasi backend, dibaca dari environment variable (lihat .env.example)."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent          # backend/
REPO_DIR = BASE_DIR.parent                                  # Aquio/

MODEL_PATH = Path(os.getenv("AQUIO_MODEL_PATH", REPO_DIR / "model" / "model1_v2.pt"))
DATA_DIR = Path(os.getenv("AQUIO_DATA_DIR", BASE_DIR / "storage"))
UPLOAD_DIR = DATA_DIR / "uploads"
DATABASE_URL = os.getenv("AQUIO_DATABASE_URL", f"sqlite:///{(DATA_DIR / 'aquio.sqlite').as_posix()}")

# Di bawah ambang ini hasil foto dianggap "tidak yakin" dan pengguna diminta memotret ulang.
CONFIDENCE_THRESHOLD = float(os.getenv("AQUIO_CONFIDENCE_THRESHOLD", "0.6"))
MAX_UPLOAD_MB = float(os.getenv("AQUIO_MAX_UPLOAD_MB", "10"))
CORS_ORIGINS = [o.strip() for o in os.getenv("AQUIO_CORS_ORIGINS", "http://localhost:3000").split(",") if o.strip()]
