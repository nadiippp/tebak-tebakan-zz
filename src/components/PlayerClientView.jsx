import React, { useState, useEffect } from 'react';
import { ULARZZ_BOARDS } from '../data/boards';
import { formatRupiah, tileToAmount, tileToRupiah } from '../utils/format';
import { TOKEN_COLORS } from './SetupScreen';
import Board from './Board';
import Leaderboard from './Leaderboard';
import SpinWheelModal from './SpinWheelModal';
import { IconBoardMark, IconCheck, IconClose, IconMoon, IconSun, getInitials } from './Icons';

const PLAYER_STORAGE_KEY = 'ularzz_live_player_v2';
const LETTERS = ['A', 'B', 'C', 'D'];
const COLOR_CLASSES = ['opt-a', 'opt-b', 'opt-c', 'opt-d'];

function loadSavedPlayer() {
  try {
    const raw = localStorage.getItem(PLAYER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function PlayerClientView({
  socket,
  roomData,
  connectionState,
  theme,
  onToggleTheme,
}) {
  const [myPlayer, setMyPlayer] = useState(loadSavedPlayer);
  const [nameInput, setNameInput] = useState(() => loadSavedPlayer()?.name || '');
  const [colorIndex, setColorIndex] = useState(
    () => loadSavedPlayer()?.colorIndex ?? Math.floor(Math.random() * TOKEN_COLORS.length)
  );
  const [joinError, setJoinError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [localAnsweredIdx, setLocalAnsweredIdx] = useState(null);
  const [secsLeft, setSecsLeft] = useState(null);

  const remotePlayers = roomData?.remotePlayers || [];
  const hostState = roomData?.hostState || { screen: 'setup', boardSize: 100, players: [], phase: 'SPIN' };

  // Auto-rejoin over Socket.IO whenever socket connects & a saved player session exists
  useEffect(() => {
    if (!socket || connectionState !== 'open' || !myPlayer) return;
    socket.emit(
      'player:join',
      { playerId: myPlayer.id, name: myPlayer.name, colorIndex: myPlayer.colorIndex },
      (res) => {
        if (res && res.ok && res.player) {
          setMyPlayer(res.player);
          try {
            localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(res.player));
          } catch {
            // ignore
          }
        } else if (res && !res.ok) {
          setMyPlayer(null);
          try {
            localStorage.removeItem(PLAYER_STORAGE_KEY);
          } catch {
            // ignore
          }
        }
      }
    );
  }, [socket, connectionState]);

  // If Host removed this player while in lobby, clear local session
  useEffect(() => {
    if (!myPlayer || !roomData || hostState.screen !== 'setup') return;
    const stillInLobby = remotePlayers.some((p) => p.id === myPlayer.id);
    if (!stillInLobby && connectionState === 'open') {
      const timer = setTimeout(() => {
        setMyPlayer((cur) => {
          if (!cur) return null;
          const existsNow = (roomData?.remotePlayers || []).some((p) => p.id === cur.id);
          if (!existsNow) {
            try {
              localStorage.removeItem(PLAYER_STORAGE_KEY);
            } catch {
              // ignore
            }
            return null;
          }
          return cur;
        });
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [roomData, remotePlayers, hostState.screen, myPlayer, connectionState]);

  useEffect(() => {
    setLocalAnsweredIdx(null);
    setActionError('');
  }, [hostState.currentQuestion?.question, hostState.phase]);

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

  const handleJoin = (e) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) {
      setJoinError('Isi nama panggilan kamu terlebih dahulu.');
      return;
    }
    if (!socket || connectionState !== 'open') {
      setJoinError('Belum terhubung ke server Host. Pastikan satu jaringan Wi-Fi.');
      return;
    }

    setSubmitting(true);
    setJoinError('');
    socket.emit('player:join', { name: trimmed, colorIndex }, (res) => {
      setSubmitting(false);
      if (!res || !res.ok) {
        setJoinError(res?.error || 'Gagal bergabung ke room.');
      } else {
        setMyPlayer(res.player);
        try {
          localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(res.player));
        } catch {
          // ignore
        }
      }
    });
  };

  const handleLeave = () => {
    if (socket && myPlayer) {
      socket.emit('player:leave', { playerId: myPlayer.id });
    }
    setMyPlayer(null);
    try {
      localStorage.removeItem(PLAYER_STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const sendPlayerAction = (action, payload) => {
    if (!socket || !myPlayer) return;
    setActionError('');
    if (action === 'ANSWER') {
      setLocalAnsweredIdx(payload);
    }
    socket.emit('player:action', { playerId: myPlayer.id, action, payload }, (res) => {
      if (!res || !res.ok) {
        setActionError(res?.error || 'Gagal mengirim pilihan ke Host.');
        if (action === 'ANSWER') setLocalAnsweredIdx(null);
      }
    });
  };

  const boardConfig = ULARZZ_BOARDS[hostState.boardSize] || ULARZZ_BOARDS[100];
  const activePlayer =
    Array.isArray(hostState.players) && hostState.activePlayerIndex !== null
      ? hostState.players[hostState.activePlayerIndex]
      : null;

  const myLivePlayer =
    myPlayer && Array.isArray(hostState.players)
      ? hostState.players.find((p) => p.id === myPlayer.id) || null
      : null;

  const isMyTurn = Boolean(myPlayer && activePlayer && activePlayer.id === myPlayer.id);
  const q = hostState.currentQuestion;
  const resolved = hostState.lastAnswerCorrect !== null;
  const pickedIdx = hostState.lastSelectedIdx !== null ? hostState.lastSelectedIdx : localAnsweredIdx;
  const stepRupiah = q ? formatRupiah(tileToAmount(q.weight.steps)) : '';
  const totalEarnings = (hostState.players || []).reduce((sum, p) => sum + tileToAmount(p.position), 0);
  const sortedPlayers = (hostState.players || [])
    .slice()
    .sort((a, b) => b.position - a.position || (b.stats?.correct || 0) - (a.stats?.correct || 0));

  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="topbar-left">
          <div className="brand-lockup">
            <IconBoardMark />
            <span className="brand-wordmark">ULARZZ</span>
          </div>
          <span className="status-chip">
            {connectionState === 'open' ? 'Terhubung' : 'Menyambung...'}
          </span>
          {hostState.screen === 'game' && (
            <span className="status-chip">Giliran #{hostState.turnNumber}</span>
          )}
        </div>
        <nav className="setup-nav" aria-label="Kontrol tampilan peserta">
          {myLivePlayer && hostState.screen === 'game' && (
            <span className="status-chip player-top-money">
              {myLivePlayer.name}: {tileToRupiah(myLivePlayer.position)}
            </span>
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
        </nav>
      </header>

      {/* CASE 1: NOT JOINED YET */}
      {!myPlayer && (
        <main className="player-client-main">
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
        </main>
      )}

      {/* CASE 2: JOINED & WAITING IN LOBBY */}
      {myPlayer && hostState.screen === 'setup' && (
        <main className="player-client-main">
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
              Nama kamu sudah tampil di layar Host. Papan ular tangga akan langsung muncul di sini saat Host menekan Mulai.
            </p>

            <div className="remote-lobby-list">
              <h2 className="panel-heading">Peserta dari HP ({remotePlayers.length})</h2>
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
        </main>
      )}

      {/* CASE 3: LIVE GAME ARENA (IDENTICAL BOARD + SHARED QUESTION VIEW ON EVERY PHONE!) */}
      {myPlayer && hostState.screen === 'game' && (
        <main className="arena-layout player-arena-layout">
          {/* Full Live Snakes & Ladders Board synced in real time */}
          <Board
            boardConfig={boardConfig}
            players={hostState.players || []}
            activePlayerId={activePlayer?.id || null}
            pawnMotion={hostState.pawnMotion || null}
            pulsedTile={hostState.pulsedTile || null}
            activeFeature={hostState.activeFeature || null}
            toast={hostState.toast || null}
          />

          <aside className="sidebar" aria-label="Panel giliran dan pendapatan peserta">
            {/* Turn Action / Live Status Card */}
            <section className="panel action-panel" aria-live="polite">
              {actionError && (
                <div className="form-error" role="alert">
                  {actionError}
                </div>
              )}

              {hostState.phase === 'WINNER' ? (
                <div className="phase-block">
                  <h1 className="panel-heading">Permainan Selesai</h1>
                  <p className="phase-desc">
                    Juara: <strong>{sortedPlayers[0]?.name}</strong> (
                    {tileToRupiah(sortedPlayers[0]?.position || 1)}). Pendapatan kamu:{' '}
                    <strong>{tileToRupiah(myLivePlayer?.position || 1)}</strong>. Total hadiah:{' '}
                    <strong>{formatRupiah(totalEarnings)}</strong>.
                  </p>
                </div>
              ) : isMyTurn ? (
                <div className="phase-block">
                  <span className="status-chip turn-highlight-chip">Giliran Kamu</span>

                  {hostState.phase === 'CHOOSE_CATEGORY' && (
                    <div className="player-phase-body">
                      <h1 className="panel-heading">Pilih Kategori Soal</h1>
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
                      <h1 className="panel-heading">Pilih Bobot Nilai</h1>
                      <p className="phase-desc">
                        Kategori: {hostState.selectedCategory === 'math' ? 'Matematika (< 100)' : 'Pertanyaan Umum'}
                      </p>
                      <div className="weight-stack">
                        <button
                          type="button"
                          className="weight-choice-btn weight-btn-easy"
                          onClick={() => sendPlayerAction('SELECT_WEIGHT', 'easy')}
                        >
                          <span className="w-badge">Mudah</span>
                          <span className="w-steps">Benar +Rp2.000 / Salah -Rp2.000</span>
                        </button>
                        <button
                          type="button"
                          className="weight-choice-btn weight-btn-medium"
                          onClick={() => sendPlayerAction('SELECT_WEIGHT', 'medium')}
                        >
                          <span className="w-badge">Sedang</span>
                          <span className="w-steps">Benar +Rp4.000 / Salah -Rp4.000</span>
                        </button>
                        <button
                          type="button"
                          className="weight-choice-btn weight-btn-hard"
                          onClick={() => sendPlayerAction('SELECT_WEIGHT', 'hard')}
                        >
                          <span className="w-badge">Sulit</span>
                          <span className="w-steps">Benar +Rp6.000 / Salah -Rp6.000</span>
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

                  {hostState.phase === 'ANIMATING' && (
                    <div className="player-phase-body">
                      <h1 className="panel-heading">Bidak Kamu Bergerak</h1>
                      <p className="phase-desc">
                        {hostState.toast?.message || 'Perhatikan pergerakan bidak di papan.'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="phase-block">
                  <h1 className="panel-heading">
                    {hostState.phase === 'SPIN'
                      ? 'Menunggu Roda Putar'
                      : activePlayer
                      ? `Giliran ${activePlayer.name}`
                      : 'Menunggu Giliran'}
                  </h1>
                  <p className="phase-desc">
                    {hostState.phase === 'SPIN' && 'Host sedang memutar SPIN THE WHEEL! di layar utama.'}
                    {hostState.phase === 'CHOOSE_CATEGORY' &&
                      `${activePlayer?.name} sedang memilih kategori soal (Umum atau Matematika).`}
                    {hostState.phase === 'CHOOSE_WEIGHT' &&
                      `${activePlayer?.name} memilih ${
                        hostState.selectedCategory === 'math' ? 'Matematika' : 'Pertanyaan Umum'
                      } dan sedang menentukan bobot nilai.`}
                    {hostState.phase === 'QUESTION' &&
                      `${activePlayer?.name} sedang menjawab pertanyaan.`}
                    {hostState.phase === 'ANIMATING' &&
                      (hostState.toast?.message || `Bidak ${activePlayer?.name} sedang bergerak di papan.`)}
                  </p>
                </div>
              )}
            </section>

            {/* Identical Leaderboard & Total Earnings */}
            <Leaderboard
              players={hostState.players || []}
              boardSize={hostState.boardSize || 100}
              activePlayerIndex={hostState.activePlayerIndex}
            />

            {/* Identical Riwayat Giliran */}
            <section className="panel log-panel" aria-labelledby="player-heading-log">
              <h2 id="player-heading-log" className="panel-heading">
                Riwayat Giliran
              </h2>
              {!hostState.logs || hostState.logs.length === 0 ? (
                <p className="log-empty">Belum ada giliran selesai.</p>
              ) : (
                <ul className="event-log">
                  {hostState.logs.slice(0, 8).map((entry, idx) => (
                    <li key={idx}>{entry}</li>
                  ))}
                </ul>
              )}
            </section>
          </aside>
        </main>
      )}

      {/* LIVE SYNCED SPIN WHEEL MODAL (Visible to EVERY participant while Host spins!) */}
      <SpinWheelModal
        isOpen={Boolean(myPlayer && hostState.screen === 'game' && hostState.wheelSync)}
        players={hostState.players || []}
        readOnly
        wheelSync={hostState.wheelSync || null}
      />

      {/* ACTIVE PLAYER TURN PICKER MODAL (Category & Weight right on phone without scrolling!) */}
      {myPlayer &&
        hostState.screen === 'game' &&
        isMyTurn &&
        (hostState.phase === 'CHOOSE_CATEGORY' || hostState.phase === 'CHOOSE_WEIGHT') && (
          <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="player-turn-modal-title">
            <div className="modal-card">
              <span className="status-chip turn-highlight-chip">Giliran Kamu</span>
              {actionError && (
                <div className="form-error" role="alert">
                  {actionError}
                </div>
              )}

              {hostState.phase === 'CHOOSE_CATEGORY' && (
                <div className="player-phase-body">
                  <h2 id="player-turn-modal-title" className="player-client-title">
                    Pilih Kategori Soal
                  </h2>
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
                  <h2 id="player-turn-modal-title" className="player-client-title">
                    Pilih Bobot Nilai
                  </h2>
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
                      <span className="w-steps">Benar +Rp2.000 / Salah -Rp2.000</span>
                    </button>
                    <button
                      type="button"
                      className="weight-choice-btn weight-btn-medium"
                      onClick={() => sendPlayerAction('SELECT_WEIGHT', 'medium')}
                    >
                      <span className="w-badge">Sedang</span>
                      <span className="w-steps">Benar +Rp4.000 / Salah -Rp4.000</span>
                    </button>
                    <button
                      type="button"
                      className="weight-choice-btn weight-btn-hard"
                      onClick={() => sendPlayerAction('SELECT_WEIGHT', 'hard')}
                    >
                      <span className="w-badge">Sulit</span>
                      <span className="w-steps">Benar +Rp6.000 / Salah -Rp6.000</span>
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
            </div>
          </div>
        )}

      {/* SHARED LIVE QUESTION MODAL (Visible to EVERY participant; interactive ONLY for active player!) */}
      {myPlayer && hostState.screen === 'game' && hostState.phase === 'QUESTION' && q && activePlayer && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="player-live-q-text">
          <div className="modal-card modal-question-card">
            <div className="question-topbar">
              <div className="question-player-chip">
                <span className="token-disc-sm" style={{ backgroundColor: activePlayer.color }}>
                  {getInitials(activePlayer.name)}
                </span>
                <strong>
                  {isMyTurn ? `${activePlayer.name} (Giliran Kamu)` : `Giliran ${activePlayer.name}`}
                </strong>
              </div>
              <div className="question-badges">
                <span className="status-chip">{q.category === 'math' ? 'Matematika' : 'Umum'}</span>
                <span className="status-chip">
                  {q.weight.label} (+-{stepRupiah})
                </span>
                {secsLeft !== null && <span className="status-chip">Sisa {secsLeft}d</span>}
              </div>
            </div>

            {!isMyTurn && !resolved && (
              <p className="spectator-banner-note">
                Menonton langsung. Pilihan {activePlayer.name} akan muncul otomatis di sini.
              </p>
            )}

            <div className="question-body">
              <span className="q-topic-tag">{q.topic}</span>
              <h2 id="player-live-q-text" className="question-text">
                {q.question}
              </h2>
            </div>

            <div className="question-options">
              {q.options.map((optText, idx) => {
                const isPicked = pickedIdx === idx;
                let stateClass = '';
                if (resolved) {
                  if (idx === q.correctIndex) stateClass = ' opt-correct';
                  else if (isPicked && !hostState.lastAnswerCorrect) stateClass = ' opt-wrong';
                  else stateClass = ' opt-dim';
                } else if (!isMyTurn) {
                  stateClass = ' opt-spectator';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={!isMyTurn || resolved || localAnsweredIdx !== null}
                    className={`option-answer-btn ${COLOR_CLASSES[idx]}${stateClass}`}
                    onClick={() => isMyTurn && sendPlayerAction('ANSWER', idx)}
                  >
                    <span className="opt-letter">{LETTERS[idx]}</span>
                    <span className="opt-text">{optText}</span>
                    {isPicked && (
                      <span className="opt-picked-tag">
                        {isMyTurn ? 'Pilihan Kamu' : `Dipilih ${activePlayer.name}`}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {resolved && (
              <div
                className={`question-feedback ${
                  hostState.lastAnswerCorrect ? 'feedback-correct' : 'feedback-wrong'
                }`}
                role="status"
                aria-live="polite"
              >
                <div className="feedback-content">
                  <span className="feedback-icon-mark" aria-hidden="true">
                    {hostState.lastAnswerCorrect ? <IconCheck /> : <IconClose />}
                  </span>
                  <div>
                    <strong>
                      {hostState.lastAnswerCorrect
                        ? `Benar. ${activePlayer.name} maju +${q.weight.steps} (+${stepRupiah}).`
                        : pickedIdx === -1
                        ? `Waktu habis. ${activePlayer.name} mundur -${q.weight.steps} (-${stepRupiah}).`
                        : `Kurang tepat. ${activePlayer.name} mundur -${q.weight.steps} (-${stepRupiah}).`}
                    </strong>
                    <p>
                      {hostState.lastAnswerCorrect
                        ? q.info
                        : `Jawaban benar: ${q.options[q.correctIndex]}. ${q.info}`}
                    </p>
                  </div>
                </div>
                <span className="auto-move-label">Bidak bergerak otomatis...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
