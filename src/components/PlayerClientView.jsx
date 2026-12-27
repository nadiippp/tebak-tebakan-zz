import React, { useState, useEffect } from 'react';
import { formatRupiah, tileToAmount, tileToRupiah } from '../utils/format';
import { TOKEN_COLORS } from './SetupScreen';
import { IconBoardMark, IconCheck, IconClose, IconMoon, IconSun, getInitials } from './Icons';

const PLAYER_SESSION_KEY = 'ularzz_live_player_v1';
const LETTERS = ['A', 'B', 'C', 'D'];
const COLOR_CLASSES = ['opt-a', 'opt-b', 'opt-c', 'opt-d'];

function loadSessionPlayer() {
  try {
    const raw = sessionStorage.getItem(PLAYER_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function PlayerClientView({
  roomData,
  connectionState,
  theme,
  onToggleTheme,
  onSwitchToHost,
}) {
  const [myPlayer, setMyPlayer] = useState(loadSessionPlayer);
  const [nameInput, setNameInput] = useState('');
  const [colorIndex, setColorIndex] = useState(() => Math.floor(Math.random() * TOKEN_COLORS.length));
  const [joinError, setJoinError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [localAnsweredIdx, setLocalAnsweredIdx] = useState(null);
  const [secsLeft, setSecsLeft] = useState(null);

  const remotePlayers = roomData?.remotePlayers || [];
  const hostState = roomData?.hostState || { screen: 'setup', players: [], phase: 'SPIN' };

  // Keep local session in sync if Host kicked this player while in lobby
  useEffect(() => {
    if (!myPlayer) return;
    if (hostState.screen === 'setup') {
      const stillInLobby = remotePlayers.some((p) => p.id === myPlayer.id);
      if (!stillInLobby && remotePlayers.length >= 0 && roomData) {
        // Only clear if we received an authoritative room snapshot without us
        setMyPlayer(null);
        try {
          sessionStorage.removeItem(PLAYER_SESSION_KEY);
        } catch {
          // ignore
        }
      }
    }
  }, [roomData, remotePlayers, hostState.screen, myPlayer]);

  // Reset local answered selection when a new question arrives
  useEffect(() => {
    setLocalAnsweredIdx(null);
    setActionError('');
  }, [hostState.currentQuestion?.question, hostState.phase]);

  // Sync countdown timer on phone from hostState.timerEndsAt
  useEffect(() => {
    if (hostState.phase !== 'QUESTION' || !hostState.timerEndsAt || hostState.lastAnswerCorrect !== null) {
      setSecsLeft(null);
      return;
    }
    const tick = () => {
      const left = Math.max(0, Math.ceil((hostState.timerEndsAt - Date.now()) / 1000));
      setSecsLeft(left);
    };
    tick();
    const id = setInterval(tick, 200);
    return () => clearInterval(id);
  }, [hostState.phase, hostState.timerEndsAt, hostState.lastAnswerCorrect]);

  const handleJoin = async (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setJoinError('Isi nama panggilan kamu terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    setJoinError('');
    try {
      const res = await fetch('/api/live/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed, colorIndex }),
      });
      const data = await res.json();
      if (!res.ok) {
        setJoinError(data.error || 'Gagal bergabung ke room.');
      } else {
        setMyPlayer(data.player);
        try {
          sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify(data.player));
        } catch {
          // ignore
        }
      }
    } catch {
      setJoinError('Tidak dapat terhubung ke laptop Host. Pastikan satu jaringan Wi-Fi.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLeave = async () => {
    if (!myPlayer) return;
    try {
      await fetch('/api/live/leave', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: myPlayer.id }),
      });
    } catch {
      // ignore
    }
    setMyPlayer(null);
    try {
      sessionStorage.removeItem(PLAYER_SESSION_KEY);
    } catch {
      // ignore
    }
  };

  const sendPlayerAction = async (action, payload) => {
    if (!myPlayer) return;
    setActionError('');
    if (action === 'ANSWER') {
      setLocalAnsweredIdx(payload);
    }
    try {
      const res = await fetch('/api/live/player/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerId: myPlayer.id, action, payload }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setActionError(data.error || 'Gagal mengirim pilihan ke Host.');
        if (action === 'ANSWER') setLocalAnsweredIdx(null);
      }
    } catch {
      setActionError('Koneksi ke laptop Host terputus. Coba tekan lagi.');
      if (action === 'ANSWER') setLocalAnsweredIdx(null);
    }
  };

  const activePlayer =
    Array.isArray(hostState.players) && hostState.activePlayerIndex !== null
      ? hostState.players[hostState.activePlayerIndex]
      : null;

  const myLivePlayer =
    myPlayer && Array.isArray(hostState.players)
      ? hostState.players.find((p) => p.id === myPlayer.id) || null
      : null;

  const isMyTurn = Boolean(myPlayer && activePlayer && activePlayer.id === myPlayer.id);

  const sortedStandings = (hostState.players || [])
    .slice()
    .sort((a, b) => b.position - a.position || (b.stats?.correct || 0) - (a.stats?.correct || 0));

  const totalEarnings = sortedStandings.reduce((s, p) => s + tileToAmount(p.position), 0);

  return (
    <div className="page-shell">
      <header className="setup-topbar">
        <div className="brand-lockup">
          <IconBoardMark />
          <span className="brand-wordmark">ULARZZ</span>
          <span className="status-chip">
            {connectionState === 'open' ? 'Live LAN' : 'Menyambung...'}
          </span>
        </div>
        <nav className="setup-nav" aria-label="Kontrol tampilan pemain">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
          >
            {theme === 'dark' ? <IconSun /> : <IconMoon />}
            <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onSwitchToHost}>
            Mode Host
          </button>
        </nav>
      </header>

      <main className="player-client-main">
        {/* CASE 1: NOT JOINED YET */}
        {!myPlayer && (
          <section className="panel player-join-card">
            <h1 className="player-client-title">Gabung Permainan ULARZZ</h1>
            <p className="panel-hint">
              {hostState.screen === 'game'
                ? 'Permainan sedang berlangsung di layar Host. Tunggu ronde selesai untuk bergabung.'
                : 'Masukkan nama panggilan dan pilih warna bidak kayu kamu.'}
            </p>

            {joinError && (
              <div className="form-error" role="alert">
                {joinError}
              </div>
            )}

            <form onSubmit={handleJoin} noValidate>
              <div className="player-field join-field">
                <label htmlFor="join-player-name" className="setting-label">
                  Nama Panggilan
                </label>
                <input
                  id="join-player-name"
                  type="text"
                  className="player-name-input"
                  maxLength={16}
                  placeholder="Tulis nama panggilan"
                  value={nameInput}
                  disabled={submitting || hostState.screen === 'game'}
                  onChange={(e) => {
                    setNameInput(e.target.value);
                    if (joinError) setJoinError('');
                  }}
                />
              </div>

              <fieldset className="setting-group">
                <legend className="setting-label">Pilih Warna Bidak</legend>
                <div className="color-picker-grid">
                  {TOKEN_COLORS.map((c, idx) => {
                    const selected = colorIndex === idx;
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        className={`color-swatch-btn${selected ? ' active' : ''}`}
                        style={{ backgroundColor: c.hex }}
                        aria-label={`Warna ${c.name}`}
                        aria-pressed={selected}
                        onClick={() => setColorIndex(idx)}
                      >
                        {selected ? getInitials(nameInput.trim() || 'P') : ''}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block"
                disabled={submitting || hostState.screen === 'game'}
              >
                {submitting ? 'Menghubungkan...' : 'Gabung Room'}
              </button>
            </form>
          </section>
        )}

        {/* CASE 2: JOINED & WAITING IN LOBBY */}
        {myPlayer && hostState.screen === 'setup' && (
          <section className="panel player-join-card">
            <div className="active-player-banner">
              <span
                className="token-disc-md"
                style={{ backgroundColor: TOKEN_COLORS[myPlayer.colorIndex % TOKEN_COLORS.length].hex }}
              >
                {getInitials(myPlayer.name)}
              </span>
              <div>
                <small>Sudah Bergabung</small>
                <strong>{myPlayer.name}</strong>
              </div>
              <span className="status-chip">Siap</span>
            </div>

            <h1 className="player-client-title">Menunggu Host Memulai</h1>
            <p className="panel-hint">
              Nama kamu sudah muncul di layar utama Host. Permainan akan otomatis terbuka di sini saat Host menekan Mulai.
            </p>

            <div className="remote-lobby-list">
              <h2 className="panel-heading">Pemain dari HP ({remotePlayers.length})</h2>
              <div className="remote-chips-wrap">
                {remotePlayers.map((rp) => (
                  <span key={rp.id} className="remote-player-pill">
                    <span
                      className="token-dot"
                      style={{ backgroundColor: TOKEN_COLORS[rp.colorIndex % TOKEN_COLORS.length].hex }}
                      aria-hidden="true"
                    />
                    {rp.name}
                  </span>
                ))}
              </div>
            </div>

            <button type="button" className="btn btn-secondary btn-block" onClick={handleLeave}>
              Keluar dari Room
            </button>
          </section>
        )}

        {/* CASE 3: GAME IN PROGRESS */}
        {myPlayer && hostState.screen === 'game' && (
          <div className="player-arena-stack">
            {/* My status bar */}
            <section className="panel player-self-bar">
              <div className="active-player-banner player-self-banner">
                <span
                  className="token-disc-md"
                  style={{
                    backgroundColor:
                      myLivePlayer?.color || TOKEN_COLORS[myPlayer.colorIndex % TOKEN_COLORS.length].hex,
                  }}
                >
                  {getInitials(myPlayer.name)}
                </span>
                <div>
                  <small>Bidak Kamu</small>
                  <strong>{myPlayer.name}</strong>
                </div>
                <div className="player-self-money">
                  <small>Pendapatan</small>
                  <strong>{tileToRupiah(myLivePlayer?.position || 1)}</strong>
                </div>
              </div>
            </section>

            {/* Active turn interaction or live spectator */}
            <section className="panel player-turn-card" aria-live="polite">
              {actionError && (
                <div className="form-error" role="alert">
                  {actionError}
                </div>
              )}

              {hostState.phase === 'WINNER' ? (
                <div>
                  <h1 className="player-client-title">Permainan Selesai</h1>
                  <p className="panel-hint">
                    Juara ronde ini: <strong>{sortedStandings[0]?.name}</strong> (
                    {tileToRupiah(sortedStandings[0]?.position || 1)}). Pendapatan kamu:{' '}
                    <strong>{tileToRupiah(myLivePlayer?.position || 1)}</strong>.
                  </p>
                </div>
              ) : isMyTurn ? (
                <div>
                  <span className="status-chip turn-highlight-chip">Giliran Kamu</span>

                  {hostState.phase === 'CHOOSE_CATEGORY' && (
                    <div className="player-phase-body">
                      <h1 className="player-client-title">Pilih Kategori Soal</h1>
                      <div className="choice-stack">
                        <button
                          type="button"
                          className="choice-btn choice-general"
                          onClick={() => sendPlayerAction('SELECT_CATEGORY', 'general')}
                        >
                          <strong>Pertanyaan Umum</strong>
                          <small>Pengetahuan ringan untuk semua umur</small>
                        </button>
                        <button
                          type="button"
                          className="choice-btn choice-math"
                          onClick={() => sendPlayerAction('SELECT_CATEGORY', 'math')}
                        >
                          <strong>Matematika</strong>
                          <small>Penjumlahan dan pengurangan di bawah 100</small>
                        </button>
                      </div>
                    </div>
                  )}

                  {hostState.phase === 'CHOOSE_WEIGHT' && (
                    <div className="player-phase-body">
                      <h1 className="player-client-title">Pilih Bobot Nilai</h1>
                      <p className="panel-hint">
                        Kategori: {hostState.selectedCategory === 'math' ? 'Matematika (< 100)' : 'Pertanyaan Umum'}
                      </p>
                      <div className="weight-stack">
                        <button
                          type="button"
                          className="weight-choice-btn weight-btn-easy"
                          onClick={() => sendPlayerAction('SELECT_WEIGHT', 'easy')}
                        >
                          <span className="w-badge">Mudah</span>
                          <span className="w-steps">+Rp2.000 / -Rp2.000</span>
                        </button>
                        <button
                          type="button"
                          className="weight-choice-btn weight-btn-medium"
                          onClick={() => sendPlayerAction('SELECT_WEIGHT', 'medium')}
                        >
                          <span className="w-badge">Sedang</span>
                          <span className="w-steps">+Rp4.000 / -Rp4.000</span>
                        </button>
                        <button
                          type="button"
                          className="weight-choice-btn weight-btn-hard"
                          onClick={() => sendPlayerAction('SELECT_WEIGHT', 'hard')}
                        >
                          <span className="w-badge">Sulit</span>
                          <span className="w-steps">+Rp6.000 / -Rp6.000</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm btn-block"
                        onClick={() => sendPlayerAction('BACK_CATEGORY', null)}
                      >
                        Ganti Kategori
                      </button>
                    </div>
                  )}

                  {hostState.phase === 'QUESTION' && hostState.currentQuestion && (
                    <div className="player-phase-body">
                      <div className="question-topbar">
                        <span className="q-topic-tag">{hostState.currentQuestion.topic}</span>
                        {secsLeft !== null && <span className="status-chip">Sisa {secsLeft}d</span>}
                      </div>
                      <h1 className="player-question-heading">{hostState.currentQuestion.question}</h1>
                      <div className="question-options">
                        {hostState.currentQuestion.options.map((optText, idx) => {
                          const resolved = hostState.lastAnswerCorrect !== null;
                          const picked =
                            hostState.lastSelectedIdx !== null ? hostState.lastSelectedIdx : localAnsweredIdx;
                          let cls = '';
                          if (resolved) {
                            if (idx === hostState.currentQuestion.correctIndex) cls = ' opt-correct';
                            else if (idx === picked && !hostState.lastAnswerCorrect) cls = ' opt-wrong';
                            else cls = ' opt-dim';
                          }
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={resolved || localAnsweredIdx !== null}
                              className={`option-answer-btn ${COLOR_CLASSES[idx]}${cls}`}
                              onClick={() => sendPlayerAction('ANSWER', idx)}
                            >
                              <span className="opt-letter">{LETTERS[idx]}</span>
                              <span className="opt-text">{optText}</span>
                            </button>
                          );
                        })}
                      </div>

                      {hostState.lastAnswerCorrect !== null && (
                        <div
                          className={`question-feedback ${
                            hostState.lastAnswerCorrect ? 'feedback-correct' : 'feedback-wrong'
                          }`}
                        >
                          <div className="feedback-content">
                            <span className="feedback-icon-mark" aria-hidden="true">
                              {hostState.lastAnswerCorrect ? <IconCheck /> : <IconClose />}
                            </span>
                            <div>
                              <strong>
                                {hostState.lastAnswerCorrect
                                  ? 'Benar! Bidak kamu maju di layar utama.'
                                  : `Kurang tepat. Jawaban benar: ${
                                      hostState.currentQuestion.options[hostState.currentQuestion.correctIndex]
                                    }.`}
                              </strong>
                              <p>{hostState.currentQuestion.info}</p>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {hostState.phase === 'ANIMATING' && (
                    <div className="player-phase-body">
                      <h1 className="player-client-title">Bidak Sedang Bergerak</h1>
                      <p className="panel-hint">
                        {hostState.toastMessage || 'Lihat layar utama untuk melihat posisi bidak kamu.'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <span className="status-chip">Giliran #{hostState.turnNumber}</span>
                  <h1 className="player-client-title">
                    {hostState.phase === 'SPIN'
                      ? 'Menunggu Roda Putar di Layar Utama'
                      : activePlayer
                      ? `Giliran ${activePlayer.name}`
                      : 'Menunggu Giliran'}
                  </h1>
                  <p className="panel-hint">
                    {hostState.phase === 'SPIN' && 'Host sedang memutar SPIN THE WHEEL di layar utama.'}
                    {hostState.phase === 'CHOOSE_CATEGORY' &&
                      `${activePlayer?.name} sedang memilih kategori soal.`}
                    {hostState.phase === 'CHOOSE_WEIGHT' &&
                      `${activePlayer?.name} sedang memilih bobot nilai soal.`}
                    {hostState.phase === 'ANIMATING' &&
                      (hostState.toastMessage || `Bidak ${activePlayer?.name} sedang melangkah di papan.`)}
                  </p>

                  {hostState.phase === 'QUESTION' && hostState.currentQuestion && (
                    <div className="spectator-question-box">
                      <span className="q-topic-tag">{hostState.currentQuestion.topic}</span>
                      <p className="spectator-question-text">{hostState.currentQuestion.question}</p>
                      <small>
                        {hostState.lastAnswerCorrect === null
                          ? `Sedang dijawab oleh ${activePlayer?.name}...`
                          : hostState.lastAnswerCorrect
                          ? `${activePlayer?.name} menjawab benar.`
                          : `${activePlayer?.name} belum tepat.`}
                      </small>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Live Standings */}
            <section className="panel players-panel">
              <div className="panel-title-row">
                <h2 className="panel-heading">Pendapatan Pemain</h2>
                <span className="status-chip">Finish: {tileToRupiah(hostState.boardSize)}</span>
              </div>
              <div className="leaderboard-list">
                {sortedStandings.map((p, rank) => (
                  <div
                    key={p.id}
                    className={`player-row${p.id === myPlayer.id ? ' player-row-active' : ''}`}
                  >
                    <span className="token-disc-sm" style={{ backgroundColor: p.color }} aria-hidden="true">
                      {getInitials(p.name)}
                    </span>
                    <div className="player-row-info">
                      <div className="player-row-top">
                        <strong>
                          #{rank + 1} {p.name} {p.id === myPlayer.id ? '(Kamu)' : ''}
                        </strong>
                        <span className="player-earnings-value">{tileToRupiah(p.position)}</span>
                      </div>
                      <div className="player-row-meta">
                        <span>
                          Kotak {p.position}/{hostState.boardSize}
                        </span>
                        <span>{p.stats?.correct || 0} benar</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="leaderboard-total-row">
                <span>Total Semua Pemain</span>
                <strong>{formatRupiah(totalEarnings)}</strong>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
