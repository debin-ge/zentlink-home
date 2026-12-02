import {
  Bot,
  Check,
  Clock,
  FileCode2,
  GitBranch,
  GitPullRequest,
  Laptop,
  MessageSquare,
  Puzzle,
  Search,
  Server,
  SquareTerminal,
} from "lucide-react";
import type { ReactNode } from "react";
import { useI18n } from "../i18n";
import { ClaudeCodeIcon, CodexIcon, OpenCodeIcon } from "../icons/agent-icons";
import { StatusDot } from "./ui";

// Fragments of the app, each showing one thing it does. They are written against the
// palette's role names, so they are meant to sit inside a `.night` surface.

export function UserMsg({ children }: { children: ReactNode }) {
  return (
    <div className="ml-auto w-fit max-w-[88%] rounded-[14px] rounded-br-[4px] bg-raise px-3.5 py-2 text-[13.5px] text-strong">
      {children}
    </div>
  );
}

export function AgentText({ children }: { children: ReactNode }) {
  return <p className="max-w-[92%] text-[13.5px] leading-relaxed text-soft">{children}</p>;
}

export function Tool({
  icon,
  label,
  detail,
  status = "ok",
}: {
  icon: ReactNode;
  label: string;
  detail?: string;
  status?: "ok" | "run" | "fail";
}) {
  return (
    <div className="flex items-center gap-2.5 text-[13px]">
      <span className="flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-raise text-mute">{icon}</span>
      <span className="shrink-0 text-soft">{label}</span>
      {detail ? <span className="truncate font-mono text-[12px] text-faint">{detail}</span> : null}
      <span className="ml-auto shrink-0">
        {status === "ok" ? (
          <Check className="size-3.5 text-accent" />
        ) : status === "run" ? (
          <StatusDot tone="amber" />
        ) : (
          <StatusDot tone="rose" />
        )}
      </span>
    </div>
  );
}

/** One agent hands three issues to three others and waits for them. */
export function OrchestrateDemo() {
  const { t } = useI18n();
  const m = t.mock.orchestrate;
  const agents = [
    { icon: <ClaudeCodeIcon className="size-3.5" />, branch: "issue-412-search", done: true },
    { icon: <CodexIcon className="size-3.5" />, branch: "issue-418-pagination", done: true },
    { icon: <OpenCodeIcon className="size-3.5" />, branch: "issue-421-dark-mode", done: false },
  ];
  return (
    <div className="space-y-3.5">
      <UserMsg>{m.user}</UserMsg>
      <AgentText>{m.think}</AgentText>
      <Tool icon={<Search className="size-3" />} label="list_issues" detail="label: ready" />
      <Tool icon={<GitBranch className="size-3" />} label="create_worktree" detail="×3" />
      <div className="rounded-[12px] border border-line p-3.5">
        <div className="mb-2.5 flex items-center gap-2 text-[12.5px] text-mute">
          <Bot className="size-3.5" /> {m.spawned}
        </div>
        <div className="space-y-2">
          {agents.map((agent) => (
            <div key={agent.branch} className="flex items-center gap-2.5 text-[13px]">
              <span className="text-soft">{agent.icon}</span>
              <span className="font-mono text-[12px] text-soft">{agent.branch}</span>
              <span className="ml-auto">
                {agent.done ? <Check className="size-3.5 text-accent" /> : <StatusDot tone="amber" />}
              </span>
            </div>
          ))}
        </div>
      </div>
      <Tool icon={<Clock className="size-3" />} label="wait_for_agent" detail={m.waiting} status="run" />
      <AgentText>{m.summary}</AgentText>
    </div>
  );
}

