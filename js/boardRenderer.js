/**
 * ULARZZ — Board Renderer (Grid, SVG Wooden Ladders, Expressive Cartoon Snakes & Animated Pawns)
 */
window.BoardRenderer = (function () {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const CELL = 100; // Virtual SVG units per tile

  // Soft, vibrant pastel tile palette for checkerboard warmth
  const TILE_PALETTE = [
    '#fff8e7', // warm cream
    '#dcfce7', // soft mint
    '#e0f2fe', // sky blue
    '#fce7f3', // blush pink
    '#fef3c7', // butter yellow
    '#ede9fe', // lavender
  ];

  let currentBoard = null;
  let currentPlayers = [];
  let gridEl = null;
  let svgEl = null;
  let pawnsEl = null;
  let pawnEls = new Map();

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function tileCenterSVG(tileNum) {
    const { rowFromTop, col } = window.getTileCoords(tileNum, currentBoard.cols, currentBoard.rows);
    return {
      x: col * CELL + CELL / 2,
      y: rowFromTop * CELL + CELL / 2,
    };
  }

  function tileCenterPct(tileNum) {
    const { rowFromTop, col } = window.getTileCoords(tileNum, currentBoard.cols, currentBoard.rows);
    return {
      leftPct: ((col + 0.5) / currentBoard.cols) * 100,
      topPct: ((rowFromTop + 0.5) / currentBoard.rows) * 100,
    };
  }

  function init(boardConfig, players) {
    currentBoard = boardConfig;
    currentPlayers = players;
    gridEl = document.getElementById('board-grid');
    svgEl = document.getElementById('board-svg');
    pawnsEl = document.getElementById('board-pawns');
    pawnEls.clear();

    renderGrid();
    renderSvgOverlay();
    renderPawns(players);
  }

  function renderGrid() {
    const { cols, rows, size, ladders, snakes } = currentBoard;
    gridEl.innerHTML = '';
    gridEl.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
    gridEl.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
    gridEl.dataset.size = String(size);

    const ladderStarts = new Set(ladders.map((l) => l.from));
    const snakeHeads = new Set(snakes.map((s) => s.from));

    // Render row by row from top (0) to bottom (rows - 1)
    for (let r = 0; r < rows; r++) {
      const rowFromBottom = rows - 1 - r;
      for (let c = 0; c < cols; c++) {
        const posInRow = rowFromBottom % 2 === 0 ? c : cols - 1 - c;
        const tileNum = rowFromBottom * cols + posInRow + 1;

        const tile = document.createElement('div');
        tile.className = 'board-tile';
        tile.dataset.tile = String(tileNum);

        // Warm alternating pastel pattern
        const colorIdx = (rowFromBottom * 3 + c) % TILE_PALETTE.length;
        tile.style.backgroundColor = TILE_PALETTE[colorIdx];

        if (tileNum === 1) tile.classList.add('tile-start');
        if (tileNum === size) tile.classList.add('tile-finish');
        if (ladderStarts.has(tileNum)) tile.classList.add('tile-ladder-start');
        if (snakeHeads.has(tileNum)) tile.classList.add('tile-snake-head');

        const numSpan = document.createElement('span');
        numSpan.className = 'tile-num';
        numSpan.textContent = String(tileNum);
        tile.appendChild(numSpan);

        // Start / Finish labels
        if (tileNum === 1) {
          const badge = document.createElement('span');
          badge.className = 'tile-special-badge';
          badge.textContent = '🏁 START';
          tile.appendChild(badge);
        } else if (tileNum === size) {
          const badge = document.createElement('span');
          badge.className = 'tile-special-badge';
          badge.textContent = '🏆 FINISH';
          tile.appendChild(badge);
        } else {
          // Subtle direction arrow so kids easily trace zig-zag path
          const arrow = document.createElement('span');
          arrow.className = 'tile-arrow';
          if (posInRow === cols - 1 && tileNum < size) {
            arrow.textContent = '↑';
          } else {
            arrow.textContent = rowFromBottom % 2 === 0 ? '→' : '←';
          }
          tile.appendChild(arrow);
        }

        gridEl.appendChild(tile);
      }
    }
  }

  function renderSvgOverlay() {
    const { cols, rows, ladders, snakes } = currentBoard;
    const width = cols * CELL;
    const height = rows * CELL;

    svgEl.innerHTML = '';
    svgEl.setAttribute('viewBox', `0 0 ${width} ${height}`);

    // Defs for crisp shadows & gradients
    const defs = createSvgEl('defs');
    const shadowFilter = createSvgEl('filter', {
      id: 'board-drop-shadow',
      x: '-20%',
      y: '-20%',
      width: '140%',
      height: '140%',
    });
    shadowFilter.appendChild(
      createSvgEl('feDropShadow', {
        dx: 0,
        dy: 4,
        stdDeviation: 3.5,
        'flood-color': '#0f172a',
        'flood-opacity': 0.28,
      })
    );
    defs.appendChild(shadowFilter);
    svgEl.appendChild(defs);

    // Layer 1: Ladders
    const laddersGroup = createSvgEl('g', { class: 'svg-ladders-layer' });
    ladders.forEach((ladder) => {
      laddersGroup.appendChild(buildLadderSvg(ladder));
    });
    svgEl.appendChild(laddersGroup);

    // Layer 2: Snakes
    const snakesGroup = createSvgEl('g', { class: 'svg-snakes-layer' });
    snakes.forEach((snake, idx) => {
      snakesGroup.appendChild(buildSnakeSvg(snake, idx));
    });
    svgEl.appendChild(snakesGroup);
  }

  function buildLadderSvg(ladder) {
    const start = tileCenterSVG(ladder.from);
    const end = tileCenterSVG(ladder.to);

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dist = Math.hypot(dx, dy);
    const ux = dx / dist;
    const uy = dy / dist;
    // Perpendicular unit vector
    const px = -uy;
    const py = ux;

    // Pull endpoints slightly inward so tile numbers remain readable
    const trim = 14;
    const sx = start.x + ux * trim;
    const sy = start.y + uy * trim;
    const ex = end.x - ux * trim;
    const ey = end.y - uy * trim;

    const halfWidth = 14;
    const g = createSvgEl('g', {
      class: 'svg-ladder',
      'data-ladder-from': ladder.from,
      filter: 'url(#board-drop-shadow)',
    });

    // Rungs first (behind rails)
    const usableLen = Math.max(30, dist - trim * 2);
    const rungCount = Math.max(3, Math.floor(usableLen / 30));
    for (let i = 1; i < rungCount; i++) {
      const t = i / rungCount;
      const rx = sx + (ex - sx) * t;
      const ry = sy + (ey - sy) * t;
      const x1 = rx + px * halfWidth;
      const y1 = ry + py * halfWidth;
      const x2 = rx - px * halfWidth;
      const y2 = ry - py * halfWidth;

      g.appendChild(
        createSvgEl('line', {
          x1,
          y1,
          x2,
          y2,
          stroke: '#78350f',
          'stroke-width': 8,
          'stroke-linecap': 'round',
        })
      );
      g.appendChild(
        createSvgEl('line', {
          x1,
          y1,
          x2,
          y2,
          stroke: '#fbbf24',
          'stroke-width': 4.2,
          'stroke-linecap': 'round',
        })
      );
    }

    // Two side rails
    [-1, 1].forEach((side) => {
      const rx1 = sx + px * halfWidth * side;
      const ry1 = sy + py * halfWidth * side;
      const rx2 = ex + px * halfWidth * side;
      const ry2 = ey + py * halfWidth * side;

      g.appendChild(
        createSvgEl('line', {
          x1: rx1,
          y1: ry1,
          x2: rx2,
          y2: ry2,
          stroke: '#78350f',
          'stroke-width': 10,
          'stroke-linecap': 'round',
        })
      );
      g.appendChild(
        createSvgEl('line', {
          x1: rx1,
          y1: ry1,
          x2: rx2,
          y2: ry2,
          stroke: '#f59e0b',
          'stroke-width': 5.8,
          'stroke-linecap': 'round',
        })
      );
      g.appendChild(
        createSvgEl('line', {
          x1: rx1,
          y1: ry1,
          x2: rx2,
          y2: ry2,
          stroke: '#fde68a',
          'stroke-width': 1.8,
          'stroke-linecap': 'round',
          opacity: 0.75,
        })
      );
    });

    return g;
  }

  function buildSnakeSvg(snake, idx) {
    const head = tileCenterSVG(snake.from);
    const tail = tileCenterSVG(snake.to);

    const dx = tail.x - head.x;
    const dy = tail.y - head.y;
    const dist = Math.hypot(dx, dy);
    const ux = dx / dist;
    const uy = dy / dist;
    const px = -uy;
    const py = ux;

    // Graceful S-curve control points
    const bendDir = idx % 2 === 0 ? 1 : -1;
    const amp = Math.min(72, Math.max(36, dist * 0.24));

    const c1x = head.x + dx * 0.28 + px * amp * bendDir;
    const c1y = head.y + dy * 0.28 + py * amp * bendDir;
    const c2x = head.x + dx * 0.72 - px * amp * bendDir;
    const c2y = head.y + dy * 0.72 - py * amp * bendDir;

    const pathD = `M ${head.x} ${head.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tail.x} ${tail.y}`;

    const g = createSvgEl('g', {
      class: 'svg-snake',
      'data-snake-from': snake.from,
      filter: 'url(#board-drop-shadow)',
    });

    // Dark outline for crisp pop
    g.appendChild(
      createSvgEl('path', {
        d: pathD,
        fill: 'none',
        stroke: '#1e293b',
        'stroke-width': 20,
        'stroke-linecap': 'round',
      })
    );

    // Main vibrant body
    g.appendChild(
      createSvgEl('path', {
        d: pathD,
        fill: 'none',
        stroke: snake.color,
        'stroke-width': 14.5,
        'stroke-linecap': 'round',
      })
    );

    // Playful stripes along body
    g.appendChild(
      createSvgEl('path', {
        d: pathD,
        fill: 'none',
        stroke: snake.stripe,
        'stroke-width': 9,
        'stroke-linecap': 'round',
        'stroke-dasharray': '4 16',
        opacity: 0.9,
      })
    );

    // Subtle glossy shine line
    g.appendChild(
      createSvgEl('path', {
        d: pathD,
        fill: 'none',
        stroke: '#ffffff',
        'stroke-width': 2.2,
        'stroke-linecap': 'round',
        opacity: 0.35,
      })
    );

    // Tail tip dot
    g.appendChild(
      createSvgEl('circle', {
        cx: tail.x,
        cy: tail.y,
        r: 5.5,
        fill: snake.color,
        stroke: '#1e293b',
        'stroke-width': 2.5,
      })
    );

    // Head oriented opposite initial curve tangent so snake faces outward!
    const angleDeg = (Math.atan2(head.y - c1y, head.x - c1x) * 180) / Math.PI;
    const headGroup = createSvgEl('g', {
      transform: `translate(${head.x}, ${head.y}) rotate(${angleDeg})`,
    });

    // Cute forked tongue
    headGroup.appendChild(
      createSvgEl('path', {
        d: 'M 14 0 L 26 0 M 26 0 L 31 -4.5 M 26 0 L 31 4.5',
        fill: 'none',
        stroke: '#ef4444',
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
      })
    );

    // Head oval
    headGroup.appendChild(
      createSvgEl('ellipse', {
        cx: 2,
        cy: 0,
        rx: 15.5,
        ry: 12.5,
        fill: snake.color,
        stroke: '#1e293b',
        'stroke-width': 3,
      })
    );

    // Big expressive cartoon eyes
    [-5.5, 5.5].forEach((ey) => {
      headGroup.appendChild(
        createSvgEl('circle', {
          cx: 4,
          cy: ey,
          r: 4.5,
          fill: '#ffffff',
          stroke: '#1e293b',
          'stroke-width': 1.5,
        })
      );
      headGroup.appendChild(
        createSvgEl('circle', {
          cx: 5.6,
          cy: ey,
          r: 2.2,
          fill: '#0f172a',
        })
      );
      // Tiny eye sparkle
      headGroup.appendChild(
        createSvgEl('circle', {
          cx: 4.9,
          cy: ey - 1,
          r: 0.9,
          fill: '#ffffff',
        })
      );
    });

    g.appendChild(headGroup);
    return g;
  }

  function renderPawns(players) {
    currentPlayers = players;
    pawnsEl.innerHTML = '';
    pawnEls.clear();

    players.forEach((p) => {
      const el = document.createElement('div');
      el.className = 'board-pawn';
      el.dataset.playerId = p.id;
      el.style.setProperty('--pawn-color', p.color);
      el.title = `${p.name} (Kotak ${p.position})`;

      el.innerHTML = `
        <div class="pawn-disc">
          <span class="pawn-avatar">${p.avatar}</span>
        </div>
        <span class="pawn-label">${escapeHtml(p.name)}</span>
      `;
      pawnsEl.appendChild(el);
      pawnEls.set(p.id, el);
    });

    positionAllPawns(players, false);
  }

  function getClusterOffset(indexInTile, countInTile) {
    if (countInTile <= 1) return { ox: 0, oy: 0 };
    if (countInTile === 2) {
      return indexInTile === 0 ? { ox: -16, oy: -4 } : { ox: 16, oy: 6 };
    }
    const radius = countInTile <= 4 ? 17 : 20;
    const angle = (indexInTile / countInTile) * Math.PI * 2 - Math.PI / 4;
    return {
      ox: Math.cos(angle) * radius,
      oy: Math.sin(angle) * radius * 0.85,
    };
  }

  function positionAllPawns(players, animate = true) {
    currentPlayers = players;
    // Group players by tile
    const groups = new Map();
    players.forEach((p) => {
      if (!groups.has(p.position)) groups.set(p.position, []);
      groups.get(p.position).push(p);
    });

    groups.forEach((group, tileNum) => {
      const { leftPct, topPct } = tileCenterPct(tileNum);
      const isClustered = group.length >= 2;
      group.forEach((p, idx) => {
        const el = pawnEls.get(p.id);
        if (!el) return;
        const { ox, oy } = getClusterOffset(idx, group.length);
        el.classList.toggle('pawn-clustered', isClustered);
        el.style.transition = animate
          ? 'left 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.24s cubic-bezier(0.34, 1.56, 0.64, 1)'
          : 'none';
        el.style.left = `calc(${leftPct}% + ${ox}px)`;
        el.style.top = `calc(${topPct}% + ${oy}px)`;
        el.title = `${p.name} (Kotak ${p.position})`;
      });
    });
  }

  function setActivePawn(playerId) {
    pawnEls.forEach((el, id) => {
      el.classList.toggle('pawn-active', id === playerId);
    });
  }

  function pulseTile(tileNum, kind = 'step') {
    const tile = gridEl.querySelector(`.board-tile[data-tile="${tileNum}"]`);
    if (!tile) return;
    const cls = kind === 'ladder' ? 'tile-pulse-ladder' : kind === 'snake' ? 'tile-pulse-snake' : 'tile-pulse-step';
    tile.classList.remove('tile-pulse-step', 'tile-pulse-ladder', 'tile-pulse-snake');
    void tile.offsetWidth; // trigger reflow
    tile.classList.add(cls);
    setTimeout(() => tile.classList.remove(cls), 700);
  }

  function highlightFeature(kind, fromTile) {
    const selector = kind === 'ladder' ? `[data-ladder-from="${fromTile}"]` : `[data-snake-from="${fromTile}"]`;
    const el = svgEl.querySelector(selector);
    if (!el) return;
    el.classList.add('svg-feature-active');
    setTimeout(() => el.classList.remove('svg-feature-active'), 1400);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Animate a player hopping step-by-step along pathTiles (e.g. [5, 6, 7, 8] or [8, 7, 6])
   */
  async function animatePawnSteps(player, players, pathTiles, isForward) {
    const el = pawnEls.get(player.id);
    if (!el || pathTiles.length === 0) return;

    setActivePawn(player.id);

    for (let i = 0; i < pathTiles.length; i++) {
      const nextTile = pathTiles[i];
      player.position = nextTile;
      el.classList.add('pawn-hopping');
      positionAllPawns(players, true);
      pulseTile(nextTile, 'step');

      if (isForward) {
        window.SoundFX.hopForward(i);
      } else {
        window.SoundFX.hopBackward(i);
      }

      await sleep(270);
      el.classList.remove('pawn-hopping');
      await sleep(45);
    }
  }

  /**
   * Animate a smooth slide up a ladder or down a snake
   */
  async function animatePawnSlide(player, players, fromTile, toTile, kind) {
    const el = pawnEls.get(player.id);
    if (!el) return;

    highlightFeature(kind, fromTile);
    pulseTile(fromTile, kind);

    if (kind === 'ladder') {
      window.SoundFX.ladderClimb();
    } else {
      window.SoundFX.snakeSlide();
    }

    el.classList.add(kind === 'ladder' ? 'pawn-climbing' : 'pawn-sliding');
    el.style.transition =
      kind === 'ladder'
        ? 'left 0.78s cubic-bezier(0.22, 1, 0.36, 1), top 0.78s cubic-bezier(0.22, 1, 0.36, 1)'
        : 'left 0.85s cubic-bezier(0.65, 0, 0.35, 1), top 0.85s cubic-bezier(0.65, 0, 0.35, 1)';

    player.position = toTile;
    // Reposition target pawn directly with long transition, others normally
    const { leftPct, topPct } = tileCenterPct(toTile);
    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;

    await sleep(900);
    el.classList.remove('pawn-climbing', 'pawn-sliding');
    pulseTile(toTile, kind);
    positionAllPawns(players, true);
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return {
    init,
    positionAllPawns,
    setActivePawn,
    animatePawnSteps,
    animatePawnSlide,
    pulseTile,
  };
})();
