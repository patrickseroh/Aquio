# Backend (FastAPI)

API untuk pemeriksaan awal kualitas air: menerima foto + jawaban kuesioner (+ pH/TDS opsional),
menjalankan Model 1 (klasifikasi kondisi visual), menerapkan aturan baku mutu Permenkes No. 2/2023,
lalu menyimpan hasilnya ke riwayat (SQLite).

## Menjalankan (tanpa Docker)

```bash
cd backend
python -m venv venv
source venv/Scripts/activate        # Git Bash. PowerShell: venv\Scripts\Activate.ps1 · CMD: venv\Scripts\activate.bat
python -m pip install -r requirements-dev.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Dokumentasi API interaktif: http://localhost:8000/docs
- Model dibaca dari `../model/model1_v2.pt` (hasil `notebook/model1_v2.ipynb`). Ubah lewat `AQUIO_MODEL_PATH`.
- Database dan foto unggahan disimpan di `backend/storage/` (tidak masuk git).
- Konfigurasi lain: lihat `.env.example`.

## Test

```bash
python -m pytest -q
```

Test API memakai classifier palsu, jadi tidak membutuhkan file model.

## Struktur

| File | Isi |
|---|---|
| `app/main.py` | Endpoint API |
| `app/rules.py` | Aturan penilaian: kelas foto → status, kuesioner, pH/TDS, saran. **Ubah di sini** bila tim ingin mengganti pemetaan |
| `app/classifier.py` | Memuat model PyTorch dan prediksi |
| `app/db.py` | Tabel riwayat (`device_id` sekarang, `user_id` disiapkan untuk login) |

## Endpoint

| Method | Path | Keterangan |
|---|---|---|
| GET | `/api/health` | Status layanan dan model |
| GET | `/api/questions` | Nilai jawaban kuesioner yang valid |
| POST | `/api/analyze` | `multipart/form-data`: `image`, `device_id`, `answers` (JSON), `ph`, `tds` |
| GET | `/api/history?device_id=` | Riwayat ringkas |
| GET | `/api/checks/{id}?device_id=` | Detail hasil |
| GET | `/api/checks/{id}/image?device_id=` | Foto yang dianalisis |
| DELETE | `/api/checks/{id}?device_id=` | Hapus dari riwayat |

## Status hasil

`baik` → `perhatian` → `tidak_disarankan` (status akhir = yang paling berat dari foto, kuesioner, dan pH/TDS).
Jika keyakinan model < `AQUIO_CONFIDENCE_THRESHOLD` (default 0,6), hasil foto tidak dipakai dan pengguna
diminta memotret ulang (`tidak_yakin`).

Model 2 (prediksi potability dari dataset Kaggle) **sengaja tidak dipakai** di API karena kinerjanya di bawah
baseline (lihat laporan progress). pH dan TDS dinilai langsung dengan baku mutu.
