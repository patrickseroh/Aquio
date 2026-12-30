# Aquio: Cek Awal Kualitas Air

Website pemeriksaan awal kualitas air dari foto dan kuesioner singkat. Aquio membaca kondisi visual air (Clean, Cloudy, Foam, Polluted), menggabungkannya dengan jawaban kuesioner dan nilai pH/TDS opsional, lalu menampilkan status dan saran tindak lanjut. Hasilnya bersifat indikatif, bukan pengganti uji laboratorium. Acuan baku mutu: Permenkes RI No. 2 Tahun 2023.

Demo: https://aquio-frontend.vercel.app/

## Stack
- Frontend: Next.js 16, React 19, TypeScript, Tailwind CSS
- Backend: FastAPI (Python 3.12), SQLite (SQLModel)
- Model: MobileNetV2 yang di-fine-tune dengan PyTorch (Model 1, versi v6)
- Deploy: Docker; frontend di Vercel, backend di Railway

## Menjalankan
```
docker compose up --build
```
Buka http://localhost:3000. Model 1 (`backend/model/model1_v6.pt`) sudah termasuk dalam image backend.

## Struktur
- `backend/`: API FastAPI, aturan penilaian (`rules.py`), dan tes
- `frontend/`: antarmuka Next.js
- `notebook/`: pelatihan dan evaluasi model (lihat `notebook/README.md`)
- `model/`: `model1_head.joblib` (baseline v1) dan `model2_risk.joblib` (Model 2)

## Model
- **Model 1 (dipakai di website):** klasifikasi foto air, akurasi 96,3% pada data uji dan 13 dari 16 foto uji mandiri benar. Angka pada data uji dipengaruhi oleh sumber dataset, sehingga foto mandiri lebih mencerminkan penggunaan nyata.
- **Model 2 (eksperimen):** prediksi potability dari pH, TDS, dan kekeruhan (Random Forest, akurasi 54,7%, di bawah baseline 61,0%). Tidak dihubungkan ke website; didokumentasikan di `notebook/pipeline.ipynb` dan laporan.

## Data dan lisensi
Dataset foto dan tabel tidak disertakan di repo. Lihat `notebook/README.md` untuk sumber dan lisensi (Roboflow CC BY 4.0, Mendeley, Kaggle).

Projek kelompok 3, Binus University