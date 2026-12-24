import React, { useState, useEffect, useCallback, useRef } from 'react';
import { ULARZZ_BOARDS } from './data/boards';
import { getQuestion, resetUsed } from './data/questions';
import { SoundFX } from './utils/audio';
import { Confetti } from './utils/confetti';
import { formatRupiah, tileToAmount, tileToRupiah } from './utils/format';

import SetupScreen from './components/SetupScreen';
import Board from './components/Board';
import Leaderboard from './components/Leaderboard';
import SpinWheelModal from './components/SpinWheelModal';
import QuestionModal from './components/QuestionModal';
import WinnerModal from './components/WinnerModal';
import RulesModal from './components/RulesModal';

const SAVE_KEY = 'ularzz_react_save_v1';
const AVATARS = ['🦁', '🐼', '🦊', '🐸', '🦄', '🐙', '🦖', '🐝', '🐧', '🐰', '🐯', '🐨'];
const PLAYER_COLORS = [
  '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#6366f1',
];
const DEFAULT_NAMES = [
  'Kakak', 'Adik', 'Ayah', 'Bunda', 'Paman', 'Tante', 'Kakek', 'Nenek', 'Sepupu 1', 'Sepupu 2',
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createInitialDraft() {
  return {
    playerCount: 4,
    boardSize: 100,
    timerSeconds: 30,
    spinMode: 'fair',
    players: Array.from({ length: 10 }, (_, i) => ({
      name: '',
      placeholder: DEFAULT_NAMES[i],
      avatarIndex: i % AVATARS.length,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
    })),
  };
}

function readSavedSnapshot() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const snap = JSON.parse(raw);
    if (!snap || !Array.isArray(snap.players) || snap.players.length < 2) return null;
    return snap;
  } catch {
    return null;
  }
}

