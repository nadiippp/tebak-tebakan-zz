/**
 * ULARZZ — Board Configurations (36, 64, 100 tiles)
 * Guaranteed non-overlapping ladders & snakes, never starting on 1 or ending/starting on FINISH.
 */
window.ULARZZ_BOARDS = {
  36: {
    size: 36,
    cols: 6,
    rows: 6,
    label: 'Cepat (36 Kotak)',
    // Bottom -> Top
    ladders: [
      { from: 3, to: 15 },
      { from: 8, to: 20 },
      { from: 13, to: 26 },
      { from: 19, to: 31 },
      { from: 22, to: 34 },
    ],
    // Head -> Tail
    snakes: [
      { from: 17, to: 6, color: '#ef4444', stripe: '#fca5a5' },
      { from: 24, to: 11, color: '#8b5cf6', stripe: '#ddd6fe' },
      { from: 29, to: 16, color: '#10b981', stripe: '#a7f3d0' },
      { from: 33, to: 21, color: '#f97316', stripe: '#fed7aa' },
      { from: 35, to: 25, color: '#ec4899', stripe: '#fbcfe8' },
    ],
  },

  64: {
    size: 64,
    cols: 8,
    rows: 8,
    label: 'Standar (64 Kotak)',
    ladders: [
      { from: 4, to: 19 },
      { from: 9, to: 27 },
      { from: 15, to: 34 },
      { from: 22, to: 42 },
      { from: 31, to: 49 },
      { from: 40, to: 58 },
      { from: 46, to: 61 },
    ],
    snakes: [
      { from: 18, to: 6, color: '#ef4444', stripe: '#fca5a5' },
      { from: 29, to: 12, color: '#8b5cf6', stripe: '#ddd6fe' },
      { from: 38, to: 21, color: '#10b981', stripe: '#a7f3d0' },
      { from: 47, to: 26, color: '#f97316', stripe: '#fed7aa' },
      { from: 54, to: 35, color: '#06b6d4', stripe: '#a5f3fc' },
      { from: 60, to: 43, color: '#ec4899', stripe: '#fbcfe8' },
      { from: 63, to: 45, color: '#eab308', stripe: '#fef08a' },
    ],
  },

  100: {
    size: 100,
    cols: 10,
    rows: 10,
    label: 'Klasik (100 Kotak)',
    ladders: [
      { from: 4, to: 25 },
      { from: 13, to: 46 },
      { from: 20, to: 39 },
      { from: 33, to: 52 },
      { from: 42, to: 63 },
      { from: 50, to: 69 },
      { from: 62, to: 81 },
      { from: 74, to: 92 },
    ],
    snakes: [
      { from: 27, to: 7, color: '#ef4444', stripe: '#fca5a5' },
      { from: 40, to: 19, color: '#8b5cf6', stripe: '#ddd6fe' },
      { from: 54, to: 31, color: '#10b981', stripe: '#a7f3d0' },
      { from: 66, to: 45, color: '#f97316', stripe: '#fed7aa' },
      { from: 76, to: 57, color: '#06b6d4', stripe: '#a5f3fc' },
      { from: 89, to: 68, color: '#ec4899', stripe: '#fbcfe8' },
      { from: 95, to: 75, color: '#eab308', stripe: '#fef08a' },
      { from: 99, to: 78, color: '#dc2626', stripe: '#fecaca' },
    ],
  },
};

/**
 * Convert tile number (1..size) to grid coordinates (rowFromTop, colFromLeft)
 * Standard Snakes & Ladders zig-zag (boustrophedon) starting at bottom-left = 1.
 */
window.getTileCoords = function getTileCoords(tileNum, cols, rows) {
  const zeroBased = tileNum - 1;
  const rowFromBottom = Math.floor(zeroBased / cols);
  const posInRow = zeroBased % cols;
  const col = rowFromBottom % 2 === 0 ? posInRow : cols - 1 - posInRow;
  const rowFromTop = rows - 1 - rowFromBottom;
  return { rowFromTop, col, rowFromBottom };
};
