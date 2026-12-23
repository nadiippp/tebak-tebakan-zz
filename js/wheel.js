/**
 * ULARZZ — Interactive High-DPI Canvas Spin Wheel
 */
window.SpinWheel = (function () {
  let canvas = null;
  let ctx = null;
  let pointerEl = null;
  let players = [];
  let rotation = 0; // radians
  let spinning = false;
  let lastSegmentIndex = -1;
  let bulbPhase = 0;
  let bulbInterval = null;

  const SLICE_COLORS = [
    '#ef4444', // red
    '#3b82f6', // blue
    '#10b981', // emerald
    '#f59e0b', // amber
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#06b6d4', // cyan
    '#f97316', // orange
    '#84cc16', // lime
    '#6366f1', // indigo
  ];

  function setup(canvasEl, pointerElement, playerList) {
    canvas = canvasEl;
    pointerEl = pointerElement;
    players = playerList;

    const size = 400;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = `${size}px`;
    canvas.style.height = `${size}px`;
    ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    draw();
    startBulbs();
  }

  function startBulbs() {
    stopBulbs();
    bulbInterval = setInterval(() => {
      bulbPhase = (bulbPhase + 1) % 2;
      if (!spinning) draw();
    }, 550);
  }

  function stopBulbs() {
    if (bulbInterval) {
      clearInterval(bulbInterval);
      bulbInterval = null;
    }
  }

  function draw() {
    if (!ctx || !players.length) return;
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

    // Decorative chasing fairy bulbs around the rim
    const bulbCount = 16;
    for (let i = 0; i < bulbCount; i++) {
      const a = (i / bulbCount) * Math.PI * 2;
      const bx = cx + Math.cos(a) * (wheelRadius + 10);
      const by = cy + Math.sin(a) * (wheelRadius + 10);
      const isLit = (i + bulbPhase) % 2 === 0;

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

    // Slices
    const n = players.length;
    const sliceAngle = (Math.PI * 2) / n;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);

    for (let i = 0; i < n; i++) {
      const startA = i * sliceAngle;
      const endA = startA + sliceAngle;
      const player = players[i];
      const fillColor = player.color || SLICE_COLORS[i % SLICE_COLORS.length];

      // Slice wedge
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, wheelRadius, startA, endA);
      ctx.closePath();
      ctx.fillStyle = fillColor;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.stroke();

      // Subtle radial sheen
      const midA = startA + sliceAngle / 2;
      ctx.save();
      ctx.rotate(midA);

      // Avatar near outer edge
      ctx.font = n > 7 ? '22px system-ui, sans-serif' : '28px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(player.avatar, wheelRadius - 32, 0);

      // Player nickname
      const label = player.name.length > 10 ? player.name.slice(0, 9) + '…' : player.name;
      ctx.font = n > 7 ? '800 13px Nunito, system-ui, sans-serif' : '800 16px Nunito, system-ui, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(15, 23, 42, 0.55)';
      ctx.shadowBlur = 4;
      ctx.textAlign = 'right';
      ctx.fillText(label, wheelRadius - 54, 1);
      ctx.restore();

      // Metallic divider peg at slice boundary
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

    // Inner hub ring
    ctx.beginPath();
    ctx.arc(cx, cy, 38, 0, Math.PI * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fde68a';
    ctx.stroke();
  }

  /**
   * Determine which player index is currently under the top pointer (-PI/2)
   */
  function getIndexAtPointer(rot) {
    const n = players.length;
    const sliceAngle = (Math.PI * 2) / n;
    // Top pointer is at -PI/2 (or 3*PI/2) in canvas coordinates
    const pointerAngle = ((Math.PI * 1.5 - rot) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(pointerAngle / sliceAngle) % n;
  }

  function flickPointer() {
    if (!pointerEl) return;
    pointerEl.classList.remove('pointer-flick');
    void pointerEl.offsetWidth;
    pointerEl.classList.add('pointer-flick');
  }

  /**
   * Spin the wheel and land accurately on targetIndex!
   * Returns a Promise resolving to players[targetIndex].
   */
  function spinTo(targetIndex) {
    if (spinning || !players.length) return Promise.resolve(null);
    spinning = true;

    const n = players.length;
    const sliceAngle = (Math.PI * 2) / n;

    // Random offset inside the target slice (keep away from exact borders so winner is unmistakable!)
    const margin = sliceAngle * 0.16;
    const randomOffsetInSlice = margin + Math.random() * (sliceAngle - margin * 2);
    const targetSliceAngle = targetIndex * sliceAngle + randomOffsetInSlice;

    // We want: (1.5*PI - finalRotation) mod 2PI === targetSliceAngle
    // => finalRotation mod 2PI === (1.5*PI - targetSliceAngle) mod 2PI
    const desiredMod = ((Math.PI * 1.5 - targetSliceAngle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = ((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let deltaToDesired = desiredMod - currentMod;
    if (deltaToDesired < 0) deltaToDesired += Math.PI * 2;

    const extraTurns = (9 + Math.floor(Math.random() * 4)) * Math.PI * 2;
    const startRotation = rotation;
    const totalDelta = extraTurns + deltaToDesired;
    const duration = 7200; // ms
    const startTime = performance.now();
    lastSegmentIndex = getIndexAtPointer(rotation);

    return new Promise((resolve) => {
      function frame(now) {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / duration);
        // Dramatic quintic ease-out for slow suspenseful crawl at the end
        const eased = 1 - Math.pow(1 - t, 5);

        rotation = startRotation + totalDelta * eased;
        const segIdx = getIndexAtPointer(rotation);
        if (segIdx !== lastSegmentIndex) {
          lastSegmentIndex = segIdx;
          window.SoundFX.tick();
          flickPointer();
          bulbPhase = (bulbPhase + 1) % 2;
        }

        draw();

        if (t < 1) {
          requestAnimationFrame(frame);
        } else {
          spinning = false;
          window.SoundFX.wheelWin();
          resolve(players[targetIndex]);
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function isSpinning() {
    return spinning;
  }

  return {
    setup,
    draw,
    spinTo,
    isSpinning,
    stopBulbs,
  };
})();
