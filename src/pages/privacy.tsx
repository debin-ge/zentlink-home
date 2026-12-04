import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Container, Split } from "../components/ui";
import { contact } from "../copy";
import { Markdown } from "../docs/markdown";
import { useI18n } from "../i18n";
import { usePageTitle } from "../page-title";
// The policy lives in content/legal, which `npm run sync` leaves alone.
import en from "../../content/legal/privacy.md?raw";
import zh from "../../content/legal/privacy.zh-CN.md?raw";

type Policy = { title: string; description: string; lastUpdated: string; body: string };

function parse(raw: string): Policy {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
  const meta: Record<string, string> = {};
  for (const line of match?.[1].split("\n") ?? []) {
    const kv = /^(\w+):\s*(.*)$/.exec(line);
    if (kv) meta[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, "");
  }
  // The Markdown writes the contact address as {{email}}; the address itself lives in copy.ts.
  const body = raw
    .slice(match?.[0].length ?? 0)
    .replaceAll("{{email}}", `[${contact.email}](mailto:${contact.email})`);
  return { title: meta.title ?? "", description: meta.description ?? "", lastUpdated: meta.lastUpdated ?? "", body };
}

const POLICY = { en: parse(en), zh: parse(zh) };

export default function PrivacyPage() {
  const { t, lang } = useI18n();
  const { hash } = useLocation();
  const policy = POLICY[lang];
  const [y, m, d] = policy.lastUpdated.split("-").map(Number);
  usePageTitle(policy.title);

  // The page arrives after the router has already looked for "#section", so look again.
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
  }, [hash, lang]);

  return (
    <Container className="py-14 sm:py-20">
      <Split
        head={
          <>
            <h1 className="display text-[40px] sm:text-[52px]">{policy.title}</h1>
            <p className="lede mt-5 max-w-[26em] text-[16.5px] leading-relaxed text-mute">{policy.description}</p>
            <p className="mt-5 text-[13.5px] text-faint">
              <time dateTime={policy.lastUpdated}>{t.privacyPage.updated(y, m, d)}</time>
            </p>
          </>
        }
      >
        <article className="doc" lang={lang === "zh" ? "zh-CN" : "en"}>
          <Markdown content={policy.body} docPath="" />
        </article>
      </Split>
    </Container>
  );
}
