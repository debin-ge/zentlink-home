import { Check, Copy, Search, ShieldAlert, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ButtonLink, Container } from "../components/ui";
import { links } from "../copy";
import catalog from "../generated/plugins.json";
import { useI18n } from "../i18n";
import { usePageTitle } from "../page-title";

type Plugin = {
  id: string;
  owner: string;
  slug: string;
  name: string;
  description: string;
  categories: string[];
  image: string | null;
  source: string;
  publishedAt: string | null;
};

type Category = {
  slug: string;
  en: { label: string; description: string };
  zh: { label: string; description: string } | null;
};

const PLUGINS = catalog.plugins as Plugin[];
const CATEGORIES = catalog.categories as Category[];
const FEATURED = catalog.featured as string[];
const AUTHORS = new Set(PLUGINS.map((p) => p.owner)).size;
const PAGE = 48;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// Cover for a plugin with no screenshot: a tile field in the style of the Zentlink mark,
// laid out from the plugin's ID so each one gets its own stable pattern.
function TileCover({ id }: { id: string }) {
  const seed = hash(id);
  const cols = 10;
  const rows = 6;
  const accent = seed % (cols * rows);
  return (
    <svg viewBox={`0 0 ${cols * 20} ${rows * 20}`} preserveAspectRatio="xMidYMid slice" className="size-full" aria-hidden="true">
      {Array.from({ length: cols * rows }, (_, i) => {
        const bit = hash(`${id}:${i}`) % 100;
        if (i !== accent && bit < 46) return null;
        return (
          <rect
            key={i}
            x={(i % cols) * 20 + 2}
            y={Math.floor(i / cols) * 20 + 2}
            width="16"
            height="16"
            rx="4"
            fill={i === accent ? "#3DDC97" : "#F5F7F6"}
            fillOpacity={i === accent ? 0.9 : 0.04 + (bit % 9) / 100}
          />
        );
      })}
    </svg>
  );
}

function Cover({ plugin }: { plugin: Plugin }) {
  const [failed, setFailed] = useState(false);
  if (!plugin.image || failed) return <TileCover id={plugin.id} />;
  return (
    <img
      src={plugin.image}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="size-full object-cover object-top"
    />
  );
}

function CopyId({ id }: { id: string }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(id).then(() => setCopied(true))}
      aria-label={`${t.pluginsPage.copyId}: ${id}`}
      title={t.pluginsPage.copyId}
      className="flex w-full min-w-0 items-center gap-2 rounded-[8px] border border-line bg-ground/50 px-2.5 py-1.5 text-left transition-colors hover:border-line-strong"
    >
      <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-soft">{copied ? t.pluginsPage.copied : id}</span>
      {copied ? <Check className="size-3.5 shrink-0 text-accent" /> : <Copy className="size-3.5 shrink-0 text-faint" />}
    </button>
  );
}

