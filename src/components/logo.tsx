// The Zentlink mark: a Z drawn from 13 rounded tiles that brighten along the stroke,
// the last one mint. Tiles take the current palette's text color, so the mark reads
// on paper and on a dark panel alike.

const TILES: Array<[number, number, number]> = [
  [0, 0, 0.38], [1, 0, 0.44], [2, 0, 0.49], [3, 0, 0.55], [4, 0, 0.61],
  [3, 1, 0.66], [2, 2, 0.72], [1, 3, 0.77],
  [0, 4, 0.83], [1, 4, 0.89], [2, 4, 0.94], [3, 4, 1], [4, 4, 1],
];

export function Logo({ size = 24, className = "" }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 390 390" fill="none" aria-hidden="true" className={className}>
      {TILES.map(([x, y, o], i) => {
        const last = i === TILES.length - 1;
        return (
          <rect
            key={i}
            x={x * 80}
            y={y * 80}
            width="70"
            height="70"
            rx="16"
            fill={last ? "var(--color-mint)" : "var(--color-strong)"}
            fillOpacity={last ? 1 : o}
          />
        );
      })}
    </svg>
  );
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <Logo size={22} />
      <span className="wide text-[17px] font-semibold tracking-[-0.02em]">Zentlink</span>
    </span>
  );
}
