/**
 * ULARZZ: Board Configurations & Lively Random Board Generator (36, 64, 100 tiles)
 * Generates varied short, medium, and giant snakes & ladders with mixed angles
 * and controlled crossings so every board feels dynamic, organic, and readable.
 */

const SNAKE_PALETTE = [
  { color: '#B83B1F', stripe: '#F5C4B6' },
  { color: '#1E5C3A', stripe: '#B7E1C8' },
  { color: '#1E4B8F', stripe: '#BDD4F4' },
  { color: '#8C5200', stripe: '#F3D6A4' },
  { color: '#6B2D6B', stripe: '#E3C2E3' },
  { color: '#0E5D66', stripe: '#B5E2E7' },
  { color: '#9E2A4D', stripe: '#F2BFD0' },
  { color: '#4B5D16', stripe: '#D4E0AC' },
];

// Fallback hand-crafted lively organic boards (varied lengths + angles)
export const ULARZZ_BOARDS = {
  36: {
    size: 36,
    cols: 6,
    rows: 6,
    label: 'Cepat (36 Kotak)',
    ladders: [
      { from: 2, to: 13 },
      { from: 5, to: 19 },
      { from: 10, to: 28 },
      { from: 29, to: 31 },
    ],
    snakes: [
      { from: 16, to: 3, ...SNAKE_PALETTE[0] },
      { from: 30, to: 17, ...SNAKE_PALETTE[1] },
      { from: 33, to: 14, ...SNAKE_PALETTE[2] },
      { from: 35, to: 24, ...SNAKE_PALETTE[4] },
    ],
  },

  64: {
    size: 64,
    cols: 8,
    rows: 8,
    label: 'Standar (64 Kotak)',
    ladders: [
      { from: 4, to: 22 },
      { from: 10, to: 27 },
      { from: 14, to: 44 },
      { from: 26, to: 56 },
      { from: 36, to: 59 },
      { from: 51, to: 55 },
    ],
    snakes: [
      { from: 24, to: 7, ...SNAKE_PALETTE[0] },
      { from: 33, to: 15, ...SNAKE_PALETTE[1] },
      { from: 46, to: 21, ...SNAKE_PALETTE[2] },
      { from: 50, to: 17, ...SNAKE_PALETTE[3] },
      { from: 58, to: 42, ...SNAKE_PALETTE[4] },
      { from: 62, to: 47, ...SNAKE_PALETTE[5] },
    ],
  },

  100: {
    size: 100,
    cols: 10,
    rows: 10,
    label: 'Klasik (100 Kotak)',
    ladders: [
      { from: 3, to: 40 },
      { from: 8, to: 12 },
      { from: 14, to: 69 },
      { from: 25, to: 47 },
      { from: 44, to: 87 },
      { from: 55, to: 73 },
      { from: 59, to: 81 },
      { from: 67, to: 85 },
    ],
    snakes: [
      { from: 29, to: 7, ...SNAKE_PALETTE[0] },
      { from: 34, to: 16, ...SNAKE_PALETTE[1] },
      { from: 38, to: 20, ...SNAKE_PALETTE[2] },
      { from: 53, to: 26, ...SNAKE_PALETTE[3] },
      { from: 75, to: 65, ...SNAKE_PALETTE[4] },
      { from: 77, to: 42, ...SNAKE_PALETTE[5] },
      { from: 93, to: 49, ...SNAKE_PALETTE[6] },
      { from: 96, to: 57, ...SNAKE_PALETTE[7] },
    ],
  },
};

export function getTileCoords(tileNum, cols, rows) {
  const zeroBased = tileNum - 1;
  const rowFromBottom = Math.floor(zeroBased / cols);
  const posInRow = zeroBased % cols;
  const col = rowFromBottom % 2 === 0 ? posInRow : cols - 1 - posInRow;
  const rowFromTop = rows - 1 - rowFromBottom;
  return { rowFromTop, col, rowFromBottom };
}

function rcToTile(col, rowFromBottom, cols) {
  const pos = rowFromBottom % 2 === 0 ? col : cols - 1 - col;
  return rowFromBottom * cols + pos + 1;
}

function ccw(A, B, C) {
  return (C.y - A.y) * (B.x - A.x) > (B.y - A.y) * (C.x - A.x);
}

