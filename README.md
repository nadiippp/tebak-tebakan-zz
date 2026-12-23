# 🐍🪜 ULARZZ — Ular Tangga Tebak-Tebakan Keluarga (React + Vite)

Ini adalah branch **`react`** dari aplikasi web game **ULARZZ**, dibangun menggunakan **React 18 + Vite** dengan struktur komponen modular.

> 💡 Untuk versi **Vanilla HTML/CSS/JS** (zero-dependency, bisa langsung buka `index.html` offline & aktif di GitHub Pages), lihat branch **`main`**.

## 🧱 Struktur Proyek (Branch `react`)
- `src/App.jsx` — State machine utama permainan, animasi bidak, dan simpan otomatis (`localStorage`)
- `src/components/SetupScreen.jsx` — Lobby setup 2–10 pemain, avatar, ukuran papan, timer, dan mode spin
- `src/components/Board.jsx` — Papan zig-zag (36 / 64 / 100 kotak), tangga kayu & ular kartun SVG, serta bidak animasi
- `src/components/SpinWheelModal.jsx` — Roda putar interaktif berbasis HTML5 Canvas
- `src/components/QuestionModal.jsx` — Modal pilihan ganda (A/B/C/D) dengan timer & shortcut keyboard
- `src/components/Leaderboard.jsx` — Papan peringkat live
- `src/components/WinnerModal.jsx` — Podium juara & penghargaan lucu keluarga
- `src/components/RulesModal.jsx` — Panduan cara bermain
- `src/data/boards.js` — Konfigurasi papan 36, 64, dan 100 kotak
- `src/data/questions.js` — 105 soal Umum semua umur + generator Matematika (`+`/`−` di bawah 100)
- `src/utils/audio.js` & `src/utils/confetti.js` — Web Audio API & konfeti offline

## 🚀 Cara Menjalankan
```bash
npm install
npm run dev
```

Untuk build produksi:
```bash
npm run build
npm run preview
```
