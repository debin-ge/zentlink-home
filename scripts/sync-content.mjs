// Pulls docs and the plugin catalog from the sibling repos into this project.
//
//   npm run sync
//
// Docs come from ../zentlink/public-docs and are copied to content/docs.
// Plugins come from ../zentlink-plugins. If that repo has a built registry
// (dist/index.json), or PLUGINS_REGISTRY_URL points at a published one, names and
// descriptions come from there; otherwise they are derived from the raw records.
//
// Everything this script writes is checked in, so the site builds without the
// sibling repos present.

import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { filterDoc, HIDDEN_PAGES } from "./filter-docs.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOCS_SRC = process.env.DOCS_SRC ?? join(ROOT, "../zentlink/public-docs");
const PLUGINS_SRC = process.env.PLUGINS_SRC ?? join(ROOT, "../zentlink-plugins");
const SITE_I18N = join(ROOT, "../zentlink/packages/website/src/i18n/resources/zh-CN.json");

const DOCS_OUT = join(ROOT, "content/docs");
const GENERATED = join(ROOT, "src/generated");

// Docs left out of the site. A slug matches itself and everything under it.
const EXCLUDED_DOCS = [
  // The SDK and CLI are not published yet.
  "sdk",
  "cli",
  "schedules-cli",
  // Publishing a plugin runs through npm and the project's GitHub, which the site does not show yet.
  "plugins/publishing",
  // A list of community repositories on GitHub.
  "community",
  // Pages about GitHub itself, or that cannot work without it.
  ...HIDDEN_PAGES,
];

// The registry was started under the project's earlier name; listings still use it in prose.
const rebrand = (text) => text.replace(/\bPaseo\b/g, "Zentlink");

function walk(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) out.push(...walk(path));
    else out.push(path);
  }
  return out;
}

function parseFrontmatter(raw) {
  const match = /^---\n([\s\S]*?)\n---\n?/.exec(raw);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split("\n")) {
    const kv = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (kv) data[kv[1]] = kv[2].replace(/^["']|["']$/g, "");
  }
  return data;
}

function readJson(path, fallback) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return fallback;
  }
}

const siteZh = readJson(SITE_I18N, {});

/* ------------------------------------------------------------------ docs */

function syncDocs() {
  if (!existsSync(DOCS_SRC)) {
    console.warn(`docs: ${DOCS_SRC} not found, keeping the docs already in content/docs`);
    return;
  }

  const files = walk(DOCS_SRC).filter((f) => f.endsWith(".md"));
  const english = files.filter((f) => !/\.[a-z]{2}(-[A-Z]{2})?\.md$/.test(f));
  const isExcluded = (slug) => EXCLUDED_DOCS.some((x) => slug === x || slug.startsWith(`${x}/`));

  rmSync(DOCS_OUT, { recursive: true, force: true });
  const docs = [];
  const trimmed = [];
  let skipped = 0;

  for (const file of english) {
    const path = relative(DOCS_SRC, file).replace(/\.md$/, "");
    const slug = path === "index" ? "" : path.replace(/\/index$/, "");
    if (isExcluded(slug)) {
      skipped += 1;
      continue;
    }

    const zhFile = file.replace(/\.md$/, ".zh-CN.md");
    const read = (source, label) => {
      const { text, removed } = filterDoc(readFileSync(source, "utf8"), slug, EXCLUDED_DOCS);
      if (removed.length) trimmed.push({ doc: `${path}${label}`, removed });
      return text;
    };
    const enRaw = read(file, "");
    const zhRaw = existsSync(zhFile) ? read(zhFile, ".zh-CN") : null;
    const en = parseFrontmatter(enRaw);
    const zh = zhRaw ? parseFrontmatter(zhRaw) : null;
    const order = Number.parseInt(en.order ?? "999", 10);

    // A page without frontmatter takes its title from its first heading.
    const heading = (raw) => /^#\s+(.+?)(?:\s*\{#[\w-]+\})?\s*$/m.exec(raw)?.[1];
    const meta = (fm, raw) => ({
      title: fm.title ?? heading(raw) ?? slug,
      nav: fm.nav ?? fm.title ?? heading(raw) ?? slug,
      description: fm.description ?? "",
    });

    docs.push({
      slug,
      path,
      order: Number.isFinite(order) ? order : 999,
      category: en.category ?? null,
      en: meta(en, enRaw),
      zh: zh ? meta(zh, zhRaw) : null,
    });

    mkdirSync(dirname(join(DOCS_OUT, `${path}.md`)), { recursive: true });
    writeFileSync(join(DOCS_OUT, `${path}.md`), enRaw);
    if (zhRaw) writeFileSync(join(DOCS_OUT, `${path}.zh-CN.md`), zhRaw);
  }

  // A page with no category of its own sits with the rest of its directory.
  for (const doc of docs) {
    if (doc.category) continue;
    const top = doc.path.split("/")[0];
    doc.category = docs.find((d) => d.slug === top)?.category ?? null;
  }

  docs.sort((a, b) => a.order - b.order || a.slug.localeCompare(b.slug));

  const categoryLabels = { zh: siteZh.docs?.categories ?? {} };
  mkdirSync(GENERATED, { recursive: true });
  writeFileSync(
    join(GENERATED, "docs-manifest.json"),
    `${JSON.stringify({ excluded: EXCLUDED_DOCS, categoryLabels, docs }, null, 2)}\n`,
  );
  console.log(`docs: ${docs.length} pages (${docs.filter((d) => d.zh).length} translated), ${skipped} excluded`);

  const cuts = trimmed.reduce((sum, entry) => sum + entry.removed.length, 0);
  console.log(`docs: ${cuts} GitHub / npm references removed from ${trimmed.length} files (SYNC_REPORT=1 lists them)`);
  if (process.env.SYNC_REPORT) {
    for (const { doc, removed } of trimmed) {
      console.log(`\n${doc}`);
      for (const line of removed) console.log(`  ${line}`);
    }
  }
}

