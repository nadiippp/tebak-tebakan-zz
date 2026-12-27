/**
 * ULARZZ: Currency Helpers (Rp500 per kotak, Rp50.000 di kotak 100)
 */
export const VALUE_PER_TILE = 500;

export function formatRupiah(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return `Rp${num.toLocaleString('id-ID')}`;
}

export function tileToAmount(tileNum) {
  return Math.max(0, Math.round(Number(tileNum) || 0)) * VALUE_PER_TILE;
}

export function tileToRupiah(tileNum) {
  return formatRupiah(tileToAmount(tileNum));
}