function PluginCard({ plugin, label }: { plugin: Plugin; label: (slug: string) => string }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-[14px] border border-line bg-panel">
      <div className="night aspect-[16/9] overflow-hidden bg-ground">
        <Cover plugin={plugin} />
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-[15.5px] font-semibold tracking-[-0.01em]">{plugin.name}</h3>
        <p className="mt-0.5 truncate text-[12.5px] text-faint">{plugin.owner}</p>
        {plugin.description ? (
          <p className="mt-2.5 line-clamp-3 text-[13.5px] leading-[1.45] text-mute">{plugin.description}</p>
        ) : null}
        <ul className="mt-3 flex flex-wrap gap-1.5">
          {plugin.categories.slice(0, 3).map((c) => (
            <li key={c} className="rounded-full border border-line px-2 py-0.5 text-[11.5px] text-mute">
              {label(c)}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-4">
          <CopyId id={plugin.id} />
        </div>
      </div>
    </li>
  );
}

export default function PluginsPage() {
  const { t, lang } = useI18n();
  const p = t.pluginsPage;
  usePageTitle(p.title);

  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const sort = params.get("sort") === "name" ? "name" : "newest";
  const [shown, setShown] = useState(PAGE);

  const update = (next: Record<string, string>) => {
    const merged = new URLSearchParams(params);
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value);
      else merged.delete(key);
    }
    setParams(merged, { replace: true });
    setShown(PAGE);
  };

  const label = useMemo(() => {
    const names = new Map(CATEGORIES.map((c) => [c.slug, (lang === "zh" && c.zh ? c.zh : c.en).label]));
    return (slug: string) => names.get(slug) ?? slug;
  }, [lang]);

  const counts = useMemo(() => {
    const out = new Map<string, number>();
    for (const plugin of PLUGINS) for (const c of plugin.categories) out.set(c, (out.get(c) ?? 0) + 1);
    return out;
  }, []);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = PLUGINS.filter((plugin) => {
      if (category && !plugin.categories.includes(category)) return false;
      if (!needle) return true;
      return `${plugin.name} ${plugin.id} ${plugin.description}`.toLowerCase().includes(needle);
    });
    return sort === "name"
      ? [...list].sort((a, b) => a.name.localeCompare(b.name))
      : [...list].sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  }, [query, category, sort]);

  const filtering = Boolean(query.trim() || category);
  const featured = useMemo(() => FEATURED.map((id) => PLUGINS.find((x) => x.id === id)).filter((x): x is Plugin => !!x), []);
  const chips = CATEGORIES.filter((c) => counts.has(c.slug));

  return (
    <Container className="pb-24 pt-14 sm:pt-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-16">
        <div>
          <h1 className="display text-[44px] sm:text-[60px]">{p.title}</h1>
          <p className="lede mt-5 max-w-[30em] text-[17px] text-mute">{p.lead}</p>
          <p className="mt-5 text-[14px] text-soft">{p.count(PLUGINS.length, AUTHORS)}</p>
          <div className="mt-7">
            <ButtonLink href={links.pluginDocs}>{p.readDocs}</ButtonLink>
          </div>
        </div>

        <section aria-labelledby="install-title" className="rounded-[14px] border border-line bg-panel p-5 sm:p-6">
          <h2 id="install-title" className="text-[15px] font-semibold">
            {p.installTitle}
          </h2>
          <ol className="mt-4 space-y-3">
            {p.installSteps.map((step, i) => (
              <li key={step} className="flex gap-3 text-[14px] leading-relaxed text-soft">
                <span className="mt-[3px] flex size-5 shrink-0 items-center justify-center rounded-full border border-line-strong font-mono text-[11px] text-mute">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-5 flex gap-2.5 border-t border-line pt-4 text-[13px] leading-relaxed text-mute">
            <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber" />
            {p.trust}
          </p>
        </section>
      </div>

      <div className="mt-14 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block flex-1">
          <span className="sr-only">{p.search}</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" />
          <input
            type="search"
            value={query}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={p.search}
            className="h-11 w-full rounded-[10px] border border-line bg-panel pl-10 pr-10 text-[14.5px] text-strong placeholder:text-faint focus:border-line-strong focus:outline-none focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-search-cancel-button]:hidden"
          />
          {query ? (
            <button
              type="button"
              onClick={() => update({ q: "" })}
              aria-label={p.clear}
              className="absolute right-2.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-mute hover:text-strong"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </label>
        <label className="flex items-center gap-2 text-[13.5px] text-mute">
          {p.sort}
          <select
            value={sort}
            onChange={(e) => update({ sort: e.target.value === "name" ? "name" : "" })}
            className="h-11 rounded-[10px] border border-line bg-panel px-3 text-[14px] text-strong"
          >
            <option value="newest">{p.sortNewest}</option>
            <option value="name">{p.sortName}</option>
          </select>
        </label>
      </div>

      <div className="no-scrollbar -mx-5 mt-4 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0">
        {[{ slug: "", name: p.all, n: PLUGINS.length }, ...chips.map((c) => ({ slug: c.slug, name: label(c.slug), n: counts.get(c.slug) ?? 0 }))].map(
          (chip) => (
            <button
              key={chip.slug || "all"}
              type="button"
              aria-pressed={category === chip.slug}
              onClick={() => update({ category: chip.slug })}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13.5px] transition-colors ${
                category === chip.slug
                  ? "border-strong bg-strong text-ground"
                  : "border-line text-soft hover:border-line-strong hover:text-strong"
              }`}
            >
              {chip.name}
              <span className={`text-[12px] ${category === chip.slug ? "text-ground/60" : "text-faint"}`}>{chip.n}</span>
            </button>
          ),
        )}
      </div>

      {!filtering && featured.length > 0 ? (
        <section className="mt-12" aria-labelledby="featured-title">
          <h2 id="featured-title" className="text-[20px] font-semibold tracking-[-0.015em]">
            {p.featured}
          </h2>
          <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((plugin) => (
              <PluginCard key={plugin.id} plugin={plugin} label={label} />
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-12" aria-labelledby="all-title">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="all-title" className="text-[20px] font-semibold tracking-[-0.015em]">
            {category ? label(category) : p.allPlugins}
          </h2>
          <p className="text-[13.5px] text-mute" aria-live="polite">
            {p.results(results.length)}
          </p>
        </div>

        {results.length === 0 ? (
          <div className="mt-6 rounded-[14px] border border-dashed border-line-strong px-6 py-14 text-center">
            <p className="text-[15px] text-soft">{p.noMatches}</p>
            <button
              type="button"
              onClick={() => update({ q: "", category: "" })}
              className="mt-4 text-[14px] text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
            >
              {p.clear}
            </button>
          </div>
        ) : (
          <>
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {results.slice(0, shown).map((plugin) => (
                <PluginCard key={plugin.id} plugin={plugin} label={label} />
              ))}
            </ul>
            {results.length > shown ? (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setShown((n) => n + PAGE)}
                  className="h-10 rounded-[10px] border border-line-strong px-5 text-[14px] font-medium text-soft transition-colors hover:border-mute hover:text-strong"
                >
                  {p.more}
                  <span className="ml-2 text-faint">
                    {Math.min(shown, results.length)} / {results.length}
                  </span>
                </button>
              </div>
            ) : null}
          </>
        )}
      </section>

      <section className="mt-20 grid gap-6 border-t border-line pt-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16">
        <h2 className="h2 text-[28px] sm:text-[34px]">{p.buildTitle}</h2>
        <div>
          <p className="max-w-[34em] text-[16px] leading-relaxed text-mute">{p.buildBody}</p>
          <div className="mt-6">
            <ButtonLink href={links.pluginDocs} variant="primary">
              {p.buildLink}
            </ButtonLink>
          </div>
        </div>
      </section>
    </Container>
  );
}
