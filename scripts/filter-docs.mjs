// Removes every mention of GitHub and npm from a doc before it is published on the site.
// The docs in the main repo stay as they are; this runs on the copy that `npm run sync`
// brings into this project. To show these again later, loosen the rules here and re-sync.
//
// Order of work on each doc:
//   1. rewrites that keep a sentence and take out only the GitHub / npm part
//   2. whole sections, by heading (any heading that names GitHub or npm, plus a curated list)
//   3. whatever is left: sentences, list items, table rows and code lines that still match
//   4. clean-up of lead-in lines and headings left with nothing under them
//
// `SYNC_REPORT=1 npm run sync` prints every cut.

/** Anything still matching this after the rewrites is removed. */
export const HIDDEN = /github|ghcr\.io|\bnpm\b|\bnpx\b|@getzentlink\/(?:cli|hub)\b/i;

/** Pages that are about GitHub or an install path the site does not show. Merged into the sync exclusions. */
export const HIDDEN_PAGES = [
  "hub/triggers/github",
  "hub/self-hosting/github-app",
  "hub/github",
  // Every command on this page needs the image address, which is on GitHub's registry.
  "docker",
];

/** Sections cut whole, by doc slug and heading anchor. Headings that name GitHub or npm go without being listed. */
const DROPPED_SECTIONS = {
  "": ["server--cli", "docker"],
  "hub/self-hosting": ["docker-compose", "fly"],
  // Source syntax for installing a plugin from Git, GitHub or npm.
  "plugins/reference": ["plugin-sources"],
  "plugins": ["install-a-published-plugin"],
};

const PROJECT_LINK = String.raw`https?:\/\/[^)\s]*github\.com\/debin-ge[^)\s]*`;

