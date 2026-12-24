import React, { useEffect } from 'react';
import { SoundFX } from '../utils/audio';
import { formatRupiah, tileToAmount, tileToRupiah } from '../utils/format';
import { IconClose, getInitials } from './Icons';

function maxBy(arr, fn) {
  if (!arr.length) return null;
  return arr.reduce((best, cur) => (fn(cur) > fn(best) ? cur : best), arr[0]);
}

export default function WinnerModal({ isOpen, players, boardSize, onPlayAgainSame, onBackToSetup, onClose }) {
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !players.length) return null;

  const sorted = players
    .slice()
    .sort((a, b) => b.position - a.position || b.stats.correct - a.stats.correct);

  const champion = sorted[0];
  const totalEarnings = sorted.reduce((sum, p) => sum + tileToAmount(p.position), 0);

  const podiumOrder =
    sorted.length >= 3
      ? [
          { player: sorted[1], place: 2, label: 'Juara 2' },
          { player: sorted[0], place: 1, label: 'Juara 1' },
          { player: sorted[2], place: 3, label: 'Juara 3' },
        ]
      : [
          { player: sorted[0], place: 1, label: 'Juara 1' },
          ...(sorted[1] ? [{ player: sorted[1], place: 2, label: 'Juara 2' }] : []),
        ];

  const awards = [];
  const topCorrect = maxBy(players, (p) => p.stats.correct);
  if (topCorrect && topCorrect.stats.correct > 0) {
    awards.push({
      title: 'Paling Banyak Benar',
      who: topCorrect.name,
      detail: `${topCorrect.stats.correct} jawaban benar`,
    });
  }
  const topMath = maxBy(players, (p) => p.stats.mathCorrect);
  if (topMath && topMath.stats.mathCorrect > 0) {
    awards.push({
      title: 'Jago Matematika',
      who: topMath.name,
      detail: `${topMath.stats.mathCorrect} soal hitung benar`,
    });
  }
  const topBrave = maxBy(players, (p) => p.stats.hardPicked);
  if (topBrave && topBrave.stats.hardPicked > 0) {
    awards.push({
      title: 'Paling Pemberani',
      who: topBrave.name,
      detail: `${topBrave.stats.hardPicked}x pilih soal Sulit`,
    });
  }
  const topSnake = maxBy(players, (p) => p.stats.snakesBitten);
  if (topSnake && topSnake.stats.snakesBitten > 0) {
    awards.push({
      title: 'Sering Kena Ular',
      who: topSnake.name,
      detail: `${topSnake.stats.snakesBitten}x turun ular`,
    });
  }
  const topLadder = maxBy(players, (p) => p.stats.laddersClimbed);
  if (topLadder && topLadder.stats.laddersClimbed > 0) {
    awards.push({
      title: 'Sahabat Tangga',
      who: topLadder.name,
      detail: `${topLadder.stats.laddersClimbed}x naik tangga`,
    });
  }

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="winner-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-winner-card">
        <div className="modal-header-row">
          <div>
            <h2 id="winner-title" className="winner-title">
              {champion.name} Menang
            </h2>
            <p className="modal-subtitle">
              Membawa pulang {tileToRupiah(champion.position)} dari papan {boardSize} kotak ULARZZ.
            </p>
          </div>
          <button
            className="btn-icon-square"
            type="button"
            aria-label="Tutup papan juara"
            onClick={onClose}
          >
            <IconClose />
          </button>
        </div>

        <div className="winner-podium">
          {podiumOrder.map(({ player, place, label }) => (
            <div key={player.id} className={`podium-col podium-place-${place}`}>
              <div className="podium-token" style={{ backgroundColor: player.color }}>
                {getInitials(player.name)}
              </div>
              <strong className="podium-name">{player.name}</strong>
              <span className="podium-money">{tileToRupiah(player.position)}</span>
              <div className="podium-block">{label}</div>
            </div>
          ))}
        </div>

        <div className="winner-payout-box">
          <div className="payout-header">
            <span>Rekap Pendapatan Pemain</span>
            <strong>Total: {formatRupiah(totalEarnings)}</strong>
          </div>
          <div className="payout-list">
            {sorted.map((p, idx) => (
              <div key={p.id} className="payout-row">
                <span className="payout-player">
                  #{idx + 1} {p.name}
                </span>
                <span className="payout-amount">{tileToRupiah(p.position)}</span>
              </div>
            ))}
          </div>
        </div>

        {awards.length > 0 && (
          <div className="winner-awards">
            {awards.slice(0, 4).map((aw) => (
              <div key={aw.title} className="award-item">
                <small>{aw.title}</small>
                <strong>{aw.who}</strong>
                <span>{aw.detail}</span>
              </div>
            ))}
          </div>
        )}

        <div className="winner-actions">
          <button
            className="btn btn-primary btn-lg"
            type="button"
            onClick={() => {
              SoundFX.click();
              onPlayAgainSame();
            }}
          >
            Main Lagi (Pemain Sama)
          </button>
          <button
            className="btn btn-secondary btn-lg"
            type="button"
            onClick={() => {
              SoundFX.click();
              onBackToSetup();
            }}
          >
            Ubah Pemain atau Papan
          </button>
        </div>
      </div>
    </div>
  );
}
