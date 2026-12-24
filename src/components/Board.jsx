import React, { useMemo } from 'react';
import { getTileCoords } from '../data/boards';
import { tileToRupiah } from '../utils/format';

const CELL = 100;
const TILE_PALETTE = ['#fff8e7', '#dcfce7', '#e0f2fe', '#fce7f3', '#fef3c7', '#ede9fe'];

function tileCenterSVG(tileNum, cols, rows) {
  const { rowFromTop, col } = getTileCoords(tileNum, cols, rows);
  return {
    x: col * CELL + CELL / 2,
    y: rowFromTop * CELL + CELL / 2,
  };
}

function tileCenterPct(tileNum, cols, rows) {
  const { rowFromTop, col } = getTileCoords(tileNum, cols, rows);
  return {
    leftPct: ((col + 0.5) / cols) * 100,
    topPct: ((rowFromTop + 0.5) / rows) * 100,
  };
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

function LadderSvg({ ladder, cols, rows, isActive }) {
  const start = tileCenterSVG(ladder.from, cols, rows);
  const end = tileCenterSVG(ladder.to, cols, rows);

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const dist = Math.hypot(dx, dy);
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  const trim = 14;
  const sx = start.x + ux * trim;
  const sy = start.y + uy * trim;
  const ex = end.x - ux * trim;
  const ey = end.y - uy * trim;

  const halfWidth = 14;
  const usableLen = Math.max(30, dist - trim * 2);
  const rungCount = Math.max(3, Math.floor(usableLen / 30));

  const rungs = [];
  for (let i = 1; i < rungCount; i++) {
    const t = i / rungCount;
    const rx = sx + (ex - sx) * t;
    const ry = sy + (ey - sy) * t;
    rungs.push({
      x1: rx + px * halfWidth,
      y1: ry + py * halfWidth,
      x2: rx - px * halfWidth,
      y2: ry - py * halfWidth,
    });
  }

  return (
    <g
      className={`svg-ladder${isActive ? ' svg-feature-active' : ''}`}
      filter="url(#board-drop-shadow)"
    >
      {rungs.map((r, i) => (
        <React.Fragment key={i}>
          <line x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#78350f" strokeWidth={8} strokeLinecap="round" />
          <line x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#fbbf24" strokeWidth={4.2} strokeLinecap="round" />
        </React.Fragment>
      ))}
      {[-1, 1].map((side) => {
        const x1 = sx + px * halfWidth * side;
        const y1 = sy + py * halfWidth * side;
        const x2 = ex + px * halfWidth * side;
        const y2 = ey + py * halfWidth * side;
        return (
          <React.Fragment key={side}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#78350f" strokeWidth={10} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f59e0b" strokeWidth={5.8} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#fde68a" strokeWidth={1.8} strokeLinecap="round" opacity={0.75} />
          </React.Fragment>
        );
      })}
    </g>
  );
}

function SnakeSvg({ snake, idx, cols, rows, isActive }) {
  const head = tileCenterSVG(snake.from, cols, rows);
  const tail = tileCenterSVG(snake.to, cols, rows);

  const dx = tail.x - head.x;
  const dy = tail.y - head.y;
  const dist = Math.hypot(dx, dy);
  const ux = dx / dist;
  const uy = dy / dist;
  const px = -uy;
  const py = ux;

  const bendDir = idx % 2 === 0 ? 1 : -1;
  const amp = Math.min(72, Math.max(36, dist * 0.24));

  const c1x = head.x + dx * 0.28 + px * amp * bendDir;
  const c1y = head.y + dy * 0.28 + py * amp * bendDir;
  const c2x = head.x + dx * 0.72 - px * amp * bendDir;
  const c2y = head.y + dy * 0.72 - py * amp * bendDir;

  const pathD = `M ${head.x} ${head.y} C ${c1x} ${c1y}, ${c2x} ${c2y}, ${tail.x} ${tail.y}`;
  const angleDeg = (Math.atan2(head.y - c1y, head.x - c1x) * 180) / Math.PI;

  return (
    <g
      className={`svg-snake${isActive ? ' svg-feature-active' : ''}`}
      filter="url(#board-drop-shadow)"
    >
      <path d={pathD} fill="none" stroke="#1e293b" strokeWidth={20} strokeLinecap="round" />
      <path d={pathD} fill="none" stroke={snake.color} strokeWidth={14.5} strokeLinecap="round" />
      <path
        d={pathD}
        fill="none"
        stroke={snake.stripe}
        strokeWidth={9}
        strokeLinecap="round"
        strokeDasharray="4 16"
        opacity={0.9}
      />
      <path d={pathD} fill="none" stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" opacity={0.35} />
      <circle cx={tail.x} cy={tail.y} r={5.5} fill={snake.color} stroke="#1e293b" strokeWidth={2.5} />

      <g transform={`translate(${head.x}, ${head.y}) rotate(${angleDeg})`}>
        <path
          d="M 14 0 L 26 0 M 26 0 L 31 -4.5 M 26 0 L 31 4.5"
          fill="none"
          stroke="#ef4444"
          strokeWidth={2.6}
          strokeLinecap="round"
        />
        <ellipse cx={2} cy={0} rx={15.5} ry={12.5} fill={snake.color} stroke="#1e293b" strokeWidth={3} />
        {[-5.5, 5.5].map((ey) => (
          <React.Fragment key={ey}>
            <circle cx={4} cy={ey} r={4.5} fill="#ffffff" stroke="#1e293b" strokeWidth={1.5} />
            <circle cx={5.6} cy={ey} r={2.2} fill="#0f172a" />
            <circle cx={4.9} cy={ey - 1} r={0.9} fill="#ffffff" />
          </React.Fragment>
        ))}
      </g>
    </g>
  );
}

export default function Board({
  boardConfig,
  players,
  activePlayerId,
  pawnMotion,
  pulsedTile,
  activeFeature,
  toast,
}) {
  const { cols, rows, size, ladders, snakes } = boardConfig;

  const ladderStarts = useMemo(() => new Set(ladders.map((l) => l.from)), [ladders]);
  const snakeHeads = useMemo(() => new Set(snakes.map((s) => s.from)), [snakes]);

  // Precompute grid tiles in top-to-bottom DOM order
  const tiles = useMemo(() => {
    const list = [];
    for (let r = 0; r < rows; r++) {
      const rowFromBottom = rows - 1 - r;
      for (let c = 0; c < cols; c++) {
        const posInRow = rowFromBottom % 2 === 0 ? c : cols - 1 - c;
        const tileNum = rowFromBottom * cols + posInRow + 1;
        const bg = TILE_PALETTE[(rowFromBottom * 3 + c) % TILE_PALETTE.length];
        let arrow = null;
        if (tileNum !== 1 && tileNum !== size) {
          if (posInRow === cols - 1 && tileNum < size) arrow = '↑';
          else arrow = rowFromBottom % 2 === 0 ? '→' : '←';
        }
        list.push({ tileNum, bg, arrow });
      }
    }
    return list;
  }, [cols, rows, size]);

  // Compute pawn coordinates with neat cluster offsets on shared tiles
  const pawnLayout = useMemo(() => {
    const groups = new Map();
    players.forEach((p) => {
      if (!groups.has(p.position)) groups.set(p.position, []);
      groups.get(p.position).push(p);
    });

    const map = new Map();
    groups.forEach((group, tileNum) => {
      const { leftPct, topPct } = tileCenterPct(tileNum, cols, rows);
      const isClustered = group.length >= 2;
      group.forEach((p, idx) => {
        const isSlidingTarget =
          pawnMotion && pawnMotion.playerId === p.id && (pawnMotion.kind === 'climbing' || pawnMotion.kind === 'sliding');
        const { ox, oy } = isSlidingTarget ? { ox: 0, oy: 0 } : getClusterOffset(idx, group.length);
        map.set(p.id, { leftPct, topPct, ox, oy, isClustered });
      });
    });
    return map;
  }, [players, cols, rows, pawnMotion]);

  return (
    <section className="board-section">
      <div className="board-frame">
        <div className="board-wrapper">
          {/* Grid Tiles */}
          <div
            className="board-grid"
            data-size={size}
            style={{
              gridTemplateColumns: `repeat(${cols}, 1fr)`,
              gridTemplateRows: `repeat(${rows}, 1fr)`,
            }}
          >
            {tiles.map(({ tileNum, bg, arrow }) => {
              const isPulsed = pulsedTile && pulsedTile.tile === tileNum;
              const pulseClass = isPulsed
                ? pulsedTile.kind === 'ladder'
                  ? ' tile-pulse-ladder'
                  : pulsedTile.kind === 'snake'
                  ? ' tile-pulse-snake'
                  : ' tile-pulse-step'
                : '';

              return (
                <div
                  key={tileNum}
                  className={`board-tile${tileNum === 1 ? ' tile-start' : ''}${
                    tileNum === size ? ' tile-finish' : ''
                  }${ladderStarts.has(tileNum) ? ' tile-ladder-start' : ''}${
                    snakeHeads.has(tileNum) ? ' tile-snake-head' : ''
                  }${pulseClass}`}
                  style={{ backgroundColor: bg }}
                >
                  <span className="tile-num tile-rupiah">{tileToRupiah(tileNum)}</span>
                  {tileNum === 1 && <span className="tile-special-badge">🏁 START</span>}
                  {tileNum === size && <span className="tile-special-badge">🏆 FINISH</span>}
                  {arrow && <span className="tile-arrow">{arrow}</span>}
                </div>
              );
            })}
          </div>

          {/* SVG Ladders & Snakes */}
          <svg
            className="board-svg"
            viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
            preserveAspectRatio="none"
          >
            <defs>
              <filter id="board-drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx={0} dy={4} stdDeviation={3.5} floodColor="#0f172a" floodOpacity={0.28} />
              </filter>
            </defs>
            <g className="svg-ladders-layer">
              {ladders.map((ladder) => (
                <LadderSvg
                  key={`l-${ladder.from}`}
                  ladder={ladder}
                  cols={cols}
                  rows={rows}
                  isActive={activeFeature?.kind === 'ladder' && activeFeature?.from === ladder.from}
                />
              ))}
            </g>
            <g className="svg-snakes-layer">
              {snakes.map((snake, idx) => (
                <SnakeSvg
                  key={`s-${snake.from}`}
                  snake={snake}
                  idx={idx}
                  cols={cols}
                  rows={rows}
                  isActive={activeFeature?.kind === 'snake' && activeFeature?.from === snake.from}
                />
              ))}
            </g>
          </svg>

          {/* Animated Pawns */}
          <div className="board-pawns">
            {players.map((p) => {
              const pos = pawnLayout.get(p.id) || { leftPct: 0, topPct: 0, ox: 0, oy: 0, isClustered: false };
              const motionKind = pawnMotion && pawnMotion.playerId === p.id ? pawnMotion.kind : null;
              const transition =
                motionKind === 'climbing'
                  ? 'left 0.78s cubic-bezier(0.22, 1, 0.36, 1), top 0.78s cubic-bezier(0.22, 1, 0.36, 1)'
                  : motionKind === 'sliding'
                  ? 'left 0.85s cubic-bezier(0.65, 0, 0.35, 1), top 0.85s cubic-bezier(0.65, 0, 0.35, 1)'
                  : 'left 0.24s cubic-bezier(0.34, 1.56, 0.64, 1), top 0.24s cubic-bezier(0.34, 1.56, 0.64, 1)';

              return (
                <div
                  key={p.id}
                  className={`board-pawn${p.id === activePlayerId ? ' pawn-active' : ''}${
                    pos.isClustered ? ' pawn-clustered' : ''
                  }${motionKind === 'hopping' ? ' pawn-hopping' : ''}${
                    motionKind === 'climbing' ? ' pawn-climbing' : ''
                  }${motionKind === 'sliding' ? ' pawn-sliding' : ''}`}
                  title={`${p.name} (${tileToRupiah(p.position)})`}
                  style={{
                    '--pawn-color': p.color,
                    left: `calc(${pos.leftPct}% + ${pos.ox}px)`,
                    top: `calc(${pos.topPct}% + ${pos.oy}px)`,
                    transition,
                  }}
                >
                  <div className="pawn-disc">
                    <span className="pawn-avatar">{p.avatar}</span>
                  </div>
                  <span className="pawn-label">{p.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating Event Toast */}
        {toast && (
          <div className={`board-toast toast-${toast.variant}`} role="status" aria-live="polite">
            {toast.message}
          </div>
        )}
      </div>
    </section>
  );
}
