import React, { useEffect, useState } from 'react';
import { SoundFX } from '../utils/audio';
import { IconClose } from './Icons';

export default function QrCodeModal({ isOpen, liveInfo, onClose }) {
  const [copied, setCopied] = useState(false);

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

  if (!isOpen || !liveInfo) return null;

  const handleCopy = async () => {
    SoundFX.click();
    try {
      await navigator.clipboard.writeText(liveInfo.joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          SoundFX.click();
          onClose();
        }
      }}
    >
      <div className="modal-card modal-qr-card">
        <div className="modal-header-row">
          <div>
            <h2 id="qr-modal-title">QR Code Peserta</h2>
            <p className="modal-subtitle">
              Pindai dari kamera HP pada jaringan Wi-Fi atau hotspot yang sama.
            </p>
          </div>
          <button
            className="btn-icon-square"
            type="button"
            aria-label="Tutup QR Code peserta"
            onClick={() => {
              SoundFX.click();
              onClose();
            }}
          >
            <IconClose />
          </button>
        </div>

        <div className="qr-stage">
          {liveInfo.qrDataUrl && (
            <img
              src={liveInfo.qrDataUrl}
              alt={`QR Code untuk membuka ${liveInfo.joinUrl}`}
              width={280}
              height={280}
              className="qr-image"
            />
          )}
          <code className="live-url-code qr-url-code">{liveInfo.joinUrl}</code>
        </div>

        <div className="modal-footer-center">
          <button className="btn btn-secondary" type="button" onClick={handleCopy}>
            {copied ? 'Tersalin' : 'Salin Alamat'}
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => {
              SoundFX.click();
              onClose();
            }}
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
