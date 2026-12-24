import React from 'react';
import { SoundFX } from '../utils/audio';

export default function RulesModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const handleClose = () => {
    SoundFX.click();
    onClose();
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rules-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="modal-card modal-rules-card">
        <div className="modal-header-row">
          <h2 id="rules-title">📖 Cara Bermain ULARZZ</h2>
          <button className="btn-icon-circle" type="button" aria-label="Tutup" onClick={handleClose}>
            ✕
          </button>
        </div>
        <ol className="rules-list">
          <li>
            <strong>Putar Roda Giliran 🎡</strong> — Spin wheel menentukan siapa pemain yang mendapat giliran.
          </li>
          <li>
            <strong>Pilih Kategori 📚</strong> — Pemain memilih <em>Pertanyaan Umum</em> (semua umur) atau{' '}
            <em>Matematika</em> (penjumlahan &amp; pengurangan di bawah 100).
          </li>
          <li>
            <strong>Pilih Bobot Risiko ⚖️</strong> — Setiap kotak bernilai <strong>Rp1.000</strong> (sampai{' '}
            <strong>Rp100.000</strong> di kotak 100):
            <ul>
              <li>🟢 <strong>Mudah</strong>: Benar maju <strong>+2 (+Rp2.000)</strong>, Salah mundur <strong>−2 (−Rp2.000)</strong></li>
              <li>🟡 <strong>Sedang</strong>: Benar maju <strong>+4 (+Rp4.000)</strong>, Salah mundur <strong>−4 (−Rp4.000)</strong></li>
              <li>🔴 <strong>Sulit</strong>: Benar maju <strong>+6 (+Rp6.000)</strong>, Salah mundur <strong>−6 (−Rp6.000)</strong></li>
            </ul>
          </li>
          <li>
            <strong>Naik Tangga &amp; Hindari Ular 🪜🐍</strong> — Berhenti di pangkal tangga untuk melesat naik!
            Hati-hati dengan kepala ular yang membuatmu meluncur turun.
          </li>
          <li>
            <strong>Menang! 🏆</strong> — Pemain pertama yang mencapai kotak <strong>FINISH</strong> menjadi Juara
            ULARZZ! (Mundur tidak pernah kurang dari kotak 1).
          </li>
        </ol>
        <div className="modal-footer-center">
          <button className="btn btn-primary" type="button" onClick={handleClose}>
            Siap Main! 🎉
          </button>
        </div>
      </div>
    </div>
  );
}
