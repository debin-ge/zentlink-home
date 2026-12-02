import { Check, Hash, Laptop, MonitorSmartphone, Server, Users } from "lucide-react";
import type { ReactNode } from "react";
import { AGENTS } from "../components/hero";
import { SmartLink } from "../components/link";
import { Logo } from "../components/logo";
import { ButtonLink, Container, SectionHead, StatusDot } from "../components/ui";
import { links } from "../copy";
import { useI18n } from "../i18n";
import { DiscordIcon, GitHubIcon, SlackIcon } from "../icons/brand-icons";
import { usePageTitle } from "../page-title";

function Band({ children, tone = "ground" }: { children: ReactNode; tone?: "ground" | "sand" }) {
  return (
    <section className={`py-20 sm:py-24 ${tone === "sand" ? "bg-sand" : ""}`}>
      <Container>{children}</Container>
    </section>
  );
}

function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <SmartLink
      href={href}
      className="inline-block text-[14.5px] text-soft underline decoration-line-strong underline-offset-4 transition-colors hover:text-strong hover:decoration-mute"
    >
      {children}
    </SmartLink>
  );
}

/* ----------------------------------------------------------- Chat demo */

function Mention() {
  return <span className="rounded-[5px] bg-accent/15 px-1 py-px text-accent">@zentlink</span>;
}

function Message({ who, tag, avatar, children }: { who: string; tag?: string; avatar: ReactNode; children: ReactNode }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-[9px] bg-raise">{avatar}</span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 text-[13.5px] font-semibold text-strong">
          {who}
          {tag ? <span className="rounded-[4px] bg-raise px-1.5 py-px text-[10.5px] font-normal text-mute">{tag}</span> : null}
        </div>
        <div className="mt-1 text-[14px] leading-relaxed text-soft">{children}</div>
      </div>
    </div>
  );
}

function ChatDemo() {
  const { t } = useI18n();
  const m = t.hubPage.demo;
  const you = <span className="text-[13px] font-semibold text-sky">Y</span>;
  const bot = <Logo size={16} />;
  return (
    <figure>
      <div className="overflow-hidden night rounded-[22px] bg-ground shadow-[0_30px_60px_-36px_rgba(14,19,18,0.5)]">
        <div className="flex h-11 items-center gap-1.5 border-b border-line px-4 text-[13.5px] font-medium text-soft">
          <Hash className="size-3.5 text-faint" />
          {m.channel}
        </div>
        <div className="space-y-5 p-5">
          <Message who={m.you} avatar={you}>
            <Mention /> {m.ask1}
          </Message>
          <Message who={m.bot} tag={m.botTag} avatar={bot}>
            {m.reply1}
            <ol className="mt-2 space-y-1">
              {m.issues.map((issue, i) => (
                <li key={issue} className="flex gap-2.5 text-[13.5px]">
                  <span className="font-mono text-[12px] text-faint">#{2291 + i * 17}</span>
                  {issue}
                </li>
              ))}
            </ol>
          </Message>
          <Message who={m.you} avatar={you}>
            <Mention /> {m.ask2}
          </Message>
          <Message who={m.bot} tag={m.botTag} avatar={bot}>
            {m.ranOn[0]}
            <code className="rounded-[5px] bg-raise px-1.5 py-0.5 font-mono text-[12.5px] text-strong">macbook-pro</code>
            {m.ranOn[1]}
            <div className="mt-2.5 flex flex-wrap gap-2 text-[12.5px]">
              <span className="rounded-full border border-line px-2.5 py-0.5 text-mute">{m.files}</span>
              <span className="flex items-center gap-1.5 rounded-full border border-line px-2.5 py-0.5 text-mute">
                <Check className="size-3 text-accent" /> {m.tests}
              </span>
            </div>
          </Message>
        </div>
      </div>
      <figcaption className="mt-4 text-center text-[13.5px] text-mute">{m.caption}</figcaption>
    </figure>
  );
}

/* --------------------------------------------------------- Config sample */

const TRIGGER_YAML = `# .zentlink/triggers/slack-help.yml
name: slack-help
enabled: true
on:
  slack.mention:
    connection: my-team
    filters:
      from_users: [U01234567]
run:
  target:
    daemon: my-macbook
    cwd: /Users/you/code/your-repo
  agent:
    provider: codex
    model: gpt-5
    mode: full-access
  max_runtime: 90m
  prompt: |
    Answer with hub.reply, then complete this request
    and call hub.finish_execution when done.`;

