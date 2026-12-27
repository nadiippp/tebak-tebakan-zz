import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SoundFX } from '../utils/audio';
import { Confetti } from '../utils/confetti';
import { IconClose, IconPause, IconPlay, getInitials } from './Icons';

// Atur durasi & kecepatan spin wheel di sini:
export const SPIN_DURATION_SECONDS = 10; // Lama putaran (dalam detik)
export const SPIN_TURNS_PER_SECOND = 2.8; // Kecepatan putar (makin besar makin kencang)

const FALLBACK_COLORS = [
  '#B83B1F', '#1E4B8F', '#1E5C3A', '#8C5200', '#6B2D6B',
  '#0E5D66', '#9E2A4D', '#4B5D16', '#364A63', '#6E3B23',
];

export default function SpinWheelModal({
  isOpen,
  players,
  pickTargetIndex,
  onFinishSpin,
  onClose,
  readOnly = false,
  wheelSync = null,
  onWheelSyncChange = null,
}) {
  const canvasRef = useRef(null);
  const pointerRef = useRef(null);
  const rotationRef = useRef(0);
  const spinningRef = useRef(false);
  const pausedRef = useRef(false);
  const rafRef = useRef(null);
  const spinAnimRef = useRef(null);
  const onWheelSyncChangeRef = useRef(onWheelSyncChange);
  onWheelSyncChangeRef.current = onWheelSyncChange;

  const [isSpinning, setIsSpinning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [winner, setWinner] = useState(null);
  const [winnerIdx, setWinnerIdx] = useState(null);

  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || !players.length) return;
    const ctx = canvas.getContext('2d');
    const size = 400;
    const cx = size / 2;
    const cy = size / 2;
    const outerRadius = 192;
    const wheelRadius = 172;

    ctx.clearRect(0, 0, size, size);

    // Tactile walnut wood rim
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#6B3E26';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#E8D5B7';
    ctx.stroke();

    // Brass rim studs
    const studCount = 16;
    for (let i = 0; i < studCount; i++) {
      const a = (i / studCount) * Math.PI * 2;
      const bx = cx + Math.cos(a) * (wheelRadius + 10);
      const by = cy + Math.sin(a) * (wheelRadius + 10);
      ctx.beginPath();
      ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
      ctx.fillStyle = '#E8D5B7';
      ctx.fill();
    }

    const n = players.length;
    const sliceAngle = (Math.PI * 2) / n;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotationRef.current);

    for (let i = 0; i < n; i++) {
      const startA = i * sliceAngle;
      const endA = startA + sliceAngle;
      const player = players[i];
      const fillColor = player.color || FALLBACK_COLORS[i % FALLBACK_COLORS.length];

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelRadius, startA, endA);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFDF9';
      ctx.stroke();

      const midA = startA + sliceAngle / 2;
      ctx.save();
      ctx.rotate(midA);

      // Initials disc near outer rim
      ctx.beginPath();
      ctx.arc(wheelRadius - 28, 0, 16, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.font = '700 12px Fredoka, system-ui, sans-serif';
      ctx.fillStyle = '#231A12';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getInitials(player.name), wheelRadius - 28, 1);

      // Player nickname
      const label = player.name.length > 10 ? `${player.name.slice(0, 9)}...` : player.name;
      ctx.font = n > 7 ? '800 13px Nunito, system-ui, sans-serif' : '800 16px Nunito, system-ui, sans-serif';
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'right';
      ctx.fillText(label, wheelRadius - 52, 1);
      ctx.restore();

      const pegX = Math.cos(startA) * (wheelRadius - 6);
      const pegY = Math.sin(startA) * (wheelRadius - 6);
      ctx.beginPath();
      ctx.arc(pegX, pegY, 3.8, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFDF9';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#231A12';
      ctx.stroke();
    }

    ctx.restore();

    // Inner hub
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#231A12';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#E8D5B7';
    ctx.stroke();
  }, [players]);

  const getIndexAtPointer = useCallback(
    (rot) => {
      const n = players.length;
      if (!n) return 0;
      const sliceAngle = (Math.PI * 2) / n;
      const pointerAngle = (((Math.PI * 1.5 - rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      return Math.floor(pointerAngle / sliceAngle) % n;
    },
    [players.length]
  );

  const flickPointer = () => {
    const el = pointerRef.current;
    if (!el) return;
    el.classList.remove('pointer-flick');
    void el.offsetWidth;
    el.classList.add('pointer-flick');
  };

  // Canvas setup when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (!readOnly) {
      setWinner(null);
      setWinnerIdx(null);
      setIsSpinning(false);
      setIsPaused(false);
      spinningRef.current = false;
      pausedRef.current = false;
      spinAnimRef.current = null;
      if (onWheelSyncChangeRef.current) {
        onWheelSyncChangeRef.current({
          status: 'open',
          startRotation: rotationRef.current,
          totalDelta: 0,
          duration: SPIN_DURATION_SECONDS * 1000,
          startedAt: null,
          elapsedBeforePause: 0,
          targetIndex: null,
        });
      }
    }

    const canvas = canvasRef.current;
    if (canvas) {
      const size = 400;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = size * dpr;
      canvas.height = size * dpr;
      canvas.style.width = `${size}px`;
      canvas.style.height = `${size}px`;
      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawWheel();
    }

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isOpen, readOnly, drawWheel]);

  // Spectator / Participant synced wheel animation driven by Host's wheelSync state
  useEffect(() => {
    if (!readOnly || !isOpen || !wheelSync || !players.length) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    if (wheelSync.status === 'open') {
      rotationRef.current = wheelSync.startRotation || 0;
      setIsSpinning(false);
      setIsPaused(false);
      setWinner(null);
      setWinnerIdx(null);
      drawWheel();
      return;
    }

    if (wheelSync.status === 'paused') {
      const t = Math.min(1, (wheelSync.elapsedBeforePause || 0) / Math.max(1, wheelSync.duration || 1));
      const eased = 1 - Math.pow(1 - t, 3);
      rotationRef.current = (wheelSync.startRotation || 0) + (wheelSync.totalDelta || 0) * eased;
      setIsSpinning(true);
      setIsPaused(true);
      setWinner(null);
      drawWheel();
      return;
    }

    if (wheelSync.status === 'done') {
      rotationRef.current = (wheelSync.startRotation || 0) + (wheelSync.totalDelta || 0);
      setIsSpinning(false);
      setIsPaused(false);
      if (wheelSync.targetIndex !== null && players[wheelSync.targetIndex]) {
        setWinner(players[wheelSync.targetIndex]);
        setWinnerIdx(wheelSync.targetIndex);
      }
      drawWheel();
      return;
    }

    if (wheelSync.status === 'spinning') {
      const prefersReduced =
        window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReduced) {
        rotationRef.current = (wheelSync.startRotation || 0) + (wheelSync.totalDelta || 0);
        setIsSpinning(true);
        setIsPaused(false);
        drawWheel();
        return;
      }

      setIsSpinning(true);
      setIsPaused(false);
      setWinner(null);

      // Anchor local animation clock to now (plus any elapsed time already passed)
      const localStart = performance.now();
      const baseElapsed = wheelSync.elapsedBeforePause || 0;
      const duration = Math.max(200, wheelSync.duration || SPIN_DURATION_SECONDS * 1000);
      let lastSeg = getIndexAtPointer(rotationRef.current);

      const frame = (now) => {
        const elapsed = baseElapsed + (now - localStart);
        const t = Math.min(1, elapsed / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        rotationRef.current = (wheelSync.startRotation || 0) + (wheelSync.totalDelta || 0) * eased;

        const segIdx = getIndexAtPointer(rotationRef.current);
        if (segIdx !== lastSeg) {
          lastSeg = segIdx;
          flickPointer();
        }
        drawWheel();

        if (t < 1) {
          rafRef.current = requestAnimationFrame(frame);
        } else {
          setIsSpinning(false);
          if (wheelSync.targetIndex !== null && players[wheelSync.targetIndex]) {
            setWinner(players[wheelSync.targetIndex]);
            setWinnerIdx(wheelSync.targetIndex);
          }
        }
      };

      rafRef.current = requestAnimationFrame(frame);
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
      };
    }
  }, [readOnly, isOpen, wheelSync, players, drawWheel, getIndexAtPointer]);

  // Escape key closes modal on Host when idle (R-26, R-32)
  useEffect(() => {
    if (!isOpen || readOnly) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !spinningRef.current && !winner) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, readOnly, winner, onClose]);

  if (!isOpen) return null;

  const runSpinFrame = (now) => {
    const anim = spinAnimRef.current;
    if (!anim || pausedRef.current) return;

    const elapsed = anim.elapsedBeforePause + (now - anim.segmentStartTime);
    const t = Math.min(1, elapsed / anim.duration);
    const eased = 1 - Math.pow(1 - t, 3);

    rotationRef.current = anim.startRotation + anim.totalDelta * eased;
    const segIdx = getIndexAtPointer(rotationRef.current);
    if (segIdx !== anim.lastSeg) {
      anim.lastSeg = segIdx;
      SoundFX.tick();
      flickPointer();
    }

    drawWheel();

    if (t < 1) {
      rafRef.current = requestAnimationFrame(runSpinFrame);
    } else {
      spinningRef.current = false;
      pausedRef.current = false;
      spinAnimRef.current = null;
      setIsSpinning(false);
      setIsPaused(false);
      setWinner(players[anim.targetIndex]);
      setWinnerIdx(anim.targetIndex);
      SoundFX.wheelWin();
      Confetti.burst(35, 0.45);
      if (onWheelSyncChangeRef.current) {
        onWheelSyncChangeRef.current({
          status: 'done',
          startRotation: anim.startRotation,
          totalDelta: anim.totalDelta,
          duration: anim.duration,
          startedAt: null,
          elapsedBeforePause: anim.duration,
          targetIndex: anim.targetIndex,
        });
      }
    }
  };

  const handleSpin = () => {
    if (readOnly || spinningRef.current || !players.length) return;
    SoundFX.click();

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const targetIndex = pickTargetIndex();
    const n = players.length;
    const sliceAngle = (Math.PI * 2) / n;
    const margin = sliceAngle * 0.16;
    const randomOffsetInSlice = margin + Math.random() * (sliceAngle - margin * 2);
    const targetSliceAngle = targetIndex * sliceAngle + randomOffsetInSlice;

    const desiredMod = (((Math.PI * 1.5 - targetSliceAngle) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = (((rotationRef.current % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2));
    let deltaToDesired = desiredMod - currentMod;
    if (deltaToDesired < 0) deltaToDesired += Math.PI * 2;

    if (prefersReduced) {
      const startRotation = rotationRef.current;
      rotationRef.current += deltaToDesired;
      drawWheel();
      setWinner(players[targetIndex]);
      setWinnerIdx(targetIndex);
      SoundFX.wheelWin();
      if (onWheelSyncChangeRef.current) {
        onWheelSyncChangeRef.current({
          status: 'done',
          startRotation,
          totalDelta: deltaToDesired,
          duration: 1,
          startedAt: null,
          elapsedBeforePause: 1,
          targetIndex,
        });
      }
      return;
    }

    spinningRef.current = true;
    pausedRef.current = false;
    setIsSpinning(true);
    setIsPaused(false);

    const baseTurns = Math.max(5, Math.round(SPIN_DURATION_SECONDS * SPIN_TURNS_PER_SECOND));
    const extraTurns = (baseTurns + Math.floor(Math.random() * 4)) * Math.PI * 2;
    const startRotation = rotationRef.current;
    const totalDelta = extraTurns + deltaToDesired;
    const duration = SPIN_DURATION_SECONDS * 1000;

    spinAnimRef.current = {
      targetIndex,
      startRotation,
      totalDelta,
      duration,
      elapsedBeforePause: 0,
      segmentStartTime: performance.now(),
      lastSeg: getIndexAtPointer(rotationRef.current),
    };

    if (onWheelSyncChangeRef.current) {
      onWheelSyncChangeRef.current({
        status: 'spinning',
        startRotation,
        totalDelta,
        duration,
        startedAt: Date.now(),
        elapsedBeforePause: 0,
        targetIndex,
      });
    }

    rafRef.current = requestAnimationFrame(runSpinFrame);
  };

  const handleTogglePause = () => {
    const anim = spinAnimRef.current;
    if (readOnly || !anim || !spinningRef.current) return;
    SoundFX.click();

    if (!pausedRef.current) {
      pausedRef.current = true;
      anim.elapsedBeforePause += performance.now() - anim.segmentStartTime;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      setIsPaused(true);
      if (onWheelSyncChangeRef.current) {
        onWheelSyncChangeRef.current({
          status: 'paused',
          startRotation: anim.startRotation,
          totalDelta: anim.totalDelta,
          duration: anim.duration,
          startedAt: null,
          elapsedBeforePause: anim.elapsedBeforePause,
          targetIndex: anim.targetIndex,
        });
      }
    } else {
      pausedRef.current = false;
      anim.segmentStartTime = performance.now();
      setIsPaused(false);
      if (onWheelSyncChangeRef.current) {
        onWheelSyncChangeRef.current({
          status: 'spinning',
          startRotation: anim.startRotation,
          totalDelta: anim.totalDelta,
          duration: anim.duration,
          startedAt: Date.now(),
          elapsedBeforePause: anim.elapsedBeforePause,
          targetIndex: anim.targetIndex,
        });
      }
      rafRef.current = requestAnimationFrame(runSpinFrame);
    }
  };

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wheel-modal-title"
      onClick={(e) => {
        if (!readOnly && e.target === e.currentTarget && !isSpinning && !winner) onClose();
      }}
    >
      <div className="modal-card modal-wheel-card">
        <div className="modal-header-row">
          <div>
            <h2 id="wheel-modal-title">SPIN THE WHEEL!</h2>
            <p className="modal-subtitle">
              {isSpinning
                ? isPaused
                  ? readOnly
                    ? 'Putaran sedang dijeda oleh Host.'
                    : 'Putaran dijeda. Klik Lanjutkan untuk meneruskan.'
                  : 'Roda sedang berputar menentukan pemain.'
                : winner
                ? `Giliran ${winner.name} untuk memilih pertanyaan.`
                : readOnly
                ? 'Menunggu Host memutar roda giliran.'
                : 'Klik tombol Putar untuk memilih pemain secara acak.'}
            </p>
          </div>
          {!readOnly && !isSpinning && !winner && (
            <button
              className="btn-icon-square"
              type="button"
              aria-label="Tutup jendela roda putar"
              onClick={onClose}
            >
              <IconClose />
            </button>
          )}
        </div>

        <div className="wheel-stage">
          <div className="wheel-pointer" ref={pointerRef} aria-hidden="true">
            ▼
          </div>
          <canvas
            id="wheel-canvas"
            ref={canvasRef}
            width={400}
            height={400}
            aria-label="Roda undian giliran pemain"
          />
          <button
            className="wheel-center-btn"
            type="button"
            disabled={readOnly || isSpinning || Boolean(winner)}
            onClick={handleSpin}
          >
            SPIN
          </button>
        </div>

        {winner && (
          <div className="wheel-result-banner" style={{ '--result-color': winner.color }}>
            <span className="token-disc-md" style={{ backgroundColor: winner.color }}>
              {getInitials(winner.name)}
            </span>
            <div>
              <small>Giliran Terpilih</small>
              <strong>{winner.name}</strong>
            </div>
          </div>
        )}

        {!readOnly && (
          <div className="modal-footer-center">
            {!winner && !isSpinning && (
              <button className="btn btn-primary btn-lg" type="button" onClick={handleSpin}>
                Putar Sekarang
              </button>
            )}
            {isSpinning && (
              <button className="btn btn-secondary btn-lg" type="button" onClick={handleTogglePause}>
                {isPaused ? <IconPlay /> : <IconPause />}
                <span>{isPaused ? 'Lanjutkan Putaran' : 'Jeda Putaran'}</span>
              </button>
            )}
            {winner && (
              <button
                className="btn btn-forest btn-lg"
                type="button"
                onClick={() => {
                  SoundFX.click();
                  onFinishSpin(winnerIdx);
                }}
              >
                Pilih Pertanyaan
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
