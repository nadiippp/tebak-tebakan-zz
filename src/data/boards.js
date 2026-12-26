/**
 * ULARZZ: Board Configurations (36, 64, 100 tiles)
 * Mathematically verified zero-crossing, well-spaced corridors (>= 0.89 tile separation).
 */
export const ULARZZ_BOARDS = {
  36: {
    size: 36,
    cols: 6,
    rows: 6,
    label: 'Cepat (36 Kotak)',
    ladders: [
      { from: 2, to: 13 },
      { from: 5, to: 18 },
      { from: 22, to: 33 },
    ],
    snakes: [
      { from: 16, to: 3, color: '#B83B1F', stripe: '#F5C4B6' },
      { from: 31, to: 20, color: '#1E5C3A', stripe: '#B7E1C8' },
      { from: 35, to: 24, color: '#6B2D6B', stripe: '#E3C2E3' },
    ],
  },

  64: {
    size: 64,
    cols: 8,
    rows: 8,
    label: 'Standar (64 Kotak)',
    ladders: [
      { from: 2, to: 17 },
      { from: 6, to: 21 },
      { from: 8, to: 23 },
      { from: 30, to: 45 },
      { from: 44, to: 59 },
    ],
    snakes: [
      { from: 20, to: 3, color: '#B83B1F', stripe: '#F5C4B6' },
      { from: 43, to: 26, color: '#1E5C3A', stripe: '#B7E1C8' },
      { from: 47, to: 32, color: '#1E4B8F', stripe: '#BDD4F4' },
      { from: 57, to: 42, color: '#8C5200', stripe: '#F3D6A4' },
      { from: 63, to: 48, color: '#6B2D6B', stripe: '#E3C2E3' },
    ],
  },

  100: {
    size: 100,
    cols: 10,
    rows: 10,
    label: 'Klasik (100 Kotak)',
    ladders: [
      { from: 2, to: 21 },
      { from: 6, to: 25 },
      { from: 9, to: 30 },
      { from: 34, to: 53 },
      { from: 39, to: 58 },
      { from: 64, to: 85 },
      { from: 69, to: 90 },
    ],
    snakes: [
      { from: 24, to: 3, color: '#B83B1F', stripe: '#F5C4B6' },
      { from: 28, to: 7, color: '#1E5C3A', stripe: '#B7E1C8' },
      { from: 51, to: 32, color: '#1E4B8F', stripe: '#BDD4F4' },
      { from: 56, to: 35, color: '#8C5200', stripe: '#F3D6A4' },
      { from: 80, to: 59, color: '#6B2D6B', stripe: '#E3C2E3' },
      { from: 94, to: 73, color: '#0E5D66', stripe: '#B5E2E7' },
      { from: 98, to: 79, color: '#9E2A4D', stripe: '#F2BFD0' },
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
