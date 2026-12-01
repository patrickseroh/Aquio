# Frontend (Next.js 16)

Halaman:
- `/` — ambil/unggah foto air, 4 pertanyaan singkat, pH/TDS opsional
- `/hasil/[id]` — status, analisis foto, perbandingan baku mutu, catatan, saran
- `/riwayat` — riwayat pemeriksaan di perangkat ini

Semua request ke `/api/*` diteruskan Next.js ke backend FastAPI (lihat `next.config.ts`),
jadi browser hanya perlu mengakses satu alamat.

## Menjalankan (tanpa Docker)

```bash
cd frontend
npm install
npm run dev            # http://localhost:3000, backend harus jalan di http://localhost:8000
```

- Backend di alamat lain: `BACKEND_URL=http://host:8000 npm run dev`
- Akses dari HP saat mode dev: `DEV_ORIGINS=192.168.1.10 npm run dev -- -H 0.0.0.0`
  (ganti dengan IP laptop), lalu buka `http://192.168.1.10:3000` di HP.
- Mode produksi: `npm run build && npm start -- -H 0.0.0.0`

Catatan: tombol **Ambil foto** memakai kamera bawaan HP (`capture="environment"`) dan bekerja lewat HTTP biasa.
Foto diperkecil di browser (maks. 1600 px) sebelum diunggah.

Belum ada login. Riwayat dikaitkan dengan ID anonim di `localStorage` (`lib/api.ts`).