/* --------------------------------------------------------------- plugins */

const IMAGE = /\.(png|jpe?g|webp)(\?.*)?$/i;

function humanize(slug) {
  const words = slug.replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function firstParagraph(markdown) {
  for (const block of markdown.split(/\n\s*\n/)) {
    const text = block.trim();
    if (!text || /^(#|```|\||!\[|<|-{3,}|>)/.test(text)) continue;
    const plain = text
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[`*_]/g, "")
      .replace(/\s+/g, " ");
    return plain.length > 190 ? `${plain.slice(0, 187).replace(/\s+\S*$/, "")}…` : plain;
  }
  return "";
}

async function loadPublishedIndex() {
  const local = join(PLUGINS_SRC, "dist/index.json");
  if (existsSync(local)) return { index: readJson(local, null), from: "dist/index.json" };
  const url = process.env.PLUGINS_REGISTRY_URL;
  if (!url) return { index: null, from: null };
  try {
    const response = await fetch(`${url.replace(/\/+$/, "")}/index.json`, { signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { index: await response.json(), from: url };
  } catch (error) {
    console.warn(`plugins: could not read ${url} (${error.message}), using raw records`);
    return { index: null, from: null };
  }
}

async function syncPlugins() {
  const recordsDir = join(PLUGINS_SRC, "plugins");
  if (!existsSync(recordsDir)) {
    console.warn(`plugins: ${recordsDir} not found, keeping the existing catalog`);
    return;
  }

  const { index, from } = await loadPublishedIndex();
  const published = new Map((index?.plugins ?? []).map((p) => [p.id, p]));
  const zhCategories = siteZh.plugins?.categories ?? {};

  const categories = readJson(join(PLUGINS_SRC, "categories.json"), []).map((c) => ({
    slug: c.slug,
    en: { label: c.label, description: c.description },
    zh: zhCategories[c.slug] ?? null,
  }));

  const plugins = [];
  for (const file of walk(recordsDir).filter((f) => f.endsWith(".json"))) {
    const record = readJson(file, null);
    if (!record?.id) continue;
    const [owner, slug] = record.id.split("/");
    const listing = record.listing ?? {};
    const live = published.get(record.id);
    const overviewFile = file.replace(/\.json$/, ".md");
    const overview = existsSync(overviewFile) ? readFileSync(overviewFile, "utf8") : "";
    const media = listing.media ?? live?.media ?? [];

    plugins.push({
      id: record.id,
      owner,
      slug,
      name: listing.name ?? live?.name ?? humanize(slug),
      description: rebrand(listing.description ?? live?.description ?? firstParagraph(overview)),
      categories: record.categories ?? [],
      image: media.find((m) => IMAGE.test(m)) ?? null,
      source: record.artifact?.kind ?? "git",
      publishedAt: record.publishedAt ?? record.submittedAt ?? null,
      ...(live?.installs !== undefined ? { installs: live.installs } : {}),
    });
  }

  plugins.sort((a, b) => a.id.localeCompare(b.id));
  const ids = new Set(plugins.map((p) => p.id));
  const featured = readJson(join(PLUGINS_SRC, "featured.json"), []).filter((id) => ids.has(id));

  mkdirSync(GENERATED, { recursive: true });
  writeFileSync(
    join(GENERATED, "plugins.json"),
    `${JSON.stringify({ metadata: from ? "registry" : "records", categories, featured, plugins })}\n`,
  );
  const described = plugins.filter((p) => p.description).length;
  console.log(
    `plugins: ${plugins.length} listed, ${described} with a description, metadata from ${from ?? "raw records"}`,
  );
}

syncDocs();
await syncPlugins();
