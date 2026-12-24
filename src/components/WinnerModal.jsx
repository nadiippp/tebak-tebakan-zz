import React from 'react';
import { SoundFX } from '../utils/audio';
import { formatRupiah, tileToAmount, tileToRupiah } from '../utils/format';

function maxBy(arr, fn) {
  if (!arr.length) return null;
  return arr.reduce((best, cur) => (fn(cur) > fn(best) ? cur : best), arr[0]);
}

export default function WinnerModal({ isOpen, players, boardSize, onPlayAgainSame, onBackToSetup }) {
  if (!isOpen || !players.length) return null;

  const sorted = players
    .slice()
    .sort((a, b) => b.position - a.position || b.stats.correct - a.stats.correct);

  const champion = sorted[0];
  const totalEarnings = sorted.reduce((sum, p) => sum + tileToAmount(p.position), 0);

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

  const awards = [];
  const topCorrect = maxBy(players, (p) => p.stats.correct);
  if (topCorrect && topCorrect.stats.correct > 0) {
    awards.push({
      icon: '🧠',
      title: 'Si Paling Pintar',
      who: `${topCorrect.avatar} ${topCorrect.name}`,
      detail: `${topCorrect.stats.correct} jawaban benar`,
    });
  }
  const topMath = maxBy(players, (p) => p.stats.mathCorrect);
  if (topMath && topMath.stats.mathCorrect > 0) {
    awards.push({
      icon: '🧮',
      title: 'Master Matematika',
      who: `${topMath.avatar} ${topMath.name}`,
      detail: `${topMath.stats.mathCorrect} soal hitung benar`,
    });
  }
  const topBrave = maxBy(players, (p) => p.stats.hardPicked);
  if (topBrave && topBrave.stats.hardPicked > 0) {
    awards.push({
      icon: '🔥',
      title: 'Paling Pemberani',
      who: `${topBrave.avatar} ${topBrave.name}`,
      detail: `${topBrave.stats.hardPicked}× pilih soal Sulit`,
    });
  }
  const topSnake = maxBy(players, (p) => p.stats.snakesBitten);
  if (topSnake && topSnake.stats.snakesBitten > 0) {
    awards.push({
      icon: '🐍',
      title: 'Magnet Ular',
      who: `${topSnake.avatar} ${topSnake.name}`,
      detail: `${topSnake.stats.snakesBitten}× digigit ular!`,
    });
  }
  const topLadder = maxBy(players, (p) => p.stats.laddersClimbed);
  if (topLadder && topLadder.stats.laddersClimbed > 0) {
    awards.push({
      icon: '🪜',
      title: 'Sahabat Tangga',
      who: `${topLadder.avatar} ${topLadder.name}`,
      detail: `${topLadder.stats.laddersClimbed}× naik tangga`,
    });
  }

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="winner-title">
      <div className="modal-card modal-winner-card">
        <div className="winner-crown" aria-hidden="true">👑</div>
        <h2 id="winner-title" className="winner-title">
          🏆 {champion.name.toUpperCase()} JUARA!
        </h2>
        <p className="winner-subtitle">
          {champion.avatar} Membawa pulang <strong>{tileToRupiah(champion.position)}</strong> dari papan {boardSize} kotak ULARZZ!
        </p>

        <div className="winner-podium">
          {podiumOrder.map(({ player, place, medal }) => (
            <div key={player.id} className={`podium-col podium-place-${place}`}>
              <div className="podium-avatar" style={{ background: player.color }}>
                {player.avatar}
              </div>
              <strong className="podium-name">{player.name}</strong>
              <span className="podium-pos podium-money">{tileToRupiah(player.position)}</span>
              <div className="podium-block">{medal}</div>
            </div>
          ))}
        </div>

        {/* Rekap Pendapatan Semua Pemain */}
        <div className="winner-payout-box">
          <div className="payout-header">
            <span>💰 Rekap Pendapatan Pemain</span>
            <strong>Total: {formatRupiah(totalEarnings)}</strong>
          </div>
          <div className="payout-list">
            {sorted.map((p, idx) => (
              <div key={p.id} className="payout-row">
                <span className="payout-player">
                  <b>#{idx + 1}</b> {p.avatar} {p.name}
                </span>
                <span className="payout-amount">{tileToRupiah(p.position)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="winner-awards">
          {awards.slice(0, 4).map((aw) => (
            <div key={aw.title} className="award-chip">
              <span className="award-icon">{aw.icon}</span>
              <div>
                <small>{aw.title}</small>
                <strong>{aw.who}</strong>
                <span>{aw.detail}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="winner-actions">
          <button
            className="btn btn-primary btn-lg"
            type="button"
            onClick={() => {
              SoundFX.click();
              onPlayAgainSame();
            }}
          >
            🔄 Main Lagi (Pemain Sama)
          </button>
          <button
            className="btn btn-ghost btn-lg"
            type="button"
            onClick={() => {
              SoundFX.click();
              onBackToSetup();
            }}
          >
            ⚙️ Ubah Pemain / Papan
          </button>
        </div>
      </div>
    </div>
  );
}
