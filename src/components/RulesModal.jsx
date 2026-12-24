import React, { useEffect } from 'react';
import { SoundFX } from '../utils/audio';
import { IconClose } from './Icons';

export default function RulesModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        SoundFX.click();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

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
          <h2 id="rules-title">Cara Bermain ULARZZ</h2>
          <button
            className="btn-icon-square"
            type="button"
            aria-label="Tutup panduan cara bermain"
            onClick={handleClose}
          >
            <IconClose />
          </button>
        </div>
        <ol className="rules-list">
          <li>
            <strong>Putar Roda Giliran</strong>: Gunakan SPIN THE WHEEL untuk menentukan pemain yang mendapat giliran.
          </li>
          <li>
            <strong>Pilih Kategori</strong>: Pemain memilih <em>Pertanyaan Umum</em> (semua umur) atau{' '}
            <em>Matematika</em> (penjumlahan dan pengurangan di bawah 100).
          </li>
          <li>
            <strong>Pilih Bobot Risiko</strong>: Setiap kotak bernilai <strong>Rp1.000</strong> (hingga{' '}
            <strong>Rp100.000</strong> di kotak 100):
            <ul>
              <li>
                <strong>Mudah</strong>: Benar maju <strong>+2 (+Rp2.000)</strong>, Salah mundur{' '}
                <strong>-2 (-Rp2.000)</strong>
              </li>
              <li>
                <strong>Sedang</strong>: Benar maju <strong>+4 (+Rp4.000)</strong>, Salah mundur{' '}
                <strong>-4 (-Rp4.000)</strong>
              </li>
              <li>
                <strong>Sulit</strong>: Benar maju <strong>+6 (+Rp6.000)</strong>, Salah mundur{' '}
                <strong>-6 (-Rp6.000)</strong>
              </li>
            </ul>
          </li>
          <li>
            <strong>Naik Tangga dan Hindari Ular</strong>: Berhenti di pangkal tangga langsung naik ke puncak. Berhenti di kepala ular membuat bidak turun ke ekor.
          </li>
          <li>
            <strong>Menang</strong>: Pemain pertama yang mencapai kotak <strong>FINISH</strong> menjadi juara. Posisi mundur tidak pernah kurang dari kotak 1 (Rp1.000).
          </li>
        </ol>
        <div className="modal-footer-center">
          <button className="btn btn-primary" type="button" onClick={handleClose}>
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
}
