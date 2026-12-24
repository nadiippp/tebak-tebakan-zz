import React from 'react';
import { formatRupiah, tileToAmount, tileToRupiah } from '../utils/format';
import { getInitials } from './Icons';

export default function Leaderboard({ players, boardSize, activePlayerIndex }) {
  const sorted = players
    .map((p, idx) => ({ p, idx, earnings: tileToAmount(p.position) }))
    .sort((a, b) => b.earnings - a.earnings || b.p.stats.correct - a.p.stats.correct);

  const totalEarnings = sorted.reduce((sum, item) => sum + item.earnings, 0);

  return (
    <section className="panel players-panel" aria-labelledby="heading-leaderboard">
      <div className="panel-title-row">
        <h2 id="heading-leaderboard" className="panel-heading">
          Pendapatan Pemain
        </h2>
        <span className="status-chip">Finish: {tileToRupiah(boardSize)}</span>
      </div>

      <div className="leaderboard-list">
        {sorted.map(({ p, idx, earnings }, rank) => {
          const pct = Math.round((p.position / boardSize) * 100);
          const isActive = idx === activePlayerIndex;

          return (
            <div
              key={p.id}
              className={`player-row${isActive ? ' player-row-active' : ''}`}
              style={{ '--player-color': p.color }}
            >
              <span className="token-disc-sm" style={{ backgroundColor: p.color }} aria-hidden="true">
                {getInitials(p.name)}
              </span>
              <div className="player-row-info">
                <div className="player-row-top">
                  <strong>
                    #{rank + 1} {p.name}
                  </strong>
                  <span className="player-earnings-value">{formatRupiah(earnings)}</span>
                </div>
                <div className="player-progress-track" aria-hidden="true">
                  <div className="player-progress-fill" style={{ width: `${pct}%`, background: p.color }} />
                </div>
                <div className="player-row-meta">
                  <span>
                    Kotak {p.position}/{boardSize}
                  </span>
                  <span>{p.stats.correct} benar</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="leaderboard-total-row">
        <span>Total Semua Pemain</span>
        <strong>{formatRupiah(totalEarnings)}</strong>
      </div>
    </section>
  );
}
