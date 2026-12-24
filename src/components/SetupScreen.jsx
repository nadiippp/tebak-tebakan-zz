import React from 'react';
import { SoundFX } from '../utils/audio';

const AVATARS = ['🦁', '🐼', '🦊', '🐸', '🦄', '🐙', '🦖', '🐝', '🐧', '🐰', '🐯', '🐨'];

export default function SetupScreen({
  setupDraft,
  setSetupDraft,
  savedMeta,
  onResumeSaved,
  onDiscardSaved,
  onStartGame,
  onOpenRules,
}) {
  const updatePlayerCount = (delta) => {
    const next = setupDraft.playerCount + delta;
    if (next < 2 || next > 10) return;
    SoundFX.click();
    setSetupDraft((prev) => ({ ...prev, playerCount: next }));
  };

  const cycleAvatar = (idx) => {
    SoundFX.click();
    setSetupDraft((prev) => {
      const players = prev.players.map((p, i) =>
        i === idx ? { ...p, avatarIndex: (p.avatarIndex + 1) % AVATARS.length } : p
      );
      return { ...prev, players };
    });
  };

  const updateName = (idx, value) => {
    setSetupDraft((prev) => {
      const players = prev.players.map((p, i) => (i === idx ? { ...p, name: value } : p));
      return { ...prev, players };
    });
  };

  return (
    <main className="screen screen-active">
      <div className="setup-container">
        <header className="hero-header">
          <div className="logo-badge">
            <span className="logo-snake" aria-hidden="true">🐍</span>
            <h1 className="game-title">
              ULAR<span>ZZ</span>
            </h1>
            <span className="logo-ladder" aria-hidden="true">🪜</span>
          </div>
          <p className="hero-subtitle">Ular Tangga Tebak-Tebakan Seru untuk Semua Umur!</p>
        </header>

        {savedMeta && (
          <div className="resume-banner">
            <div className="resume-info">
              <strong>Permainan sebelumnya masih tersimpan!</strong>
              <span>{savedMeta}</span>
            </div>
            <div className="resume-actions">
              <button className="btn btn-success btn-sm" type="button" onClick={onResumeSaved}>
                Lanjutkan
              </button>
              <button className="btn btn-ghost btn-sm" type="button" onClick={onDiscardSaved}>
                Hapus
              </button>
            </div>
          </div>
        )}

        <div className="setup-grid">
          {/* Left card: Players */}
          <section className="card setup-card">
            <div className="card-header">
              <h2>👥 Pemain</h2>
              <div className="player-count-control" aria-label="Jumlah pemain">
                <button
                  className="btn-icon-circle"
                  type="button"
                  title="Kurangi pemain"
                  disabled={setupDraft.playerCount <= 2}
                  onClick={() => updatePlayerCount(-1)}
                >
                  −
                </button>
                <span className="count-pill">{setupDraft.playerCount}</span>
                <button
                  className="btn-icon-circle"
                  type="button"
                  title="Tambah pemain"
                  disabled={setupDraft.playerCount >= 10}
                  onClick={() => updatePlayerCount(1)}
                >
                  +
                </button>
              </div>
            </div>
            <p className="card-hint">
              Masukkan nama panggilan tiap pemain &amp; klik ikon untuk ganti karakter (2–10 pemain).
            </p>
            <div className="player-inputs-list">
              {setupDraft.players.slice(0, setupDraft.playerCount).map((draft, i) => (
                <div key={i} className="player-input-row">
                  <span className="player-row-num">#{i + 1}</span>
                  <button
                    type="button"
                    className="avatar-pick-btn"
                    style={{ backgroundColor: draft.color }}
                    title="Klik untuk ganti karakter"
                    onClick={() => cycleAvatar(i)}
                  >
                    {AVATARS[draft.avatarIndex]}
                  </button>
                  <input
                    type="text"
                    className="player-name-input"
                    maxLength={16}
                    placeholder={`Panggilan (mis. ${draft.placeholder})`}
                    value={draft.name}
                    aria-label={`Nama Pemain ${i + 1}`}
                    onChange={(e) => updateName(i, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </section>

          {/* Right card: Settings */}
          <section className="card setup-card">
            <div className="card-header">
              <h2>⚙️ Pengaturan Permainan</h2>
            </div>

            <div className="setting-group">
              <label className="setting-label">Ukuran Papan (Rp1.000 / Kotak)</label>
              <div className="option-cards option-cards-3">
                {[
                  { size: 36, emoji: '⚡', title: 'Cepat', sub: '36 Kotak (6×6)', time: 'Maks Rp36.000' },
                  { size: 64, emoji: '🎯', title: 'Standar', sub: '64 Kotak (8×8)', time: 'Maks Rp64.000' },
                  { size: 100, emoji: '👑', title: 'Klasik', sub: '100 Kotak (10×10)', time: 'Maks Rp100.000' },
                ].map((opt) => (
                  <button
                    key={opt.size}
                    type="button"
                    className={`option-card${setupDraft.boardSize === opt.size ? ' active' : ''}`}
                    onClick={() => {
                      SoundFX.click();
                      setSetupDraft((prev) => ({ ...prev, boardSize: opt.size }));
                    }}
                  >
                    <span className="option-emoji">{opt.emoji}</span>
                    <strong>{opt.title}</strong>
                    <span>{opt.sub}</span>
                    <small>{opt.time}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <label className="setting-label">Timer Jawab Soal</label>
              <div className="option-cards option-cards-3">
                {[
                  { timer: 0, emoji: '☕', title: 'Santai', sub: 'Tanpa Timer' },
                  { timer: 30, emoji: '⏱️', title: '30 Detik', sub: 'Pas & Seru' },
                  { timer: 15, emoji: '🔥', title: '15 Detik', sub: 'Deg-degan!' },
                ].map((opt) => (
                  <button
                    key={opt.timer}
                    type="button"
                    className={`option-card${setupDraft.timerSeconds === opt.timer ? ' active' : ''}`}
                    onClick={() => {
                      SoundFX.click();
                      setSetupDraft((prev) => ({ ...prev, timerSeconds: opt.timer }));
                    }}
                  >
                    <span className="option-emoji">{opt.emoji}</span>
                    <strong>{opt.title}</strong>
                    <span>{opt.sub}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="setting-group">
              <label className="setting-label">Mode Spin Wheel Giliran</label>
              <div className="option-cards option-cards-2">
                {[
                  { mode: 'fair', emoji: '🤝', title: 'Semua Kebagian', desc: 'Acak merata tiap ronde' },
                  { mode: 'random', emoji: '🎲', title: 'Acak Bebas', desc: 'Murni keberuntungan' },
                ].map((opt) => (
                  <button
                    key={opt.mode}
                    type="button"
                    className={`option-card${setupDraft.spinMode === opt.mode ? ' active' : ''}`}
                    onClick={() => {
                      SoundFX.click();
                      setSetupDraft((prev) => ({ ...prev, spinMode: opt.mode }));
                    }}
                  >
                    <span className="option-emoji">{opt.emoji}</span>
                    <strong>{opt.title}</strong>
                    <small>{opt.desc}</small>
                  </button>
                ))}
              </div>
            </div>

            <div className="rules-preview">
              <div className="weight-pill weight-easy">🟢 Mudah: ±Rp2.000</div>
              <div className="weight-pill weight-medium">🟡 Sedang: ±Rp4.000</div>
              <div className="weight-pill weight-hard">🔴 Sulit: ±Rp6.000</div>
            </div>

            <div className="setup-cta">
              <button className="btn btn-primary btn-lg btn-block" type="button" onClick={onStartGame}>
                🚀 Mulai Main ULARZZ!
              </button>
              <button className="btn btn-ghost btn-block" type="button" onClick={onOpenRules}>
                📖 Cara Main
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
