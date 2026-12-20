import os
import sys
import tempfile
from pathlib import Path

# Gunakan folder data sementara sebelum modul app diimpor (db dibuat saat import).
os.environ["AQUIO_DATA_DIR"] = tempfile.mkdtemp(prefix="aquio-test-")
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
