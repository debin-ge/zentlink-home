import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import { Link } from "react-router-dom";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { useI18n } from "../i18n";
import { findDoc } from "./manifest";

type MdNode = { type: string; value?: string; children?: MdNode[]; data?: { hProperties?: Record<string, unknown> } };

const textOf = (node: MdNode): string => node.value ?? (node.children ?? []).map(textOf).join("");

const slugify = (text: string) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");

// Docs pin heading anchors as "## Title {#id}". Move the id onto the heading and drop the
// marker from the text; headings without one get an id derived from their text.
function remarkHeadingIds() {
  return (tree: MdNode) => {
    const used = new Set<string>();
    const visit = (node: MdNode) => {
      if (node.type === "heading" && node.children) {
        const last = node.children[node.children.length - 1];
        let id: string | undefined;
        if (last?.type === "text" && last.value) {
          const match = /\s*\{#([\w-]+)\}\s*$/.exec(last.value);
          if (match) {
            id = match[1];
            last.value = last.value.slice(0, match.index);
          }
        }
        id ??= slugify(textOf(node)) || "section";
        while (used.has(id)) id = `${id}-1`;
        used.add(id);
        node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id } };
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}

// ":::example[Title]" blocks have no renderer here; show the title in bold and the body as is.
function flattenDirectives(markdown: string) {
  return markdown
    .replace(/^:::\w+\[(.+?)(?:\s*\{#[\w-]+\})?\]\s*$/gm, "**$1**\n")
    .replace(/^:::\s*$/gm, "");
}

const SITE = /^https?:\/\/(www\.)?zentlink\.sh(?=\/(docs|plugins|hub)(\/|#|$))/;

/** Where a doc link leads: a path on this site, or null for an outside address. */
function resolve(href: string, docPath: string): string | null {
  const local = href.replace(SITE, "");
  if (local.startsWith("/")) return local;
  if (/^[a-z][a-z0-9+.-]*:/i.test(local) || local.startsWith("//")) return null;
  const url = new URL(local.replace(/\.md(?=#|$)/, ""), `http://docs/docs/${docPath}`);
  return `${url.pathname.replace(/\/index$/, "")}${url.hash}`;
}

function CodeBlock({ children }: { children?: ReactNode }) {
  const { t } = useI18n();
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  return (
    <div className="doc-code group relative">
      <pre ref={ref}>{children}</pre>
      <button
        type="button"
        onClick={() => navigator.clipboard.writeText(ref.current?.textContent ?? "").then(() => setCopied(true))}
        aria-label={copied ? t.docsPage.copied : t.docsPage.copy}
        className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-[8px] border border-line bg-panel text-mute opacity-0 transition-opacity hover:text-strong focus-visible:opacity-100 group-hover:opacity-100"
      >
        {copied ? <Check className="size-3.5 text-accent" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}

export function Markdown({ content, docPath }: { content: string; docPath: string }) {
  const components: Components = {
    a({ href = "", children }) {
      if (href.startsWith("#")) return <a href={href}>{children}</a>;
      const local = resolve(href, docPath);
      if (local === null) {
        return (
          <a href={href} target="_blank" rel="noreferrer">
            {children}
          </a>
        );
      }
      const path = local.split("#")[0];
      if (path === "/docs" || path.startsWith("/docs/")) {
        const slug = path.replace(/^\/docs\/?/, "").replace(/\/$/, "");
        // A page that is not published on this site reads as plain text rather than a dead link.
        if (!findDoc(slug)) return <span>{children}</span>;
      }
      return <Link to={local}>{children}</Link>;
    },
    pre({ children }) {
      return <CodeBlock>{children}</CodeBlock>;
    },
    table({ children }) {
      return (
        <div className="doc-table">
          <table>{children}</table>
        </div>
      );
    },
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkHeadingIds]}
      rehypePlugins={[[rehypeHighlight, { detect: false, plainText: ["text", "caddy", "dotenv", "gitignore", "http", "nginx"] }]]}
      components={components}
    >
      {flattenDirectives(content)}
    </ReactMarkdown>
  );
}
