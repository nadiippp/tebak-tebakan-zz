/**
 * ULARZZ — Lightweight Confetti Burst Engine
 */
window.Confetti = (function () {
  const colors = ['#facc15', '#fb7185', '#38bdf8', '#4ade80', '#c084fc', '#fb923c', '#2dd4bf'];
  let particles = [];
  let rafId = null;
  let canvas = null;
  let ctx = null;

  function ensureCanvas() {
    if (!canvas) {
      canvas = document.getElementById('confetti-canvas');
      if (!canvas) return false;
      ctx = canvas.getContext('2d');
      resize();
      window.addEventListener('resize', resize);
    }
    return true;
  }

  function resize() {
    if (!canvas) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function burst(count = 70, originY = 0.35) {
    if (!ensureCanvas()) return;
    const w = canvas.width;
    const h = canvas.height;
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() * Math.PI * 1.4) - Math.PI * 1.2;
      const speed = 5 + Math.random() * 10;
      particles.push({
        x: w * (0.2 + Math.random() * 0.6),
        y: h * originY,
        vx: Math.cos(angle) * speed * (Math.random() > 0.5 ? 1 : -1),
        vy: -Math.abs(Math.sin(angle) * speed) - 2,
        size: 6 + Math.random() * 7,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.25,
        gravity: 0.22 + Math.random() * 0.1,
        life: 1,
        decay: 0.008 + Math.random() * 0.008,
        shape: Math.random() > 0.35 ? 'rect' : 'circle',
      });
    }
    if (!rafId) loop();
  }

  function celebration() {
    burst(90, 0.35);
    setTimeout(() => burst(80, 0.25), 350);
    setTimeout(() => burst(90, 0.3), 750);
  }

  function loop() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.99;
      p.rotation += p.rotSpeed;
      p.life -= p.decay;

      if (p.life <= 0 || p.y > canvas.height + 30) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      if (p.shape === 'rect') {
        ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.6);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    if (particles.length > 0) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  return { burst, celebration };
})();