/** Applied to every doc. Each keeps the sentence and removes only the part that names GitHub. */
const REWRITES = [
  // "Download from A or the GitHub releases page." -> "Download from A."
  [new RegExp(String.raw`\s*(?:和|或|以及|and|or)(?:\s+the)?\s*\[[^\]]+\]\(${PROJECT_LINK}\)`, "g"), ""],
  // A file named in a walkthrough stays as its name; the steps after it still refer to it.
  [/\[([^\]]+)\]\(https?:\/\/github\.com\/debin-ge\/zentlink\/blob\/main\/plugin-examples\/[^)\s]*\)/g, "$1"],
  // Links to other projects keep their words and lose the address. Links to this project's
  // own GitHub are left in place so the sentence around them is removed below.
  [/\[([^\]]+)\]\(https?:\/\/(?![^)\s]*github\.com\/debin-ge)[^)\s]*github[^)\s]*\)/gi, "$1"],
  // The product is called Copilot throughout the project's own README.
  [/GitHub Copilot/g, "Copilot"],
  [/GitHub(?:'s| 的)? AI/g, "AI"],
  // Lists of trigger sources keep the others.
  [/GitHub and Slack use\b/g, "Slack uses"],
  // Two items left: "Slack, and Discord" would keep a comma it no longer needs.
  [/GitHub, Slack, (and|or) Discord/g, "Slack $1 Discord"],
  [/GitHub(?:、|, | \/ | 和 | 或 | and | or )(?=Slack|Discord)/g, ""],
  // "a GitHub PR" is still a PR.
  [/GitHub (PRs?|issues?|[Pp]ull [Rr]equests?)\b/g, "$1"],
  [/npm semver/g, "semver"],
  [/、一个 GitHub 项目|, a GitHub project/g, ""],
];

/** Rewrites for one doc, or for every doc under a path ending in "/". */
const DOC_REWRITES = {
  // Example project scripts: the package manager is beside the point.
  "worktrees/": [
    [/npm ci/g, "./scripts/setup"],
    [/npm test/g, "./scripts/test"],
    [/npm run ([\w-]+):([\w-]+)/g, "./scripts/$1-$2"],
    [/npm run ([\w-]+) -- /g, "./scripts/$1 "],
    [/npm run ([\w-]+)/g, "./scripts/$1"],
  ],
  "hub/configuration/hub-yml": [[/\/var\/cache\/npm/g, "/var/cache/build"]],
  "hub/triggers": [
    [/connection: acme-github/g, "connection: my-team"],
    [/GitHub: login\. Slack and Discord:/g, "Slack and Discord:"],
    [/GitHub substring; Slack and Discord invocation prefix/g, "Slack and Discord invocation prefix"],
    [/GitHub：登录名。Slack 和 Discord：/g, "Slack 和 Discord："],
    [/GitHub 子串；Slack 和 Discord 调用前缀/g, "Slack 和 Discord 调用前缀"],
  ],
  // Checklists and advice that cover Slack and Discord too: keep those parts.
  "hub/activity": [
    [/GitHub's App → Advanced → Recent Deliveries, or Slack's/g, "Slack's"],
    [/GitHub uses your login; Slack and Discord use/g, "Slack and Discord use"],
    [/On GitHub, `contains` must appear in the comment body\. /g, ""],
    [/GitHub 的 App → Advanced → Recent Deliveries，或 Slack 的/g, "Slack 的"],
    [/GitHub 使用你的登录名；/g, ""],
    [/在 GitHub 上，评论正文中必须出现 `contains`。/g, ""],
  ],
  "hub/self-hosting": [
    [/GitHub event triggers use webhooks and need a public HTTPS address\. Repository access can still work without the webhook\. /g, ""],
    [/GitHub 事件触发器使用 webhook，需要一个公开的 HTTPS 地址。没有 webhook 时，仓库访问仍然可以工作。/g, ""],
    [/\[GitHub\]\(\/docs\/hub\/self-hosting\/github-app\)(?:, |、)/g, ""],
  ],
  "hub/security": [
    [/Pin GitHub to `repo`, Slack to/g, "Pin Slack to"],
    [/把 GitHub 固定到 `repo`，Slack 固定到/g, "把 Slack 固定到"],
  ],
  "hub/quickstart": [
    [/ or giving an agent GitHub authority/g, ""],
    [/或授予 Agent GitHub 权限/g, ""],
    // Only Discord is left in this sentence, so the next one speaks of one thing.
    [/Discord can wait\. Their setup stays/g, "Discord can wait. Its setup stays"],
    [/Discord 可以稍后再配置。它们的设置/g, "Discord 可以稍后再配置。它的设置"],
  ],
  // The sentence before this one names the GitHub CLI and is removed; this one only refers back to it.
  "": [[/Zentlink 用它实现感知 PR 的 worktree 和一些编排功能。/g, ""]],
  "muse-code": [
    [/your npm cache/g, "your package cache"],
    [/\bnpm cannot/g, "package managers cannot"],
    [/你的 npm 缓存/g, "你的软件包缓存"],
    [/npm 无法/g, "包管理器无法"],
  ],
  "plugins/hooks": [
    [/`checkout-change-request`, or `checkout-github-pr`/g, "or `checkout-change-request`"],
    [/、`checkout-change-request` 或 `checkout-github-pr`/g, " 或 `checkout-change-request`"],
    [/; GitHub legacy checkouts use `githubPrNumber` instead of `forge` and `changeRequestNumber`/g, ""],
    [/；旧版 GitHub 检出用 `githubPrNumber` 代替 `forge` 和 `changeRequestNumber`/g, ""],
  ],
};

/** Wording that depended on a removed command, by doc slug. Applied after everything else. */
const REPLACEMENTS = {
  "hub/self-hosting": [
    [/^Open <http:\/\/localhost:3000>\.\s*/m, ""],
    [/^打开 <http:\/\/localhost:3000>。/m, ""],
  ],
  "hub/quickstart": [
    ["Open the address it prints, normally <http://localhost:3000>,", "Open Hub, normally at <http://localhost:3000>,"],
    ["打开它打印的地址（通常是 <http://localhost:3000>）", "打开 Hub（通常是 <http://localhost:3000>）"],
  ],
};

// In these, each line stands on its own, so matching lines can go and the rest stay.
const LINE_BASED = /^(?:bash|sh|shell|zsh|console|dotenv|env|ini|text|txt)?$/;

const fenceOpen = (line) => /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
const fenceLang = (line) => /^\s*(?:`{3,}|~{3,})\s*([\w-]*)/.exec(line)?.[1] ?? "";
const isListItem = (line) => /^\s*(?:[-*+]|\d+[.)])\s+/.test(line);
const isTableRow = (line) => /^\s*\|/.test(line);
const headingOf = (line) => /^(#{1,6})\s+(.*)$/.exec(line);

function headingId(text) {
  const pinned = /\{#([\w-]+)\}\s*$/.exec(text);
  if (pinned) return pinned[1];
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .replace(/\s/g, "-");
}

/** Splits markdown into blocks so each kind can be filtered in its own way. */
function toBlocks(lines) {
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const fence = fenceOpen(line);
    if (fence) {
      const body = [line];
      i += 1;
      while (i < lines.length) {
        body.push(lines[i]);
        const closing = lines[i].trim();
        i += 1;
        if (closing.startsWith(fence) && /^(`+|~+)$/.test(closing)) break;
      }
      blocks.push({ type: "fence", lines: body });
    } else if (line.trim() === "") {
      blocks.push({ type: "blank", lines: [line] });
      i += 1;
    } else if (headingOf(line)) {
      blocks.push({ type: "heading", lines: [line] });
      i += 1;
    } else if (isTableRow(line)) {
      const body = [];
      while (i < lines.length && isTableRow(lines[i])) body.push(lines[i++]);
      blocks.push({ type: "table", lines: body });
    } else if (isListItem(line)) {
      const body = [lines[i++]];
      while (i < lines.length && /^\s{2,}\S/.test(lines[i]) && !isListItem(lines[i]) && !fenceOpen(lines[i])) {
        body.push(lines[i++]);
      }
      blocks.push({ type: "item", lines: body });
    } else {
      const body = [];
      while (
        i < lines.length &&
        lines[i].trim() !== "" &&
        !fenceOpen(lines[i]) &&
        !headingOf(lines[i]) &&
        !isTableRow(lines[i]) &&
        !isListItem(lines[i])
      ) {
        body.push(lines[i++]);
      }
      blocks.push({ type: "para", lines: body });
    }
  }
  return blocks;
}

