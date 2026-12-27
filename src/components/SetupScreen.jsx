import React from 'react';
import { SoundFX } from '../utils/audio';
import { IconBoardMark, IconBook, IconMoon, IconQrCode, IconSun, getInitials } from './Icons';

export const TOKEN_COLORS = [
  { name: 'Terakota', hex: '#B83B1F' },
  { name: 'Biru Laut', hex: '#1E4B8F' },
  { name: 'Hijau Hutan', hex: '#1E5C3A' },
  { name: 'Kuning Oker', hex: '#8C5200' },
  { name: 'Ungu Plum', hex: '#6B2D6B' },
  { name: 'Biru Toska', hex: '#0E5D66' },
  { name: 'Merah Marun', hex: '#9E2A4D' },
  { name: 'Hijau Zaitun', hex: '#4B5D16' },
  { name: 'Biru Batu', hex: '#364A63' },
  { name: 'Cokelat Kayu', hex: '#6E3B23' },
];

export default function SetupScreen({
  setupDraft,
  setSetupDraft,
  setupError,
  setSetupError,
  savedMeta,
  theme,
  liveInfo,
  remotePlayers,
  onOpenQr,
  onRemoveRemotePlayer,
  onToggleTheme,
  onResumeSaved,
  onDiscardSaved,
  onStartGame,
  onOpenRules,
}) {
  const [copiedUrl, setCopiedUrl] = React.useState(false);

  const isLiveHost = Boolean(liveInfo?.liveAvailable);
  const remoteCount = (remotePlayers || []).length;
  const maxLocalPlayers = isLiveHost ? 0 : 10;
  const minLocalPlayers = isLiveHost ? 0 : 2;
  const localCount = isLiveHost ? 0 : Math.min(maxLocalPlayers, Math.max(minLocalPlayers, setupDraft.playerCount));
  const totalPlayers = isLiveHost ? remoteCount : localCount;

  const updatePlayerCount = (delta) => {
    const next = localCount + delta;
    if (next < minLocalPlayers || next > maxLocalPlayers) return;
    SoundFX.click();
    setSetupError('');
    setSetupDraft((prev) => ({ ...prev, playerCount: next }));
  };

  const handleCopyLanUrl = async () => {
    if (!liveInfo?.joinUrl) return;
    SoundFX.click();
    try {
      await navigator.clipboard.writeText(liveInfo.joinUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const cycleColor = (idx) => {
    SoundFX.click();
    setSetupDraft((prev) => {
      const players = prev.players.map((p, i) =>
        i === idx ? { ...p, colorIndex: (p.colorIndex + 1) % TOKEN_COLORS.length } : p
      );
      return { ...prev, players };
    });
  };

  const updateName = (idx, value) => {
    if (setupError) setSetupError('');
    setSetupDraft((prev) => {
      const players = prev.players.map((p, i) => (i === idx ? { ...p, name: value } : p));
      return { ...prev, players };
    });
  };

  return (
    <div className="page-shell">
      <header className="setup-topbar">
        <div className="brand-lockup">
          <IconBoardMark />
          <span className="brand-wordmark">ULARZZ</span>
        </div>
        <nav className="setup-nav" aria-label="Pengaturan tampilan dan panduan">
          {isLiveHost && (
            <button type="button" className="btn btn-forest btn-sm" onClick={onOpenQr}>
              <IconQrCode />
              <span>QR Code Peserta</span>
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
            <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenRules}>
            <IconBook />
            <span>Cara Main</span>
          </button>
        </nav>
      </header>

      <main className="setup-container">
        <section className="setup-intro">
          <h1 className="game-title">ULARZZ</h1>
          <p className="hero-subtitle">
            Ular tangga tebak-tebakan keluarga. Setiap kotak bernilai Rp1.000 hingga Rp100.000 di kotak akhir.
          </p>
        </section>

        {liveInfo?.liveAvailable && (
          <section className="live-host-banner" aria-label="Alamat Live LAN untuk bergabung">
            <div className="live-host-info">
              <div className="live-host-title-row">
                <strong>Layar Host Live LAN</strong>
                <span className="status-chip">{remoteCount} peserta dari HP</span>
              </div>
              <p>
                Peserta di Wi-Fi atau hotspot yang sama cukup scan QR Code atau buka alamat berikut di HP:
              </p>
              <div className="live-url-row">
                <code className="live-url-code">{liveInfo.joinUrl}</code>
                <button type="button" className="btn btn-forest btn-sm" onClick={onOpenQr}>
                  <IconQrCode />
                  <span>Tampilkan QR Code</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleCopyLanUrl}
                >
                  {copiedUrl ? 'Tersalin' : 'Salin Alamat'}
                </button>
              </div>
            </div>
          </section>
        )}

        {savedMeta && (
          <section className="resume-banner" aria-label="Permainan tersimpan">
            <div className="resume-info">
              <strong>Permainan sebelumnya masih tersimpan</strong>
              <span>{savedMeta}</span>
            </div>
            <div className="resume-actions">
              <button className="btn btn-forest btn-sm" type="button" onClick={onResumeSaved}>
                Lanjutkan
              </button>
              <button className="btn btn-secondary btn-sm" type="button" onClick={onDiscardSaved}>
                Hapus
              </button>
            </div>
          </section>
        )}

        <form
          className="setup-grid"
          onSubmit={(e) => {
            e.preventDefault();
            onStartGame();
          }}
          noValidate
        >
          {/* Left column: Player Roster */}
          <section className="panel setup-panel" aria-labelledby="heading-players">
            <div className="panel-header">
              <div>
                <h2 id="heading-players">
                  {isLiveHost ? `Peserta Bergabung (${remoteCount}/10)` : `Daftar Pemain (${totalPlayers})`}
                </h2>
                <p className="panel-hint">
                  {isLiveHost
                    ? 'Laptop ini bertindak sebagai Host. Semua peserta bergabung langsung dari HP masing-masing (minimal 2 peserta).'
                    : 'Isi panggilan (2 sampai 10 pemain). Klik bidak untuk mengganti warna kayu.'}
                </p>
              </div>
              {!isLiveHost && (
                <div className="player-count-control" role="group" aria-label="Jumlah pemain">
                  <button
                    className="btn-stepper"
                    type="button"
                    aria-label="Kurangi jumlah pemain"
                    disabled={localCount <= minLocalPlayers}
                    onClick={() => updatePlayerCount(-1)}
                  >
                    -
                  </button>
                  <span className="count-readout" aria-live="polite">
                    {localCount}
                  </span>
                  <button
                    className="btn-stepper"
                    type="button"
                    aria-label="Tambah jumlah pemain"
                    disabled={localCount >= maxLocalPlayers}
                    onClick={() => updatePlayerCount(1)}
                  >
                    +
                  </button>
                </div>
              )}
            </div>

            {setupError && (
              <div className="form-error" role="alert">
                {setupError}
              </div>
            )}

            {isLiveHost ? (
              remoteCount === 0 ? (
                <div className="empty-roster-state">
                  <p>
                    Belum ada peserta yang bergabung. Tampilkan QR Code atau bagikan alamat IP di atas agar keluarga bisa bergabung dari browser HP.
                  </p>
                  <button type="button" className="btn btn-forest btn-sm" onClick={onOpenQr}>
                    <IconQrCode />
                    <span>Tampilkan QR Code Peserta</span>
                  </button>
                </div>
              ) : (
                <div className="remote-roster-section">
                  <div className="player-inputs-list">
                    {remotePlayers.map((rp) => {
                      const token = TOKEN_COLORS[rp.colorIndex % TOKEN_COLORS.length];
                      return (
                        <div key={rp.id} className="player-input-row remote-player-row">
                          <span
                            className="token-disc-md"
                            style={{ backgroundColor: token.hex }}
                            aria-hidden="true"
                          >
                            {getInitials(rp.name)}
                          </span>
                          <div className="remote-player-meta">
                            <strong>{rp.name}</strong>
                            <span className="status-chip">
                              {rp.connected === false ? 'Terputus' : 'Online'}
                            </span>
                          </div>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onRemoveRemotePlayer(rp.id)}
                          >
                            Keluarkan
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  {remoteCount === 1 && (
                    <p className="panel-hint waiting-more-hint">
                      Menunggu minimal 1 peserta lagi agar permainan bisa dimulai.
                    </p>
                  )}
                </div>
              )
            ) : (
              <div className="player-inputs-list">
                {setupDraft.players.slice(0, localCount).map((draft, i) => {
                  const token = TOKEN_COLORS[draft.colorIndex % TOKEN_COLORS.length];
                  const previewName = draft.name.trim() || `Pemain ${i + 1}`;
                  const inputId = `player-name-${i + 1}`;

                  return (
                    <div key={i} className="player-input-row">
                      <button
                        type="button"
                        className="token-pick-btn"
                        style={{ backgroundColor: token.hex }}
                        aria-label={`Ganti warna bidak Pemain ${i + 1}, saat ini ${token.name}`}
                        title={`Warna: ${token.name} (klik untuk ganti)`}
                        onClick={() => cycleColor(i)}
                      >
                        {getInitials(previewName)}
                      </button>
                      <div className="player-field">
                        <label htmlFor={inputId} className="player-field-label">
                          Pemain {i + 1}
                        </label>
                        <input
                          id={inputId}
                          type="text"
                          className="player-name-input"
                          maxLength={16}
                          placeholder={`Nama pemain ${i + 1}`}
                          value={draft.name}
                          onChange={(e) => updateName(i, e.target.value)}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right column: Game Configuration */}
          <section className="panel setup-panel" aria-labelledby="heading-settings">
            <h2 id="heading-settings">Aturan Meja</h2>

            <fieldset className="setting-group">
              <legend className="setting-label">Ukuran Papan (Rp1.000 per kotak)</legend>
              <div className="option-cards option-cards-3">
                {[
                  { size: 36, title: 'Cepat', sub: '36 Kotak (6x6)', prize: 'Maks Rp36.000' },
                  { size: 64, title: 'Standar', sub: '64 Kotak (8x8)', prize: 'Maks Rp64.000' },
                  { size: 100, title: 'Klasik', sub: '100 Kotak (10x10)', prize: 'Maks Rp100.000' },
                ].map((opt) => {
                  const active = setupDraft.boardSize === opt.size;
                  return (
                    <button
                      key={opt.size}
                      type="button"
                      aria-pressed={active}
                      className={`option-card${active ? ' active' : ''}`}
                      onClick={() => {
                        SoundFX.click();
                        setSetupDraft((prev) => ({ ...prev, boardSize: opt.size }));
                      }}
                    >
                      <strong>{opt.title}</strong>
                      <span>{opt.sub}</span>
                      <small>{opt.prize}</small>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="setting-group">
              <legend className="setting-label">Timer Jawab Soal</legend>
              <div className="option-cards option-cards-3">
                {[
                  { timer: 0, title: 'Santai', sub: 'Tanpa batas waktu' },
                  { timer: 30, title: '30 Detik', sub: 'Tempo keluarga' },
                  { timer: 15, title: '15 Detik', sub: 'Tempo cepat' },
                ].map((opt) => {
                  const active = setupDraft.timerSeconds === opt.timer;
                  return (
                    <button
                      key={opt.timer}
                      type="button"
                      aria-pressed={active}
                      className={`option-card${active ? ' active' : ''}`}
                      onClick={() => {
                        SoundFX.click();
                        setSetupDraft((prev) => ({ ...prev, timerSeconds: opt.timer }));
                      }}
                    >
                      <strong>{opt.title}</strong>
                      <span>{opt.sub}</span>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="setting-group">
              <legend className="setting-label">Mode Spin Giliran</legend>
              <div className="option-cards option-cards-2">
                {[
                  { mode: 'fair', title: 'Semua Kebagian', desc: 'Acak merata tiap ronde' },
                  { mode: 'random', title: 'Acak Bebas', desc: 'Murni keberuntungan' },
                ].map((opt) => {
                  const active = setupDraft.spinMode === opt.mode;
                  return (
                    <button
                      key={opt.mode}
                      type="button"
                      aria-pressed={active}
                      className={`option-card${active ? ' active' : ''}`}
                      onClick={() => {
                        SoundFX.click();
                        setSetupDraft((prev) => ({ ...prev, spinMode: opt.mode }));
                      }}
                    >
                      <strong>{opt.title}</strong>
                      <small>{opt.desc}</small>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div className="weight-summary" aria-label="Ringkasan bobot nilai">
              <span>Bobot soal:</span>
              <span>Mudah (+-Rp2.000)</span>
              <span>Sedang (+-Rp4.000)</span>
              <span>Sulit (+-Rp6.000)</span>
            </div>

            <div className="setup-cta">
              <button
                className="btn btn-primary btn-lg btn-block"
                type="submit"
                disabled={isLiveHost && remoteCount < 2}
              >
                {isLiveHost && remoteCount < 2
                  ? `Menunggu Peserta (${remoteCount}/2)`
                  : 'Mulai Main ULARZZ'}
              </button>
            </div>
          </section>
        </form>
      </main>

      <footer className="page-footer">
        <p>ULARZZ: Permainan ular tangga tebak-tebakan offline untuk keluarga.</p>
      </footer>
    </div>
  );
}
