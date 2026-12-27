import React, { useState, useEffect, useCallback, useRef } from 'react';
import { io } from 'socket.io-client';
import { ULARZZ_BOARDS } from './data/boards';
import { getQuestion, resetUsed } from './data/questions';
import { SoundFX } from './utils/audio';
import { Confetti } from './utils/confetti';
import { formatRupiah, tileToAmount, tileToRupiah } from './utils/format';

import SetupScreen, { TOKEN_COLORS } from './components/SetupScreen';
import Board from './components/Board';
import Leaderboard from './components/Leaderboard';
import SpinWheelModal from './components/SpinWheelModal';
import QuestionModal from './components/QuestionModal';
import WinnerModal from './components/WinnerModal';
import RulesModal from './components/RulesModal';
import QrCodeModal from './components/QrCodeModal';
import PlayerClientView from './components/PlayerClientView';
import {
  IconBoardMark,
  IconBook,
  IconHome,
  IconMenu,
  IconMoon,
  IconQrCode,
  IconShuffle,
  IconSoundOff,
  IconSoundOn,
  IconSun,
  IconWheel,
  getInitials,
} from './components/Icons';

const SAVE_KEY = 'ularzz_react_save_v2';
const THEME_KEY = 'ularzz_theme_v1';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function createInitialDraft() {
  return {
    playerCount: 4,
    boardSize: 100,
    timerSeconds: 30,
    spinMode: 'fair',
    players: Array.from({ length: 10 }, (_, i) => ({
      name: '',
      colorIndex: i % TOKEN_COLORS.length,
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

function readInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore
  }
  return 'light';
}

function isHostRoute() {
  return window.location.pathname.startsWith('/host');
}

export default function App() {
  const [setupDraft, setSetupDraft] = useState(createInitialDraft);
  const [setupError, setSetupError] = useState('');
  const [screen, setScreen] = useState('setup');
  const [game, setGame] = useState(null);
  const [theme, setTheme] = useState(readInitialTheme);
  const [muted, setMuted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showRules, setShowRules] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [showWheel, setShowWheel] = useState(false);
  const [showWinner, setShowWinner] = useState(false);
  const [savedMeta, setSavedMeta] = useState(null);

  // Live LAN state (Socket.IO + Express, auto-enabled only when served by server/liveServer.mjs)
  const [liveInfo, setLiveInfo] = useState(null);
  const [clientRole, setClientRole] = useState(() => (isHostRoute() ? 'host' : 'player'));
  const [roomData, setRoomData] = useState(null);
  const [connectionState, setConnectionState] = useState('closed');
  const [remoteAnswerCommand, setRemoteAnswerCommand] = useState(null);
  const socketRef = useRef(null);

  const [pawnMotion, setPawnMotion] = useState(null);
  const [pulsedTile, setPulsedTile] = useState(null);
  const [activeFeature, setActiveFeature] = useState(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const gameRef = useRef(null);
  const clientRoleRef = useRef(clientRole);

  gameRef.current = game;
  clientRoleRef.current = clientRole;

  // Probe local Live LAN server on mount (silently stays offline on GitHub Pages)
  useEffect(() => {
    let active = true;
    fetch('/api/live/info', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && data.liveAvailable) {
          setLiveInfo(data);
        }
      })
      .catch(() => {
        // Static hosting (GitHub Pages) or offline mode: no live server
      });
    return () => {
      active = false;
    };
  }, []);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Escape closes mobile nav menu
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const refreshSavedMeta = useCallback(() => {
    const snap = readSavedSnapshot();
    if (snap) {
      setSavedMeta(`${snap.players.length} Pemain, Papan ${snap.boardSize} Kotak, Giliran #${snap.turnNumber}`);
    } else {
      setSavedMeta(null);
    }
  }, []);

  useEffect(() => {
    refreshSavedMeta();
  }, [refreshSavedMeta]);

  const toggleTheme = () => {
    SoundFX.click();
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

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
      // ignore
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
    const remoteList = liveInfo?.liveAvailable ? roomData?.remotePlayers || [] : [];
    const remoteCount = remoteList.length;
    const maxLocal = Math.max(0, 10 - remoteCount);
    const minLocal = Math.max(0, 2 - remoteCount);
    const localCount = Math.min(maxLocal, Math.max(minLocal, setupDraft.playerCount));

    const activeLocalDrafts = setupDraft.players.slice(0, localCount);
    const combinedEntries = [
      ...remoteList.map((rp) => ({
        id: rp.id,
        name: rp.name.trim(),
        color: TOKEN_COLORS[rp.colorIndex % TOKEN_COLORS.length].hex,
        isRemote: true,
      })),
      ...activeLocalDrafts.map((d, i) => ({
        id: `p_${i + 1}`,
        name: d.name.trim() || `Pemain ${remoteCount + i + 1}`,
        color: TOKEN_COLORS[d.colorIndex % TOKEN_COLORS.length].hex,
        isRemote: false,
      })),
    ];

    if (combinedEntries.length < 2) {
      setSetupError('Minimal diperlukan 2 pemain untuk memulai permainan.');
      return;
    }

    const lowerSet = new Set();
    for (const entry of combinedEntries) {
      const key = entry.name.toLowerCase();
      if (lowerSet.has(key)) {
        setSetupError(`Nama "${entry.name}" dipakai lebih dari satu pemain. Bedakan nama panggilan agar mudah dibaca.`);
        return;
      }
      lowerSet.add(key);
    }

    setSetupError('');
    SoundFX.click();
    resetUsed();

    const players = combinedEntries.map((entry) => ({
      id: entry.id,
      name: entry.name,
      color: entry.color,
      isRemote: entry.isRemote,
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
      lastSelectedIdx: null,
      timerEndsAt: null,
      remainingTurnPool: players.map((_, idx) => idx),
      logs: [],
      winnerId: null,
    };

    setGame(newGame);
    setShowWinner(false);
    setMobileMenuOpen(false);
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
    setMobileMenuOpen(false);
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
      logs: [],
    };

    setShowWinner(false);
    setGame(nextGame);
    persistGame(nextGame);
  };

  const handleBackToLobby = (discard = false) => {
    setShowWheel(false);
    setShowWinner(false);
    setMobileMenuOpen(false);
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
    showBoardToast(`Giliran ${chosen.name}`, 'info');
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

  const handleSelectWeight = useCallback((weightKey) => {
    SoundFX.click();
    setGame((prev) => {
      if (!prev) return prev;
      const q = getQuestion(prev.selectedCategory, weightKey);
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
        lastSelectedIdx: null,
        timerEndsAt: prev.timerSeconds > 0 ? Date.now() + prev.timerSeconds * 1000 : null,
        phase: 'QUESTION',
      };
    });
  }, []);

  const handleAnswerResolved = useCallback((isCorrect, selectedIdx = null) => {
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
      return {
        ...prev,
        players,
        lastAnswerCorrect: isCorrect,
        lastSelectedIdx: selectedIdx,
        timerEndsAt: null,
      };
    });
  }, []);

  // Connect Socket.IO whenever Live LAN server is available
  useEffect(() => {
    if (!liveInfo?.liveAvailable) return;
    const sock = io({
      transports: ['websocket', 'polling'],
      reconnection: true,
    });
    socketRef.current = sock;

    sock.on('connect', () => {
      setConnectionState('open');
      if (clientRoleRef.current === 'host') {
        sock.emit('host:register');
      }
    });

    sock.on('disconnect', () => {
      setConnectionState('reconnecting');
    });

    sock.on('room:update', (data) => {
      setRoomData(data);
    });

    sock.on('host:player_action', (act) => {
      if (clientRoleRef.current !== 'host') return;
      const cur = gameRef.current;
      if (!cur) return;
      const active = cur.activePlayerIndex !== null ? cur.players[cur.activePlayerIndex] : null;
      if (!active || active.id !== act.playerId) return;

      if (act.action === 'SELECT_CATEGORY' && cur.phase === 'CHOOSE_CATEGORY') {
        SoundFX.click();
        setGame((prev) => (prev ? { ...prev, selectedCategory: act.payload, phase: 'CHOOSE_WEIGHT' } : prev));
      } else if (act.action === 'BACK_CATEGORY' && cur.phase === 'CHOOSE_WEIGHT') {
        SoundFX.click();
        setGame((prev) => (prev ? { ...prev, phase: 'CHOOSE_CATEGORY' } : prev));
      } else if (act.action === 'SELECT_WEIGHT' && cur.phase === 'CHOOSE_WEIGHT') {
        handleSelectWeight(act.payload);
      } else if (act.action === 'ANSWER' && cur.phase === 'QUESTION') {
        setRemoteAnswerCommand({ id: act.id, idx: act.payload });
      }
    });

    return () => {
      sock.disconnect();
      socketRef.current = null;
      setConnectionState('closed');
    };
  }, [liveInfo, handleSelectWeight]);

  // Register as host whenever clientRole switches to host
  useEffect(() => {
    if (liveInfo?.liveAvailable && clientRole === 'host' && socketRef.current?.connected) {
      socketRef.current.emit('host:register');
    }
  }, [liveInfo, clientRole, connectionState]);

  // Push authoritative Host state via Socket.IO whenever screen/game/toast changes
  useEffect(() => {
    if (!liveInfo?.liveAvailable || clientRole !== 'host' || !socketRef.current) return;
    const payload = {
      screen,
      boardSize: game ? game.boardSize : setupDraft.boardSize,
      phase: game ? game.phase : 'SPIN',
      turnNumber: game ? game.turnNumber : 1,
      players: game ? game.players : [],
      activePlayerIndex: game ? game.activePlayerIndex : null,
      selectedCategory: game ? game.selectedCategory : null,
      selectedWeight: game ? game.selectedWeight : null,
      currentQuestion: game ? game.currentQuestion : null,
      lastAnswerCorrect: game ? game.lastAnswerCorrect : null,
      lastSelectedIdx: game ? game.lastSelectedIdx : null,
      timerSeconds: game ? game.timerSeconds : setupDraft.timerSeconds,
      timerEndsAt: game ? game.timerEndsAt : null,
      logs: game ? game.logs : [],
      winnerId: game ? game.winnerId : null,
      toastMessage: toast ? toast.message : null,
    };

    socketRef.current.emit('host:state', payload);
  }, [liveInfo, clientRole, screen, game, toast, setupDraft.boardSize, setupDraft.timerSeconds, connectionState]);

  const handleRemoveRemotePlayer = (playerId) => {
    SoundFX.click();
    if (socketRef.current) {
      socketRef.current.emit('host:remove_player', { playerId });
    }
  };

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
    const deltaRp = formatRupiah(tileToAmount(steps));

    if (pathTiles.length === 0 && !isForward) {
      showBoardToast(`${player.name} tetap di ${tileToRupiah(1)}.`, 'info');
      logMsg = `${player.name} salah (-${deltaRp}), tetap di ${tileToRupiah(1)}.`;
      await sleep(750);
    } else {
      showBoardToast(
        isForward
          ? `${player.name} maju +${steps} (+${deltaRp})`
          : `${player.name} mundur -${steps} (-${deltaRp})`,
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
        ? `${player.name} benar (+${deltaRp}) ke ${tileToRupiah(currentPos)}`
        : `${player.name} salah (-${deltaRp}) ke ${tileToRupiah(currentPos)}`;
    }

    const ladder = board.ladders.find((l) => l.from === currentPos);
    const snake = board.snakes.find((s) => s.from === currentPos);

    if (ladder) {
      showBoardToast(
        `Naik tangga: ${player.name} dari ${tileToRupiah(ladder.from)} ke ${tileToRupiah(ladder.to)}`,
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
      logMsg += `, naik tangga ke ${tileToRupiah(ladder.to)}.`;
    } else if (snake) {
      showBoardToast(
        `Kena ular: ${player.name} turun dari ${tileToRupiah(snake.from)} ke ${tileToRupiah(snake.to)}`,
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
      logMsg += `, turun ular ke ${tileToRupiah(snake.to)}.`;
    }

    if (currentPos >= board.size) {
      const winLog = `${player.name} mencapai FINISH (${tileToRupiah(currentPos)}) dan menang.`;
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

  if (liveInfo?.liveAvailable && clientRole === 'player') {
    return (
      <>
        <canvas id="confetti-canvas" aria-hidden="true" />
        <PlayerClientView
          socket={socketRef.current}
          roomData={roomData}
          connectionState={connectionState}
          theme={theme}
          onToggleTheme={toggleTheme}
          onSwitchToHost={() => {
            SoundFX.click();
            window.history.replaceState({}, '', '/host');
            setClientRole('host');
          }}
        />
      </>
    );
  }

  return (
    <>
      <canvas id="confetti-canvas" aria-hidden="true" />

      {screen === 'setup' && (
        <SetupScreen
          setupDraft={setupDraft}
          setSetupDraft={setSetupDraft}
          setupError={setupError}
          setSetupError={setSetupError}
          savedMeta={savedMeta}
          theme={theme}
          liveInfo={liveInfo}
          remotePlayers={roomData?.remotePlayers || []}
          onOpenQr={() => {
            SoundFX.click();
            setShowQr(true);
          }}
          onRemoveRemotePlayer={handleRemoveRemotePlayer}
          onSwitchToPlayerView={() => {
            SoundFX.click();
            window.history.replaceState({}, '', '/');
            setClientRole('player');
          }}
          onToggleTheme={toggleTheme}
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
        <div className="page-shell arena-shell">
          <header className="topbar">
            <div className="topbar-left">
              <div className="brand-lockup">
                <IconBoardMark />
                <h1 className="brand-wordmark brand-h1">ULARZZ</h1>
              </div>
              <span className="status-chip">{boardConfig.label}</span>
              <span className="status-chip">Giliran #{game.turnNumber}</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm mobile-menu-trigger"
              aria-expanded={mobileMenuOpen}
              aria-controls="arena-nav-actions"
              onClick={() => {
                SoundFX.click();
                setMobileMenuOpen((v) => !v);
              }}
            >
              <IconMenu />
              <span>Menu</span>
            </button>

            <nav
              id="arena-nav-actions"
              className={`topbar-right${mobileMenuOpen ? ' topbar-right-open' : ''}`}
              aria-label="Kontrol permainan"
            >
              {liveInfo?.liveAvailable && (
                <button
                  className="btn btn-forest btn-sm"
                  type="button"
                  onClick={() => {
                    SoundFX.click();
                    setMobileMenuOpen(false);
                    setShowQr(true);
                  }}
                >
                  <IconQrCode />
                  <span>QR Code</span>
                </button>
              )}
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Ganti ke tema terang' : 'Ganti ke tema gelap'}
              >
                {theme === 'dark' ? <IconSun /> : <IconMoon />}
                <span>{theme === 'dark' ? 'Terang' : 'Gelap'}</span>
              </button>
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                aria-pressed={muted}
                onClick={() => setMuted(SoundFX.toggleMute())}
              >
                {muted ? <IconSoundOff /> : <IconSoundOn />}
                <span>{muted ? 'Bisu' : 'Suara'}</span>
              </button>
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={() => {
                  SoundFX.click();
                  setMobileMenuOpen(false);
                  setShowRules(true);
                }}
              >
                <IconBook />
                <span>Aturan</span>
              </button>
              <button
                className="btn btn-secondary btn-sm"
                type="button"
                onClick={() => {
                  SoundFX.click();
                  handleBackToLobby(false);
                }}
              >
                <IconHome />
                <span>Lobby</span>
              </button>
            </nav>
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

            <aside className="sidebar" aria-label="Panel giliran dan skor">
              <section className="panel action-panel" aria-live="polite">
                {game.phase === 'SPIN' && (
                  <div className="phase-block phase-spin">
                    <h2 className="panel-heading">Tentukan Giliran</h2>
                    <p className="phase-desc">
                      {game.spinMode === 'fair'
                        ? `Mode Semua Kebagian: sisa ${game.remainingTurnPool.length || game.players.length} pemain di ronde ini.`
                        : 'Mode Acak Bebas: semua pemain berpeluang terpilih.'}
                    </p>
                    <button
                      className="btn btn-primary btn-lg btn-block"
                      type="button"
                      onClick={() => {
                        SoundFX.click();
                        setShowWheel(true);
                      }}
                    >
                      <IconWheel />
                      <span>SPIN THE WHEEL!</span>
                    </button>
                    <button
                      className="btn btn-secondary btn-sm btn-block"
                      type="button"
                      onClick={handleQuickPick}
                    >
                      <IconShuffle />
                      <span>Acak Cepat Tanpa Roda</span>
                    </button>
                  </div>
                )}

                {game.phase === 'CHOOSE_CATEGORY' && activePlayer && (
                  <div className="phase-block">
                    <h2 className="panel-heading">Pilih Kategori Soal</h2>
                    <div className="active-player-banner">
                      <span className="token-disc-md" style={{ backgroundColor: activePlayer.color }}>
                        {getInitials(activePlayer.name)}
                      </span>
                      <div>
                        <small>Giliran Sekarang</small>
                        <strong>{activePlayer.name}</strong>
                      </div>
                      <span className="banner-pos">{tileToRupiah(activePlayer.position)}</span>
                    </div>
                    <div className="choice-stack">
                      <button
                        className="choice-btn choice-general"
                        type="button"
                        onClick={() => handleSelectCategory('general')}
                      >
                        <strong>Pertanyaan Umum</strong>
                        <small>Pengetahuan ringan untuk semua umur</small>
                      </button>
                      <button
                        className="choice-btn choice-math"
                        type="button"
                        onClick={() => handleSelectCategory('math')}
                      >
                        <strong>Matematika</strong>
                        <small>Penjumlahan dan pengurangan di bawah 100</small>
                      </button>
                    </div>
                  </div>
                )}

                {game.phase === 'CHOOSE_WEIGHT' && activePlayer && (
                  <div className="phase-block">
                    <h2 className="panel-heading">Pilih Bobot Nilai</h2>
                    <div className="active-player-banner">
                      <span className="token-disc-md" style={{ backgroundColor: activePlayer.color }}>
                        {getInitials(activePlayer.name)}
                      </span>
                      <div>
                        <small>
                          {game.selectedCategory === 'math' ? 'Matematika (< 100)' : 'Pertanyaan Umum'}
                        </small>
                        <strong>{activePlayer.name}</strong>
                      </div>
                      <span className="banner-pos">{tileToRupiah(activePlayer.position)}</span>
                    </div>
                    <p className="phase-desc">
                      Jawaban benar menambah nilai, jawaban salah mengurangi nilai sesuai bobot.
                    </p>
                    <div className="weight-stack">
                      <button
                        className="weight-choice-btn weight-btn-easy"
                        type="button"
                        onClick={() => handleSelectWeight('easy')}
                      >
                        <span className="w-badge">Mudah</span>
                        <span className="w-steps">Benar +Rp2.000 / Salah -Rp2.000</span>
                      </button>
                      <button
                        className="weight-choice-btn weight-btn-medium"
                        type="button"
                        onClick={() => handleSelectWeight('medium')}
                      >
                        <span className="w-badge">Sedang</span>
                        <span className="w-steps">Benar +Rp4.000 / Salah -Rp4.000</span>
                      </button>
                      <button
                        className="weight-choice-btn weight-btn-hard"
                        type="button"
                        onClick={() => handleSelectWeight('hard')}
                      >
                        <span className="w-badge">Sulit</span>
                        <span className="w-steps">Benar +Rp6.000 / Salah -Rp6.000</span>
                      </button>
                    </div>
                    <button
                      className="btn btn-secondary btn-sm btn-block"
                      type="button"
                      onClick={() => {
                        SoundFX.click();
                        setGame((prev) => (prev ? { ...prev, phase: 'CHOOSE_CATEGORY' } : prev));
                      }}
                    >
                      Ganti Kategori
                    </button>
                  </div>
                )}

                {game.phase === 'ANIMATING' && activePlayer && (
                  <div className="phase-block phase-animating">
                    <h2 className="panel-heading">Bidak Bergerak</h2>
                    <div className="active-player-banner">
                      <span className="token-disc-md" style={{ backgroundColor: activePlayer.color }}>
                        {getInitials(activePlayer.name)}
                      </span>
                      <div>
                        <small>Sedang melangkah di papan</small>
                        <strong>{activePlayer.name}</strong>
                      </div>
                    </div>
                  </div>
                )}

                {game.phase === 'WINNER' && (
                  <div className="phase-block phase-win">
                    <h2 className="panel-heading">Permainan Selesai</h2>
                    <p className="phase-desc">
                      {(game.players.find((p) => p.id === game.winnerId) || game.players[0]).name} memenangkan ronde ini.
                    </p>
                    <button
                      className="btn btn-primary btn-block"
                      type="button"
                      onClick={() => setShowWinner(true)}
                    >
                      Lihat Podium Juara
                    </button>
                  </div>
                )}
              </section>

              <Leaderboard
                players={game.players}
                boardSize={game.boardSize}
                activePlayerIndex={game.activePlayerIndex}
              />

              <section className="panel log-panel" aria-labelledby="heading-log">
                <h2 id="heading-log" className="panel-heading">
                  Riwayat Giliran
                </h2>
                {game.logs.length === 0 ? (
                  <p className="log-empty">
                    Belum ada giliran. Klik SPIN THE WHEEL! di atas untuk memulai ronde pertama.
                  </p>
                ) : (
                  <ul className="event-log">
                    {game.logs.slice(0, 8).map((entry, idx) => (
                      <li key={idx}>{entry}</li>
                    ))}
                  </ul>
                )}
              </section>
            </aside>
          </main>
        </div>
      )}

      <SpinWheelModal
        isOpen={showWheel && Boolean(game)}
        players={game?.players || []}
        pickTargetIndex={pickNextPlayerIndex}
        onFinishSpin={handleFinishWheelSpin}
        onClose={() => {
          SoundFX.click();
          setShowWheel(false);
        }}
      />

      <QuestionModal
        isOpen={Boolean(game && game.phase === 'QUESTION')}
        player={activePlayer}
        question={game?.currentQuestion}
        timerSeconds={game?.timerSeconds || 0}
        remoteAnswerCommand={remoteAnswerCommand}
        onAnswerResolved={handleAnswerResolved}
        onMovePawn={handleExecuteMovement}
      />

      <WinnerModal
        isOpen={showWinner && Boolean(game)}
        players={game?.players || []}
        boardSize={game?.boardSize || 100}
        onPlayAgainSame={handleRestartSamePlayers}
        onBackToSetup={() => handleBackToLobby(true)}
        onClose={() => {
          SoundFX.click();
          setShowWinner(false);
        }}
      />

      <RulesModal isOpen={showRules} onClose={() => setShowRules(false)} />

      <QrCodeModal isOpen={showQr} liveInfo={liveInfo} onClose={() => setShowQr(false)} />
    </>
  );
}
