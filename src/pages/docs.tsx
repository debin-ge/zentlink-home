import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Menu, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ButtonLink } from "../components/ui";
import { Markdown } from "../docs/markdown";
import {
  buildNav,
  containsHref,
  docHref,
  docMeta,
  findDoc,
  flattenNav,
  loadDoc,
  type NavCategory,
  type NavNode,
} from "../docs/manifest";
import { useI18n } from "../i18n";
import { usePageTitle } from "../page-title";

type Heading = { id: string; text: string; depth: number };
type Loaded = { key: string; content: string; translated: boolean } | { key: string; error: true };

function NavItem({ node, current, depth }: { node: NavNode; current: string; depth: number }) {
  const active = node.href === current;
  const within = containsHref(node, current);
  const [open, setOpen] = useState(within);
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (within) setOpen(true);
  }, [within]);

  // The sidebar scrolls on its own, so the current page brings itself into view there.
  // Only the sidebar moves; scrollIntoView would also move the page.
  useEffect(() => {
    const link = ref.current;
    const scroller = link?.closest<HTMLElement>("[data-docs-scroll]");
    if (!active || !link || !scroller) return;
    const item = link.getBoundingClientRect();
    const box = scroller.getBoundingClientRect();
    if (item.top < box.top || item.bottom > box.bottom) scroller.scrollTop += item.top - box.top - box.height / 2;
  }, [active]);

  const text = `block flex-1 py-1.5 text-[13.5px] leading-snug transition-colors ${
    active ? "text-strong" : "text-mute hover:text-soft"
  }`;
  const hasChildren = node.children.length > 0;

  return (
    <li>
      <div
        className={`-ml-px flex items-start border-l pl-3.5 ${active ? "border-accent" : "border-transparent"}`}
        style={{ paddingLeft: `${14 + depth * 12}px` }}
      >
        {node.href ? (
          <Link ref={ref} to={node.href} aria-current={active ? "page" : undefined} className={text}>
            {node.label}
          </Link>
        ) : (
          <button type="button" onClick={() => setOpen((v) => !v)} className={`${text} text-left`}>
            {node.label}
          </button>
        )}
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={node.label}
            className="mt-1 flex size-6 shrink-0 items-center justify-center rounded text-faint hover:text-soft"
          >
            {open ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
          </button>
        ) : null}
      </div>
      {hasChildren && open ? (
        <ul>
          {node.children.map((child) => (
            <NavItem key={child.key} node={child} current={current} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}

function Sidebar({ nav, current }: { nav: NavCategory[]; current: string }) {
  return (
    <nav aria-label="Docs" className="space-y-7">
      {nav.map((category) => (
        <div key={category.label}>
          <h2 className="mb-2 text-[12.5px] font-medium text-faint">{category.label}</h2>
          <ul className="border-l border-line">
            {category.children.map((node) => (
              <NavItem key={node.key} node={node} current={current} depth={0} />
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Outline({ headings, title }: { headings: Heading[]; title: string }) {
  const [active, setActive] = useState("");

  useEffect(() => {
    if (headings.length === 0) return;
    const onScroll = () => {
      let current = headings[0].id;
      for (const heading of headings) {
        const el = document.getElementById(heading.id);
        if (el && el.getBoundingClientRect().top <= 120) current = heading.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  if (headings.length < 2) return null;
  return (
    <nav aria-label={title}>
      <h2 className="mb-3 text-[12.5px] font-medium text-faint">{title}</h2>
      <ul className="space-y-2 border-l border-line">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className={`-ml-px block border-l text-[13px] leading-snug transition-colors ${
                active === heading.id ? "border-accent text-strong" : "border-transparent text-mute hover:text-soft"
              }`}
              style={{ paddingLeft: heading.depth === 3 ? 26 : 14 }}
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default function DocsPage() {
  const { t, lang } = useI18n();
  const d = t.docsPage;
  const slug = (useParams()["*"] ?? "").replace(/\/+$/, "");
  const { hash } = useLocation();
  const doc = findDoc(slug);
  const current = doc ? docHref(doc) : "";

  const nav = useMemo(() => buildNav(lang), [lang]);
  const pages = useMemo(() => flattenNav(nav), [nav]);
  const position = pages.findIndex((page) => page.href === current);
  const previous = position > 0 ? pages[position - 1] : null;
  const next = position >= 0 && position < pages.length - 1 ? pages[position + 1] : null;

  const key = `${slug}:${lang}`;
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const article = useRef<HTMLElement>(null);

  usePageTitle(doc ? `${docMeta(doc, lang).title} - ${d.suffix}` : `${d.notFoundTitle} - ${d.suffix}`, true);

  useEffect(() => {
    if (!doc) return;
    let cancelled = false;
    loadDoc(doc, lang)
      .then((result) => !cancelled && setLoaded({ key, ...result }))
      .catch(() => !cancelled && setLoaded({ key, error: true }));
    return () => {
      cancelled = true;
    };
  }, [doc, lang, key]);

  useEffect(() => setMenuOpen(false), [slug]);

  const ready = loaded?.key === key && !("error" in loaded) ? loaded : null;
  const failed = loaded?.key === key && "error" in loaded;

  // Read the outline off the rendered article, then honor a "#section" in the address.
  useEffect(() => {
    if (!ready || !article.current) return;
    const found = [...article.current.querySelectorAll<HTMLElement>("h2[id], h3[id]")].map((el) => ({
      id: el.id,
      text: el.textContent ?? "",
      depth: el.tagName === "H3" ? 3 : 2,
    }));
    setHeadings(found);
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
  }, [ready, hash]);

  return (
    <div className="mx-auto w-full max-w-[1160px] px-5 sm:px-8">
      <div className="sticky top-16 z-40 -mx-5 border-b border-line bg-ground/90 px-5 backdrop-blur-md sm:-mx-8 sm:px-8 lg:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          className="flex h-11 w-full items-center gap-2.5 text-[14px] text-soft"
        >
          {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
          {d.menu}
          {doc ? <span className="truncate text-faint">/ {docMeta(doc, lang).nav}</span> : null}
        </button>
        {menuOpen ? (
          <div data-docs-scroll className="max-h-[70vh] overflow-y-auto pb-6 pt-2">
            <Sidebar nav={nav} current={current} />
          </div>
        ) : null}
      </div>

      <div className="lg:grid lg:grid-cols-[224px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[224px_minmax(0,1fr)_176px]">
        <aside data-docs-scroll className="sticky top-16 hidden h-[calc(100vh-4rem)] overflow-y-auto py-10 pr-3 lg:block">
          <Sidebar nav={nav} current={current} />
        </aside>

        <div className="min-w-0 py-10 lg:py-12">
          {!doc ? (
            <div>
              <h1 className="display text-[36px]">{d.notFoundTitle}</h1>
              <p className="mt-4 text-[16px] text-mute">{d.notFoundBody}</p>
              <div className="mt-7">
                <ButtonLink href="/docs" variant="primary">
                  {d.backToDocs}
                </ButtonLink>
              </div>
            </div>
          ) : failed ? (
            <p className="text-[15px] text-rose">{d.loadFailed}</p>
          ) : !ready ? (
            <p className="text-[15px] text-faint">{d.loading}</p>
          ) : (
            <>
              {!ready.translated ? (
                <p className="mb-8 rounded-[10px] border border-line bg-panel px-4 py-3 text-[13.5px] text-mute">
                  {d.untranslated}
                </p>
              ) : null}
              <article ref={article} className="doc" lang={ready.translated && lang === "zh" ? "zh-CN" : "en"}>
                <Markdown content={ready.content} docPath={doc.path} />
              </article>

              <nav aria-label="Pagination" className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
                {previous ? (
                  <Link
                    to={previous.href}
                    className="group rounded-[12px] border border-line px-4 py-3.5 transition-colors hover:border-line-strong"
                  >
                    <span className="flex items-center gap-1.5 text-[12.5px] text-faint">
                      <ArrowLeft className="size-3.5" /> {d.prev}
                    </span>
                    <span className="mt-1 block text-[15px] text-soft group-hover:text-strong">{previous.label}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {next ? (
                  <Link
                    to={next.href}
                    className="group rounded-[12px] border border-line px-4 py-3.5 text-right transition-colors hover:border-line-strong"
                  >
                    <span className="flex items-center justify-end gap-1.5 text-[12.5px] text-faint">
                      {d.next} <ArrowRight className="size-3.5" />
                    </span>
                    <span className="mt-1 block text-[15px] text-soft group-hover:text-strong">{next.label}</span>
                  </Link>
                ) : null}
              </nav>
            </>
          )}
        </div>

        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] overflow-y-auto py-12 xl:block">
          {ready ? <Outline headings={headings} title={d.onThisPage} /> : null}
        </aside>
      </div>
    </div>
  );
}