function Hosts() {
  const { t } = useI18n();
  const hosts = [
    { name: "macbook", kind: "local", icon: <Laptop className="size-3.5" />, agents: 1 },
    { name: "devbox", kind: "relay", icon: <Server className="size-3.5" />, agents: 2 },
    { name: "mac-mini", kind: "tailscale", icon: <Server className="size-3.5" />, agents: 1 },
  ];
  return (
    <div className="space-y-2">
      {hosts.map((host) => (
        <div key={host.name} className="rounded-[10px] border border-line px-3 py-2.5 text-[12.5px]">
          <div className="flex items-center gap-2">
            <span className="text-mute">{host.icon}</span>
            <span className="font-medium text-strong">{host.name}</span>
            <span className="ml-auto flex items-center gap-1.5 text-[11.5px] text-accent">
              <StatusDot tone="mint" /> {t.mock.online}
            </span>
          </div>
          <div className="mt-1 flex justify-between pl-[22px] font-mono text-[11px] text-faint">
            <span>{host.kind}</span>
            <span>
              {host.agents} agent{host.agents > 1 ? "s" : ""}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** The agent runs on a server; the work is driven from somewhere else. */
export function RemoteDemo() {
  const { t } = useI18n();
  const m = t.mock.remote;
  return (
    <div className="grid gap-6 sm:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
      <div>
        <div className="mb-3 text-[12.5px] text-mute">{t.mock.hosts}</div>
        <Hosts />
      </div>
      <div className="space-y-3.5">
        <UserMsg>{m.user}</UserMsg>
        <AgentText>{m.think}</AgentText>
        <Tool icon={<SquareTerminal className="size-3" />} label="test" detail={m.tests} status="fail" />
        <Tool icon={<FileCode2 className="size-3" />} label="Edit" detail="src/time/parse.ts  +6 −2" />
        <Tool icon={<SquareTerminal className="size-3" />} label="test" detail="412 passed" />
        <AgentText>{m.fixed}</AgentText>
      </div>
    </div>
  );
}

type DiffLine = { n: number; kind: " " | "+" | "-"; code: string };

const DIFF: DiffLine[] = [
  { n: 12, kind: " ", code: "export async function withRetry<T>(fn: () => Promise<T>, attempts = 3) {" },
  { n: 13, kind: " ", code: "  for (let i = 0; i < attempts; i++) {" },
  { n: 14, kind: " ", code: "    try {" },
  { n: 15, kind: " ", code: "      return await fn();" },
  { n: 16, kind: " ", code: "    } catch (err) {" },
  { n: 17, kind: "-", code: '      console.warn("retry failed", err);' },
  { n: 17, kind: "+", code: "      if (i === attempts - 1) throw new RetryExhaustedError(err);" },
  { n: 18, kind: "+", code: "      await sleep(backoff(i));" },
  { n: 19, kind: " ", code: "    }" },
  { n: 20, kind: " ", code: "  }" },
];

/** A diff, a comment left on it, and the agent's answer. */
export function ReviewDemo() {
  const { t } = useI18n();
  return (
    <div className="overflow-hidden rounded-[12px] border border-line">
      <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5 text-[12.5px]">
        <FileCode2 className="size-3.5 text-mute" />
        <span className="font-mono text-soft">src/payments/retry.ts</span>
        <span className="ml-auto font-mono text-[11.5px] text-accent">+2</span>
        <span className="font-mono text-[11.5px] text-rose">−1</span>
      </div>
      <div className="overflow-x-auto font-mono text-[12px] leading-[1.8]">
        {DIFF.map((line, i) => (
          <div key={i}>
            <div
              className={`flex whitespace-pre ${
                line.kind === "+" ? "bg-accent/[0.1]" : line.kind === "-" ? "bg-rose/[0.1]" : ""
              }`}
            >
              <span className="w-10 shrink-0 select-none pr-2 text-right text-faint">{line.n}</span>
              <span
                className={`w-4 shrink-0 select-none ${
                  line.kind === "+" ? "text-accent" : line.kind === "-" ? "text-rose" : "text-faint"
                }`}
              >
                {line.kind === " " ? "" : line.kind === "-" ? "−" : "+"}
              </span>
              <span className={line.kind === " " ? "text-mute" : "text-strong"}>{line.code}</span>
            </div>
            {i === 5 ? (
              <div className="space-y-2.5 border-y border-line bg-panel px-4 py-3.5 font-sans text-[13px] leading-normal">
                <div className="flex gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-sky/20 text-[10px] text-sky">
                    Y
                  </span>
                  <span className="text-soft">{t.mock.review.comment}</span>
                </div>
                <div className="flex gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-raise text-soft">
                    <ClaudeCodeIcon className="size-3" />
                  </span>
                  <span className="text-soft">{t.mock.review.reply}</span>
                </div>
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

/** Commit, push, open the pull request, answer the reviewer, watch the checks. */
export function PullRequestDemo() {
  const { t } = useI18n();
  const m = t.mock.pr;
  return (
    <div className="grid gap-6 sm:grid-cols-[minmax(0,8fr)_minmax(0,5fr)]">
      <div className="space-y-3.5">
        <UserMsg>{m.user}</UserMsg>
        <Tool icon={<GitBranch className="size-3" />} label="git commit" detail="feat(checkout): retry with backoff" />
        <Tool icon={<GitBranch className="size-3" />} label="git push" detail="origin checkout-retry" />
        <Tool icon={<GitPullRequest className="size-3" />} label={m.opened} detail="#1287" />
        <div className="flex items-start gap-2.5 rounded-[12px] border border-line p-3 text-[13px]">
          <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-sky" />
          <span className="text-soft">{m.reviewer}</span>
        </div>
        <Tool icon={<FileCode2 className="size-3" />} label="Edit" detail="src/cache.ts  +9 −1" />
        <AgentText>{m.done}</AgentText>
      </div>
      <div className="self-start rounded-[12px] border border-line p-3.5 text-[12.5px]">
        <div className="flex items-center gap-2">
          <GitPullRequest className="size-3.5 text-accent" />
          <span className="font-medium text-strong">#1287</span>
          <span className="truncate text-soft">feat(checkout): retry</span>
        </div>
        <div className="mt-3 border-t border-line pt-3 text-mute">{t.mock.checks}</div>
        <div className="mt-2 space-y-2">
          {["typecheck", "unit", "e2e"].map((check, i) => (
            <div key={check} className="flex items-center gap-2 text-mute">
              {i < 2 ? <Check className="size-3.5 text-accent" /> : <StatusDot tone="amber" />}
              <span className="font-mono text-[12px]">{check}</span>
              <span className="ml-auto text-[11.5px] text-faint">{i < 2 ? t.mock.passed : t.mock.running}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** The sidebar panel a plugin adds: pull requests waiting on the reader. */
export function QueuePanel() {
  const { t } = useI18n();
  return (
    <div className="space-y-1.5">
      {t.plugins.prs.map((pr, i) => (
        <div key={pr.title} className="rounded-[10px] border border-line px-3 py-2.5">
          <div className="flex items-start gap-2">
            <GitPullRequest className="mt-0.5 size-3.5 shrink-0 text-accent" />
            <span className="text-[13px] leading-snug text-strong">{pr.title}</span>
          </div>
          <div className="mt-1 flex justify-between pl-[22px] text-[11px] text-faint">
            <span className="font-mono">
              {pr.repo}#{1287 - i * 41}
            </span>
            <span>{pr.age}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Asking for a plugin, and the steps the agent takes to make and install it. */
export function PluginBuildDemo() {
  const { t } = useI18n();
  const m = t.mock.plugins;
  return (
    <div className="space-y-3.5">
      <UserMsg>{m.user}</UserMsg>
      <Tool icon={<Puzzle className="size-3" />} label={m.skill} />
      <Tool icon={<Puzzle className="size-3" />} label={m.created} detail="review-queue" />
      <Tool icon={<FileCode2 className="size-3" />} label={m.wrote} detail="src/panel.tsx" />
      <Tool icon={<Check className="size-3" />} label={m.added} detail="review-queue" />
      <AgentText>{m.installed}</AgentText>
    </div>
  );
}
