import React, { useMemo } from 'react';
import { getTileCoords } from '../data/boards';
import { tileToRupiah } from '../utils/format';
import { getInitials } from './Icons';

const CELL = 100;
// Classic warm tabletop checkerboard tones (all verified >= 13.8:1 contrast with #231A12 ink)
const TILE_PALETTE = ['#FBF4E4', '#E4EFE6', '#F3E6CE'];

function tileCenterSVG(tileNum, cols, rows) {
  const { rowFromTop, col } = getTileCoords(tileNum, cols, rows);
  // Offset slightly below/right of tile center so top-left Rp price labels stay readable
  return {
    x: col * CELL + CELL * 0.56,
    y: rowFromTop * CELL + CELL * 0.62,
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
    return indexInTile === 0 ? { ox: -14, oy: -4 } : { ox: 14, oy: 6 };
  }
  const radius = countInTile <= 4 ? 15 : 18;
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

  const trim = 20;
  const sx = start.x + ux * trim;
  const sy = start.y + uy * trim;
  const ex = end.x - ux * trim;
  const ey = end.y - uy * trim;

  const halfWidth = 10;
  const usableLen = Math.max(28, dist - trim * 2);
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
          <line x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#5C3118" strokeWidth={5.6} strokeLinecap="round" />
          <line x1={r.x1} y1={r.y1} x2={r.x2} y2={r.y2} stroke="#D99B43" strokeWidth={2.8} strokeLinecap="round" />
        </React.Fragment>
      ))}
      {[-1, 1].map((side) => {
        const x1 = sx + px * halfWidth * side;
        const y1 = sy + py * halfWidth * side;
        const x2 = ex + px * halfWidth * side;
        const y2 = ey + py * halfWidth * side;
        return (
          <React.Fragment key={side}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#5C3118" strokeWidth={7.4} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#C8822A" strokeWidth={4} strokeLinecap="round" />
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#F3D08E" strokeWidth={1.3} strokeLinecap="round" opacity={0.7} />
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

  // Multi-coil sinuous path: short snakes get 1 playful S-bend, long boss snakes get 2-3 lively coils
  const bendDir = idx % 2 === 0 ? 1 : -1;
  const segments = dist >= 420 ? 3 : dist >= 270 ? 2 : 1;
  const amp = dist >= 420 ? 36 : dist >= 270 ? 34 : Math.min(34, Math.max(22, dist * 0.18));

  let pathD = `M ${head.x} ${head.y}`;
  let firstCtrlX = head.x;
  let firstCtrlY = head.y;

  for (let s = 0; s < segments; s++) {
    const t0 = s / segments;
    const t1 = (s + 1) / segments;
    const dir = s % 2 === 0 ? bendDir : -bendDir;

    const p0x = head.x + dx * t0;
    const p0y = head.y + dy * t0;
    const p1x = head.x + dx * t1;
    const p1y = head.y + dy * t1;
    const sdx = p1x - p0x;
    const sdy = p1y - p0y;

    const c1x = p0x + sdx * 0.32 + px * amp * dir;
    const c1y = p0y + sdy * 0.32 + py * amp * dir;
    const c2x = p0x + sdx * 0.68 - px * amp * dir * (segments === 1 ? 1 : 0.45);
    const c2y = p0y + sdy * 0.68 - py * amp * dir * (segments === 1 ? 1 : 0.45);

    if (s === 0) {
      firstCtrlX = c1x;
      firstCtrlY = c1y;
    }

    pathD += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p1x} ${p1y}`;
  }

  const angleDeg = (Math.atan2(head.y - firstCtrlY, head.x - firstCtrlX) * 180) / Math.PI;
  const tailAngleDeg = (Math.atan2(tail.y - head.y, tail.x - head.x) * 180) / Math.PI;

  return (
    <g
      className={`svg-snake${isActive ? ' svg-feature-active' : ''}`}
      filter="url(#board-drop-shadow)"
    >
      <path d={pathD} fill="none" stroke="#231A12" strokeWidth={15.5} strokeLinecap="round" />
      <path d={pathD} fill="none" stroke={snake.color} strokeWidth={11.5} strokeLinecap="round" />
      <path
        d={pathD}
        fill="none"
        stroke={snake.stripe}
        strokeWidth={6.5}
        strokeLinecap="round"
        strokeDasharray="4 13"
        opacity={0.94}
      />
      {/* Tapered tail tip */}
      <g transform={`translate(${tail.x}, ${tail.y}) rotate(${tailAngleDeg})`}>
        <polygon points="0,-4.5 13,0 0,4.5" fill={snake.color} stroke="#231A12" strokeWidth={1.8} />
      </g>

      {/* Expressive snake head */}
      <g transform={`translate(${head.x}, ${head.y}) rotate(${angleDeg})`}>
        <path
          d="M 12 0 L 22 0 M 22 0 L 27 -3.8 M 22 0 L 27 3.8"
          fill="none"
          stroke="#B83B1F"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <ellipse cx={2} cy={0} rx={13} ry={10.2} fill={snake.color} stroke="#231A12" strokeWidth={2.5} />
        {[-4.4, 4.4].map((ey) => (
          <React.Fragment key={ey}>
            <circle cx={4} cy={ey} r={3.6} fill="#FFFFFF" stroke="#231A12" strokeWidth={1.3} />
            <circle cx={5.3} cy={ey} r={1.8} fill="#231A12" />
            <circle cx={4.7} cy={ey - 0.8} r={0.7} fill="#FFFFFF" />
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

  const tiles = useMemo(() => {
    const list = [];
    for (let r = 0; r < rows; r++) {
      const rowFromBottom = rows - 1 - r;
      for (let c = 0; c < cols; c++) {
        const posInRow = rowFromBottom % 2 === 0 ? c : cols - 1 - c;
        const tileNum = rowFromBottom * cols + posInRow + 1;
        const bg = TILE_PALETTE[(rowFromBottom + c) % TILE_PALETTE.length];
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
          pawnMotion &&
          pawnMotion.playerId === p.id &&
          (pawnMotion.kind === 'climbing' || pawnMotion.kind === 'sliding');
        const { ox, oy } = isSlidingTarget ? { ox: 0, oy: 0 } : getClusterOffset(idx, group.length);
        map.set(p.id, { leftPct, topPct, ox, oy, isClustered });
      });
    });
    return map;
  }, [players, cols, rows, pawnMotion]);

  return (
    <section className="board-section" aria-label={`Papan ular tangga ${size} kotak`}>
      <div className="board-frame">
        <div className="board-wrapper">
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
                  <span className="tile-num">{tileToRupiah(tileNum)}</span>
                  {tileNum === 1 && <span className="tile-special-badge">START</span>}
                  {tileNum === size && <span className="tile-special-badge tile-finish-badge">FINISH</span>}
                  {arrow && (
                    <span className="tile-arrow" aria-hidden="true">
                      {arrow}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          <svg
            className="board-svg"
            viewBox={`0 0 ${cols * CELL} ${rows * CELL}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <filter id="board-drop-shadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx={0} dy={3} stdDeviation={2.5} floodColor="#231A12" floodOpacity={0.26} />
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

          <div className="board-pawns">
            {players.map((p) => {
              const pos = pawnLayout.get(p.id) || {
                leftPct: 0,
                topPct: 0,
                ox: 0,
                oy: 0,
                isClustered: false,
              };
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
                    <span className="pawn-initials">{getInitials(p.name)}</span>
                  </div>
                  <span className="pawn-label">{p.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {toast && (
          <div className={`board-toast toast-${toast.variant}`} role="status" aria-live="polite">
            {toast.message}
          </div>
        )}
      </div>
    </section>
  );
}
