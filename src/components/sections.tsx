import {
  Bot,
  Check,
  Clock,
  FileCode2,
  GitBranch,
  Laptop,
  MonitorSmartphone,
  Plus,
  Puzzle,
  Server,
  SquareTerminal,
  Users,
  Webhook,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { links, type LinkKey } from "../copy";
import { useI18n } from "../i18n";
import { ClaudeCodeIcon, CodexIcon } from "../icons/agent-icons";
import { DiscordIcon, GitHubIcon, SlackIcon } from "../icons/brand-icons";
import { OrchestrateDemo, PluginBuildDemo, PullRequestDemo, QueuePanel, RemoteDemo, ReviewDemo } from "./demos";
import { AGENTS } from "./hero";
import { SmartLink } from "./link";
import { Logo, Wordmark } from "./logo";
import { ButtonLink, Container, DownloadButton, SectionHead, Split, StatusDot, TextLink } from "./ui";

function Band({
  id,
  children,
  tone = "ground",
}: {
  id?: string;
  children: ReactNode;
  tone?: "ground" | "sand";
}) {
  return (
    <section id={id} className={`scroll-mt-16 py-20 sm:py-28 ${tone === "sand" ? "bg-sand" : ""}`}>
      <Container>{children}</Container>
    </section>
  );
}

// A dark product surface on the light page.
const NIGHT = "night rounded-[22px] bg-ground shadow-[0_30px_60px_-36px_rgba(14,19,18,0.5)]";

/* ------------------------------------------------------------- Providers */

export function Providers() {
  const { t } = useI18n();
  return (
    <Band>
      <Split
        head={
          <>
            <SectionHead title={t.providers.title} sub={t.providers.sub} />
            <div className="mt-6">
              <TextLink href={links.providers}>{t.providers.all}</TextLink>
            </div>
          </>
        }
      >
        <ul className="grid gap-x-12 border-t border-line sm:grid-cols-2">
          {AGENTS.map(({ name, Icon }) => (
            <li key={name} className="flex items-center gap-4 border-b border-line py-[18px]">
              <Icon className="size-5 shrink-0 text-strong" />
              <span className="text-[16.5px] text-soft">{name}</span>
            </li>
          ))}
          <li className="flex items-center gap-4 border-b border-line py-[18px]">
            <span className="wide w-5 shrink-0 text-center text-[15px] font-semibold text-accent">+</span>
            <span className="text-[16.5px] text-soft">35 {t.hero.more}</span>
          </li>
        </ul>
      </Split>
    </Band>
  );
}

/* ---------------------------------------------------------- Capabilities */

const CHAPTERS: Array<{ id: string; Demo: ComponentType }> = [
  { id: "orchestrate", Demo: OrchestrateDemo },
  { id: "remote", Demo: RemoteDemo },
  { id: "review", Demo: ReviewDemo },
  { id: "pr", Demo: PullRequestDemo },
];

export function Capabilities() {
  const { t } = useI18n();
  const [active, setActive] = useState(CHAPTERS[0].id);
  const panels = useRef(new Map<string, HTMLElement>());

  // The left column names the demo that is in the middle of the screen.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id.replace("cap-", ""));
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const panel of panels.current.values()) observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  const chapters = CHAPTERS.map((chapter) => ({ ...chapter, copy: t.tabs.find((tab) => tab.id === chapter.id)! }));

  return (
    <Band tone="sand">
      <Split
        head={
          <>
            <h2 className="h2 max-w-[13em] text-[28px] sm:text-[34px]">{t.capabilities.title}</h2>
            <ul className="mt-10 hidden lg:block">
              {chapters.map(({ id, copy }) => (
                <li key={id}>
                  <a
                    href={`#cap-${id}`}
                    aria-current={active === id ? "true" : undefined}
                    className={`block border-l-2 py-3.5 pl-5 transition-colors ${
                      active === id ? "border-strong" : "border-line hover:border-line-strong"
                    }`}
                  >
                    <span className={`block text-[17px] font-semibold ${active === id ? "text-strong" : "text-mute"}`}>
                      {copy.label}
                    </span>
                    <span
                      className={`mt-1 block text-[14px] leading-relaxed ${active === id ? "text-mute" : "text-faint"}`}
                    >
                      {copy.caption}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        }
      >
        <div className="space-y-10 lg:space-y-8">
          {chapters.map(({ id, copy, Demo }) => (
            <article
              key={id}
              id={`cap-${id}`}
              ref={(el) => {
                if (el) panels.current.set(id, el);
                else panels.current.delete(id);
              }}
              className="scroll-mt-28"
            >
              <div className="mb-4 lg:hidden">
                <h3 className="text-[18px] font-semibold">{copy.label}</h3>
                <p className="mt-1 text-[14.5px] leading-relaxed text-mute">{copy.caption}</p>
              </div>
              <div className={`${NIGHT} p-5 sm:p-7`}>
                <Demo />
              </div>
            </article>
          ))}
        </div>
      </Split>
    </Band>
  );
}

/* -------------------------------------------------------------- Anywhere */

export function Anywhere() {
  const { t } = useI18n();
  const meta: Array<{ icon: ReactNode; href: string }> = [
    { icon: <Laptop className="size-5" />, href: links.download },
    { icon: <MonitorSmartphone className="size-5" />, href: links.connectivity },
    { icon: <Server className="size-5" />, href: links.connectivity },
    { icon: <Users className="size-5" />, href: links.hub },
  ];
  return (
    <Band>
      <Split head={<SectionHead title={t.anywhere.title} sub={t.anywhere.sub} />}>
        <ul className="border-t border-line">
          {t.anywhere.items.map((item, i) => (
            <li
              key={item.title}
              className="grid gap-x-10 gap-y-3 border-b border-line py-7 sm:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
            >
              <div className="flex items-center gap-3.5 self-start">
                <span className="text-accent">{meta[i].icon}</span>
                <h3 className="text-[19px] font-semibold tracking-[-0.01em]">{item.title}</h3>
              </div>
              <div>
                <p className="text-[15px] leading-relaxed text-mute">{item.body}</p>
                <div className="mt-3">
                  <TextLink href={meta[i].href}>{item.link}</TextLink>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Split>
    </Band>
  );
}

/* ---------------------------------------------------------------- Mobile */

function Phone({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`night w-[232px] shrink-0 rounded-t-[38px] bg-ground p-[7px] pb-0 ${className}`}>
      <div className="h-[470px] overflow-hidden rounded-t-[31px] bg-panel">
        <div className="flex h-9 items-center justify-between px-6 pt-1 text-[11px] font-semibold text-strong">
          <span>9:41</span>
          <span className="h-[18px] w-[64px] rounded-full bg-ground" />
          <span className="flex gap-[3px]">
            <span className="h-2 w-[3px] rounded-[1px] bg-strong" />
            <span className="h-2 w-[3px] rounded-[1px] bg-strong" />
            <span className="h-2 w-[3px] rounded-[1px] bg-strong/40" />
          </span>
        </div>
        <div className="px-3.5 pb-4">{children}</div>
      </div>
    </div>
  );
}

function PhoneSidebar() {
  const { t } = useI18n();
  const rows = [
    { name: "checkout-retry", host: "macbook", tone: "mint" as const },
    { name: "issue-412-search", host: "devbox", tone: "mint" as const },
    { name: "issue-418-pagination", host: "devbox", tone: "amber" as const },
    { name: "issue-421-dark-mode", host: "mac-mini", tone: "amber" as const },
    { name: "android-push", host: "macbook", tone: "idle" as const },
  ];
  return (
    <div className="pt-2">
      <div className="flex items-center justify-between">
        <Logo size={18} />
        <span className="flex size-7 items-center justify-center rounded-full bg-raise">
          <Plus className="size-3.5 text-soft" />
        </span>
      </div>
      <div className="mt-5 text-[10.5px] text-faint">{t.mock.groups.review}</div>
      <div className="mt-1.5 space-y-1">
        {rows.map((row, i) => (
          <div key={row.name}>
            {i === 2 ? <div className="mb-1.5 mt-4 text-[10.5px] text-faint">{t.mock.groups.working}</div> : null}
            {i === 4 ? <div className="mb-1.5 mt-4 text-[10.5px] text-faint">{t.mock.groups.done}</div> : null}
            <div className="rounded-[10px] bg-raise/60 px-3 py-2">
              <div className="flex items-center gap-2 text-[12px] font-medium text-strong">
                <StatusDot tone={row.tone} />
                <span className="truncate">{row.name}</span>
              </div>
              <div className="pl-[15px] text-[10px] text-faint">{row.host}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PhoneChat() {
  const { t } = useI18n();
  const steps = ["typecheck", "unit", "build", "publish"];
  const commands: Array<[string, boolean]> = [
    ["make typecheck", true],
    ["make test", true],
    ["make build", true],
    ["git tag v0.16.0-beta.3", false],
  ];
  return (
    <div className="space-y-3 pt-2">
      <div className="flex items-center gap-2 border-b border-line pb-2.5 text-[12px]">
        <ClaudeCodeIcon className="size-3.5" />
        <span className="font-medium text-strong">checkout-retry</span>
      </div>
      <div className="ml-auto w-fit rounded-[12px] rounded-br-[4px] bg-raise px-3 py-1.5 font-mono text-[11.5px] text-strong">
        /release-beta
      </div>
      {commands.map(([command, ok]) => (
        <div key={command} className="flex items-center gap-2 text-[11px]">
          <SquareTerminal className="size-3 text-faint" />
          <span className="truncate font-mono text-soft">{command}</span>
          <span className="ml-auto">{ok ? <Check className="size-3 text-accent" /> : <StatusDot tone="amber" />}</span>
        </div>
      ))}
      <div className="rounded-[10px] border border-line p-2.5">
        {steps.map((step, i) => (
          <div key={step} className="flex items-center gap-2 py-0.5 text-[11px]">
            <span
              className={`flex size-3.5 items-center justify-center rounded-[4px] border ${
                i < 3 ? "border-accent bg-accent/15" : "border-line-strong"
              }`}
            >
              {i < 3 ? <Check className="size-2.5 text-accent" /> : null}
            </span>
            <span className={i < 3 ? "text-mute line-through decoration-faint" : "text-soft"}>{step}</span>
          </div>
        ))}
      </div>
      <div className="mt-2 rounded-full border border-line px-3 py-2 text-[10.5px] text-faint">
        {t.mock.composer.slice(0, 14)}…
      </div>
    </div>
  );
}

function PhoneDiff() {
  const lines: Array<[string, string]> = [
    [" ", "export const queue = atom("],
    [" ", "  (get) => {"],
    ["-", "    const prs = get(prsAtom);"],
    ["+", "    const prs = get(prsAtom)"],
    ["+", "      .filter(isAwaitingMe);"],
    [" ", "    return sortByAge(prs);"],
    [" ", "  },"],
    [" ", ");"],
    [" ", ""],
    ["+", "export const count = atom("],
    ["+", "  (get) => get(queue).length,"],
    ["+", ");"],
  ];
  return (
    <div className="pt-2">
      <div className="flex items-center gap-2 border-b border-line pb-2.5 text-[11.5px]">
        <FileCode2 className="size-3.5 text-faint" />
        <span className="font-mono text-soft">atoms.tsx</span>
        <span className="ml-auto font-mono text-[10.5px] text-accent">+5</span>
        <span className="font-mono text-[10.5px] text-rose">−1</span>
      </div>
      <div className="-mx-3.5 mt-2 font-mono text-[9.5px] leading-[1.9]">
        {lines.map(([kind, code], i) => (
          <div
            key={i}
            className={`flex whitespace-pre ${kind === "+" ? "bg-accent/[0.1]" : kind === "-" ? "bg-rose/[0.1]" : ""}`}
          >
            <span className="w-7 shrink-0 pr-1.5 text-right text-faint">{i + 21}</span>
            <span className={kind === " " ? "text-mute" : "text-strong"}>{code}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Mobile() {
  const { t } = useI18n();
  return (
    <section className="overflow-hidden bg-sand pt-20 sm:pt-28">
      <Container>
        <div className="grid items-end gap-x-12 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4 lg:self-center lg:pb-28">
            <SectionHead title={t.mobile.title} sub={t.mobile.sub} />
          </div>
          {/* The phones rise out of the bottom edge of the band. */}
          <div className="no-scrollbar -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0 lg:col-span-8">
            <div className="mx-auto flex h-[400px] w-max items-start gap-5 lg:mr-0">
              <Phone className="mt-[72px]">
                <PhoneSidebar />
              </Phone>
              <Phone>
                <PhoneChat />
              </Phone>
              <Phone className="mt-[120px]">
                <PhoneDiff />
              </Phone>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/* --------------------------------------------------------------- Plugins */

export function Plugins() {
  const { t } = useI18n();
  return (
    <Band id="plugins">
      <Split
        head={
          <>
            <SectionHead title={t.plugins.title} sub={t.plugins.body} />
            <ul className="mt-7 flex flex-wrap gap-2">
              {t.plugins.caps.map((cap) => (
                <li key={cap} className="rounded-full bg-raise px-3 py-1 text-[13px] text-soft">
                  {cap}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={links.plugins} variant="primary">
                {t.plugins.browse}
              </ButtonLink>
              <ButtonLink href={links.pluginDocs}>{t.plugins.docs}</ButtonLink>
            </div>
          </>
        }
      >
        <div className="grid items-start gap-5 sm:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <div className={`${NIGHT} p-5 sm:p-7`}>
            <PluginBuildDemo />
          </div>
          <div className={`${NIGHT} p-4 sm:mt-16`}>
            <div className="mb-3 flex items-center gap-2 px-1 text-[13px] font-medium">
              <Puzzle className="size-3.5 text-accent" />
              {t.plugins.panelTitle}
              <span className="ml-auto rounded-full bg-accent/15 px-1.5 text-[11.5px] text-accent">3</span>
            </div>
            <QueuePanel />
          </div>
        </div>
      </Split>
    </Band>
  );
}

/* ------------------------------------------------------------ Automation */

const MCP_SAMPLE = `# Claude Code, talking to Zentlink over MCP
list_workspaces    { repo: "web" }
create_worktree    { branch: "issue-412-search" }
create_agent       { provider: "codex/gpt-5.5",
                     worktree: "issue-412-search",
                     prompt: "Fix #412, add tests" }
wait_for_agent     { id: "a7f3c2" }
send_agent_prompt  { id: "a7f3c2", prompt: "open a PR" }`;

function highlight(line: string): ReactNode {
  if (line.startsWith("#")) return <span className="text-faint">{line}</span>;
  return line.split(/("[^"]*"|^\w+(?=\s{2,}\{))/g).map((seg, i) =>
    seg.startsWith('"') ? (
      <span key={i} className="text-accent">
        {seg}
      </span>
    ) : /^[a-z_]+$/.test(seg) && seg.includes("_") ? (
      <span key={i} className="text-amber">
        {seg}
      </span>
    ) : (
      seg
    ),
  );
}

export function Automation() {
  const { t } = useI18n();
  return (
    <Band tone="sand">
      <Split
        head={
          <>
            <SectionHead title={t.automation.title} sub={t.automation.sub} />
            <div className="mt-8">
              <ButtonLink href={links.mcpDocs}>{t.automation.docs}</ButtonLink>
            </div>
          </>
        }
      >
        <div className={`${NIGHT} overflow-hidden`}>
          <pre className="overflow-x-auto p-6 font-mono text-[13px] leading-[1.85] text-soft sm:p-7">
            <code>
              {MCP_SAMPLE.split("\n").map((line, i) => (
                <div key={i} className="min-h-[1.85em]">
                  {highlight(line)}
                </div>
              ))}
            </code>
          </pre>
        </div>
      </Split>
    </Band>
  );
}

/* ------------------------------------------------------------------- Hub */

export function Hub() {
  const { t } = useI18n();
  const sourceIcons: ReactNode[] = [
    <GitHubIcon key="gh" className="size-4" />,
    <GitBranch key="li" className="size-4" />,
    <SlackIcon key="sl" className="size-4" />,
    <DiscordIcon key="dc" className="size-4" />,
    <Clock key="cl" className="size-4" />,
    <Webhook key="wh" className="size-4" />,
  ];
  const daemons = [
    { name: "MacBook Pro", icon: <Laptop className="size-4" />, agent: <ClaudeCodeIcon className="size-3.5" /> },
    { name: "Hetzner VM", icon: <Server className="size-4" />, agent: <CodexIcon className="size-3.5" /> },
    { name: "build-server", icon: <Server className="size-4" />, agent: <Bot className="size-3.5" /> },
  ];

  return (
    <Band id="hub">
      <Split
        head={
          <>
            <SectionHead title={t.hub.title} sub={t.hub.body} />
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={links.hub} variant="primary">
                {t.hub.explore}
              </ButtonLink>
              <ButtonLink href={links.hubSelfHost}>{t.hub.selfhost}</ButtonLink>
            </div>
          </>
        }
      >
        <div className="grid items-center gap-x-4 gap-y-6 md:grid-cols-[minmax(0,1fr)_28px_auto_28px_minmax(0,1fr)]">
          <div>
            <div className="mb-3 text-[13px] text-mute">{t.hub.triggers}</div>
            <ul className="border-t border-line">
              {t.hub.sources.map((source, i) => (
                <li key={source} className="flex items-center gap-3 border-b border-line py-2.5 text-[14.5px] text-soft">
                  <span className="text-mute">{sourceIcons[i]}</span>
                  {source}
                </li>
              ))}
            </ul>
          </div>

          <Connector />

          <div className={`${NIGHT} px-7 py-8 text-center`}>
            <Logo size={40} className="mx-auto" />
            <div className="wide mt-4 text-[16px] font-semibold">Zentlink Hub</div>
            <div className="mt-1 text-[13px] text-mute">{t.hub.hubCaption}</div>
          </div>

          <Connector />

          <div>
            <div className="mb-3 text-[13px] text-mute">{t.hub.daemons}</div>
            <ul className="border-t border-line">
              {daemons.map((daemon) => (
                <li key={daemon.name} className="flex items-center gap-3 border-b border-line py-2.5 text-[14.5px]">
                  <span className="text-mute">{daemon.icon}</span>
                  <span className="text-soft">{daemon.name}</span>
                  <span className="ml-auto flex items-center gap-2 text-soft">
                    {daemon.agent}
                    <StatusDot tone="amber" />
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2 text-[13.5px] text-accent">
              <SquareTerminal className="size-3.5" />
              {t.hub.live}
            </div>
          </div>
        </div>
      </Split>
    </Band>
  );
}

function Connector() {
  return (
    <div aria-hidden="true" className="flex justify-center">
      <div className="h-6 w-px bg-line-strong md:h-px md:w-full" />
    </div>
  );
}

/* ------------------------------------------------------------ Philosophy */

export function Philosophy() {
  const { t } = useI18n();
  return (
    <Band tone="sand">
      <Split head={<SectionHead title={t.philosophy.title} />}>
        <dl className="border-t border-line-strong">
          {t.philosophy.items.map((item) => (
            <div
              key={item.name}
              className="grid gap-x-10 gap-y-1.5 border-b border-line-strong py-6 sm:grid-cols-[minmax(0,3fr)_minmax(0,8fr)]"
            >
              <dt className="wide text-[21px] font-semibold tracking-[-0.015em]">{item.name}</dt>
              <dd className="text-[15.5px] leading-relaxed text-mute">{item.body}</dd>
            </div>
          ))}
        </dl>
      </Split>
    </Band>
  );
}

/* ------------------------------------------------------------------- FAQ */

export type FaqItem = { q: string; a: string; link?: { label: string; href: string } };

export function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-b border-line">
      {items.map((item) => (
        <details key={item.q} className="group border-t border-line">
          <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-[16.5px] font-medium text-strong">
            {item.q}
            <span
              aria-hidden="true"
              className="relative size-3.5 shrink-0 text-mute before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-current after:absolute after:left-1/2 after:top-0 after:h-full after:w-px after:bg-current after:transition-transform group-open:after:scale-y-0"
            />
          </summary>
          <div className="pb-6">
            <p className="max-w-[60ch] text-[15px] leading-relaxed text-mute">{item.a}</p>
            {item.link ? (
              <div className="mt-3">
                <TextLink href={item.link.href}>{item.link.label}</TextLink>
              </div>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  );
}

export function Faq() {
  const { t } = useI18n();
  return (
    <Band>
      <Split head={<SectionHead title={t.faq.title} />}>
        <FaqList items={t.faq.items} />
      </Split>
    </Band>
  );
}

/* ------------------------------------------------------------------- CTA */

export function FinalCta() {
  const { t } = useI18n();
  return (
    <section className="night bg-ground py-20 sm:py-28">
      <Container>
        <div className="grid items-center gap-x-12 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <h2 className="display max-w-[12em] text-[36px] sm:text-[52px]">{t.cta.title}</h2>
            <p className="mt-5 max-w-lg text-[17px] text-mute">{t.cta.sub}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <DownloadButton label={t.hero.download} note={t.hero.downloadNote} href={links.download} />
              <TextLink href={links.download}>{t.hero.otherPlatforms}</TextLink>
            </div>
          </div>
          <div className="hidden justify-end lg:col-span-4 lg:flex">
            <Logo size={220} />
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------------------------------------------------------------- Footer */

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-line py-16">
      <Container>
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Wordmark />
            <p className="mt-4 max-w-[22em] text-[14px] text-mute">{t.footer.tagline}</p>
          </div>
          <div className="grid grid-cols-2 gap-10 md:col-span-8 lg:grid-cols-4">
            {t.footer.cols.map((col) => (
              <div key={col.title}>
                <h2 className="text-[13px] font-normal text-faint">{col.title}</h2>
                <ul className="mt-4 space-y-2.5">
                  {col.links.map(([label, key]) => (
                    <li key={label}>
                      <SmartLink
                        href={links[key as LinkKey]}
                        className="text-[14.5px] text-soft transition-colors hover:text-strong"
                      >
                        {label}
                      </SmartLink>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-16 text-[12.5px] text-faint">
          © {new Date().getFullYear()} Zentlink. {t.footer.rights}
        </p>
      </Container>
    </footer>
  );
}
