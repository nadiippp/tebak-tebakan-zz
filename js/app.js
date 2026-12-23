/**
 * ULARZZ — Main Game Controller & State Machine
 */
(function () {
  const SAVE_KEY = 'ularzz_save_v1';

  const AVATARS = ['🦁', '🐼', '🦊', '🐸', '🦄', '🐙', '🦖', '🐝', '🐧', '🐰', '🐯', '🐨'];
  const PLAYER_COLORS = [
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
  const DEFAULT_NAMES = ['Kakak', 'Adik', 'Ayah', 'Bunda', 'Paman', 'Tante', 'Kakek', 'Nenek', 'Sepupu 1', 'Sepupu 2'];

  // Setup draft state
  const setupDraft = {
    playerCount: 4,
    boardSize: 64,
    timerSeconds: 30,
    spinMode: 'fair', // 'fair' | 'random'
    players: Array.from({ length: 10 }, (_, i) => ({
      name: '',
      placeholder: DEFAULT_NAMES[i],
      avatarIndex: i % AVATARS.length,
      color: PLAYER_COLORS[i % PLAYER_COLORS.length],
    })),
  };

  // Active game state
  let state = null;
  let timerInterval = null;
  let timerRemaining = 0;
  let toastTimeout = null;

  // DOM Cache
  const $ = (id) => document.getElementById(id);

  function init() {
    bindSetupEvents();
    bindGameEvents();
    bindModalEvents();
    renderPlayerInputs();
    checkSavedGame();
  }

  // ==================== SETUP SCREEN ====================

  function bindSetupEvents() {
    $('btn-player-minus').addEventListener('click', () => {
      if (setupDraft.playerCount > 2) {
        setupDraft.playerCount--;
        window.SoundFX.click();
        renderPlayerInputs();
      }
    });

    $('btn-player-plus').addEventListener('click', () => {
      if (setupDraft.playerCount < 10) {
        setupDraft.playerCount++;
        window.SoundFX.click();
        renderPlayerInputs();
      }
    });

    // Board size selector
    $('board-size-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('.option-card');
      if (!btn) return;
      window.SoundFX.click();
      setupDraft.boardSize = Number(btn.dataset.size);
      $('board-size-selector').querySelectorAll('.option-card').forEach((b) => b.classList.toggle('active', b === btn));
    });

    // Timer selector
    $('timer-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('.option-card');
      if (!btn) return;
      window.SoundFX.click();
      setupDraft.timerSeconds = Number(btn.dataset.timer);
      $('timer-selector').querySelectorAll('.option-card').forEach((b) => b.classList.toggle('active', b === btn));
    });

    // Spin mode selector
    $('spin-mode-selector').addEventListener('click', (e) => {
      const btn = e.target.closest('.option-card');
      if (!btn) return;
      window.SoundFX.click();
      setupDraft.spinMode = btn.dataset.mode;
      $('spin-mode-selector').querySelectorAll('.option-card').forEach((b) => b.classList.toggle('active', b === btn));
    });

    $('btn-start-game').addEventListener('click', startNewGameFromSetup);
    $('btn-open-rules-lobby').addEventListener('click', () => openRulesModal());

    $('btn-resume-game').addEventListener('click', resumeSavedGame);
    $('btn-discard-save').addEventListener('click', () => {
      window.SoundFX.click();
      clearSave();
      $('resume-banner').classList.add('hidden');
    });
  }

  function renderPlayerInputs() {
    $('player-count-display').textContent = String(setupDraft.playerCount);
    $('btn-player-minus').disabled = setupDraft.playerCount <= 2;
    $('btn-player-plus').disabled = setupDraft.playerCount >= 10;

    const container = $('player-inputs-list');
    container.innerHTML = '';

    for (let i = 0; i < setupDraft.playerCount; i++) {
      const draft = setupDraft.players[i];
      const row = document.createElement('div');
      row.className = 'player-input-row';

      const avatarBtn = document.createElement('button');
      avatarBtn.type = 'button';
      avatarBtn.className = 'avatar-pick-btn';
      avatarBtn.style.backgroundColor = draft.color;
      avatarBtn.title = 'Klik untuk ganti karakter';
      avatarBtn.textContent = AVATARS[draft.avatarIndex];
      avatarBtn.addEventListener('click', () => {
        draft.avatarIndex = (draft.avatarIndex + 1) % AVATARS.length;
        avatarBtn.textContent = AVATARS[draft.avatarIndex];
        window.SoundFX.click();
      });

      const input = document.createElement('input');
      input.type = 'text';
      input.className = 'player-name-input';
      input.maxLength = 16;
      input.placeholder = `Panggilan (mis. ${draft.placeholder})`;
      input.value = draft.name;
      input.setAttribute('aria-label', `Nama Pemain ${i + 1}`);
      input.addEventListener('input', (e) => {
        draft.name = e.target.value;
      });

      const numTag = document.createElement('span');
      numTag.className = 'player-row-num';
      numTag.textContent = `#${i + 1}`;

      row.appendChild(numTag);
      row.appendChild(avatarBtn);
      row.appendChild(input);
      container.appendChild(row);
    }
  }

  function startNewGameFromSetup() {
    window.SoundFX.click();
    window.ULARZZ_QUESTIONS.resetUsed();

    const players = [];
    for (let i = 0; i < setupDraft.playerCount; i++) {
      const d = setupDraft.players[i];
      const trimmed = d.name.trim();
      players.push({
        id: `p_${i + 1}`,
        name: trimmed || d.placeholder,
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
      });
    }

    state = {
      boardSize: setupDraft.boardSize,
      timerSeconds: setupDraft.timerSeconds,
      spinMode: setupDraft.spinMode,
      players,
      turnNumber: 1,
      phase: 'SPIN', // 'SPIN' | 'CHOOSE_CATEGORY' | 'CHOOSE_WEIGHT' | 'QUESTION' | 'ANIMATING' | 'WINNER'
      activePlayerIndex: null,
      selectedCategory: null, // 'general' | 'math'
      selectedWeight: null, // 'easy' | 'medium' | 'hard'
      currentQuestion: null,
      lastAnswerCorrect: null,
      remainingTurnPool: players.map((_, idx) => idx),
      logs: [`🎉 Permainan ULARZZ (${setupDraft.boardSize} kotak) dimulai dengan ${players.length} pemain!`],
      winnerId: null,
    };

    enterArena();
    saveGame();
  }

  function enterArena() {
    $('screen-setup').classList.remove('screen-active');
    $('screen-game').classList.add('screen-active');

    const boardConfig = window.ULARZZ_BOARDS[state.boardSize];
    $('badge-board-info').textContent = boardConfig.label;
    $('goal-label').textContent = `Finish: ${boardConfig.size}`;

    window.BoardRenderer.init(boardConfig, state.players);
    updateArenaUI();
  }

  // ==================== GAME EVENTS ====================

  function bindGameEvents() {
    $('btn-toggle-sound').addEventListener('click', () => {
      const isMuted = window.SoundFX.toggleMute();
      $('btn-toggle-sound').textContent = isMuted ? '🔇 Bisu' : '🔊 Suara';
    });

    $('btn-open-rules').addEventListener('click', () => openRulesModal());

    $('btn-back-lobby').addEventListener('click', () => {
      window.SoundFX.click();
      stopQuestionTimer();
      window.SpinWheel.stopBulbs();
      $('modal-wheel').classList.add('hidden');
      $('modal-question').classList.add('hidden');
      $('modal-winner').classList.add('hidden');
      $('screen-game').classList.remove('screen-active');
      $('screen-setup').classList.add('screen-active');
      checkSavedGame();
    });
  }

  function bindModalEvents() {
    // Rules modal
    $('btn-close-rules').addEventListener('click', closeRulesModal);
    $('btn-close-rules-ok').addEventListener('click', closeRulesModal);
    $('modal-rules').addEventListener('click', (e) => {
      if (e.target === $('modal-rules')) closeRulesModal();
    });

    // Spin Wheel modal
    $('btn-spin-now').addEventListener('click', triggerWheelSpin);
    $('btn-wheel-center-spin').addEventListener('click', triggerWheelSpin);
    $('btn-wheel-continue').addEventListener('click', () => {
      window.SoundFX.click();
      $('modal-wheel').classList.add('hidden');
      window.SpinWheel.stopBulbs();
      state.phase = 'CHOOSE_CATEGORY';
      saveGame();
      updateArenaUI();
    });

    // Question modal -> Move pawn button
    $('btn-move-pawn').addEventListener('click', () => {
      window.SoundFX.click();
      $('modal-question').classList.add('hidden');
      executeBoardMovement();
    });

    // Winner modal buttons
    $('btn-play-again-same').addEventListener('click', () => {
      window.SoundFX.click();
      $('modal-winner').classList.add('hidden');
      restartSamePlayers();
    });

    $('btn-play-again-setup').addEventListener('click', () => {
      window.SoundFX.click();
      $('modal-winner').classList.add('hidden');
      clearSave();
      $('screen-game').classList.remove('screen-active');
      $('screen-setup').classList.add('screen-active');
      checkSavedGame();
    });

    // Keyboard shortcuts for Question options (A/B/C/D or 1/2/3/4)
    document.addEventListener('keydown', (e) => {
      if (!state) return;
      if (!$('modal-question').classList.contains('hidden') && state.phase === 'QUESTION') {
        const keyMap = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
        const idx = keyMap[e.key.toLowerCase()];
        if (idx !== undefined) {
          const btn = $('question-options').children[idx];
          if (btn && !btn.disabled) btn.click();
        }
      }
    });
  }

  function openRulesModal() {
    window.SoundFX.click();
    $('modal-rules').classList.remove('hidden');
  }

  function closeRulesModal() {
    window.SoundFX.click();
    $('modal-rules').classList.add('hidden');
  }

  // ==================== ARENA UI RENDERING ====================

  function updateArenaUI() {
    if (!state) return;
    $('badge-turn-count').textContent = `Giliran #${state.turnNumber}`;
    renderLeaderboard();
    renderEventLog();
    renderActionPanel();

    const activePlayer =
      state.activePlayerIndex !== null ? state.players[state.activePlayerIndex] : null;
    window.BoardRenderer.setActivePawn(activePlayer ? activePlayer.id : null);
  }

  function renderLeaderboard() {
    const list = $('leaderboard-list');
    list.innerHTML = '';

    // Sort by position descending (leader on top)
    const sorted = state.players
      .map((p, idx) => ({ p, idx }))
      .sort((a, b) => b.p.position - a.p.position || b.p.stats.correct - a.p.stats.correct);

    sorted.forEach(({ p, idx }, rank) => {
      const pct = Math.round((p.position / state.boardSize) * 100);
      const isActive = idx === state.activePlayerIndex;

      const card = document.createElement('div');
      card.className = `player-card${isActive ? ' player-card-active' : ''}`;
      card.style.setProperty('--player-color', p.color);

      const rankBadge = rank === 0 ? '🥇' : rank === 1 ? '🥈' : rank === 2 ? '🥉' : `#${rank + 1}`;

      card.innerHTML = `
        <div class="player-card-avatar" style="background:${p.color}">${p.avatar}</div>
        <div class="player-card-info">
          <div class="player-card-top">
            <strong>${escapeHtml(p.name)}</strong>
            <span class="player-rank">${rankBadge}</span>
          </div>
          <div class="player-progress-track">
            <div class="player-progress-fill" style="width:${pct}%; background:${p.color}"></div>
          </div>
          <div class="player-card-meta">
            <span>Kotak <b>${p.position}</b> / ${state.boardSize}</span>
            <span>✅ ${p.stats.correct}</span>
          </div>
        </div>
      `;
      list.appendChild(card);
    });
  }

  function renderEventLog() {
    const ul = $('event-log');
    ul.innerHTML = '';
    const recent = state.logs.slice(0, 8);
    recent.forEach((entry) => {
      const li = document.createElement('li');
      li.textContent = entry;
      ul.appendChild(li);
    });
  }

  function addLog(text) {
    state.logs.unshift(text);
    if (state.logs.length > 30) state.logs.pop();
    renderEventLog();
  }

  function renderActionPanel() {
    const panel = $('action-panel');

    if (state.phase === 'SPIN') {
      const modeText =
        state.spinMode === 'fair'
          ? `Mode Adil • Sisa ${state.remainingTurnPool.length} pemain di ronde ini`
          : 'Mode Acak Bebas • Siapa saja bisa terpilih!';

      panel.innerHTML = `
        <div class="phase-block phase-spin">
          <span class="phase-tag">LANGKAH 1 • PILIH PEMAIN</span>
          <h3>Siapa giliran berikutnya?</h3>
          <p class="phase-desc">${modeText}</p>
          <button id="btn-open-wheel" class="btn btn-primary btn-lg btn-block" type="button">
            🎡 Putar Roda Giliran!
          </button>
          <button id="btn-quick-pick" class="btn btn-ghost btn-sm btn-block" type="button">
            ⚡ Acak Cepat (Tanpa Roda)
          </button>
        </div>
      `;

      $('btn-open-wheel').addEventListener('click', openWheelModal);
      $('btn-quick-pick').addEventListener('click', quickRandomPick);
      return;
    }

    if (state.phase === 'CHOOSE_CATEGORY') {
      const p = state.players[state.activePlayerIndex];
      panel.innerHTML = `
        <div class="phase-block">
          <span class="phase-tag">LANGKAH 2 • PILIH KATEGORI</span>
          <div class="active-player-banner" style="--p-color:${p.color}">
            <span class="banner-avatar">${p.avatar}</span>
            <div>
              <small>Giliran Sekarang</small>
              <strong>${escapeHtml(p.name)}</strong>
            </div>
            <span class="banner-pos">Kotak ${p.position}</span>
          </div>
          <p class="phase-desc">Pilih jenis pertanyaan yang mau kamu jawab:</p>
          <div class="choice-stack">
            <button id="btn-cat-general" class="big-choice-btn choice-general" type="button">
              <span class="big-choice-icon">🌍</span>
              <div>
                <strong>Pertanyaan Umum</strong>
                <small>Pengetahuan seru untuk semua umur</small>
              </div>
            </button>
            <button id="btn-cat-math" class="big-choice-btn choice-math" type="button">
              <span class="big-choice-icon">🔢</span>
              <div>
                <strong>Matematika</strong>
                <small>Penjumlahan &amp; pengurangan &lt; 100</small>
              </div>
            </button>
          </div>
        </div>
      `;

      $('btn-cat-general').addEventListener('click', () => selectCategory('general'));
      $('btn-cat-math').addEventListener('click', () => selectCategory('math'));
      return;
    }

    if (state.phase === 'CHOOSE_WEIGHT') {
      const p = state.players[state.activePlayerIndex];
      const catLabel = state.selectedCategory === 'math' ? '🔢 Matematika (< 100)' : '🌍 Pertanyaan Umum';

      panel.innerHTML = `
        <div class="phase-block">
          <span class="phase-tag">LANGKAH 3 • PILIH BOBOT SOAL</span>
          <div class="active-player-banner" style="--p-color:${p.color}">
            <span class="banner-avatar">${p.avatar}</span>
            <div>
              <small>${catLabel}</small>
              <strong>${escapeHtml(p.name)}</strong>
            </div>
            <span class="banner-pos">Kotak ${p.position}</span>
          </div>
          <p class="phase-desc">Makin tinggi bobot, makin jauh maju — tapi kalau salah mundurnya juga jauh!</p>
          <div class="weight-stack">
            <button class="weight-choice-btn weight-btn-easy" data-weight="easy" type="button">
              <span class="w-badge">🟢 MUDAH</span>
              <span class="w-steps">Benar <b>+2</b> • Salah <b>−2</b></span>
            </button>
            <button class="weight-choice-btn weight-btn-medium" data-weight="medium" type="button">
              <span class="w-badge">🟡 SEDANG</span>
              <span class="w-steps">Benar <b>+4</b> • Salah <b>−4</b></span>
            </button>
            <button class="weight-choice-btn weight-btn-hard" data-weight="hard" type="button">
              <span class="w-badge">🔴 SULIT</span>
              <span class="w-steps">Benar <b>+6</b> • Salah <b>−6</b></span>
            </button>
          </div>
          <button id="btn-back-category" class="btn btn-ghost btn-sm btn-block" type="button">
            ← Ganti Kategori
          </button>
        </div>
      `;

      panel.querySelectorAll('.weight-choice-btn').forEach((btn) => {
        btn.addEventListener('click', () => selectWeightAndOpenQuestion(btn.dataset.weight));
      });
      $('btn-back-category').addEventListener('click', () => {
        window.SoundFX.click();
        state.phase = 'CHOOSE_CATEGORY';
        updateArenaUI();
      });
      return;
    }

    if (state.phase === 'ANIMATING') {
      const p = state.players[state.activePlayerIndex];
      panel.innerHTML = `
        <div class="phase-block phase-animating">
          <span class="phase-tag">PERGERAKAN BIDAK</span>
          <div class="active-player-banner" style="--p-color:${p.color}">
            <span class="banner-avatar">${p.avatar}</span>
            <div>
              <small>Sedang melangkah...</small>
              <strong>${escapeHtml(p.name)}</strong>
            </div>
          </div>
          <p class="phase-desc">Perhatikan papan! Hati-hati ular &amp; cari tangga! 🪜🐍</p>
        </div>
      `;
      return;
    }

    if (state.phase === 'WINNER') {
      const winner = state.players.find((p) => p.id === state.winnerId) || state.players[0];
      panel.innerHTML = `
        <div class="phase-block phase-win">
          <span class="phase-tag">🏆 PERMAINAN SELESAI</span>
          <h3>${winner.avatar} ${escapeHtml(winner.name)} Menang!</h3>
          <button id="btn-show-podium-again" class="btn btn-primary btn-block" type="button">
            👑 Lihat Podium Juara
          </button>
        </div>
      `;
      $('btn-show-podium-again').addEventListener('click', showWinnerModal);
    }
  }

  // ==================== SPIN WHEEL FLOW ====================

  function pickNextPlayerIndex() {
    if (state.spinMode === 'fair') {
      if (!state.remainingTurnPool || state.remainingTurnPool.length === 0) {
        state.remainingTurnPool = state.players.map((_, idx) => idx);
      }
      const rIdx = Math.floor(Math.random() * state.remainingTurnPool.length);
      const chosenPlayerIdx = state.remainingTurnPool.splice(rIdx, 1)[0];
      return chosenPlayerIdx;
    }
    return Math.floor(Math.random() * state.players.length);
  }

  function openWheelModal() {
    window.SoundFX.click();
    $('wheel-result-banner').classList.add('hidden');
    $('btn-wheel-continue').classList.add('hidden');
    $('btn-spin-now').classList.remove('hidden');
    $('btn-spin-now').disabled = false;
    $('btn-wheel-center-spin').disabled = false;
    $('wheel-subtitle').textContent = 'Klik tombol Putar untuk memilih pemain secara acak!';

    $('modal-wheel').classList.remove('hidden');
    window.SpinWheel.setup($('wheel-canvas'), $('wheel-pointer'), state.players);
  }

  async function triggerWheelSpin() {
    if (window.SpinWheel.isSpinning()) return;
    window.SoundFX.click();
    $('btn-spin-now').disabled = true;
    $('btn-wheel-center-spin').disabled = true;
    $('wheel-subtitle').textContent = 'Roda berputar... deg-degan nih! 🥁';

    const targetIdx = pickNextPlayerIndex();
    const winner = await window.SpinWheel.spinTo(targetIdx);
    if (!winner) return;

    state.activePlayerIndex = targetIdx;
    $('wheel-result-avatar').textContent = winner.avatar;
    $('wheel-result-name').textContent = winner.name;
    $('wheel-result-banner').style.setProperty('--result-color', winner.color);
    $('wheel-result-banner').classList.remove('hidden');
    $('wheel-subtitle').textContent = `Yay! Giliran ${winner.name} untuk menjawab soal!`;

    $('btn-spin-now').classList.add('hidden');
    $('btn-wheel-continue').classList.remove('hidden');
    window.Confetti.burst(35, 0.45);
  }

  function quickRandomPick() {
    window.SoundFX.wheelWin();
    const targetIdx = pickNextPlayerIndex();
    state.activePlayerIndex = targetIdx;
    state.phase = 'CHOOSE_CATEGORY';
    const p = state.players[targetIdx];
    showBoardToast(`🎯 Giliran ${p.avatar} ${p.name}!`, 'info');
    saveGame();
    updateArenaUI();
  }

  // ==================== QUESTION FLOW ====================

  function selectCategory(cat) {
    window.SoundFX.click();
    state.selectedCategory = cat;
    state.phase = 'CHOOSE_WEIGHT';
    updateArenaUI();
  }

  function selectWeightAndOpenQuestion(weightKey) {
    window.SoundFX.click();
    state.selectedWeight = weightKey;
    const p = state.players[state.activePlayerIndex];
    if (weightKey === 'hard') {
      p.stats.hardPicked += 1;
    }

    const q = window.ULARZZ_QUESTIONS.getQuestion(state.selectedCategory, weightKey);
    state.currentQuestion = q;
    state.lastAnswerCorrect = null;
    state.phase = 'QUESTION';

    openQuestionModal(p, q);
  }

  function openQuestionModal(player, q) {
    $('q-player-avatar').textContent = player.avatar;
    $('q-player-name').textContent = player.name;
    $('q-category-badge').textContent = q.category === 'math' ? '🔢 Matematika' : '🌍 Umum';
    $('q-weight-badge').textContent = `${q.weight.emoji} ${q.weight.label} (±${q.weight.steps})`;
    $('q-weight-badge').dataset.level = q.weight.key;
    $('q-topic-tag').textContent = q.topic;
    $('question-text').textContent = q.question;

    $('question-feedback').classList.add('hidden');

    const optionsWrap = $('question-options');
    optionsWrap.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    const colorClasses = ['opt-a', 'opt-b', 'opt-c', 'opt-d'];

    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `option-answer-btn ${colorClasses[idx]}`;
      btn.innerHTML = `
        <span class="opt-letter">${letters[idx]}</span>
        <span class="opt-text">${escapeHtml(optText)}</span>
      `;
      btn.addEventListener('click', () => handleAnswerSelection(idx));
      optionsWrap.appendChild(btn);
    });

    $('modal-question').classList.remove('hidden');

    // Start countdown timer if enabled
    if (state.timerSeconds > 0) {
      startQuestionTimer(state.timerSeconds);
    } else {
      $('q-timer-wrap').classList.add('hidden');
    }
  }

  function startQuestionTimer(seconds) {
    stopQuestionTimer();
    timerRemaining = seconds;
    const wrap = $('q-timer-wrap');
    const bar = $('q-timer-bar');
    const txt = $('q-timer-text');

    wrap.classList.remove('hidden');
    bar.style.width = '100%';
    bar.className = 'q-timer-bar';
    txt.textContent = `${seconds}d`;

    const startTime = Date.now();
    const totalMs = seconds * 1000;

    timerInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const leftMs = Math.max(0, totalMs - elapsed);
      const pct = (leftMs / totalMs) * 100;
      const secsLeft = Math.ceil(leftMs / 1000);

      bar.style.width = `${pct}%`;
      txt.textContent = `${secsLeft}d`;

      if (secsLeft <= 5) {
        bar.classList.add('timer-danger');
        if (secsLeft !== timerRemaining && secsLeft > 0) {
          window.SoundFX.tick();
        }
      } else if (secsLeft <= 10) {
        bar.classList.add('timer-warn');
      }
      timerRemaining = secsLeft;

      if (leftMs <= 0) {
        stopQuestionTimer();
        handleAnswerSelection(-1); // Timeout = wrong
      }
    }, 80);
  }

  function stopQuestionTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function handleAnswerSelection(selectedIdx) {
    if (state.lastAnswerCorrect !== null) return; // already answered
    stopQuestionTimer();

    const q = state.currentQuestion;
    const p = state.players[state.activePlayerIndex];
    const isCorrect = selectedIdx === q.correctIndex;
    const isTimeout = selectedIdx === -1;

    state.lastAnswerCorrect = isCorrect;
    p.stats.turns += 1;

    // Style all option buttons
    const buttons = Array.from($('question-options').children);
    buttons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === q.correctIndex) {
        btn.classList.add('opt-correct');
      } else if (idx === selectedIdx && !isCorrect) {
        btn.classList.add('opt-wrong');
      } else {
        btn.classList.add('opt-dim');
      }
    });

    const feedbackEl = $('question-feedback');
    const steps = q.weight.steps;

    if (isCorrect) {
      p.stats.correct += 1;
      if (q.category === 'math') p.stats.mathCorrect += 1;
      window.SoundFX.correct();
      window.Confetti.burst(40, 0.55);

      feedbackEl.className = 'question-feedback feedback-correct';
      $('feedback-icon').textContent = '🎉';
      $('feedback-title').textContent = `BENAR! ${p.name} maju +${steps} langkah!`;
      $('feedback-detail').textContent = q.info;
    } else {
      p.stats.wrong += 1;
      window.SoundFX.wrong();

      feedbackEl.className = 'question-feedback feedback-wrong';
      $('feedback-icon').textContent = isTimeout ? '⏰' : '😅';
      $('feedback-title').textContent = isTimeout
        ? `WAKTU HABIS! ${p.name} mundur −${steps} langkah!`
        : `KURANG TEPAT! ${p.name} mundur −${steps} langkah!`;
      $('feedback-detail').textContent = `Jawaban benar: ${q.options[q.correctIndex]}. ${q.info}`;
    }

    feedbackEl.classList.remove('hidden');
  }

  // ==================== BOARD MOVEMENT & SNAKES/LADDERS ====================

  async function executeBoardMovement() {
    state.phase = 'ANIMATING';
    updateArenaUI();

    const p = state.players[state.activePlayerIndex];
    const q = state.currentQuestion;
    const board = window.ULARZZ_BOARDS[state.boardSize];
    const steps = q.weight.steps;
    const isForward = Boolean(state.lastAnswerCorrect);

    const startPos = p.position;
    const targetPos = isForward
      ? Math.min(board.size, startPos + steps)
      : Math.max(1, startPos - steps);

    // Build step-by-step path
    const pathTiles = [];
    if (targetPos > startPos) {
      for (let t = startPos + 1; t <= targetPos; t++) pathTiles.push(t);
    } else if (targetPos < startPos) {
      for (let t = startPos - 1; t >= targetPos; t--) pathTiles.push(t);
    }

    let logMsg = '';
    if (pathTiles.length === 0 && !isForward) {
      showBoardToast(`😅 ${p.avatar} ${p.name} tetap aman di Kotak 1!`, 'info');
      logMsg = `${p.avatar} ${p.name} salah (−${steps}), tetap aman di Kotak 1.`;
      await sleep(750);
    } else {
      showBoardToast(
        isForward
          ? `🚀 ${p.avatar} ${p.name} maju +${steps} langkah!`
          : `⏪ ${p.avatar} ${p.name} mundur −${steps} langkah!`,
        isForward ? 'good' : 'bad'
      );
      await window.BoardRenderer.animatePawnSteps(p, state.players, pathTiles, isForward);
      logMsg = isForward
        ? `${p.avatar} ${p.name} benar (+${steps}) → Kotak ${p.position}`
        : `${p.avatar} ${p.name} salah (−${steps}) → Kotak ${p.position}`;
    }

    renderLeaderboard();

    // Check Ladder or Snake on landed tile!
    const ladder = board.ladders.find((l) => l.from === p.position);
    const snake = board.snakes.find((s) => s.from === p.position);

    if (ladder) {
      p.stats.laddersClimbed += 1;
      showBoardToast(`🪜 YEAY! ${p.name} naik tangga ${ladder.from} → ${ladder.to}!`, 'ladder');
      window.Confetti.burst(55, 0.4);
      await sleep(320);
      await window.BoardRenderer.animatePawnSlide(p, state.players, ladder.from, ladder.to, 'ladder');
      logMsg += ` → 🪜 Naik ke ${ladder.to}!`;
      renderLeaderboard();
    } else if (snake) {
      p.stats.snakesBitten += 1;
      showBoardToast(`🐍 WADUH! ${p.name} kena ular ${snake.from} → ${snake.to}!`, 'snake');
      await sleep(320);
      await window.BoardRenderer.animatePawnSlide(p, state.players, snake.from, snake.to, 'snake');
      logMsg += ` → 🐍 Turun ke ${snake.to}!`;
      renderLeaderboard();
    }

    addLog(logMsg);

    // Check Win Condition
    if (p.position >= board.size) {
      state.phase = 'WINNER';
      state.winnerId = p.id;
      addLog(`🏆 ${p.avatar} ${p.name} MENCAPAI FINISH & MENJADI JUARA ULARZZ!`);
      clearSave();
      updateArenaUI();
      await sleep(450);
      showWinnerModal();
      return;
    }

    // Prepare next turn
    state.turnNumber += 1;
    state.phase = 'SPIN';
    state.selectedCategory = null;
    state.selectedWeight = null;
    state.currentQuestion = null;
    state.lastAnswerCorrect = null;

    saveGame();
    updateArenaUI();
  }

  function showBoardToast(message, variant = 'info') {
    const toast = $('board-toast');
    toast.textContent = message;
    toast.className = `board-toast toast-${variant}`;
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toast.classList.add('hidden');
    }, 2600);
  }

  // ==================== WINNER PODIUM ====================

  function showWinnerModal() {
    window.SoundFX.victory();
    window.Confetti.celebration();

    const sorted = state.players
      .slice()
      .sort((a, b) => b.position - a.position || b.stats.correct - a.stats.correct);

    const champion = sorted[0];
    $('winner-title').textContent = `🏆 ${champion.name.toUpperCase()} JUARA!`;
    $('winner-subtitle').textContent = `${champion.avatar} Berhasil menaklukkan papan ${state.boardSize} kotak ULARZZ!`;

    // Podium (top 3)
    const podiumEl = $('winner-podium');
    podiumEl.innerHTML = '';
    const podiumOrder =
      sorted.length >= 3
        ? [
            { player: sorted[1], place: 2, medal: '🥈' },
            { player: sorted[0], place: 1, medal: '🥇' },
            { player: sorted[2], place: 3, medal: '🥉' },
          ]
        : [
            { player: sorted[0], place: 1, medal: '🥇' },
            ...(sorted[1] ? [{ player: sorted[1], place: 2, medal: '🥈' }] : []),
          ];

    podiumOrder.forEach(({ player, place, medal }) => {
      const col = document.createElement('div');
      col.className = `podium-col podium-place-${place}`;
      col.innerHTML = `
        <div class="podium-avatar" style="background:${player.color}">${player.avatar}</div>
        <strong class="podium-name">${escapeHtml(player.name)}</strong>
        <span class="podium-pos">Kotak ${player.position}</span>
        <div class="podium-block">${medal}</div>
      `;
      podiumEl.appendChild(col);
    });

    // Fun Family Awards
    const awardsEl = $('winner-awards');
    awardsEl.innerHTML = '';
    const awards = [];

    const topCorrect = maxBy(state.players, (p) => p.stats.correct);
    if (topCorrect && topCorrect.stats.correct > 0) {
      awards.push({ icon: '🧠', title: 'Si Paling Pintar', who: `${topCorrect.avatar} ${topCorrect.name}`, detail: `${topCorrect.stats.correct} jawaban benar` });
    }
    const topMath = maxBy(state.players, (p) => p.stats.mathCorrect);
    if (topMath && topMath.stats.mathCorrect > 0) {
      awards.push({ icon: '🧮', title: 'Master Matematika', who: `${topMath.avatar} ${topMath.name}`, detail: `${topMath.stats.mathCorrect} soal hitung benar` });
    }
    const topBrave = maxBy(state.players, (p) => p.stats.hardPicked);
    if (topBrave && topBrave.stats.hardPicked > 0) {
      awards.push({ icon: '🔥', title: 'Paling Pemberani', who: `${topBrave.avatar} ${topBrave.name}`, detail: `${topBrave.stats.hardPicked}× pilih soal Sulit` });
    }
    const topSnake = maxBy(state.players, (p) => p.stats.snakesBitten);
    if (topSnake && topSnake.stats.snakesBitten > 0) {
      awards.push({ icon: '🐍', title: 'Magnet Ular', who: `${topSnake.avatar} ${topSnake.name}`, detail: `${topSnake.stats.snakesBitten}× digigit ular!` });
    }
    const topLadder = maxBy(state.players, (p) => p.stats.laddersClimbed);
    if (topLadder && topLadder.stats.laddersClimbed > 0) {
      awards.push({ icon: '🪜', title: 'Sahabat Tangga', who: `${topLadder.avatar} ${topLadder.name}`, detail: `${topLadder.stats.laddersClimbed}× naik tangga` });
    }

    awards.slice(0, 4).forEach((aw) => {
      const card = document.createElement('div');
      card.className = 'award-chip';
      card.innerHTML = `
        <span class="award-icon">${aw.icon}</span>
        <div>
          <small>${aw.title}</small>
          <strong>${escapeHtml(aw.who)}</strong>
          <span>${aw.detail}</span>
        </div>
      `;
      awardsEl.appendChild(card);
    });

    $('modal-winner').classList.remove('hidden');
  }

  function restartSamePlayers() {
    window.ULARZZ_QUESTIONS.resetUsed();
    state.players.forEach((p) => {
      p.position = 1;
      p.stats = {
        turns: 0,
        correct: 0,
        wrong: 0,
        mathCorrect: 0,
        hardPicked: 0,
        laddersClimbed: 0,
        snakesBitten: 0,
      };
    });
    state.turnNumber = 1;
    state.phase = 'SPIN';
    state.activePlayerIndex = null;
    state.selectedCategory = null;
    state.selectedWeight = null;
    state.currentQuestion = null;
    state.lastAnswerCorrect = null;
    state.remainingTurnPool = state.players.map((_, idx) => idx);
    state.winnerId = null;
    state.logs = [`🔄 Ronde baru ULARZZ (${state.boardSize} kotak) dimulai!`];

    enterArena();
    saveGame();
  }

  // ==================== LOCALSTORAGE PERSISTENCE ====================

  function saveGame() {
    if (!state || state.phase === 'WINNER') return;
    try {
      const snapshot = {
        boardSize: state.boardSize,
        timerSeconds: state.timerSeconds,
        spinMode: state.spinMode,
        players: state.players,
        turnNumber: state.turnNumber,
        remainingTurnPool: state.remainingTurnPool,
        logs: state.logs,
      };
      localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
    } catch (_) {
      // Ignore storage quota / private mode errors
    }
  }

  function clearSave() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch (_) {}
  }

  function checkSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) {
        $('resume-banner').classList.add('hidden');
        return;
      }
      const snap = JSON.parse(raw);
      if (!snap || !Array.isArray(snap.players) || snap.players.length < 2) {
        $('resume-banner').classList.add('hidden');
        return;
      }
      $('resume-meta').textContent = `${snap.players.length} Pemain • Papan ${snap.boardSize} Kotak • Giliran #${snap.turnNumber}`;
      $('resume-banner').classList.remove('hidden');
    } catch (_) {
      $('resume-banner').classList.add('hidden');
    }
  }

  function resumeSavedGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const snap = JSON.parse(raw);
      window.SoundFX.click();
      state = {
        ...snap,
        phase: 'SPIN',
        activePlayerIndex: null,
        selectedCategory: null,
        selectedWeight: null,
        currentQuestion: null,
        lastAnswerCorrect: null,
        winnerId: null,
      };
      enterArena();
    } catch (_) {
      clearSave();
    }
  }

  // ==================== HELPERS ====================

  function maxBy(arr, fn) {
    if (!arr.length) return null;
    return arr.reduce((best, cur) => (fn(cur) > fn(best) ? cur : best), arr[0]);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  document.addEventListener('DOMContentLoaded', init);
})();
