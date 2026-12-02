import type { Lang } from "../copy";
import raw from "../generated/docs-manifest.json";

type Meta = { title: string; nav: string; description: string };

export type DocEntry = {
  slug: string;
  /** File path under content/docs, without the extension. */
  path: string;
  order: number;
  category: string | null;
  en: Meta;
  zh: Meta | null;
};

export type NavNode = {
  key: string;
  label: string;
  href?: string;
  order: number;
  children: NavNode[];
};

export type NavCategory = { label: string; order: number; children: NavNode[] };

export const DOCS = raw.docs as DocEntry[];
const CATEGORY_ZH = raw.categoryLabels.zh as Record<string, string>;
const BY_SLUG = new Map(DOCS.map((doc) => [doc.slug, doc]));

export const findDoc = (slug: string) => BY_SLUG.get(slug);
export const docHref = (doc: DocEntry) => (doc.slug ? `/docs/${doc.slug}` : "/docs");
export const docMeta = (doc: DocEntry, lang: Lang) => (lang === "zh" && doc.zh ? doc.zh : doc.en);

const sources = import.meta.glob("/content/docs/**/*.md", { query: "?raw", import: "default" }) as Record<
  string,
  () => Promise<string>
>;

/** The doc's markdown without its frontmatter, in the reader's language when a translation exists. */
export async function loadDoc(doc: DocEntry, lang: Lang): Promise<{ content: string; translated: boolean }> {
  const translated = lang === "zh" && doc.zh !== null;
  const load = sources[`/content/docs/${doc.path}${translated ? ".zh-CN" : ""}.md`];
  if (!load) throw new Error(`Missing doc source for ${doc.path}`);
  const text = await load();
  return { content: text.replace(/^---\n[\s\S]*?\n---\n?/, ""), translated: translated || lang === "en" };
}

const titleCase = (segment: string) => segment.replace(/[-_]+/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

function nodeOrder(node: NavNode): number {
  if (node.href !== undefined) return node.order;
  return node.children.reduce((min, child) => Math.min(min, nodeOrder(child)), Infinity);
}

function sortNodes(nodes: NavNode[]) {
  nodes.sort((a, b) => nodeOrder(a) - nodeOrder(b));
  for (const node of nodes) sortNodes(node.children);
}

// Directories become groups; a directory's index page names the group and makes it a link.
// A directory named after its category ("hub" under Hub) is flattened into the category.
function insert(nodes: NavNode[], doc: DocEntry, lang: Lang, category: string) {
  const segments = doc.path.split("/");
  const file = segments.pop() ?? "";
  if (segments[0] && category.toLowerCase().endsWith(segments[0].toLowerCase())) segments.shift();

  let current = nodes;
  let parent: NavNode | undefined;
  for (const segment of segments) {
    let group = current.find((node) => node.key === `dir:${segment}`);
    if (!group) {
      group = { key: `dir:${segment}`, label: titleCase(segment), order: doc.order, children: [] };
      current.push(group);
    }
    parent = group;
    current = group.children;
  }

  const label = docMeta(doc, lang).nav;
  if (file === "index" && parent) {
    parent.label = label;
    parent.href = docHref(doc);
    parent.order = doc.order;
    return;
  }
  current.push({ key: doc.slug || "index", label, href: docHref(doc), order: doc.order, children: [] });
}

export function buildNav(lang: Lang): NavCategory[] {
  const grouped = new Map<string, DocEntry[]>();
  for (const doc of DOCS) {
    const name = doc.category ?? "More";
    grouped.set(name, [...(grouped.get(name) ?? []), doc]);
  }

  const categories: NavCategory[] = [];
  for (const [name, docs] of grouped) {
    const children: NavNode[] = [];
    for (const doc of docs) insert(children, doc, lang, name);
    sortNodes(children);
    categories.push({
      label: lang === "zh" ? (CATEGORY_ZH[name] ?? name) : name,
      order: children.reduce((min, child) => Math.min(min, nodeOrder(child)), Infinity),
      children,
    });
  }
  return categories.sort((a, b) => a.order - b.order);
}

/** Every page in sidebar order, for the previous / next links. */
export function flattenNav(categories: NavCategory[]): { label: string; href: string }[] {
  const out: { label: string; href: string }[] = [];
  const visit = (node: NavNode) => {
    if (node.href) out.push({ label: node.label, href: node.href });
    node.children.forEach(visit);
  };
  for (const category of categories) category.children.forEach(visit);
  return out;
}

export function containsHref(node: NavNode, href: string): boolean {
  return node.href === href || node.children.some((child) => containsHref(child, href));
}
