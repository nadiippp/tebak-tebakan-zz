import React from 'react';

export default function Leaderboard({ players, boardSize, activePlayerIndex }) {
  const sorted = players
    .map((p, idx) => ({ p, idx }))
    .sort((a, b) => b.p.position - a.p.position || b.p.stats.correct - a.p.stats.correct);

  return (
    <section className="card players-panel">
      <div className="panel-title-row">
        <h3>🏆 Posisi Pemain</h3>
        <span className="goal-pill">Finish: {boardSize}</span>
      </div>
      <div className="leaderboard-list">
        {sorted.map(({ p, idx }, rank) => {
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
                  <span className="player-rank">{rankBadge}</span>
                </div>
                <div className="player-progress-track">
                  <div className="player-progress-fill" style={{ width: `${pct}%`, background: p.color }} />
                </div>
                <div className="player-card-meta">
                  <span>
                    Kotak <b>{p.position}</b> / {boardSize}
                  </span>
                  <span>✅ {p.stats.correct}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
