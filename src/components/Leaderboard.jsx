import React from 'react';
import { formatRupiah, tileToAmount, tileToRupiah } from '../utils/format';

export default function Leaderboard({ players, boardSize, activePlayerIndex }) {
  const sorted = players
    .map((p, idx) => ({ p, idx, earnings: tileToAmount(p.position) }))
    .sort((a, b) => b.earnings - a.earnings || b.p.stats.correct - a.p.stats.correct);

  const totalEarnings = sorted.reduce((sum, item) => sum + item.earnings, 0);

  return (
    <section className="card players-panel">
      <div className="panel-title-row">
        <h3>💰 Pendapatan Pemain</h3>
        <span className="goal-pill">Finish: {tileToRupiah(boardSize)}</span>
      </div>
      <div className="leaderboard-list">
        {sorted.map(({ p, idx, earnings }, rank) => {
          const pct = Math.round((p.position / boardSize) * 100);
          const isActive = idx === activePlayerIndex;
          const rankBadge = rank === 0 ? '🥇' : rank === 1 ? '🥈' : rank === 2 ? '🥉' : `#${rank + 1}`;

          return (
            <div
              key={p.id}
              className={`player-card${isActive ? ' player-card-active' : ''}`}
              style={{ '--player-color': p.color }}
            >
              <div className="player-card-avatar" style={{ background: p.color }}>
                {p.avatar}
              </div>
              <div className="player-card-info">
                <div className="player-card-top">
                  <strong>{p.name}</strong>
                  <span className="player-earnings-badge">{formatRupiah(earnings)}</span>
                </div>
                <div className="player-progress-track">
                  <div className="player-progress-fill" style={{ width: `${pct}%`, background: p.color }} />
                </div>
                <div className="player-card-meta">
                  <span>
                    {rankBadge} Kotak <b>{p.position}</b>/{boardSize}
                  </span>
                  <span>✅ {p.stats.correct} benar</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      <div className="leaderboard-total-row">
        <span>💵 Total Semua Pemain</span>
        <strong>{formatRupiah(totalEarnings)}</strong>
      </div>
    </section>
  );
}
