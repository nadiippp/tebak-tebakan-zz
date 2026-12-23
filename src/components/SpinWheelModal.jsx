import React, { useEffect, useRef, useState, useCallback } from 'react';
import { SoundFX } from '../utils/audio';
import { Confetti } from '../utils/confetti';

// ⚙️ ATUR DURASI & KECEPATAN SPIN WHEEL DI SINI:
export const SPIN_DURATION_SECONDS = 10; // Lama putaran (dalam detik)
export const SPIN_TURNS_PER_SECOND = 2.8; // Kecepatan putar (makin besar makin kencang!)

const SLICE_COLORS = [
  '#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6',
  '#ec4899', '#06b6d4', '#f97316', '#84cc16', '#6366f1',
];

export default function SpinWheelModal({ isOpen, players, pickTargetIndex, onFinishSpin }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef(null);
  const rotationRef = useRef(0);
  const bulbPhaseRef = useRef(0);
  const spinningRef = useRef(false);
  const rafRef = useRef(null);

  const [isSpinning, setIsSpinning] = useState(false);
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

    // Outer wooden/gold rim
    const rimGrad = ctx.createRadialGradient(cx, cy, wheelRadius - 5, cx, cy, outerRadius);
    rimGrad.addColorStop(0, '#92400e');
    rimGrad.addColorStop(0.5, '#f59e0b');
    rimGrad.addColorStop(1, '#b45309');

    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, Math.PI * 2);
    ctx.fillStyle = rimGrad;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fef3c7';
    ctx.stroke();

    // Chasing bulbs
    const bulbCount = 16;
    for (let i = 0; i < bulbCount; i++) {
      const a = (i / bulbCount) * Math.PI * 2;
      const bx = cx + Math.cos(a) * (wheelRadius + 10);
      const by = cy + Math.sin(a) * (wheelRadius + 10);
      const isLit = (i + bulbPhaseRef.current) % 2 === 0;

      ctx.beginPath();
      ctx.arc(bx, by, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = isLit ? '#fef08a' : '#78350f';
      ctx.fill();
      if (isLit) {
        ctx.save();
        ctx.shadowColor = '#facc15';
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      }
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
      const fillColor = player.color || SLICE_COLORS[i % SLICE_COLORS.length];

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelRadius, startA, endA);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.stroke();

      const midA = startA + sliceAngle / 2;
      ctx.save();
      ctx.rotate(midA);

      ctx.font = n > 7 ? '22px system-ui, sans-serif' : '28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(player.avatar, wheelRadius - 32, 0);

      const label = player.name.length > 10 ? `${player.name.slice(0, 9)}…` : player.name;
      ctx.font = n > 7 ? '800 13px Nunito, system-ui, sans-serif' : '800 16px Nunito, system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(15, 23, 42, 0.55)';
      ctx.shadowBlur = 4;
      ctx.textAlign = 'right';
      ctx.fillText(label, wheelRadius - 54, 1);
      ctx.restore();

      const pegX = Math.cos(startA) * (wheelRadius - 6);
      const pegY = Math.sin(startA) * (wheelRadius - 6);
      ctx.beginPath();
      ctx.arc(pegX, pegY, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#fef9c3';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#78350f';
      ctx.stroke();
    }

    ctx.restore();

    // Inner hub
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fde68a';
    ctx.stroke();
  }, [players]);

  useEffect(() => {
    if (!isOpen) return;
    setWinner(null);
    setWinnerIdx(null);
    setIsSpinning(false);
    spinningRef.current = false;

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

    const bulbTimer = setInterval(() => {
      bulbPhaseRef.current = (bulbPhaseRef.current + 1) % 2;
      if (!spinningRef.current) drawWheel();
    }, 550);

    return () => {
      clearInterval(bulbTimer);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isOpen, drawWheel]);

  if (!isOpen) return null;

  const getIndexAtPointer = (rot) => {
    const n = players.length;
    const sliceAngle = (Math.PI * 2) / n;
    const pointerAngle = (((Math.PI * 1.5 - rot) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(pointerAngle / sliceAngle) % n;
  };

  const flickPointer = () => {
    const el = pointerRef.current;
    if (!el) return;
    el.classList.remove('pointer-flick');
    void el.offsetWidth;
    el.classList.add('pointer-flick');
  };

  const handleSpin = () => {
    if (spinningRef.current || !players.length) return;
    SoundFX.click();
    spinningRef.current = true;
    setIsSpinning(true);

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

    const baseTurns = Math.max(5, Math.round(SPIN_DURATION_SECONDS * SPIN_TURNS_PER_SECOND));
    const extraTurns = (baseTurns + Math.floor(Math.random() * 4)) * Math.PI * 2;
    const startRotation = rotationRef.current;
    const totalDelta = extraTurns + deltaToDesired;
    const duration = SPIN_DURATION_SECONDS * 1000;
    const startTime = performance.now();
    let lastSeg = getIndexAtPointer(rotationRef.current);

    const frame = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Cubic ease-out: kencang & seru di awal, melambat mulus & greget di 2 detik terakhir
      const eased = 1 - Math.pow(1 - t, 3);

      rotationRef.current = startRotation + totalDelta * eased;
      const segIdx = getIndexAtPointer(rotationRef.current);
      if (segIdx !== lastSeg) {
        lastSeg = segIdx;
        SoundFX.tick();
        flickPointer();
        bulbPhaseRef.current = (bulbPhaseRef.current + 1) % 2;
      }

      drawWheel();

      if (t < 1) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        spinningRef.current = false;
        setIsSpinning(false);
        setWinner(players[targetIndex]);
        setWinnerIdx(targetIndex);
        SoundFX.wheelWin();
        Confetti.burst(35, 0.45);
      }
    };

    rafRef.current = requestAnimationFrame(frame);
  };

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="wheel-modal-title">
      <div className="modal-card modal-wheel-card">
        <div className="modal-header-center">
          <h2 id="wheel-modal-title">🎡 SPIN THE WHEEL!</h2>
          <p>
            {isSpinning
              ? 'Roda berputar... deg-degan nih! 🥁'
              : winner
              ? `Yay! Giliran ${winner.name} untuk menjawab soal!`
              : 'Klik tombol Putar untuk memilih pemain secara acak!'}
          </p>
        </div>

        <div className="wheel-stage">
          <div className="wheel-pointer" ref={pointerRef} aria-hidden="true">▼</div>
          <canvas id="wheel-canvas" ref={canvasRef} width={400} height={400} />
          <button
            className="wheel-center-btn"
            type="button"
            title="Putar Roda"
            disabled={isSpinning || Boolean(winner)}
            onClick={handleSpin}
          >
            SPIN!
          </button>
        </div>

        {winner && (
          <div className="wheel-result-banner" style={{ '--result-color': winner.color }}>
            <span className="result-avatar">{winner.avatar}</span>
            <div>
              <small>Giliran Terpilih:</small>
              <strong>{winner.name}</strong>
            </div>
          </div>
        )}

        <div className="modal-footer-center">
          {!winner ? (
            <button
              className="btn btn-primary btn-lg"
              type="button"
              disabled={isSpinning}
              onClick={handleSpin}
            >
              🎡 Putar Sekarang!
            </button>
          ) : (
            <button
              className="btn btn-success btn-lg"
              type="button"
              onClick={() => {
                SoundFX.click();
                onFinishSpin(winnerIdx);
              }}
            >
              Pilih Pertanyaan ➡️
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