export default function App() {
  const [setupDraft, setSetupDraft] = useState(createInitialDraft);
  const [screen, setScreen] = useState('setup'); // 'setup' | 'game'
  const [game, setGame] = useState(null);
  const [muted, setMuted] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [showWinner, setShowWinner] = useState(false);
  const [savedMeta, setSavedMeta] = useState(null);

  // Ephemeral visual animation states
  const [pawnMotion, setPawnMotion] = useState(null); // { playerId, kind: 'hopping' | 'climbing' | 'sliding' }
  const [pulsedTile, setPulsedTile] = useState(null); // { tile, kind }
  const [activeFeature, setActiveFeature] = useState(null); // { kind: 'ladder' | 'snake', from }
  const [toast, setToast] = useState(null); // { message, variant }
  const toastTimerRef = useRef(null);

  const refreshSavedMeta = useCallback(() => {
    const snap = readSavedSnapshot();
    if (snap) {
      setSavedMeta(`${snap.players.length} Pemain • Papan ${snap.boardSize} Kotak • Giliran #${snap.turnNumber}`);
    } else {
      setSavedMeta(null);
    }
  }, []);

  useEffect(() => {
    refreshSavedMeta();
  }, [refreshSavedMeta]);

  const persistGame = useCallback((nextGame) => {
    if (!nextGame || nextGame.phase === 'WINNER') return;
    try {
      const snapshot = {
        boardSize: nextGame.boardSize,
        timerSeconds: nextGame.timerSeconds,
        spinMode: nextGame.spinMode,
        players: nextGame.players,
        turnNumber: nextGame.turnNumber,
        remainingTurnPool: nextGame.remainingTurnPool,
        logs: nextGame.logs,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearSave = useCallback(() => {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      // ignore
    }
    setSavedMeta(null);
  }, []);

  const showBoardToast = useCallback((message, variant = 'info') => {
    setToast({ message, variant });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const triggerPulseTile = useCallback((tile, kind = 'step') => {
    setPulsedTile({ tile, kind, ts: Date.now() });
    setTimeout(() => {
      setPulsedTile((cur) => (cur && cur.tile === tile ? null : cur));
    }, 680);
  }, []);

  // ==================== START / RESUME / RESTART ====================

  const handleStartGame = () => {
    SoundFX.click();
    resetUsed();

    const players = setupDraft.players.slice(0, setupDraft.playerCount).map((d, i) => ({
      id: `p_${i + 1}`,
      name: d.name.trim() || d.placeholder,
      avatar: AVATARS[d.avatarIndex],
      color: d.color,
      position: 1,
      stats: {
        turns: 0,
        correct: 0,
        wrong: 0,
        mathCorrect: 0,
        hardPicked: 0,
        laddersClimbed: 0,
        snakesBitten: 0,
      },
    }));

    const newGame = {
      boardSize: setupDraft.boardSize,
      timerSeconds: setupDraft.timerSeconds,
      spinMode: setupDraft.spinMode,
      players,
      turnNumber: 1,
      phase: 'SPIN',
      activePlayerIndex: null,
      selectedCategory: null,
      selectedWeight: null,
      currentQuestion: null,
      lastAnswerCorrect: null,
      remainingTurnPool: players.map((_, idx) => idx),
      logs: [`🎉 Permainan ULARZZ (${setupDraft.boardSize} kotak) dimulai dengan ${players.length} pemain!`],
      winnerId: null,
    };

    setGame(newGame);
    setShowWinner(false);
    setScreen('game');
    persistGame(newGame);
  };

  const handleResumeSaved = () => {
    const snap = readSavedSnapshot();
    if (!snap) return;
    SoundFX.click();
    setGame({
      ...snap,
      phase: 'SPIN',
      activePlayerIndex: null,
      selectedCategory: null,
      selectedWeight: null,
      currentQuestion: null,
      lastAnswerCorrect: null,
      winnerId: null,
    });
    setShowWinner(false);
    setScreen('game');
  };

  const handleDiscardSaved = () => {
    SoundFX.click();
    clearSave();
  };

  const handleRestartSamePlayers = () => {
    if (!game) return;
    resetUsed();
    const resetPlayers = game.players.map((p) => ({
      ...p,
      position: 1,
      stats: {
        turns: 0,
        correct: 0,
        wrong: 0,
        mathCorrect: 0,
        hardPicked: 0,
        laddersClimbed: 0,
        snakesBitten: 0,
      },
    }));

    const nextGame = {
      ...game,
      players: resetPlayers,
      turnNumber: 1,
      phase: 'SPIN',
      activePlayerIndex: null,
      selectedCategory: null,
      selectedWeight: null,
      currentQuestion: null,
      lastAnswerCorrect: null,
      remainingTurnPool: resetPlayers.map((_, idx) => idx),
      winnerId: null,
      logs: [`🔄 Ronde baru ULARZZ (${game.boardSize} kotak) dimulai!`],
    };

    setShowWinner(false);
    setGame(nextGame);
    persistGame(nextGame);
  };

  const handleBackToLobby = (discard = false) => {
    setShowWheel(false);
    setShowWinner(false);
    if (discard) clearSave();
    setScreen('setup');
    refreshSavedMeta();
  };

  // ==================== TURN SELECTION ====================

  const pickNextPlayerIndex = useCallback(() => {
    if (!game) return 0;
    if (game.spinMode === 'fair') {
      const pool =
        game.remainingTurnPool && game.remainingTurnPool.length > 0
          ? [...game.remainingTurnPool]
          : game.players.map((_, idx) => idx);
      const rIdx = Math.floor(Math.random() * pool.length);
      const chosen = pool.splice(rIdx, 1)[0];
      setGame((prev) => (prev ? { ...prev, remainingTurnPool: pool } : prev));
      return chosen;
    }
    return Math.floor(Math.random() * game.players.length);
  }, [game]);

  const handleFinishWheelSpin = (winnerIdx) => {
    setShowWheel(false);
    setGame((prev) => {
      if (!prev) return prev;
      const next = { ...prev, activePlayerIndex: winnerIdx, phase: 'CHOOSE_CATEGORY' };
      persistGame(next);
      return next;
    });
  };

  const handleQuickPick = () => {
    SoundFX.wheelWin();
    const chosenIdx = pickNextPlayerIndex();
    const chosen = game.players[chosenIdx];
    showBoardToast(`🎯 Giliran ${chosen.avatar} ${chosen.name}!`, 'info');
    setGame((prev) => {
      if (!prev) return prev;
      const next = { ...prev, activePlayerIndex: chosenIdx, phase: 'CHOOSE_CATEGORY' };
      persistGame(next);
      return next;
    });
  };

  // ==================== CATEGORY, WEIGHT & QUESTION ====================

  const handleSelectCategory = (category) => {
    SoundFX.click();
    setGame((prev) => (prev ? { ...prev, selectedCategory: category, phase: 'CHOOSE_WEIGHT' } : prev));
  };

  const handleSelectWeight = (weightKey) => {
    SoundFX.click();
    const q = getQuestion(game.selectedCategory, weightKey);
    setGame((prev) => {
      if (!prev) return prev;
      const players = prev.players.map((p, idx) =>
        idx === prev.activePlayerIndex && weightKey === 'hard'
          ? { ...p, stats: { ...p.stats, hardPicked: p.stats.hardPicked + 1 } }
          : p
      );
      return {
        ...prev,
        players,
        selectedWeight: weightKey,
        currentQuestion: q,
        lastAnswerCorrect: null,
        phase: 'QUESTION',
      };
    });
  };

  const handleAnswerResolved = useCallback((isCorrect) => {
    setGame((prev) => {
      if (!prev) return prev;
      const q = prev.currentQuestion;
      const players = prev.players.map((p, idx) => {
        if (idx !== prev.activePlayerIndex) return p;
        return {
          ...p,
          stats: {
            ...p.stats,
            turns: p.stats.turns + 1,
            correct: p.stats.correct + (isCorrect ? 1 : 0),
            wrong: p.stats.wrong + (isCorrect ? 0 : 1),
            mathCorrect: p.stats.mathCorrect + (isCorrect && q.category === 'math' ? 1 : 0),
          },
        };
      });
      return { ...prev, players, lastAnswerCorrect: isCorrect };
    });
  }, []);

  // ==================== BOARD MOVEMENT ANIMATION ====================

  const handleExecuteMovement = async (answeredCorrectOverride) => {
    if (!game) return;
    const activeIdx = game.activePlayerIndex;
    const player = game.players[activeIdx];
    const q = game.currentQuestion;
    const board = ULARZZ_BOARDS[game.boardSize];
    const steps = q.weight.steps;
    const isForward =
      typeof answeredCorrectOverride === 'boolean'
        ? answeredCorrectOverride
        : Boolean(game.lastAnswerCorrect);

    setGame((prev) => (prev ? { ...prev, phase: 'ANIMATING' } : prev));

    const startPos = player.position;
    const targetPos = isForward
      ? Math.min(board.size, startPos + steps)
      : Math.max(1, startPos - steps);

    const pathTiles = [];
    if (targetPos > startPos) {
      for (let t = startPos + 1; t <= targetPos; t++) pathTiles.push(t);
    } else if (targetPos < startPos) {
      for (let t = startPos - 1; t >= targetPos; t--) pathTiles.push(t);
    }

    let currentPos = startPos;
    let logMsg = '';

    if (pathTiles.length === 0 && !isForward) {
      showBoardToast(`😅 ${player.avatar} ${player.name} tetap aman di ${tileToRupiah(1)}!`, 'info');
      logMsg = `${player.avatar} ${player.name} salah (−${formatRupiah(tileToAmount(steps))}), tetap di ${tileToRupiah(1)}.`;
      await sleep(750);
    } else {
      const deltaRp = formatRupiah(tileToAmount(steps));
      showBoardToast(
        isForward
          ? `🚀 ${player.avatar} ${player.name} maju +${steps} (+${deltaRp})!`
          : `⏪ ${player.avatar} ${player.name} mundur −${steps} (−${deltaRp})!`,
        isForward ? 'good' : 'bad'
      );

      for (let i = 0; i < pathTiles.length; i++) {
        const nextTile = pathTiles[i];
        currentPos = nextTile;
        setPawnMotion({ playerId: player.id, kind: 'hopping' });
        setGame((prev) => {
          if (!prev) return prev;
          const players = prev.players.map((p, idx) =>
            idx === activeIdx ? { ...p, position: nextTile } : p
          );
          return { ...prev, players };
        });
        triggerPulseTile(nextTile, 'step');

        if (isForward) SoundFX.hopForward(i);
        else SoundFX.hopBackward(i);

        await sleep(270);
        setPawnMotion(null);
        await sleep(45);
      }

      logMsg = isForward
        ? `${player.avatar} ${player.name} benar (+${deltaRp}) → ${tileToRupiah(currentPos)}`
        : `${player.avatar} ${player.name} salah (−${deltaRp}) → ${tileToRupiah(currentPos)}`;
    }

    // Check Ladder or Snake
    const ladder = board.ladders.find((l) => l.from === currentPos);
    const snake = board.snakes.find((s) => s.from === currentPos);
    let climbedLadder = false;
    let bittenSnake = false;

    if (ladder) {
      climbedLadder = true;
      showBoardToast(
        `🪜 YEAY! ${player.name} naik tangga ${tileToRupiah(ladder.from)} → ${tileToRupiah(ladder.to)}!`,
        'ladder'
      );
      Confetti.burst(55, 0.4);
      setActiveFeature({ kind: 'ladder', from: ladder.from });
      triggerPulseTile(ladder.from, 'ladder');
      await sleep(320);

      SoundFX.ladderClimb();
      setPawnMotion({ playerId: player.id, kind: 'climbing' });
      currentPos = ladder.to;
      setGame((prev) => {
        if (!prev) return prev;
        const players = prev.players.map((p, idx) =>
          idx === activeIdx
            ? {
                ...p,
                position: ladder.to,
                stats: { ...p.stats, laddersClimbed: p.stats.laddersClimbed + 1 },
              }
            : p
        );
        return { ...prev, players };
      });
      await sleep(900);
      setPawnMotion(null);
      setActiveFeature(null);
      triggerPulseTile(ladder.to, 'ladder');
      logMsg += ` → 🪜 Naik ke ${tileToRupiah(ladder.to)}!`;
    } else if (snake) {
      bittenSnake = true;
      showBoardToast(
        `🐍 WADUH! ${player.name} kena ular ${tileToRupiah(snake.from)} → ${tileToRupiah(snake.to)}!`,
        'snake'
      );
      setActiveFeature({ kind: 'snake', from: snake.from });
      triggerPulseTile(snake.from, 'snake');
      await sleep(320);

      SoundFX.snakeSlide();
      setPawnMotion({ playerId: player.id, kind: 'sliding' });
      currentPos = snake.to;
      setGame((prev) => {
        if (!prev) return prev;
        const players = prev.players.map((p, idx) =>
          idx === activeIdx
            ? {
                ...p,
                position: snake.to,
                stats: { ...p.stats, snakesBitten: p.stats.snakesBitten + 1 },
              }
            : p
        );
        return { ...prev, players };
      });
      await sleep(900);
      setPawnMotion(null);
      setActiveFeature(null);
      triggerPulseTile(snake.to, 'snake');
      logMsg += ` → 🐍 Turun ke ${tileToRupiah(snake.to)}!`;
    }

    // Check win condition
    if (currentPos >= board.size) {
      const winLog = `🏆 ${player.avatar} ${player.name} FINISH (${tileToRupiah(currentPos)}) & MENJADI JUARA ULARZZ!`;
      clearSave();
      setGame((prev) => {
        if (!prev) return prev;
        const nextLogs = [winLog, logMsg, ...prev.logs].slice(0, 30);
        return { ...prev, phase: 'WINNER', winnerId: player.id, logs: nextLogs };
      });
      await sleep(450);
      SoundFX.victory();
      Confetti.celebration();
      setShowWinner(true);
      return;
    }

    // Advance to next turn
    setGame((prev) => {
      if (!prev) return prev;
      const nextLogs = [logMsg, ...prev.logs].slice(0, 30);
      const next = {
        ...prev,
        turnNumber: prev.turnNumber + 1,
        phase: 'SPIN',
        selectedCategory: null,
        selectedWeight: null,
        currentQuestion: null,
        lastAnswerCorrect: null,
        logs: nextLogs,
      };
      persistGame(next);
      return next;
    });
  };

  // ==================== RENDER ====================

  const boardConfig = game ? ULARZZ_BOARDS[game.boardSize] : null;
  const activePlayer =
    game && game.activePlayerIndex !== null ? game.players[game.activePlayerIndex] : null;

  return (
    <>
      <div className="bg-ambient" aria-hidden="true">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>

      <canvas id="confetti-canvas" aria-hidden="true" />

      {screen === 'setup' && (
        <SetupScreen
          setupDraft={setupDraft}
          setSetupDraft={setSetupDraft}
          savedMeta={savedMeta}
          onResumeSaved={handleResumeSaved}
          onDiscardSaved={handleDiscardSaved}
          onStartGame={handleStartGame}
          onOpenRules={() => {
            SoundFX.click();
            setShowRules(true);
          }}
        />
      )}

      {screen === 'game' && game && boardConfig && (
        <div className="screen screen-active">
          <header className="topbar">
            <div className="topbar-left">
              <div className="brand-mini">
                <span>🐍</span>
                <strong>
                  ULAR<span>ZZ</span>
                </strong>
              </div>
              <span className="meta-badge">{boardConfig.label}</span>
              <span className="meta-badge">Giliran #{game.turnNumber}</span>
              <span className="meta-badge">⚛️ React</span>
            </div>
            <div className="topbar-right">
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                title="Suara On/Off"
                onClick={() => setMuted(SoundFX.toggleMute())}
              >
                {muted ? '🔇 Bisu' : '🔊 Suara'}
              </button>
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                onClick={() => {
                  SoundFX.click();
                  setShowRules(true);
                }}
              >
                📖 Aturan
              </button>
              <button
                className="btn btn-ghost btn-sm"
                type="button"
                onClick={() => {
                  SoundFX.click();
                  handleBackToLobby(false);
                }}
              >
                🏠 Menu
              </button>
            </div>
          </header>

          <main className="arena-layout">
            <Board
              boardConfig={boardConfig}
              players={game.players}
              activePlayerId={activePlayer?.id || null}
              pawnMotion={pawnMotion}
              pulsedTile={pulsedTile}
              activeFeature={activeFeature}
              toast={toast}
            />

            <aside className="sidebar">
              {/* Action Panel */}
              <section className="card action-panel">
                {game.phase === 'SPIN' && (
                  <div className="phase-block phase-spin">
                    <span className="phase-tag">LANGKAH 1 • PILIH PEMAIN</span>
                    <h3>Siapa giliran berikutnya?</h3>
                    <p className="phase-desc">
                      {game.spinMode === 'fair'
                        ? `Mode Adil • Sisa ${game.remainingTurnPool.length || game.players.length} pemain di ronde ini`
                        : 'Mode Acak Bebas • Siapa saja bisa terpilih!'}
                    </p>
                    <button
                      className="btn btn-primary btn-lg btn-block"
                      type="button"
                      onClick={() => {
                        SoundFX.click();
                        setShowWheel(true);
                      }}
                    >
                      🎡 SPIN THE WHEEL!
                    </button>
                    <button className="btn btn-ghost btn-sm btn-block" type="button" onClick={handleQuickPick}>
                      ⚡ Acak Cepat (Tanpa Roda)
                    </button>
                  </div>
                )}

                {game.phase === 'CHOOSE_CATEGORY' && activePlayer && (
                  <div className="phase-block">
                    <span className="phase-tag">LANGKAH 2 • PILIH KATEGORI</span>
                    <div className="active-player-banner" style={{ '--p-color': activePlayer.color }}>
                      <span className="banner-avatar">{activePlayer.avatar}</span>
                      <div>
                        <small>Giliran Sekarang</small>
                        <strong>{activePlayer.name}</strong>
                      </div>
                      <span className="banner-pos">{tileToRupiah(activePlayer.position)}</span>
                    </div>
                    <p className="phase-desc">Pilih jenis pertanyaan yang mau kamu jawab:</p>
                    <div className="choice-stack">
                      <button
                        className="big-choice-btn choice-general"
                        type="button"
                        onClick={() => handleSelectCategory('general')}
                      >
                        <span className="big-choice-icon">🌍</span>
                        <div>
                          <strong>Pertanyaan Umum</strong>
                          <small>Pengetahuan seru untuk semua umur</small>
                        </div>
                      </button>
                      <button
                        className="big-choice-btn choice-math"
                        type="button"
                        onClick={() => handleSelectCategory('math')}
                      >
                        <span className="big-choice-icon">🔢</span>
                        <div>
                          <strong>Matematika</strong>
                          <small>Penjumlahan &amp; pengurangan &lt; 100</small>
                        </div>
                      </button>
                    </div>
                  </div>
                )}

                {game.phase === 'CHOOSE_WEIGHT' && activePlayer && (
                  <div className="phase-block">
                    <span className="phase-tag">LANGKAH 3 • PILIH BOBOT SOAL</span>
                    <div className="active-player-banner" style={{ '--p-color': activePlayer.color }}>
                      <span className="banner-avatar">{activePlayer.avatar}</span>
                      <div>
                        <small>
                          {game.selectedCategory === 'math' ? '🔢 Matematika (< 100)' : '🌍 Pertanyaan Umum'}
                        </small>
                        <strong>{activePlayer.name}</strong>
                      </div>
                      <span className="banner-pos">{tileToRupiah(activePlayer.position)}</span>
                    </div>
                    <p className="phase-desc">
                      Makin tinggi bobot, makin jauh maju — tapi kalau salah mundurnya juga jauh!
                    </p>
                    <div className="weight-stack">
                      <button
                        className="weight-choice-btn weight-btn-easy"
                        type="button"
                        onClick={() => handleSelectWeight('easy')}
                      >
                        <span className="w-badge">🟢 MUDAH</span>
                        <span className="w-steps">
                          Benar <b>+Rp2.000</b> • Salah <b>−Rp2.000</b>
                        </span>
                      </button>
                      <button
                        className="weight-choice-btn weight-btn-medium"
                        type="button"
                        onClick={() => handleSelectWeight('medium')}
                      >
                        <span className="w-badge">🟡 SEDANG</span>
                        <span className="w-steps">
                          Benar <b>+Rp4.000</b> • Salah <b>−Rp4.000</b>
                        </span>
                      </button>
                      <button
                        className="weight-choice-btn weight-btn-hard"
                        type="button"
                        onClick={() => handleSelectWeight('hard')}
                      >
                        <span className="w-badge">🔴 SULIT</span>
                        <span className="w-steps">
                          Benar <b>+Rp6.000</b> • Salah <b>−Rp6.000</b>
                        </span>
                      </button>
                    </div>
                    <button
                      className="btn btn-ghost btn-sm btn-block"
                      type="button"
                      onClick={() => {
                        SoundFX.click();
                        setGame((prev) => (prev ? { ...prev, phase: 'CHOOSE_CATEGORY' } : prev));
                      }}
                    >
                      ← Ganti Kategori
                    </button>
                  </div>
                )}

                {game.phase === 'ANIMATING' && activePlayer && (
                  <div className="phase-block phase-animating">
                    <span className="phase-tag">PERGERAKAN BIDAK</span>
                    <div className="active-player-banner" style={{ '--p-color': activePlayer.color }}>
                      <span className="banner-avatar">{activePlayer.avatar}</span>
                      <div>
                        <small>Sedang melangkah...</small>
                        <strong>{activePlayer.name}</strong>
                      </div>
                    </div>
                    <p className="phase-desc">Perhatikan papan! Hati-hati ular &amp; cari tangga! 🪜🐍</p>
                  </div>
                )}

                {game.phase === 'WINNER' && (
                  <div className="phase-block phase-win">
                    <span className="phase-tag">🏆 PERMAINAN SELESAI</span>
                    <h3>
                      {(game.players.find((p) => p.id === game.winnerId) || game.players[0]).avatar}{' '}
                      {(game.players.find((p) => p.id === game.winnerId) || game.players[0]).name} Menang!
                    </h3>
                    <button
                      className="btn btn-primary btn-block"
                      type="button"
                      onClick={() => setShowWinner(true)}
                    >
                      👑 Lihat Podium Juara
                    </button>
                  </div>
                )}
              </section>

              <Leaderboard
                players={game.players}
                boardSize={game.boardSize}
                activePlayerIndex={game.activePlayerIndex}
              />

              <section className="card log-panel">
                <h3>📜 Catatan Seru</h3>
                <ul className="event-log">
                  {game.logs.slice(0, 8).map((entry, idx) => (
                    <li key={idx}>{entry}</li>
                  ))}
                </ul>
              </section>
            </aside>
          </main>
        </div>
      )}

      {/* Modals */}
      <SpinWheelModal
        isOpen={showWheel && Boolean(game)}
        players={game?.players || []}
        pickTargetIndex={pickNextPlayerIndex}
        onFinishSpin={handleFinishWheelSpin}
      />

      <QuestionModal
        isOpen={Boolean(game && game.phase === 'QUESTION')}
        player={activePlayer}
        question={game?.currentQuestion}
        timerSeconds={game?.timerSeconds || 0}
        onAnswerResolved={handleAnswerResolved}
        onMovePawn={handleExecuteMovement}
      />

      <WinnerModal
        isOpen={showWinner && Boolean(game)}
        players={game?.players || []}
        boardSize={game?.boardSize || 64}
        onPlayAgainSame={handleRestartSamePlayers}
        onBackToSetup={() => handleBackToLobby(true)}
      />

      <RulesModal isOpen={showRules} onClose={() => setShowRules(false)} />
    </>
  );
}