function dropSections(lines, ids, removed) {
  const out = [];
  let skipLevel = 0;
  let fence = null;
  for (const line of lines) {
    const marker = fenceOpen(line);
    if (fence) {
      if (marker && line.trim().startsWith(fence) && /^(`+|~+)$/.test(line.trim())) fence = null;
    } else if (marker) {
      fence = marker;
    } else {
      const heading = headingOf(line);
      if (heading) {
        if (skipLevel && heading[1].length <= skipLevel) skipLevel = 0;
        const named = heading[1].length > 1 && HIDDEN.test(heading[2]);
        if (!skipLevel && (named || ids.includes(headingId(heading[2])))) {
          skipLevel = heading[1].length;
          removed.push(`section: ${heading[2]}`);
        }
      }
    }
    if (!skipLevel) out.push(line);
  }
  return out;
}

function filterFence(block, removed) {
  const inner = block.lines.slice(1, -1);
  const summary = inner.join(" ⏎ ").slice(0, 110);
  // Code that reads as a whole (YAML, JSON, TypeScript) cannot lose single lines.
  if (!LINE_BASED.test(fenceLang(block.lines[0]))) {
    removed.push(`code: ${summary}`);
    return null;
  }
  const kept = [];
  for (const line of inner) {
    const trailing = /^(.*\S)\s+npx @getzentlink\/hub\s*$/.exec(line);
    if (trailing && !HIDDEN.test(trailing[1])) {
      kept.push(trailing[1]);
      continue;
    }
    if (!HIDDEN.test(line)) {
      kept.push(line);
      continue;
    }
    // A removed line may have been the end of a command continued from the line before.
    if (kept.length) kept[kept.length - 1] = kept[kept.length - 1].replace(/\s*\\\s*$/, "");
    // A command that runs on into the next lines takes them with it.
    if (/\\\s*$/.test(line)) {
      removed.push(`code: ${summary}`);
      return null;
    }
  }
  const leftover = kept.filter((line) => line.trim() !== "" && !/^\s*#/.test(line));
  if (leftover.length === 0) {
    removed.push(`code: ${summary}`);
    return null;
  }
  while (kept.length && kept[0].trim() === "") kept.shift();
  while (kept.length && kept[kept.length - 1].trim() === "") kept.pop();
  removed.push(`code trimmed: ${summary.slice(0, 70)} -> ${kept.join(" ⏎ ").slice(0, 60)}`);
  return { ...block, lines: [block.lines[0], ...kept, block.lines[block.lines.length - 1]] };
}

function filterTable(block, removed) {
  const [head, rule, ...rows] = block.lines;
  const kept = rows.filter((row) => {
    if (!HIDDEN.test(row)) return true;
    removed.push(`row: ${row.trim().slice(0, 110)}`);
    return false;
  });
  if (kept.length === 0 || HIDDEN.test(head)) return null;
  return { ...block, lines: [head, rule, ...kept] };
}

function keepSentences(text, removed) {
  const sentences = text.split(/(?<=[。！？；])|(?<=[.!?])(?=\s)/);
  const kept = sentences.filter((sentence) => {
    if (!HIDDEN.test(sentence)) return true;
    removed.push(`sentence: ${sentence.trim().replace(/\s+/g, " ").slice(0, 110)}`);
    return false;
  });
  return kept.join("").trim();
}

function filterParagraph(block, removed) {
  const text = keepSentences(block.lines.join("\n"), removed);
  return text ? { ...block, lines: text.split("\n") } : null;
}

// A list item loses the sentences that match and stays if something of substance is left,
// which is more than its bold label on its own.
function filterItem(block, removed) {
  const text = block.lines.join("\n");
  const marker = /^\s*(?:[-*+]|\d+[.)])\s+/.exec(text)?.[0] ?? "";
  const rest = keepSentences(text.slice(marker.length), removed);
  const substance = rest.replace(/\*\*[^*]*\*\*/g, "").replace(/[\s\p{P}]/gu, "");
  return substance.length >= 4 ? { ...block, lines: (marker + rest).split("\n") } : null;
}

const endsWithColon = (block) => /[:：]\s*$/.test(block.lines[block.lines.length - 1]);

/** A paragraph that only introduces what follows ("Run this:") goes when what follows is gone. */
function dropOrphanedLeadIns(blocks) {
  const out = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (!block.dropped) {
      out.push(block);
      continue;
    }
    if (block.type === "item") {
      const next = blocks.slice(i + 1).find((b) => b.type !== "blank" && !b.dropped);
      const before = [...out].reverse().find((b) => b.type !== "blank");
      if (next?.type === "item" || before?.type === "item") continue;
    }
    let last = out.length - 1;
    while (last >= 0 && out[last].type === "blank") last -= 1;
    if (last >= 0 && out[last].type === "para" && endsWithColon(out[last])) out.splice(last, 1);
  }
  return out;
}

function dropEmptyHeadings(lines) {
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < lines.length; i++) {
      const heading = headingOf(lines[i]);
      if (!heading || heading[1].length === 1) continue;
      let next = i + 1;
      while (next < lines.length && lines[next].trim() === "") next += 1;
      const following = next < lines.length ? headingOf(lines[next]) : null;
      if (next >= lines.length || (following && following[1].length <= heading[1].length)) {
        lines.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return lines;
}

function rewrite(body, rules, removed) {
  let text = body;
  for (const [pattern, replacement] of rules) {
    text = text.replace(pattern, (match, ...groups) => {
      const captures = groups.filter((group) => typeof group === "string");
      // The last string argument is the whole input, not a capture.
      captures.pop();
      const result = replacement.replace(/\$(\d)/g, (_, n) => captures[Number(n) - 1] ?? "");
      removed.push(`rewrite: ${match.trim().slice(0, 70)} -> ${result.trim().slice(0, 40)}`);
      return result;
    });
  }
  return text;
}

/**
 * @param {string} raw markdown, frontmatter included
 * @param {string} slug doc slug, "" for the docs home
 * @param {string[]} excluded slugs of docs the site does not publish
 * @returns {{ text: string, removed: string[] }}
 */
export function filterDoc(raw, slug, excluded = []) {
  const removed = [];
  const frontmatter = /^---\n[\s\S]*?\n---\n?/.exec(raw)?.[0] ?? "";
  let body = raw.slice(frontmatter.length);

  // A "see also" entry whose whole point is a page that is not published.
  const unpublished = excluded.length
    ? new RegExp(`^\\s*(?:[-*+]|\\d+[.)])\\s+\\[[^\\]]+\\]\\(/docs/(?:${excluded.join("|")})(?:[/#][^)]*)?\\)`)
    : null;
  const pointsNowhere = (text) => unpublished !== null && text.split("\n").some((line) => unpublished.test(line));

  if (!HIDDEN.test(body) && !DROPPED_SECTIONS[slug] && !pointsNowhere(body)) return { text: raw, removed };

  body = rewrite(body, REWRITES, removed);
  for (const [key, rules] of Object.entries(DOC_REWRITES)) {
    if (key === slug || (key.endsWith("/") && `${slug}/`.startsWith(key))) body = rewrite(body, rules, removed);
  }

  const lines = dropSections(body.split("\n"), DROPPED_SECTIONS[slug] ?? [], removed);

  const filtered = toBlocks(lines).map((block) => {
    if (block.type === "item" && pointsNowhere(block.lines[0])) {
      removed.push(`item: ${block.lines.join(" ").trim().slice(0, 110)}`);
      return { ...block, dropped: true };
    }
    if (block.type === "blank" || block.type === "heading" || !HIDDEN.test(block.lines.join("\n"))) return block;
    let result = null;
    if (block.type === "fence") result = filterFence(block, removed);
    else if (block.type === "table") result = filterTable(block, removed);
    else if (block.type === "para") result = filterParagraph(block, removed);
    else result = filterItem(block, removed);
    return result ?? { ...block, dropped: true };
  });

  if (removed.length === 0) return { text: raw, removed };

  const kept = dropEmptyHeadings(dropOrphanedLeadIns(filtered).flatMap((block) => block.lines));
  let text = kept.join("\n").replace(/\n{3,}/g, "\n\n");
  for (const [find, replacement] of REPLACEMENTS[slug] ?? []) text = text.replace(find, replacement);
  return { text: frontmatter + text, removed };
}