function segmentsIntersect(A, B, C, D) {
  return ccw(A, C, D) !== ccw(B, C, D) && ccw(A, B, C) !== ccw(A, B, D);
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shufflePalette() {
  const copy = SNAKE_PALETTE.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generate a fresh, lively, varied board for the given size (36, 64, or 100).
 * Mixes giant (4-5 row), medium (2-3 row), and short (1-2 row) ladders & snakes
 * leaning in varied directions with max 1 crossing per piece.
 */
export function generateRandomBoard(size) {
  const base = ULARZZ_BOARDS[size] || ULARZZ_BOARDS[100];
  const { cols, rows, label } = base;

  const specs =
    size === 36
      ? { ladders: [3, 2, 2, 1], snakes: [3, 2, 2, 1] }
      : size === 64
      ? { ladders: [4, 3, 3, 2, 2, 1], snakes: [4, 3, 3, 2, 2, 1] }
      : { ladders: [5, 4, 3, 3, 2, 2, 2, 1], snakes: [5, 4, 3, 3, 2, 2, 2, 1] };

  const maxTotalCrossings = size === 36 ? 2 : size === 64 ? 3 : 4;

  for (let attempt = 0; attempt < 60; attempt++) {
    const used = new Set([1, size]);
    const placed = [];
    let ok = true;

    const tasks = [];
    const maxLen = Math.max(specs.ladders.length, specs.snakes.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < specs.ladders.length) tasks.push({ kind: 'ladder', span: specs.ladders[i] });
      if (i < specs.snakes.length) tasks.push({ kind: 'snake', span: specs.snakes[i] });
    }

    for (const task of tasks) {
      let found = null;

      for (let tries = 0; tries < 140; tries++) {
        const lowRow = randInt(0, rows - 1 - task.span);
        const highRow = lowRow + task.span;
        const c1 = randInt(0, cols - 1);
        const dxChoices = task.span >= 4 ? [-3, -2, -1, 1, 2, 3] : [-2, -1, 1, 2];
        const dx = dxChoices[Math.floor(Math.random() * dxChoices.length)];
        const c2 = c1 + dx;
        if (c2 < 0 || c2 >= cols) continue;

        const lowTile = rcToTile(c1, lowRow, cols);
        const highTile = rcToTile(c2, highRow, cols);
        if (used.has(lowTile) || used.has(highTile)) continue;

        const from = task.kind === 'ladder' ? lowTile : highTile;
        const to = task.kind === 'ladder' ? highTile : lowTile;
        const ca = getTileCoords(from, cols, rows);
        const cb = getTileCoords(to, cols, rows);
        const a = { x: ca.col + 0.5, y: ca.rowFromTop + 0.5 };
        const b = { x: cb.col + 0.5, y: cb.rowFromTop + 0.5 };

        let myCross = 0;
        let bad = false;
        for (const p of placed) {
          if (segmentsIntersect(a, b, p.a, p.b)) {
            myCross++;
            if (p.crossings >= 1 || myCross > 1) {
              bad = true;
              break;
            }
          }
          const dEnd = Math.min(
            Math.hypot(a.x - p.a.x, a.y - p.a.y),
            Math.hypot(b.x - p.b.x, b.y - p.b.y)
          );
          if (dEnd < 1.1) {
            bad = true;
            break;
          }
        }

        const totalCross = placed.reduce((sum, p) => sum + p.crossings, 0) / 2;
        if (bad || totalCross + myCross > maxTotalCrossings) continue;

        found = { kind: task.kind, from, to, a, b, myCross };
        break;
      }

      if (!found) {
        ok = false;
        break;
      }

      used.add(found.from);
      used.add(found.to);
      for (const p of placed) {
        if (segmentsIntersect(found.a, found.b, p.a, p.b)) {
          p.crossings += 1;
        }
      }
      placed.push({ ...found, crossings: found.myCross });
    }

    if (ok) {
      const palette = shufflePalette();
      const ladders = placed
        .filter((p) => p.kind === 'ladder')
        .map((p) => ({ from: p.from, to: p.to }))
        .sort((a, b) => a.from - b.from);
      const snakes = placed
        .filter((p) => p.kind === 'snake')
        .sort((a, b) => a.from - b.from)
        .map((p, i) => ({
          from: p.from,
          to: p.to,
          ...palette[i % palette.length],
        }));

      return { size, cols, rows, label, ladders, snakes };
    }
  }

  return base;
}
