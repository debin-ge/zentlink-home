import { links } from "../copy";
import { useI18n } from "../i18n";
import {
  AntigravityIcon,
  ClaudeCodeIcon,
  CodexIcon,
  CursorIcon,
  MuseCodeIcon,
  OpenCodeIcon,
  PiIcon,
} from "../icons/agent-icons";
import { RunBoard } from "./run-board";
import { Container, DownloadButton, TextLink } from "./ui";

export const AGENTS = [
  { name: "Claude Code", Icon: ClaudeCodeIcon },
  { name: "Codex", Icon: CodexIcon },
  { name: "OpenCode", Icon: OpenCodeIcon },
  { name: "Cursor", Icon: CursorIcon },
  { name: "Pi", Icon: PiIcon },
  { name: "Antigravity", Icon: AntigravityIcon },
  { name: "Muse Code", Icon: MuseCodeIcon },
];

export function Hero() {
  const { t } = useI18n();
  return (
    <section id="top" className="pt-12 sm:pt-20">
      <Container>
        <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <h1 className="display text-[40px] sm:text-[54px]">
              {t.hero.title.split("\n").map((part, i) => (
                <span key={i}>
                  {i > 0 ? <br /> : null}
                  {part}
                </span>
              ))}
            </h1>
            <p className="lede mt-6 max-w-[30em] text-[17px] leading-relaxed text-mute sm:text-[18px]">{t.hero.sub}</p>
            <div id="download" className="mt-9 flex scroll-mt-28 flex-wrap items-center gap-x-6 gap-y-4">
              <DownloadButton label={t.hero.download} note={t.hero.downloadNote} href={links.download} />
              <TextLink href={links.download}>{t.hero.otherPlatforms}</TextLink>
            </div>
          </div>
          <div className="lg:col-span-6">
            <RunBoard />
          </div>
        </div>

        {/* What stays true wherever the agents run */}
        <ul className="mt-16 grid border-y border-line sm:mt-20 sm:grid-cols-2 lg:grid-cols-4">
          {t.trust.map((item) => (
            <li
              key={item}
              className="border-line py-5 text-[14.5px] text-soft max-sm:border-t max-sm:first:border-t-0 sm:px-6 sm:first:pl-0 lg:border-l lg:first:border-l-0"
            >
              {item}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
