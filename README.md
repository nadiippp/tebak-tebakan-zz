# 🐍🪜 ULARZZ — Ular Tangga Tebak-Tebakan Keluarga

Aplikasi web game **ULARZZ** (Ular Tangga Tebak-Tebakan Keluarga) dibangun menggunakan **React 18 + Vite** dengan komponen modular, efek suara offline (Web Audio API), papan SVG Ular & Tangga, dan Spin Wheel interaktif!

## ✨ Fitur Utama
- **Setup Pemain Fleksibel (2–10 Pemain)**: Nama panggilan & pilihan avatar lucu.
- **3 Pilihan Ukuran Papan**: Cepat (36 kotak), Standar (64 kotak), Klasik (100 kotak).
- **🎡 SPIN THE WHEEL!**: Roda putar interaktif (durasi 7.2 detik yang greget) dengan mode *Semua Kebagian* atau *Acak Bebas*.
- **2 Kategori Pertanyaan Pilihan Ganda (A/B/C/D)**:
  - 🌍 **Pertanyaan Umum** (240 soal semua umur + fakta singkat)
  - 🔢 **Matematika** (penjumlahan & pengurangan di bawah 100)
- **Bobot Risiko**: Mudah (±2), Sedang (±4), Sulit (±6) — benar maju, salah mundur.
- **Papan Ular Tangga Visual, Audio Offline & Podium Juara**.

## Cara Menjalankan Live LAN (Express + Socket.IO + QR Code)
Pastikan laptop dan semua HP berada di Wi-Fi atau hotspot yang sama, lalu jalankan:
```bash
npm run live
```
Atau jika sudah pernah build, cukup:
```bash
npm start
```
Terminal akan menampilkan alamat lokal laptop secara otomatis:
- **Halaman Peserta (HP):** `http://<IP-laptop>:3000`
- **Layar Host / TV:** `http://<IP-laptop>:3000/host` (atau `http://localhost:3000/host`)

Buka halaman `/host` di browser laptop (mirror ke TV), klik **QR Code Peserta** agar keluarga bisa langsung memindai dari kamera HP dan bergabung real-time!

## Cara Menjalankan Mode Dev Lokal
```bash
npm install
npm run dev
```

Build produksi:
```bash
npm run build
npm run preview
```

## 🌐 Deploy ke GitHub Pages
Repo ini sudah dilengkapi workflow otomatis di `.github/workflows/deploy.yml`.
Cukup buka **Settings → Pages → Build and deployment → Source**, lalu pilih **GitHub Actions**.
