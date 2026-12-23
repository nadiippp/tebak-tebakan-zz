/**
 * ULARZZ — Web Audio API Sound Effects Synthesizer (100% offline!)
 */
window.SoundFX = (function () {
  let ctx = null;
  let muted = false;

  function getCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'sine', volume = 0.14, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function slideTone(startFreq, endFreq, duration, type = 'triangle', volume = 0.15, delay = 0) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  return {
    isMuted() {
      return muted;
    },
    setMuted(val) {
      muted = Boolean(val);
    },
    toggleMute() {
      muted = !muted;
      if (!muted) this.click();
      return muted;
    },
    click() {
      tone(580, 0.07, 'triangle', 0.1);
    },
    tick() {
      tone(920, 0.035, 'square', 0.06);
    },
    wheelWin() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => tone(n, 0.18, 'triangle', 0.15, i * 0.07));
    },
    correct() {
      tone(523.25, 0.14, 'triangle', 0.16, 0);
      tone(659.25, 0.14, 'triangle', 0.16, 0.09);
      tone(783.99, 0.24, 'triangle', 0.18, 0.18);
    },
    wrong() {
      slideTone(320, 210, 0.22, 'sawtooth', 0.1, 0);
      slideTone(210, 145, 0.3, 'sawtooth', 0.1, 0.18);
    },
    hopForward(stepIndex = 0) {
      const base = 420 + stepIndex * 45;
      slideTone(base, base * 1.25, 0.1, 'sine', 0.13);
    },
    hopBackward(stepIndex = 0) {
      const base = Math.max(200, 420 - stepIndex * 35);
      slideTone(base, base * 0.78, 0.11, 'sine', 0.12);
    },
    ladderClimb() {
      const notes = [392, 440, 493.88, 587.33, 659.25, 783.99, 987.77];
      notes.forEach((n, i) => tone(n, 0.16, 'triangle', 0.14, i * 0.065));
    },
    snakeSlide() {
      slideTone(720, 170, 0.55, 'sawtooth', 0.11, 0);
      slideTone(580, 140, 0.5, 'sine', 0.13, 0.06);
    },
    victory() {
      const melody = [
        { f: 523.25, d: 0.14, t: 0 },
        { f: 523.25, d: 0.14, t: 0.14 },
        { f: 523.25, d: 0.14, t: 0.28 },
        { f: 659.25, d: 0.28, t: 0.42 },
        { f: 587.33, d: 0.16, t: 0.7 },
        { f: 659.25, d: 0.18, t: 0.86 },
        { f: 783.99, d: 0.22, t: 1.04 },
        { f: 1046.5, d: 0.55, t: 1.26 },
      ];
      melody.forEach((m) => tone(m.f, m.d, 'triangle', 0.18, m.t));
    },
  };
})();
