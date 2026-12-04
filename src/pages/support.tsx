import { Mail } from "lucide-react";
import type { ReactNode } from "react";
import { SmartLink } from "../components/link";
import { FaqList } from "../components/sections";
import { Container, SectionHead, Split, TextLink } from "../components/ui";
import { contact, links, type LinkKey } from "../copy";
import { useI18n } from "../i18n";
import { usePageTitle } from "../page-title";

function Band({ children, tone = "ground" }: { children: ReactNode; tone?: "ground" | "sand" }) {
  return (
    <section className={`py-16 sm:py-24 ${tone === "sand" ? "bg-sand" : ""}`}>
      <Container>{children}</Container>
    </section>
  );
}

function Email({ className = "" }: { className?: string }) {
  return (
    <SmartLink
      href={`mailto:${contact.email}`}
      className={`inline-flex items-center gap-2.5 break-all text-strong underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-strong ${className}`}
    >
      <Mail className="size-[1em] shrink-0 text-accent" />
      {contact.email}
    </SmartLink>
  );
}

const link = (key: string) => links[key as LinkKey];

export default function SupportPage() {
  const { t } = useI18n();
  const s = t.supportPage;
  usePageTitle(s.title);
  const stepLinks = [links.gettingStarted, links.pairRelay, links.tailscale];

  return (
    <>
      <section className="pb-16 pt-14 sm:pb-24 sm:pt-20">
        <Container>
          <Split
            sticky={false}
            head={
              <>
                <h1 className="display text-[44px] sm:text-[60px]">{s.title}</h1>
                <p className="lede mt-6 max-w-[26em] text-[17px] text-mute">{s.intro}</p>
              </>
            }
          >
            <div className="rounded-[18px] border border-line bg-panel p-6 sm:p-8 lg:mt-2">
              <h2 className="text-[19px] font-semibold tracking-[-0.01em]">{s.contact.title}</h2>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{s.contact.body}</p>
              <Email className="mt-5 text-[18px] font-medium sm:text-[21px]" />
            </div>
          </Split>
        </Container>
      </section>

      <Band tone="sand">
        <Split head={<SectionHead title={s.setup.title} sub={s.setup.body} />}>
          <ol className="border-t border-line-strong">
            {s.setup.steps.map((step, i) => (
              <li
                key={step.name}
                className="grid gap-x-10 gap-y-2 border-b border-line-strong py-7 sm:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]"
              >
                <div className="flex items-baseline gap-3.5">
                  <span className="font-mono text-[13px] text-accent">{i + 1}</span>
                  <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{step.name}</h3>
                </div>
                <div>
                  <p className="text-[15px] leading-relaxed text-mute">{step.body}</p>
                  <div className="mt-3">
                    <TextLink href={stepLinks[i]}>{step.link}</TextLink>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-3">
            <span className="text-[13px] text-faint">{s.setup.more}</span>
            {s.setup.docs.map(([label, key]) => (
              <TextLink key={key} href={link(key)}>
                {label}
              </TextLink>
            ))}
          </div>
        </Split>
      </Band>

      <Band>
        <Split head={<SectionHead title={s.faq.title} />}>
          <FaqList items={s.faq.items.map((item) => ({ ...item, link: { label: item.link.label, href: link(item.link.key) } }))} />
        </Split>
      </Band>

      <Band tone="sand">
        <Split head={<SectionHead title={s.security.title} />}>
          <dl className="border-t border-line-strong">
            <div className="grid gap-x-10 gap-y-2 border-b border-line-strong py-7 sm:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
              <dt className="text-[18px] font-semibold tracking-[-0.01em]">{s.security.reportTitle}</dt>
              <dd>
                <p className="text-[15px] leading-relaxed text-mute">{s.security.reportBody}</p>
                <Email className="mt-3 text-[15px]" />
                <div className="mt-3">
                  <TextLink href={links.securityDocs}>{s.security.reportLink}</TextLink>
                </div>
              </dd>
            </div>
            <div className="grid gap-x-10 gap-y-2 border-b border-line-strong py-7 sm:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
              <dt className="text-[18px] font-semibold tracking-[-0.01em]">{s.security.privacyTitle}</dt>
              <dd>
                <p className="text-[15px] leading-relaxed text-mute">{s.security.privacyBody}</p>
                <div className="mt-3">
                  <TextLink href={links.privacy}>{s.security.privacyLink}</TextLink>
                </div>
              </dd>
            </div>
          </dl>
        </Split>
      </Band>
    </>
  );
}
