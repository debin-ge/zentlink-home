import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { links } from "../copy";
import { useI18n } from "../i18n";
import { SmartLink } from "./link";
import { Wordmark } from "./logo";

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  const nav = [
    { label: t.nav.plugins, href: links.plugins },
    { label: t.nav.docs, href: links.docs },
    { label: t.nav.hub, href: links.hub },
  ];
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const solid = scrolled || open || pathname !== "/";

  return (
    <header
      className={`sticky top-0 z-50 transition-colors ${
        solid ? "border-b border-line bg-ground/90 backdrop-blur-md" : "border-b border-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-8 px-5 sm:px-8">
        <Link to="/" aria-label="Zentlink" className="rounded-md">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main">
          {nav.map((item) => (
            <SmartLink
              key={item.label}
              href={item.href}
              className={`relative py-1 text-[14.5px] transition-colors hover:text-strong ${
                isCurrent(item.href) ? "text-strong" : "text-mute"
              }`}
            >
              {item.label}
              {isCurrent(item.href) ? (
                <span aria-hidden="true" className="absolute -bottom-[3px] left-0 size-[5px] rounded-[1.5px] bg-mint" />
              ) : null}
            </SmartLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <div className="flex text-[13px]" role="group" aria-label="Language">
            {(["zh", "en"] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLang(code)}
                aria-pressed={lang === code}
                className={`rounded-md px-2 py-1 transition-colors ${
                  lang === code ? "text-strong" : "text-faint hover:text-soft"
                }`}
              >
                {code === "zh" ? "中文" : "EN"}
              </button>
            ))}
          </div>
          <SmartLink
            href="#download"
            className="hidden h-9 items-center rounded-full bg-strong px-4 text-[13.5px] font-medium text-ground transition-colors hover:bg-soft sm:flex"
          >
            {t.nav.download}
          </SmartLink>
          <button
            type="button"
            className="flex size-9 items-center justify-center rounded-md text-soft md:hidden"
            aria-label={t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav className="border-t border-line px-5 pb-5 pt-2 md:hidden" aria-label="Mobile">
          {[...nav, { label: t.nav.download, href: "#download" }].map((item) => (
            <SmartLink
              key={item.label}
              href={item.href}
              onClick={() => setOpen(false)}
              className={`block border-b border-line py-3 text-[15px] last:border-0 ${
                isCurrent(item.href) ? "text-strong" : "text-soft"
              }`}
            >
              {item.label}
            </SmartLink>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
