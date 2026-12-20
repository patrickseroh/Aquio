"""Aquio API: pemeriksaan awal kualitas air dari foto + kuesioner.

Endpoint utama:
  GET  /api/health                     status layanan dan model
  GET  /api/questions                  daftar pertanyaan kuesioner
  POST /api/analyze                    foto + kuesioner (+ pH/TDS opsional) -> hasil, disimpan ke riwayat
  GET  /api/history?device_id=...      riwayat ringkas milik perangkat
  GET  /api/checks/{id}?device_id=...  detail satu pemeriksaan
  GET  /api/checks/{id}/image?device_id=...
  DELETE /api/checks/{id}?device_id=...
"""
from __future__ import annotations

import json
import re
from contextlib import asynccontextmanager
from dataclasses import asdict
from functools import lru_cache
from typing import Annotated

from fastapi import Depends, FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from PIL import UnidentifiedImageError

from . import config, rules
from .classifier import ModelNotAvailable, WaterClassifier, load_image
from .db import Check, Session, get_session, init_db, select

@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Aquio API", version="0.1.0", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=config.CORS_ORIGINS, allow_methods=["*"], allow_headers=["*"])

DEVICE_RE = re.compile(r"^[A-Za-z0-9-]{8,64}$")


@lru_cache(maxsize=1)
def _load_classifier() -> WaterClassifier:
    return WaterClassifier(config.MODEL_PATH)


def get_classifier() -> WaterClassifier:
    try:
        return _load_classifier()
    except ModelNotAvailable as e:
        raise HTTPException(503, str(e)) from e


def valid_device(device_id: str) -> str:
    if not DEVICE_RE.match(device_id or ""):
        raise HTTPException(400, "device_id tidak valid")
    return device_id


def _own_check(session: Session, check_id: str, device_id: str) -> Check:
    chk = session.get(Check, check_id)
    if chk is None or chk.device_id != device_id:
        raise HTTPException(404, "Pemeriksaan tidak ditemukan")
    return chk


@app.get("/api/health")
def health():
    try:
        clf = _load_classifier()
        model = {"loaded": True, "arch": clf.arch, "classes": clf.classes, "version": clf.version}
    except ModelNotAvailable as e:
        model = {"loaded": False, "error": str(e)}
    return {"status": "ok", "model": model}


@app.get("/api/questions")
def questions():
    return rules.QUESTIONS


@app.post("/api/analyze")
async def analyze(
    image: Annotated[UploadFile, File(description="Foto air (JPG/PNG)")],
    device_id: Annotated[str, Form()],
    answers: Annotated[str, Form(description="JSON jawaban kuesioner")] = "{}",
    ph: Annotated[float | None, Form(ge=0, le=14)] = None,
    tds: Annotated[float | None, Form(ge=0, le=100000)] = None,
    clf: WaterClassifier = Depends(get_classifier),
    session: Session = Depends(get_session),
):
    valid_device(device_id)
    data = await image.read()
    if len(data) > config.MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(413, f"Ukuran foto melebihi {config.MAX_UPLOAD_MB:g} MB")
    try:
        img = load_image(data)
    except (UnidentifiedImageError, OSError) as e:
        raise HTTPException(400, "File bukan gambar yang valid") from e
    try:
        ans = json.loads(answers or "{}")
        if not isinstance(ans, dict):
            raise ValueError
    except ValueError as e:
        raise HTTPException(400, "Format jawaban kuesioner tidak valid") from e

    probs = clf.predict(img)
    label = max(probs, key=probs.get)
    a = rules.assess(label, probs[label], ans, ph, tds, config.CONFIDENCE_THRESHOLD)

    chk = Check(device_id=device_id, image_file="", label=label, confidence=probs[label],
                overall=a.overall, result_json="")
    img.thumbnail((1024, 1024))
    fname = f"{chk.id}.jpg"
    img.save(config.UPLOAD_DIR / fname, "JPEG", quality=85)
    chk.image_file = fname
    result = {
        "id": chk.id,
        "created_at": chk.created_at.isoformat(),
        "overall": {"level": a.overall, "title": rules.LEVEL_TITLE[a.overall]},
        "visual": {**a.visual, "probabilities": {k: round(v, 4) for k, v in probs.items()}},
        "parameters": a.parameters,
        "notes": [asdict(n) for n in a.notes],
        "recommendations": a.recommendations,
        "answers": rules.validate_answers(ans),
        "disclaimer": rules.DISCLAIMER,
        "model": {"arch": clf.arch, "version": clf.version},
    }
    chk.result_json = json.dumps(result, ensure_ascii=False)
    session.add(chk)
    session.commit()
    return result


@app.get("/api/history")
def history(device_id: str = Depends(valid_device), limit: int = Query(30, ge=1, le=200),
            session: Session = Depends(get_session)):
    rows = session.exec(select(Check).where(Check.device_id == device_id)
                        .order_by(Check.created_at.desc()).limit(limit)).all()
    return [{"id": r.id, "created_at": r.created_at.isoformat(), "label": r.label,
             "confidence": round(r.confidence, 4), "overall": r.overall,
             "title": rules.LEVEL_TITLE[r.overall]} for r in rows]


@app.get("/api/checks/{check_id}")
def get_check(check_id: str, device_id: str = Depends(valid_device), session: Session = Depends(get_session)):
    return json.loads(_own_check(session, check_id, device_id).result_json)


@app.get("/api/checks/{check_id}/image")
def get_image(check_id: str, device_id: str = Depends(valid_device), session: Session = Depends(get_session)):
    chk = _own_check(session, check_id, device_id)
    return FileResponse(config.UPLOAD_DIR / chk.image_file, media_type="image/jpeg")


@app.delete("/api/checks/{check_id}", status_code=204)
def delete_check(check_id: str, device_id: str = Depends(valid_device), session: Session = Depends(get_session)):
    chk = _own_check(session, check_id, device_id)
    (config.UPLOAD_DIR / chk.image_file).unlink(missing_ok=True)
    session.delete(chk)
    session.commit()
