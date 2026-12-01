# Aquio

Website pemeriksaan awal kualitas air berbasis foto dan kuesioner (Kelompok 3).

```
frontend/   Next.js 16 — halaman periksa, hasil, riwayat
backend/    FastAPI — Model 1 + aturan baku mutu Permenkes + riwayat (SQLite)
model/      file model hasil training (model1_v2.pt)
notebook/   eksperimen: pipeline.ipynb (v1, Model 2), model1_v2.ipynb (Model 1 v2)
```

## Menjalankan dengan Docker (disarankan)

```bash
docker compose up --build
```

- Laptop: http://localhost:3000
- HP di Wi-Fi yang sama: `http://<IP-laptop>:3000` (izinkan port 3000 di Windows Firewall)
- Akses dari internet tanpa hosting: jalankan Cloudflare Tunnel ke `http://localhost:3000`
  (`cloudflared tunnel --url http://localhost:3000`), otomatis mendapat alamat HTTPS
- Hosting: folder yang sama bisa dijalankan di VPS dengan `docker compose up -d`

Hanya port 3000 yang dibuka. Next.js meneruskan `/api/*` ke backend di jaringan internal Docker.

## Menjalankan tanpa Docker

Lihat [backend/README.md](backend/README.md) lalu [frontend/README.md](frontend/README.md).

## Model

Model 1 dilatih di `notebook/model1_v2.ipynb` (butuh dataset di `notebook/data/`, lihat
[notebook/README.md](notebook/README.md)) dan disimpan ke `model/model1_v2.pt`.
Backend membaca file itu saat pertama kali menerima permintaan.