function YamlLine({ line }: { line: string }) {
  if (line.trimStart().startsWith("#")) return <span className="text-faint">{line}</span>;
  const match = /^(\s*)([\w.-]+)(:)(.*)$/.exec(line);
  if (!match) return <span className="text-accent">{line}</span>;
  return (
    <>
      {match[1]}
      <span className="text-strong">{match[2]}</span>
      <span className="text-faint">{match[3]}</span>
      <span className="text-accent">{match[4]}</span>
    </>
  );
}

/* --------------------------------------------------------------- Diagram */

function Chip({ icon, children }: { icon?: ReactNode; children: ReactNode }) {
  return (
    <span className="flex items-center gap-2 rounded-[9px] border border-line bg-ground px-3 py-2 text-[13.5px] text-soft">
      {icon ? <span className="text-mute">{icon}</span> : null}
      {children}
    </span>
  );
}

function Layer({ label, children, accent = false }: { label: string; children: ReactNode; accent?: boolean }) {
  return (
    <div className={`rounded-[14px] border p-4 ${accent ? "border-accent/45 bg-panel" : "border-line"}`}>
      <div className="mb-3 text-[12.5px] text-faint">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Via({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 py-2 pl-7 text-[12.5px] text-mute">
      <span aria-hidden="true" className="h-7 w-px bg-gradient-to-b from-line-strong to-accent/60" />
      {children}
    </div>
  );
}

function Shape() {
  const { t } = useI18n();
  const s = t.hubPage.shape;
  return (
    <div>
      <Layer label={s.triggersRow}>
        <Chip icon={<GitHubIcon className="size-4" />}>GitHub</Chip>
        <Chip icon={<SlackIcon className="size-4" />}>Slack</Chip>
        <Chip icon={<DiscordIcon className="size-4" />}>Discord</Chip>
        <Chip icon={<Users className="size-4" />}>{s.team}</Chip>
      </Layer>
      <Via>{s.viaWebhooks}</Via>
      <Layer label={s.hubNote} accent>
        <span className="flex items-center gap-2.5 text-[15px] font-semibold text-strong">
          <Logo size={20} /> Zentlink Hub
        </span>
      </Layer>
      <Via>{s.viaRpc}</Via>
      <Layer label={s.daemonsRow}>
        <Chip icon={<Laptop className="size-4" />}>laptop</Chip>
        <Chip icon={<Server className="size-4" />}>devbox</Chip>
        <Chip icon={<Server className="size-4" />}>build server</Chip>
      </Layer>
      <Via>{s.viaRelay}</Via>
      <Layer label={s.appsRow}>
        {s.apps.map((app) => (
          <Chip key={app} icon={<MonitorSmartphone className="size-4" />}>
            {app}
          </Chip>
        ))}
      </Layer>
    </div>
  );
}

/* ------------------------------------------------------------------ Page */

export default function HubPage() {
  const { t } = useI18n();
  const h = t.hubPage;
  usePageTitle(h.title);

  const triggerIcons = [
    <GitHubIcon key="gh" className="size-5" />,
    <SlackIcon key="sl" className="size-5" />,
    <DiscordIcon key="dc" className="size-5" />,
  ];
  const tones = ["mint", "amber", "mint", "idle"] as const;

  return (
    <>
      <section className="pb-20 pt-14 sm:pb-24 sm:pt-20">
        <Container>
          <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
            <div>
              <h1 className="display text-[44px] sm:text-[60px]">{h.title}</h1>
              <p className="lede mt-6 max-w-[26em] text-[17px] text-mute sm:text-[18.5px]">{h.intro}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href={links.hubSelfHost} variant="primary">
                  {h.selfHost}
                </ButtonLink>
                <ButtonLink href={links.hubDocs}>{h.docs}</ButtonLink>
              </div>
            </div>
            <ChatDemo />
          </div>
        </Container>
      </section>

      <Band tone="sand">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div>
            <SectionHead title={h.triggers.title} sub={h.triggers.body} />
            <div className="mt-7">
              <TextLink href={links.hubTriggers}>{h.triggers.link}</TextLink>
            </div>
          </div>
          <dl className="border-b border-line">
            {h.triggers.items.map((item, i) => (
              <div key={item.name} className="flex items-center gap-5 border-t border-line py-5">
                <span className="text-strong">{triggerIcons[i]}</span>
                <dt className="w-24 text-[16px] font-semibold">{item.name}</dt>
                <dd className="text-[14.5px] text-mute">{item.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Band>

      <Band>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div>
            <SectionHead title={h.config.title} sub={h.config.body} />
            <ul className="mt-7 space-y-2.5">
              {h.config.points.map((point) => (
                <li key={point} className="flex items-center gap-2.5 text-[14.5px] text-soft">
                  <Check className="size-4 shrink-0 text-accent" />
                  {point}
                </li>
              ))}
            </ul>
            <div className="mt-7">
              <TextLink href={links.hubConfig}>{h.config.link}</TextLink>
            </div>
          </div>
          <div className="min-w-0 overflow-hidden night rounded-[22px] bg-ground shadow-[0_30px_60px_-36px_rgba(14,19,18,0.5)]">
            <pre className="overflow-x-auto p-5 font-mono text-[12.5px] leading-[1.75] text-soft">
              <code>
                {TRIGGER_YAML.split("\n").map((line, i) => (
                  <div key={i} className="min-h-[1.75em]">
                    <YamlLine line={line} />
                  </div>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </Band>

      <Band tone="sand">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div>
            <SectionHead title={h.shape.title} sub={h.shape.body} />
            <div className="mt-12 border-t border-line pt-8">
              <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{h.agents.title}</h3>
              <p className="mt-2 max-w-[30em] text-[14.5px] leading-relaxed text-mute">{h.agents.body}</p>
              <div className="mt-5 flex flex-wrap items-center gap-5 text-soft">
                {AGENTS.map(({ name, Icon }) => (
                  <span key={name} title={name} className="flex">
                    <Icon className="size-5" aria-label={name} />
                  </span>
                ))}
              </div>
            </div>
          </div>
          <Shape />
        </div>
      </Band>

      <Band>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
          <div>
            <SectionHead title={h.activity.title} sub={h.activity.body} />
            <div className="mt-7">
              <TextLink href={links.hubActivity}>{h.activity.link}</TextLink>
            </div>
          </div>
          <div className="min-w-0 overflow-x-auto night rounded-[22px] bg-ground shadow-[0_30px_60px_-36px_rgba(14,19,18,0.5)]">
            <table className="w-full min-w-[460px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-line text-[12px] text-faint">
                  {h.activity.cols.map((col) => (
                    <th key={col} className="px-4 py-3 font-normal">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {h.activity.rows.map((row, i) => (
                  <tr key={i} className="border-b border-line/70 last:border-0">
                    <td className="px-4 py-3 text-soft">{row[0]}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-soft">{row[1]}</td>
                    <td className="px-4 py-3 font-mono text-[12px] text-mute">{row[2] || "–"}</td>
                    <td className="px-4 py-3">
                      <span className="flex items-center gap-2 text-mute">
                        <StatusDot tone={tones[i]} />
                        {row[3]}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </Band>

      <Band tone="sand">
        <SectionHead title={h.start.title} sub={h.start.body} />
        <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {h.start.steps.map((step, i) => (
            <li key={step.name} className="border-t border-line-strong pt-5">
              <span className="font-mono text-[13px] text-accent">{i + 1}</span>
              <h3 className="mt-3 text-[17px] font-semibold tracking-[-0.01em]">{step.name}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed text-mute">{step.body}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-wrap gap-3">
          <ButtonLink href={links.hubSelfHost} variant="primary">
            {h.selfHost}
          </ButtonLink>
          <ButtonLink href={links.hubDocs}>{h.docs}</ButtonLink>
        </div>
      </Band>

      <Band>
        <div className="grid gap-12 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)]">
          <SectionHead title={h.faqTitle} />
          <div className="border-b border-line">
            {h.faq.map((item) => (
              <details key={item.q} className="group border-t border-line">
                <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-[16px] text-strong">
                  {item.q}
                  <span
                    aria-hidden="true"
                    className="relative size-3.5 shrink-0 text-mute before:absolute before:left-0 before:top-1/2 before:h-px before:w-full before:bg-current after:absolute after:left-1/2 after:top-0 after:h-full after:w-px after:bg-current after:transition-transform group-open:after:scale-y-0"
                  />
                </summary>
                <p className="max-w-[60ch] pb-6 text-[15px] leading-relaxed text-mute">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Band>
    </>
  );
}
