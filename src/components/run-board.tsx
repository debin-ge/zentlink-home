import { RotateCcw } from "lucide-react";
import { useEffect, useState, type ComponentType, type SVGProps } from "react";
import { useI18n } from "../i18n";
import { ClaudeCodeIcon, CodexIcon, OpenCodeIcon } from "../icons/agent-icons";
import { Logo } from "./logo";

// The hero. Each row is one agent in its own worktree; its tiles fill in as it works and
// the last one turns mint when the work is ready for review. It is the Zentlink mark, which
// is a run of tiles ending in a mint one, put to work as a picture of the product.

const TILES = 12;
const TICK_MS = 150;

type Lane = {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  branch: string;
  host: string;
  /** Tick at which the agent starts; negative means it finished before the board opened. */
  start: number;
  /** Tiles per tick. */
  pace: number;
  /** How far the agent has got when the board comes to rest. */
  reach: number;
};

// The board settles with work at every stage, the way a real one looks mid-afternoon.
const LANES: Lane[] = [
  { Icon: ClaudeCodeIcon, branch: "checkout-retry", host: "macbook", start: -100, pace: 1, reach: TILES },
  { Icon: CodexIcon, branch: "issue-412-search", host: "devbox", start: 2, pace: 0.62, reach: TILES },
  { Icon: ClaudeCodeIcon, branch: "issue-418-pagination", host: "devbox", start: 6, pace: 0.5, reach: TILES },
  { Icon: OpenCodeIcon, branch: "issue-421-dark-mode", host: "mac-mini", start: 10, pace: 0.44, reach: 9 },
  { Icon: CodexIcon, branch: "fix-tz-parser", host: "build-server", start: 14, pace: 0.4, reach: 4 },
];

const LAST_TICK = Math.ceil(Math.max(...LANES.map((lane) => lane.start + lane.reach / lane.pace)));
const HOSTS = new Set(LANES.map((lane) => lane.host)).size;

const progressOf = (lane: Lane, tick: number) =>
  Math.max(0, Math.min(lane.reach, Math.floor((tick - lane.start) * lane.pace)));

function stepOf(done: number) {
  if (done === 0) return 0;
  if (done <= 3) return 1;
  if (done <= 8) return 2;
  if (done < TILES) return 3;
  return 4;
}

function Tiles({ done, started }: { done: number; started: boolean }) {
  return (
    <div className="grid gap-[5px]" style={{ gridTemplateColumns: `repeat(${TILES}, minmax(0, 1fr))` }}>
      {Array.from({ length: TILES }, (_, i) => {
        const finished = done === TILES;
        if (i < done) {
          const last = finished && i === TILES - 1;
          return (
            <span
              key={i}
              className="tile-pop aspect-square rounded-[22%]"
              style={{
                background: last ? "var(--color-mint)" : "var(--color-strong)",
                opacity: last ? 1 : 0.3 + (0.62 * i) / (TILES - 1),
              }}
            />
          );
        }
        if (started && i === done) return <span key={i} className="aspect-square rounded-[22%] bg-amber" />;
        return <span key={i} className="aspect-square rounded-[22%] border border-line" />;
      })}
    </div>
  );
}

export function RunBoard() {
  const { t } = useI18n();
  const b = t.board;
  const [tick, setTick] = useState(0);
  const [run, setRun] = useState(0);

  // Plays once and then rests. People who ask for less motion get the finished board.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTick(LAST_TICK);
      return;
    }
    setTick(0);
    const timer = setInterval(() => {
      setTick((value) => {
        if (value >= LAST_TICK) {
          clearInterval(timer);
          return value;
        }
        return value + 1;
      });
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [run]);

  const ready = LANES.filter((lane) => progressOf(lane, tick) === TILES).length;

  return (
    <div
      role="group"
      aria-label={b.label}
      className="night overflow-hidden rounded-[22px] bg-ground shadow-[0_40px_80px_-40px_rgba(14,19,18,0.55)]"
    >
      <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
        <Logo size={16} />
        <span className="text-[13.5px] font-medium">{b.title}</span>
        <span className="ml-auto text-[12.5px] text-mute">{b.agents(LANES.length)}</span>
        <span className="text-[12.5px] text-mute">{b.hosts(HOSTS)}</span>
      </div>

      <ul className="divide-y divide-line">
        {LANES.map((lane) => {
          const done = progressOf(lane, tick);
          const step = stepOf(done);
          const started = tick >= lane.start;
          return (
            <li key={lane.branch} className="px-5 py-3.5">
              <div className="mb-2.5 flex items-center gap-2.5">
                <lane.Icon className="size-4 shrink-0 text-soft" />
                <span className="truncate font-mono text-[12.5px] text-strong">{lane.branch}</span>
                <span className="hidden shrink-0 text-[12px] text-faint sm:inline">{lane.host}</span>
                <span
                  className={`ml-auto shrink-0 text-[12.5px] ${
                    step === 4 ? "text-accent" : step === 0 ? "text-faint" : "text-mute"
                  }`}
                >
                  {b.steps[step]}
                </span>
              </div>
              <Tiles done={done} started={started} />
            </li>
          );
        })}
      </ul>

      <div className="flex items-center gap-2.5 border-t border-line px-5 py-3">
        <span aria-hidden="true" className="size-2.5 rounded-[3px] bg-mint" />
        <span className="text-[13px] text-soft">{b.ready(ready)}</span>
        <button
          type="button"
          onClick={() => setRun((value) => value + 1)}
          className="ml-auto flex h-8 items-center gap-1.5 rounded-full border border-line px-3 text-[12.5px] text-mute transition-colors hover:border-line-strong hover:text-strong"
        >
          <RotateCcw className="size-3.5" />
          {b.replay}
        </button>
      </div>
    </div>
  );
}
