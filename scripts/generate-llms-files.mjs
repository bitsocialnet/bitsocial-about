import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const siteOrigin = "https://bitsocial.net";
const chainOrigin = "https://chain.bitsocial.net";
const chainProofOfConceptRepo = "bitsocialnet/bitsocial-chain";
const docsOrigin = "https://docs.bitsocial.net";
const hooksOrigin = "https://hooks.bitsocial.net";
const statsOrigin = "https://stats.bitsocial.net";
// The llms files span three sites: this repository, the docs site and the Chain landing site.
// The other two are read from sibling checkouts, and their own llms files are written there.
const docsRoot = path.resolve(repoRoot, process.env.BITSOCIAL_DOCS_DIR || "../bitsocial-docs");
const chainRoot = path.resolve(
  repoRoot,
  process.env.BITSOCIAL_CHAIN_SITE_DIR || "../bitsocial-chain/site",
);
// Optionally include unpublished README changes from selected sibling checkouts.
const localReadmes = new Set(
  (process.env.BITSOCIAL_LOCAL_READMES ?? "")
    .split(",")
    .map((repo) => repo.trim())
    .filter(Boolean),
);
const aboutPublicDir = path.join(repoRoot, "public");
const chainPublicDir = path.join(chainRoot, "public");
const chainIndexPath = path.join(chainRoot, "index.html");
const chainAppPath = path.join(chainRoot, "src", "App.tsx");
const chainSectionsIndexPath = path.join(chainRoot, "src", "sections", "index.tsx");
const chainFaqPath = path.join(chainRoot, "src", "lib", "faq.ts");
const chainEnglishTranslationsPath = path.join(
  chainRoot,
  "public",
  "translations",
  "en",
  "default.json",
);
const docsStaticDir = path.join(docsRoot, "static");
const appsDataPath = path.join(repoRoot, "src", "lib", "apps-data.ts");
const aboutEnglishTranslationsPath = path.join(
  repoRoot,
  "public",
  "translations",
  "en",
  "default.json",
);
// Dot directories (.git, .agents, .claude, ...) are skipped as well: the docs site is its own
// repository root, so its tooling sits next to the pages.
const excludedDocDirs = new Set([
  "agent-runs",
  "build",
  "dist",
  "i18n",
  "node_modules",
  "scripts",
  "src",
  "static",
]);
const excludedDocFiles = new Set([
  "AGENTS.md",
  "CLAUDE.md",
  "README.md",
  "index.mdx",
  "search.mdx",
]);
// Pages the docs site does not build; indexing them would publish links to
// routes that do not exist. Keep this aligned with the Docusaurus exclude list.
const excludedDocPaths = new Set(["agent-playbooks/verification.md"]);

const docsCategoryOrder = [
  "Protocol notes",
  "Master plan",
  "Apps",
  "Developer tools",
  "Anti-spam challenges",
  "Infrastructure",
  "Contributor playbooks",
  "Other",
];

const landingDeepComparisonServices = [
  { id: "nostr", anchor: "nostr-comparison" },
  { id: "bluesky", anchor: "bluesky-comparison" },
  { id: "mastodon", anchor: "mastodon-comparison" },
  { id: "lemmy", anchor: "lemmy-comparison" },
  { id: "farcaster", anchor: "farcaster-comparison" },
  { id: "lens", anchor: "lens-comparison" },
  { id: "deso", anchor: "deso-comparison" },
  { id: "steemit", anchor: "steemit-comparison" },
];

const landingDeepComparisonRows = [
  "hosting",
  "dataLayer",
  "portability",
  "communityModel",
  "replies",
  "identity",
  "contentDiscovery",
  "tradeoff",
];

function log(message) {
  console.log(`[llms] ${message}`);
}

function normalizeLineEndings(value) {
  return value.replace(/\r\n/g, "\n");
}

function collapseBlankLines(value) {
  return value.replace(/\n{3,}/g, "\n\n").trim();
}

function stripFrontmatter(raw) {
  const normalized = normalizeLineEndings(raw);

  if (!normalized.startsWith("---\n")) {
    return normalized.trim();
  }

  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) {
    return normalized.trim();
  }

  return normalized.slice(end + 5).trim();
}

function parseFrontmatter(raw) {
  const normalized = normalizeLineEndings(raw);
  const metadata = {};

  if (!normalized.startsWith("---\n")) {
    return metadata;
  }

  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) {
    return metadata;
  }

  const frontmatter = normalized.slice(4, end);
  for (const line of frontmatter.split("\n")) {
    const match = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    metadata[key] = rawValue.replace(/^['"]|['"]$/g, "");
  }

  return metadata;
}

function isAbsoluteOrLocalAnchor(value) {
  return /^(?:[A-Za-z][A-Za-z0-9+.-]*:|#)/u.test(value);
}

function rewriteMarkdownLinks(value, resolveTarget) {
  const rewrite = (match, prefix, rawTarget, suffix) => {
    const targetMatch = rawTarget.match(/^(\S+)([\s\S]*)$/u);
    if (!targetMatch) return match;
    const [, target, title] = targetMatch;
    return `${prefix}${resolveTarget(target)}${title}${suffix}`;
  };

  // The second pass reaches a link whose label holds brackets of its own, as in
  // "[`cmd [ARG]`](#cmd-arg)" or a linked image. Targets resolved by the first pass are already
  // absolute, and stay as they are.
  return value
    .replace(/(!?\[[^\]]*\]\()([^)]+)(\))/gu, rewrite)
    .replace(
      /(\[(?:[^[\]]|\[[^\]]*\])*\[[^\]]*\](?:[^[\]]|\[[^\]]*\])*\]\()([^)]+)(\))/gu,
      rewrite,
    );
}

function resolveDocsLink(target, relativePath) {
  if (isAbsoluteOrLocalAnchor(target)) return target;

  const match = target.match(/^([^?#]*)([?#].*)?$/u);
  if (!match) return target;
  const [, targetPath, suffix = ""] = match;
  const sourceDir = path.posix.dirname(relativePath);
  const resolvedPath = targetPath.startsWith("/")
    ? targetPath.slice(1)
    : path.posix.normalize(path.posix.join(sourceDir, targetPath));
  const publicPath = /\.(?:md|mdx)$/u.test(resolvedPath)
    ? `${docSlugFromRelativePath(resolvedPath)}/`
    : resolvedPath;

  return `${docsOrigin}/${publicPath}${suffix}`;
}

function resolveRepoLink(target, repo) {
  // The corpus holds many READMEs, so a bare fragment such as "#development" is ambiguous in it.
  if (target.startsWith("#")) return `https://github.com/${repo}${target}`;
  if (isAbsoluteOrLocalAnchor(target)) return target;

  const match = target.match(/^([^?#]*)([?#].*)?$/u);
  if (!match) return target;
  const [, targetPath, suffix = ""] = match;
  const resolvedPath = path.posix.normalize(targetPath.replace(/^\.\//u, ""));
  if (!resolvedPath || resolvedPath === "." || resolvedPath.startsWith("../")) {
    return `https://github.com/${repo}${suffix}`;
  }

  return `https://github.com/${repo}/blob/HEAD/${resolvedPath}${suffix}`;
}

function stripMarkdownSection(value, heading) {
  const escapedHeading = heading.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return value.replace(
    new RegExp(`^##\\s+${escapedHeading}\\s*$[\\s\\S]*?(?=^##\\s+|$(?![\\s\\S]))`, "gmu"),
    "",
  );
}

function redactSensitiveRuntimeExamples(value) {
  return value
    .replace(/(pkc rpc: listening on ws:\/\/localhost:9138\/)[A-Za-z0-9_-]{16,}/giu, "$1<auth-key>")
    .replace(/(ws:\/\/localhost:9138\/)[A-Za-z0-9_-]{16,}/giu, "$1<auth-key>")
    .replace(/(http:\/\/localhost:9138\/)[A-Za-z0-9_-]{16,}(?=\/)/giu, "$1<auth-key>")
    .replace(
      /(http:\/\/)(?:\d{1,3}\.){3}\d{1,3}(:9138\/)[A-Za-z0-9_-]{16,}(?=\/)/giu,
      "$1<your-ip>$2<auth-key>",
    );
}

function sanitizeMdxContent(raw, relativePath) {
  const cleaned = stripFrontmatter(raw)
    .replace(/^import\s.+$/gm, "")
    .replace(/^export\s.+$/gm, "")
    .replace(/^:::[A-Za-z0-9_-]*\s*$/gm, "")
    .replace(/^<([A-Z][A-Za-z0-9_]*)\b[^>]*\/>\s*$/gm, "")
    .replace(/^<([A-Z][A-Za-z0-9_]*)\b[^>]*>[\s\S]*?<\/\1>\s*$/gm, "");

  return collapseBlankLines(
    rewriteMarkdownLinks(cleaned, (target) => resolveDocsLink(target, relativePath)),
  );
}

function markdownToSingleLine(value) {
  // Code that mentions a tag keeps its backticks, so a description never shows a raw tag. It is
  // set aside while the rest of the markup is removed.
  const tagCode = [];

  return (
    collapseBlankLines(value)
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/`([^`]+)`/g, (span, code) =>
        /[<>]/u.test(code) ? `\uE000${tagCode.push(span) - 1}\uE000` : code,
      )
      .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
      .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
      // Only markup is removed: a hyphen or underscore inside a word ("pkc-js", "peer-to-peer",
      // "snake_case") is part of the text.
      .replace(/^[ \t]*(?:[-*+][ \t]+|>+[ \t]?|#+[ \t]+)/gm, "")
      .replace(/\*/g, "")
      .replace(/(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/\uE000(\d+)\uE000/gu, (_match, index) => tagCode[Number(index)])
  );
}

function translationToSingleLine(value) {
  if (typeof value !== "string") return "";

  return collapseBlankLines(value.replace(/<br\s*\/?>/giu, " ").replace(/<[^>]+>/g, ""))
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
    .replace(/[*_>#]/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,;:!?])/g, "$1")
    .replace(/\s+\.(\s|$)/g, ".$1")
    .trim();
}

function tableCell(value) {
  return translationToSingleLine(value).replaceAll("|", "\\|");
}

function sentenceList(values) {
  return values.map(translationToSingleLine).filter(Boolean).join(" ");
}

function extractFirstHeading(content) {
  const match = content.match(/^#\s+(.+)$/m);
  return match?.[1]?.trim();
}

function extractSummary(content) {
  const lines = collapseBlankLines(content)
    .split("\n")
    .map((line) => line.trim());

  for (const line of lines) {
    if (!line) continue;
    if (line.startsWith("#")) continue;
    if (line.startsWith("import ")) continue;
    if (line.startsWith("export ")) continue;
    return markdownToSingleLine(line);
  }

  return "";
}

function docSlugFromRelativePath(relativePath) {
  return relativePath.replace(/\.(md|mdx)$/u, "");
}

function docsUrlFromRelativePath(relativePath) {
  return `${docsOrigin}/${docSlugFromRelativePath(relativePath)}/`;
}

function categorizeDoc(relativePath) {
  if (relativePath.startsWith("apps/")) return "Apps";
  if (relativePath.startsWith("developer-tools/")) return "Developer tools";
  if (relativePath.startsWith("anti-spam/")) return "Anti-spam challenges";
  if (relativePath.startsWith("infrastructure/")) return "Infrastructure";
  if (relativePath.startsWith("agent-playbooks/")) return "Contributor playbooks";

  if (
    [
      "peer-to-peer-protocol.md",
      "browser-p2p.md",
      "custom-challenges.md",
      "local-moderation.md",
      "identity-and-ownership.md",
    ].includes(relativePath)
  ) {
    return "Protocol notes";
  }

  if (
    [
      "bitsocial-network.md",
      "flagship-bitsocial-app.md",
      "scale-bitsocial-economies.md",
      "build-your-own-client.md",
      "decentralize-all-social-media.md",
    ].includes(relativePath)
  ) {
    return "Master plan";
  }

  return "Other";
}

async function collectDocs(dir = docsRoot, prefix = "") {
  const entries = await readdir(dir, { withFileTypes: true });
  const docs = [];

  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    if (entry.isDirectory()) {
      if (entry.name.startsWith(".") || excludedDocDirs.has(entry.name)) continue;
      docs.push(...(await collectDocs(path.join(dir, entry.name), path.join(prefix, entry.name))));
      continue;
    }

    if (!entry.isFile()) continue;
    if (!/\.(md|mdx)$/u.test(entry.name)) continue;
    if (excludedDocFiles.has(entry.name)) continue;

    const relativePath = path.join(prefix, entry.name).replaceAll(path.sep, "/");
    if (excludedDocPaths.has(relativePath)) continue;

    const fullPath = path.join(dir, entry.name);
    const raw = await readFile(fullPath, "utf8");
    const content = sanitizeMdxContent(raw, relativePath);
    const frontmatter = parseFrontmatter(raw);
    const title =
      frontmatter.title || extractFirstHeading(content) || entry.name.replace(/\.(md|mdx)$/u, "");
    const description = frontmatter.description || extractSummary(content);

    docs.push({
      content,
      description,
      relativePath,
      sortKey: `${docsCategoryOrder.indexOf(categorizeDoc(relativePath)).toString().padStart(2, "0")}:${relativePath}`,
      title,
      url: docsUrlFromRelativePath(relativePath),
      category: categorizeDoc(relativePath),
    });
  }

  return docs;
}

function parseAppsFromAppsData(source, translations) {
  const appsSectionIndex = source.indexOf("export const APPS");
  if (appsSectionIndex === -1) {
    throw new Error("could not find APPS in src/lib/apps-data.ts");
  }

  const appsSection = source.slice(appsSectionIndex);
  const apps = [
    ...appsSection.matchAll(
      /^\s{2}\{\n\s{4}slug:\s*"([^"]+)",\n\s{4}name:\s*"([^"]+)",\n\s{4}tagline:\s*"([^"]+)",[\s\S]*?^\s{4}githubRepo:\s*"([^"]+)",/gmu,
    ),
  ].map(([, slug, name, tagline, repo]) => ({
    description:
      translationToSingleLine(translations.apps?.catalog?.items?.[slug]?.tagline) || tagline,
    name,
    repo,
    slug,
    title: name,
    url: `${siteOrigin}/projects/${slug}`,
  }));

  if (apps.length === 0) {
    throw new Error("could not parse any public apps from src/lib/apps-data.ts");
  }

  return apps;
}

// A Markdown link, inline or reference-style. Its label may hold one level of brackets.
const LINK_PATTERN = /\[(?:[^[\]]|\[[^\]]*\])*\](?:\([^)]*\)|\[[^\]]*\])/gu;

// A fenced code block: backticks or tildes, indented or not (fences inside list items are
// indented), closed by a fence of the same character that is at least as long. A fence that is
// never closed runs to the end of the text. The info string of a backtick fence holds no backtick, so
// "```literal```" on a line of its own is an inline span, not a fence.
const CODE_FENCE_PATTERN =
  /^[ \t]*((`|~)\2{2,})(?!(?<=`)[^\n]*`)[^\n]*$[\s\S]*?(?:^[ \t]*\1\2*[ \t]*$|(?![\s\S]))/gm;
// An inline code span, delimited by backtick runs of equal length. It may wrap onto the next
// line, but does not cross a blank line.
const INLINE_CODE_PATTERN = /(?<!`)(`+)(?!`)(?:[^\n]|\n(?![ \t]*\n))*?(?<!`)\1(?!`)/g;

// READMEs may open with an HTML header (centered logo, tagline, link row). Outside code fences
// and inline code spans, turn the inline HTML into Markdown and drop image-only markup, so that
// none of it reaches the corpus or the description line as raw tags.
function convertReadmeHtml(value) {
  // Code is swapped for placeholders while the HTML is converted, then put back unchanged.
  const protectedCode = [];
  const protect = (code) => `\uE000${protectedCode.push(code) - 1}\uE000`;

  return (
    value
      .replace(CODE_FENCE_PATTERN, protect)
      .replace(INLINE_CODE_PATTERN, protect)
      // Inline <code> and <kbd> become code spans, protected like any other.
      .replace(/<(code|kbd)\b[^>]*>([^\n`]*?)<\/\1>/giu, (_match, _tag, code) =>
        protect(
          `\`${code.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")}\``,
        ),
      )
      // Lines inside a wrapper that is about to be stripped lose its indentation, and a line break
      // that ends a line becomes a paragraph break (elsewhere, as in a table cell, a space).
      .replace(/<(p|div)\b[^>]*>([\s\S]*?)<\/\1>/giu, (match, _tag, inner) =>
        match.replace(inner, () =>
          inner.replace(/^[ \t]+/gmu, "").replace(/[ \t]*<br\s*\/?>[ \t]*\n/giu, "\n\n"),
        ),
      )
      .replace(/<!--[\s\S]*?-->/gu, "")
      .replace(/<picture\b[\s\S]*?<\/picture>/giu, "")
      .replace(/<(?:img|source)\b[^>]*>/giu, "")
      // A link wrapped around a heading would leave the heading inside link syntax.
      .replace(/<a\b[^>]*>\s*(<h([1-6])\b[^>]*>[\s\S]*?<\/h\2>)\s*<\/a>/giu, "$1")
      .replace(
        /<a(?:\s[^>]*?)?\shref\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*>([\s\S]*?)<\/a>/giu,
        (_match, doubleQuoted, singleQuoted, text) => {
          // A link around nothing but a removed image has no text left to show.
          const label = text.replace(/\s+/gu, " ").trim();
          return label ? `[${label}](${doubleQuoted ?? singleQuoted})` : "";
        },
      )
      // An anchor without a link target (a named anchor) has nothing to convert: its tags go.
      .replace(/<\/?a\b[^>]*>/giu, "")
      .replace(/<\/?(?:strong|b)>/giu, "**")
      .replace(/<\/?(?:em|i)>/giu, "*")
      .replace(/<br\s*\/?>/giu, " ")
      // A closing block tag ends its paragraph, whether or not the line ends there too. Inside a
      // table row it becomes a space, because a line break would split the row.
      .replace(/<\/(?:p|div|center|details|summary)>[ \t]*\n?/giu, (match, offset, whole) => {
        const lineStart = whole.lastIndexOf("\n", offset - 1) + 1;
        if (!/^[ \t]*\|/u.test(whole.slice(lineStart, offset))) return "\n\n";
        return match.endsWith("\n") ? "\n" : " ";
      })
      .replace(/[ \t]*<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>[ \t]*/giu, (_match, level, text) => {
        // A linked title is still just a title: the heading keeps the link's text.
        const heading = text
          .replace(LINK_PATTERN, (link) =>
            link.replace(/^\[([\s\S]*)\](?:\([^)]*\)|\[[^\]]*\])$/u, "$1"),
          )
          .replace(/\s+/gu, " ")
          .trim();
        return heading ? `\n\n${"#".repeat(Number(level))} ${heading}\n\n` : "";
      })
      .replace(
        /^[ \t]*<\/?(?:p|div|details|summary|sub|sup|span|center|h[1-6])\b[^>]*>[ \t]*/gimu,
        "",
      )
      .replace(/<\/?(?:p|div|details|summary|sub|sup|span|center|h[1-6])\b[^>]*>/giu, "")
      .replaceAll("&nbsp;", " ")
      .replaceAll("&amp;", "&")
      .replace(/[ \t]+$/gmu, "")
      .replace(/\uE000(\d+)\uE000/gu, (_match, index) => protectedCode[Number(index)])
  );
}

// READMEs that open with setup steps: the description is the line that starts with this text.
const readmeSummaryStarts = new Map([
  ["Rinse12/mirror-subreddit-on-pkc", "Mirrors subreddits onto Bitsocial communities."],
]);

// The description of a README is its first line of prose: link rows and short taglines are
// passed over while a longer line follows.
function extractReadmeSummary(content) {
  const candidates = [];

  // Hard-wrapped lines are joined into their paragraph first, so that a sentence is not cut at a
  // line break. That holds for a wrapped quote too, where a line that opens with a bold label
  // ("**Date:** ...") starts a new entry. Headings, list items and table rows each
  // stay a block of their own.
  const blocks = [];
  let open = null;
  for (const rawLine of blankCodeFences(content).split("\n")) {
    const line = rawLine.trim();
    const standalone = /^(?:#|[-*+] |\d+[.)] |\|)/u.test(line);
    if (!line) {
      open = null;
    } else if (line.startsWith(">")) {
      const quoted = line.replace(/^>+[ \t]*/u, "");
      if (!quoted) {
        open = null;
      } else if (open === "quote" && !/^\*\*[^*]+:\*\*/u.test(quoted)) {
        blocks[blocks.length - 1] += ` ${quoted}`;
      } else {
        blocks.push(`> ${quoted}`);
        open = "quote";
      }
    } else if (open && !standalone) {
      blocks[blocks.length - 1] += ` ${line}`;
    } else {
      blocks.push(line);
      open = standalone ? null : "prose";
    }
  }

  for (const line of blocks) {
    if (line.startsWith("#")) {
      // A short tagline is the description: the next section does not get to replace it.
      if (candidates.length > 0) break;
      continue;
    }
    // Badges and images are not prose: a row of them is not a description. A dictionary-style
    // tagline opens with an italic part of speech ("*noun* ..."): the label is dropped too.
    const prose = line
      .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/gu, "")
      .replace(/!\[[^\]]*\]\([^)]*\)/gu, "")
      .trim()
      .replace(/^([*_])\p{L}+\1\s+(?=\p{Lu})/u, "");
    if (!prose) continue;
    // A row of links has no words of its own. A sentence that carries links is still prose.
    if (!markdownToSingleLine(prose.replace(LINK_PATTERN, "")).replace(/[^\p{L}\p{N}]/gu, ""))
      continue;
    const full = markdownToSingleLine(prose);
    if (full.length >= 40) return full;
    candidates.push(full);
    if (candidates.length >= 3) break;
  }

  return candidates[0] ?? "";
}

// A "# comment" inside a code fence is not a heading. Blanking works per UTF-16 unit (no "u"
// flag), so every offset in the result matches the original string.
function blankCodeFences(value) {
  return value.replace(CODE_FENCE_PATTERN, (fence) => fence.replace(/[^\n]/g, " "));
}

function sanitizeReadme(raw, repo) {
  const normalized = convertReadmeHtml(normalizeLineEndings(raw)).replace(/^\s+/u, "");
  const firstHeadingIndex = blankCodeFences(normalized).search(/^#\s+/m);
  const trimmed = firstHeadingIndex >= 0 ? normalized.slice(firstHeadingIndex) : normalized;
  const withoutProjectBoilerplate =
    repo === "bitsocialnet/bitsocial-web"
      ? trimmed
      : stripMarkdownSection(trimmed, "What is Bitsocial?");
  // Keep the privacy and usage sections after the numbered setup guide.
  const currentReadme =
    repo === "Rinse12/askwise-bot" && withoutProjectBoilerplate.includes("register `yourbot.eth`")
      ? withoutProjectBoilerplate.replace(
          /^### 1\. Requirements\s[\s\S]*?(?=^###? (?!\d+\. ))/mu,
          "> The Bitsocial index omits setup steps that predate [BSIP-13](https://bsips.bitsocial.net/bsip-13). Use the [.bso registry](https://chain.bitsocial.net/names/) for name registration.\n\n",
        )
      : withoutProjectBoilerplate;
  const cleaned = redactSensitiveRuntimeExamples(currentReadme)
    .replaceAll("https://bitsocial.net/apps?category=", "https://bitsocial.net/projects?category=")
    .replaceAll("Bitsocial app directory", "Bitsocial project directory")
    .replaceAll("[libp2p.direct](https://libp2p.direct)", "`libp2p.direct`")
    .replace(
      /\[`5chan-directories\.json`\]\(https:\/\/github\.com\/bitsocialnet\/lists\/blob\/master\/5chan-directories\.json\)/gu,
      "[`5chan-directories/`](https://github.com/bitsocialnet/lists/tree/master/5chan-directories)",
    )
    .replace(/^_See code: \[@oclif\/plugin-help]\([^)]+\)_\s*$/gm, "")
    .replace(/^<img\b[^>]*>\s*$/gm, "")
    .replace(/^!\[[^\]]*]\([^)]+\)\s*$/gm, "")
    .replace(/^\[!\[[^\]]*]\([^)]+\)\]\([^)]+\)\s*$/gm, "")
    .replace(/^\s*<[^>]+>\s*$/gm, "");

  return collapseBlankLines(
    rewriteMarkdownLinks(cleaned, (target) => resolveRepoLink(target, repo)),
  );
}

function runGh(args) {
  const result = spawnSync("gh", args, {
    cwd: repoRoot,
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(result.stderr.trim() || result.stdout.trim() || `gh ${args.join(" ")} failed`);
  }

  return result.stdout;
}

async function readRepoReadme(repo, name) {
  const local = localReadmes.has(repo);
  log(`${local ? "reading local" : "fetching"} README for ${repo}`);
  const raw = local
    ? await readFile(path.join(repoRoot, "..", path.basename(repo), "README.md"), "utf8")
    : runGh(["api", `repos/${repo}/readme`, "-H", "Accept: application/vnd.github.raw+json"]);
  const content = sanitizeReadme(raw, repo);
  return {
    content,
    description: extractReadmeSummary(
      content
        .split("\n")
        .find(
          (line) => readmeSummaryStarts.has(repo) && line.startsWith(readmeSummaryStarts.get(repo)),
        ) ?? content,
    ),
    repo,
    title: extractFirstHeading(blankCodeFences(content)) || name || repo,
    url: `https://github.com/${repo}#readme`,
  };
}

async function collectRepoReadmes(apps) {
  const repos = ["bitsocialnet/bitsocial-web", ...new Set(apps.map((app) => app.repo))];
  const readmes = [];

  for (const repo of repos) {
    // A README without a top-level heading takes its title from the app that links to it.
    readmes.push(await readRepoReadme(repo, apps.find((app) => app.repo === repo)?.title));
  }

  return readmes;
}

async function readAboutTranslations() {
  const raw = await readFile(aboutEnglishTranslationsPath, "utf8");
  return JSON.parse(raw);
}

function extractJsxStringProp(source, prop) {
  return source.match(new RegExp(`\\b${prop}="([^"]+)"`, "u"))?.[1] ?? "";
}

/**
 * Chain copy lives in `chain/public/translations/en/default.json`; components reference it through
 * literal keys, either `prop={t("key")}` or `prop={<Trans i18nKey="key" ... />}`. These helpers read
 * the key a component uses and resolve it there, so the llms files always carry the English copy the
 * page renders.
 */
function readChainCopy(translations, key) {
  const value = key.split(".").reduce((node, part) => node?.[part], translations);
  if (typeof value !== "string") {
    throw new Error(`missing English copy for ${key} in chain/public/translations/en/default.json`);
  }

  // Trans tags such as <l2Link> only style or link a phrase; a space keeps words apart where the
  // markup sat between them, and `translationToSingleLine` then collapses the whitespace.
  return translationToSingleLine(value.replace(/<[^>]+>/gu, " "));
}

function extractJsxPropTranslationKey(source, prop) {
  const match = source.match(
    new RegExp(`\\b${prop}=\\{\\s*(?:t\\(\\s*"([^"]+)"\\s*[,)]|<Trans\\s+i18nKey="([^"]+)")`, "u"),
  );
  return match?.[1] ?? match?.[2] ?? "";
}

function extractJsxElementTranslationKey(source, tag, className) {
  return (
    source.match(
      new RegExp(`<${tag}\\s+className="${className}">\\s*<Trans\\s+i18nKey="([^"]+)"`, "u"),
    )?.[1] ?? ""
  );
}

async function readChainLandingData() {
  const indexHtml = await readFile(chainIndexPath, "utf8");
  const appSource = await readFile(chainAppPath, "utf8");
  const sectionsIndexSource = await readFile(chainSectionsIndexPath, "utf8");
  const description = indexHtml.match(
    /<meta\s+name="description"\s+content="([^"]+)"\s*\/?>/u,
  )?.[1];
  if (!description) {
    throw new Error("could not find the Chain landing description in chain/index.html");
  }
  const translations = JSON.parse(await readFile(chainEnglishTranslationsPath, "utf8"));
  // index.html is static and cannot read translations, so the document head keeps its own English
  // copy; the runtime swaps it per language from `meta.*`. Keep the two from drifting apart.
  const htmlTitle = indexHtml.match(/<title>([^<]+)<\/title>/u)?.[1];
  if (readChainCopy(translations, "meta.description") !== translationToSingleLine(description)) {
    throw new Error(
      "chain/index.html description differs from meta.description in the English copy",
    );
  }
  if (
    !htmlTitle ||
    readChainCopy(translations, "meta.title") !== translationToSingleLine(htmlTitle)
  ) {
    throw new Error("chain/index.html <title> differs from meta.title in the English copy");
  }

  const heroTitleKey = extractJsxElementTranslationKey(appSource, "h1", "title");
  const heroSupportingKey = extractJsxElementTranslationKey(appSource, "p", "sub");
  if (!heroTitleKey || !heroSupportingKey) {
    throw new Error("could not parse the Chain hero from chain/src/App.tsx");
  }
  const heroTitle = readChainCopy(translations, heroTitleKey);
  const heroSupporting = readChainCopy(translations, heroSupportingKey);

  const sectionFiles = [
    ...sectionsIndexSource.matchAll(/^import\s+\w+\s+from\s+"\.\/([^"]+)";$/gmu),
  ].map((match) => `${match[1]}.tsx`);
  if (sectionFiles.length === 0) {
    throw new Error("could not parse Chain sections from chain/src/sections/index.tsx");
  }

  // Each section's headline is the answer to one reader question; the question and the eyebrow live
  // in the FAQ list, which also fixes page order.
  const faqSource = await readFile(chainFaqPath, "utf8");
  const declaredFaqIds = [
    ...(faqSource
      .match(/export const SECTION_IDS = \[([\s\S]*?)\] as const;/u)?.[1]
      .matchAll(/"([^"]+)"/gu) ?? []),
  ].map((match) => match[1]);
  const faqKeysById = new Map(
    [
      ...faqSource.matchAll(
        /(?:"([^"]+)"|([A-Za-z]\w*)):\s*\{\s*eyebrow:\s*t\("([^"]+)"\),\s*question:\s*t\("([^"]+)"\),?\s*\}/gu,
      ),
    ].map(([, quotedId, bareId, eyebrowKey, questionKey]) => [
      quotedId ?? bareId,
      { eyebrowKey, questionKey },
    ]),
  );
  // Each id in SECTION_IDS needs an entry in `useSectionCopy` written as `id: { eyebrow: t("..."),
  // question: t("...") }` with literal keys, or the copy cannot be resolved here.
  const missingFaqIds = declaredFaqIds.filter((id) => !faqKeysById.has(id));
  if (declaredFaqIds.length === 0 || missingFaqIds.length > 0) {
    throw new Error(
      `could not parse every Chain FAQ entry in chain/src/lib/faq.ts (${declaredFaqIds.length - missingFaqIds.length} of ${declaredFaqIds.length}); keep SECTION_IDS as double-quoted ids and each useSectionCopy entry as { eyebrow: t("key"), question: t("key") }`,
    );
  }
  const faqEntries = declaredFaqIds.map((id) => ({
    eyebrow: readChainCopy(translations, faqKeysById.get(id).eyebrowKey),
    id,
    question: readChainCopy(translations, faqKeysById.get(id).questionKey),
  }));

  const answersById = new Map();
  for (const filename of sectionFiles) {
    const source = await readFile(path.join(chainRoot, "src", "sections", filename), "utf8");
    const id = extractJsxStringProp(source, "id");
    const titleKey = extractJsxPropTranslationKey(source, "title");
    const supportingKey = extractJsxPropTranslationKey(source, "supporting");
    // `supporting` is a required Section prop, so a missing key means the source was written in a
    // shape the parser does not accept, not that the section has none.
    if (!id || !titleKey || !supportingKey) {
      throw new Error(`could not parse Chain section metadata from chain/src/sections/${filename}`);
    }
    answersById.set(id, {
      supporting: readChainCopy(translations, supportingKey),
      title: readChainCopy(translations, titleKey),
    });
  }

  const sections = faqEntries.map(({ eyebrow, id, question }) => {
    const answer = answersById.get(id);
    if (!answer) {
      throw new Error(`Chain FAQ entry ${id} has no rendered section in chain/src/sections`);
    }
    answersById.delete(id);

    return {
      description: [question, answer.title, answer.supporting].filter(Boolean).join(" "),
      title: eyebrow,
      url: `${chainOrigin}/#${id}`,
    };
  });
  if (answersById.size > 0) {
    throw new Error(
      `Chain sections missing from the FAQ list: ${[...answersById.keys()].join(", ")}`,
    );
  }

  return { description, heroSupporting, heroTitle, sections };
}

function renderBulletList(entries) {
  return entries
    .map((entry) => `- [${entry.title || entry.name}](${entry.url}): ${entry.description}`)
    .join("\n");
}

function renderDocsSections(docs) {
  return docsCategoryOrder
    .map((category) => {
      const categoryDocs = docs.filter((doc) => doc.category === category);
      if (categoryDocs.length === 0) return "";
      return `## ${category}\n\n${renderBulletList(categoryDocs)}`;
    })
    .filter(Boolean)
    .join("\n\n");
}

function renderFullDocsCorpus(docs) {
  return docs
    .map((doc) =>
      [
        `### ${doc.title}`,
        "",
        `Source: ${doc.url}`,
        `Path: docs/${doc.relativePath}`,
        ...(doc.description ? [`Description: ${doc.description}`, ""] : [""]),
        doc.content,
      ].join("\n"),
    )
    .join("\n\n");
}

function renderReadmeCorpus(readmes) {
  return readmes
    .map((readme) =>
      [
        `### ${readme.title}`,
        "",
        `Repository: ${readme.repo}`,
        `Source: ${readme.url}`,
        ...(readme.description ? [`Description: ${readme.description}`, ""] : [""]),
        readme.content,
      ].join("\n"),
    )
    .join("\n\n");
}

function titleFromId(id) {
  return id
    .split(/[-_]/u)
    .map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}`)
    .join(" ");
}

function serviceDetailKey(serviceId) {
  return `detail${serviceId.charAt(0).toUpperCase()}${serviceId.slice(1)}`;
}

function buildLandingData(translations) {
  const heroSegments = translations.hero?.taglineSegments ?? {};
  const problem = translations.problem ?? {};
  const features = translations.features?.items ?? {};
  const browserPeer = translations.browserPeer ?? {};
  const sanctuary = translations.sanctuary ?? {};
  const deepComparison = sanctuary.deepComparison ?? {};
  const arbitraryChallenges = translations.arbitraryChallenges ?? {};
  const textOnlyProtocol = translations.textOnlyProtocol ?? {};
  const adoptionThesis = translations.adoptionThesis ?? {};
  const masterPlan = translations.masterPlan ?? {};
  const mailingList = translations.mailingList ?? {};
  const faq = translations.faq ?? {};

  const deepServices = landingDeepComparisonServices
    .map(({ id, anchor }) => ({
      id,
      anchor,
      label: translationToSingleLine(deepComparison.services?.[id]) || titleFromId(id),
    }))
    .filter((service) => service.label);
  const deepRows = landingDeepComparisonRows
    .map((id) => ({
      id,
      label: translationToSingleLine(deepComparison.rows?.[id]?.label) || titleFromId(id),
    }))
    .filter((row) => row.label);

  return {
    problem: {
      title: translationToSingleLine(problem.title),
      supporting: translationToSingleLine(problem.supporting),
      items: Object.values(problem.items ?? {})
        .map((item) => ({
          answer: translationToSingleLine(item.answer),
          description: translationToSingleLine(item.description),
          title: translationToSingleLine(item.title),
        }))
        .filter((item) => item.title),
      quote: translationToSingleLine(problem.quote),
      quoteAttribution: translationToSingleLine(problem.quoteAttribution),
    },
    browserPeer: {
      title: translationToSingleLine(browserPeer.title),
      supporting: translationToSingleLine(browserPeer.supporting),
      cards: Object.values(browserPeer.cards ?? {})
        .map((card) => ({
          description: translationToSingleLine(card.description),
          title: translationToSingleLine(card.title),
        }))
        .filter((card) => card.title),
    },
    arbitraryChallenges: {
      quote: translationToSingleLine(arbitraryChallenges.quote),
      options: Object.values(arbitraryChallenges.options ?? {})
        .map(translationToSingleLine)
        .filter(Boolean),
      supporting: translationToSingleLine(arbitraryChallenges.supporting),
      title: translationToSingleLine(arbitraryChallenges.title),
    },
    textOnlyProtocol: {
      cards: ["communities", "apps", "media"]
        .map((id) => {
          const { myth, reality, ...points } = textOnlyProtocol[id] ?? {};
          return {
            myth: translationToSingleLine(myth),
            reality: translationToSingleLine(reality),
            points: Object.values(points).map(translationToSingleLine).filter(Boolean),
          };
        })
        .filter((card) => card.reality || card.points.length),
      supporting: translationToSingleLine(textOnlyProtocol.supporting),
      title: translationToSingleLine(textOnlyProtocol.title),
      quote: translationToSingleLine(textOnlyProtocol.quote),
    },
    comparison: {
      approaches: Object.values(sanctuary.approaches ?? {})
        .map((approach) => {
          const label = translationToSingleLine(approach.label);
          const subtitle = translationToSingleLine(approach.subtitle);
          return subtitle ? `${label} (${subtitle})` : label;
        })
        .filter(Boolean),
      approachLabels: Object.fromEntries(
        Object.entries(sanctuary.approaches ?? {}).map(([id, approach]) => [
          id,
          translationToSingleLine(approach.label),
        ]),
      ),
      rows: Object.values(sanctuary.rows ?? {})
        .map((row) => ({
          bitsocial: translationToSingleLine(row.bitsocial),
          blockchain: translationToSingleLine(row.blockchain),
          federated: translationToSingleLine(row.federated),
          label: translationToSingleLine(row.label),
        }))
        .filter((row) => row.label),
      networkLabels: {
        cost: translationToSingleLine(sanctuary.networks?.cost),
        holder: translationToSingleLine(sanctuary.networks?.holder),
      },
      networks: ["fediverse", "bluesky", "nostr", "farcaster", "bitsocial"]
        .map((id) => ({
          cost: translationToSingleLine(sanctuary.networks?.[id]?.cost),
          holder: translationToSingleLine(sanctuary.networks?.[id]?.holder),
          name: titleFromId(id),
        }))
        .filter((network) => network.holder),
      supporting: translationToSingleLine(sanctuary.supporting),
    },
    deepComparison: {
      rows: deepRows,
      services: deepServices,
      rawRows: deepComparison.rows ?? {},
    },
    features: Object.entries(features)
      .map(([id, feature]) => ({
        title: titleFromId(id),
        description: translationToSingleLine(feature.description),
      }))
      .filter((feature) => feature.description),
    hero:
      translationToSingleLine(translations.hero?.tagline) ||
      sentenceList(Object.values(heroSegments)),
    adoptionThesis: {
      title: translationToSingleLine(adoptionThesis.title),
      supporting: translationToSingleLine(adoptionThesis.supporting),
      pillars: Object.values(adoptionThesis.pillars ?? {})
        .map((pillar) => ({
          description: translationToSingleLine(pillar.description),
          label: translationToSingleLine(pillar.label),
        }))
        .filter((pillar) => pillar.label),
      cohorts: Object.values(adoptionThesis.cohorts ?? {})
        .map((cohort) => ({
          label: translationToSingleLine(cohort.label),
          reason: translationToSingleLine(cohort.reason),
        }))
        .filter((cohort) => cohort.label),
    },
    masterPlan: {
      epilogue: translationToSingleLine(masterPlan.epilogue),
      epilogueFinal: translationToSingleLine(masterPlan.epilogueFinal),
      phases: Object.values(masterPlan.phases ?? {})
        .map((phase) => ({
          description: translationToSingleLine(phase.description),
          phase: translationToSingleLine(phase.phase),
          title: translationToSingleLine(phase.title),
        }))
        .filter((phase) => phase.title),
      subtitle: translationToSingleLine(masterPlan.subtitle),
      title: translationToSingleLine(masterPlan.title),
    },
    mailingList: {
      description: translationToSingleLine(mailingList.description),
      privacy: translationToSingleLine(mailingList.privacy),
      title: translationToSingleLine(mailingList.title),
    },
    faq: {
      title: translationToSingleLine(faq.title),
      supporting: translationToSingleLine(faq.supporting),
      questions: Object.values(faq.items ?? {})
        .map((item) => translationToSingleLine(item.question))
        .filter(Boolean),
    },
  };
}

function renderLandingShortIndex(landing, heading = "Landing page highlights") {
  const deepServices = landing.deepComparison.services.map((service) => service.label).join(", ");
  const deepRows = landing.deepComparison.rows
    .filter((row) => row.id !== "hosting")
    .map((row) => row.label.toLowerCase())
    .join(", ");
  const challengeOptions = landing.arbitraryChallenges.options.join(", ");

  return collapseBlankLines(`
## ${heading}

- [Home](${siteOrigin}/): ${landing.hero}
- [The problem](${siteOrigin}/#problem): ${landing.problem.supporting}
- [Core features](${siteOrigin}/#core-features): Bitsocial is open source, peer-to-peer via IPFS/libp2p, app-oriented, serverless by default, locally moderated with no protocol-level global bans, and built around key-controlled identities and communities.
- [Browser P2P](${siteOrigin}/#browser-peer): ${landing.browserPeer.supporting}
- [Sanctuary comparison](${siteOrigin}/#decentralized): Compares ${landing.comparison.approaches.join("; ")} on who can turn a community off, what makes costs grow, hosting, spam protection and posting costs.
- [Deep comparison tables](${siteOrigin}/#nostr-comparison): Sourced tables compare Bitsocial with ${deepServices} on ${deepRows}. The server and relay comparisons also cover hosting. The blockchain comparisons cover posting costs.
- [Arbitrary Challenges](${siteOrigin}/#arbitrary-challenges): ${landing.arbitraryChallenges.supporting} Example modules include ${challengeOptions}.
- [Text-only Protocol](${siteOrigin}/#text-only-protocol): ${landing.textOnlyProtocol.supporting}
- [Adoption thesis](${siteOrigin}/#adoption-thesis): ${landing.adoptionThesis.supporting}
- [Master Plan](${siteOrigin}/#master-plan): ${landing.masterPlan.subtitle}
- [Newsletter](${siteOrigin}/#mailing-list): ${landing.mailingList.description}
- [FAQ](${siteOrigin}/#faq): ${landing.faq.supporting}
`);
}

function renderLandingComparisonTable(landing) {
  const { approachLabels } = landing.comparison;
  const rows = landing.comparison.rows
    .map(
      (row) =>
        `| ${tableCell(row.label)} | ${tableCell(row.federated)} | ${tableCell(row.blockchain)} | ${tableCell(row.bitsocial)} |`,
    )
    .join("\n");

  if (!rows) return "";

  const { networkLabels, networks } = landing.comparison;
  const networkRows = networks
    .map(
      ({ cost, holder, name }) =>
        `| ${tableCell(name)} | ${tableCell(holder)} | ${tableCell(cost)} |`,
    )
    .join("\n");

  return collapseBlankLines(`
### Sanctuary comparison

Source: ${siteOrigin}/#decentralized

${landing.comparison.supporting}

| Network | ${tableCell(networkLabels.holder)} | ${tableCell(networkLabels.cost)} |
| --- | --- | --- |
${networkRows}

| Topic | ${tableCell(approachLabels.federated) || "Federated"} | ${tableCell(approachLabels.blockchain) || "Blockchain-based"} | ${tableCell(approachLabels.bitsocial) || "Bitsocial"} |
| --- | --- | --- | --- |
${rows}
`);
}

function renderLandingDeepComparisonCorpus(landing) {
  const sections = landing.deepComparison.services
    .map((service) => {
      const first =
        service.id === "nostr" ? "dataLayer" : service.id === "lemmy" ? "portability" : "hosting";
      const rows = [first, ...landingDeepComparisonRows.filter((id) => id !== first)]
        .map((rowId) => {
          const row = landing.deepComparison.rawRows[rowId];
          if (!row?.[service.id]) return null;

          const cost =
            rowId === "hosting" && ["farcaster", "lens", "deso", "steemit"].includes(service.id);
          const serviceDetail = row[serviceDetailKey(service.id)];
          return {
            bitsocial: cost ? row.noFee : row.bitsocial,
            detail:
              !cost && serviceDetail && row.detail
                ? `${service.label} – ${serviceDetail} Bitsocial – ${row.detail}`
                : serviceDetail || row.detail,
            label: cost ? row.costLabel : row.label,
            service: row[service.id],
          };
        })
        .filter(Boolean);

      if (rows.length === 0) return "";

      const tableRows = rows
        .map(
          (row) =>
            `| ${tableCell(row.label)} | ${tableCell(row.service)} | ${tableCell(row.bitsocial)} |`,
        )
        .join("\n");
      const detailRows = rows
        .map(
          (row) =>
            `- ${translationToSingleLine(row.label)}: ${translationToSingleLine(row.detail)}`,
        )
        .join("\n");

      return collapseBlankLines(`
### ${service.label} vs Bitsocial

Source: ${siteOrigin}/#${service.anchor}

| Topic | ${tableCell(service.label)} | Bitsocial |
| --- | --- | --- |
${tableRows}

Details:

${detailRows}
`);
    })
    .filter(Boolean)
    .join("\n\n");

  return collapseBlankLines(`
## Landing page deep comparison tables

${sections}
`);
}

function renderLandingFullCorpus(landing) {
  const problemRows = landing.problem.items
    .map(
      (item) =>
        `- ${item.title}: ${item.description}${item.answer ? ` Bitsocial's answer: ${item.answer}.` : ""}`,
    )
    .join("\n");
  const featureRows = landing.features
    .map((feature) => `- ${feature.title}: ${feature.description}`)
    .join("\n");
  const browserPeerRows = landing.browserPeer.cards
    .map((card) => `- ${card.title}: ${card.description}`)
    .join("\n");
  const textOnlyCardRows = landing.textOnlyProtocol.cards
    .map((card) => `- ${card.reality} ${card.points.join(" ")}`.trim())
    .join("\n");
  const adoptionPillarRows = landing.adoptionThesis.pillars
    .map((pillar) => `- ${pillar.label}: ${pillar.description}`)
    .join("\n");
  const adoptionCohortRows = landing.adoptionThesis.cohorts
    .map((cohort) => `- ${cohort.label}: ${cohort.reason}`)
    .join("\n");
  const masterPlanRows = landing.masterPlan.phases
    .map((phase) => `- ${phase.phase} - ${phase.title}: ${phase.description}`)
    .join("\n");
  const faqRows = landing.faq.questions.map((question) => `- ${question}`).join("\n");

  return collapseBlankLines(`
## Landing page corpus

### Hero

Source: ${siteOrigin}/

${landing.hero}

### The problem

Source: ${siteOrigin}/#problem

${landing.problem.title}

${landing.problem.supporting}

${problemRows}

Founder note: ${landing.problem.quote} ${landing.problem.quoteAttribution}

### Core features

${featureRows}

### Browser P2P

Source: ${siteOrigin}/#browser-peer

${landing.browserPeer.title}

${landing.browserPeer.supporting}

${browserPeerRows}

${renderLandingComparisonTable(landing)}

### Arbitrary Challenges

Source: ${siteOrigin}/#arbitrary-challenges

${landing.arbitraryChallenges.title}

${landing.arbitraryChallenges.supporting}

Plug-in examples: ${landing.arbitraryChallenges.options.join(", ")}.

Founder note: ${landing.arbitraryChallenges.quote}

### Text-only Protocol

Source: ${siteOrigin}/#text-only-protocol

${landing.textOnlyProtocol.title}

${landing.textOnlyProtocol.supporting}

${textOnlyCardRows}

Founder note: ${landing.textOnlyProtocol.quote}

### Adoption thesis

Source: ${siteOrigin}/#adoption-thesis

${landing.adoptionThesis.title}

${landing.adoptionThesis.supporting}

Reasons to adopt:

${adoptionPillarRows}

Adoption cohorts:

${adoptionCohortRows}

### Master Plan

Source: ${siteOrigin}/#master-plan

${landing.masterPlan.title}

${landing.masterPlan.subtitle}

${masterPlanRows}

${landing.masterPlan.epilogue}

${landing.masterPlan.epilogueFinal}

### Newsletter

Source: ${siteOrigin}/#mailing-list

${landing.mailingList.title}

${landing.mailingList.description} ${landing.mailingList.privacy}

### FAQ

Source: ${siteOrigin}/#faq

${landing.faq.title}

${landing.faq.supporting}

${faqRows}

${renderLandingDeepComparisonCorpus(landing)}
`);
}

function buildChainLlms(chain) {
  return collapseBlankLines(`
# Bitsocial Chain

> ${chain.description}

Use \`${chainOrigin}/\` for the official BSO and Bitsocial Chain landing page. The current immutable BSO token is live on Ethereum; the Bitsocial Chain L2 and later roadmap phases are proposed infrastructure unless the page explicitly says otherwise.

## Landing page

- [Bitsocial Chain home](${chainOrigin}/): ${chain.heroTitle}. ${chain.heroSupporting}
${renderBulletList(chain.sections)}

## Official docs

- [Bitsocial Chain](${docsOrigin}/bitsocial-network/): Phase 3 architecture and economic-layer overview.
- [BSO Token History](${docsOrigin}/token-history/): Verifiable history of BSO and its immutable Ethereum contract.
- [Bitsocial Chain proof of concept](https://github.com/${chainProofOfConceptRepo}#readme): Working .bso name registry derived from Ethereum L1 history, with its stated limitations.

## Optional

- [llms-full.txt](${chainOrigin}/llms-full.txt): Inline Chain-focused context plus the relevant official docs and the proof-of-concept README.
- [Main Bitsocial llms.txt](${siteOrigin}/llms.txt): Network-wide routing index for Bitsocial apps, docs, and public surfaces.
`);
}

function buildChainLlmsFull(chain, docs, proofOfConceptReadme) {
  const chainDocs = docs.filter((doc) =>
    ["bitsocial-network.md", "token-history.md"].includes(doc.relativePath),
  );

  return collapseBlankLines(`
# Bitsocial Chain

> ${chain.description}

This file expands \`${chainOrigin}/llms.txt\` with the Chain landing-page map, the related official Bitsocial Chain and BSO history docs, and the Bitsocial Chain proof-of-concept README.

Interpret roadmap status literally: the immutable BSO token is live on Ethereum, while Bitsocial Chain and later infrastructure remain proposed unless an official source explicitly marks them live.

## Hero

Source: ${chainOrigin}/

${chain.heroTitle}

${chain.heroSupporting}

## Landing page map

- [Bitsocial Chain home](${chainOrigin}/): ${chain.description}
${renderBulletList(chain.sections)}

## Related official docs

${renderBulletList(chainDocs)}

## Inline docs corpus

${renderFullDocsCorpus(chainDocs)}

## Proof of concept README

The first Bitsocial Chain artifact. It describes how the proposed chain derives state from Ethereum and what it does not prove yet.

${renderReadmeCorpus([proofOfConceptReadme])}
`);
}

function buildSiteLlms(docs, landing, apps) {
  return collapseBlankLines(`
# Bitsocial

> Bitsocial is an open-source peer-to-peer social network and app ecosystem. This site is the public entry point for the network overview, project directory, privacy notice, and documentation covering protocol notes, apps, anti-spam modules, infrastructure, and contributor workflows.

Use \`${siteOrigin}/\` for the public product overview and \`${docsOrigin}/\` for deeper technical documentation. Ignore \`/about\` if it appears in source code or local builds; that route exists in the web app but is currently development-only, not a public production surface.

## Main site

- [Home](${siteOrigin}/): High-level explanation of Bitsocial and why it is built around peer-to-peer social apps instead of a centralized platform.
- [Projects](${siteOrigin}/projects): Directory of Bitsocial clients, anti-spam modules, and operator tools.
- [Privacy](${siteOrigin}/privacy): Privacy notice for the about site, docs, analytics, and newsletter flows.
- [Bitsocial Chain](${chainOrigin}/): BSO token and proposed Ethereum L2 appchain landing page.

${renderLandingShortIndex(landing)}

## Apps and tools

${renderBulletList(apps)}

## Docs

- [Docs home](${docsOrigin}/): Entry point for protocol notes, roadmap material, app docs, and contributor playbooks.
- [Docs llms.txt](${docsOrigin}/llms.txt): Curated docs-specific index for LLMs.
- [Peer-to-Peer Protocol](${docsOrigin}/peer-to-peer-protocol/): Core explanation of the serverless social model and pubsub-based protocol.
- [Browser Peer-to-Peer](${docsOrigin}/browser-p2p/): How a Bitsocial web app runs a libp2p node in the browser tab, and the 2026 upstream changes that made it work on desktop and mobile.
- [Bitsocial Chain](${docsOrigin}/bitsocial-network/): Master-plan overview of the proposed Ethereum L2 appchain economic layer for Bitsocial apps.
- [Build your own client](${docsOrigin}/build-your-own-client/): Builder guide for shipping independent Bitsocial clients.
- [CLI](${docsOrigin}/developer-tools/cli/): Command-line documentation for the Bitsocial protocol tooling.
- [Bitsocial React Hooks](${hooksOrigin}/): Developer docs, API reference, and playground for building React clients with \`@bitsocial/bitsocial-react-hooks\`.
- [SpamBlocker](${docsOrigin}/anti-spam/spamblocker/): Technical documentation for the centralized risk-scoring anti-spam service.

## Optional

- [llms-full.txt](${siteOrigin}/llms-full.txt): Expanded inline corpus covering the public docs plus companion project READMEs.
- [Docs llms-full.txt](${docsOrigin}/llms-full.txt): Docs-scoped full inline corpus if only the documentation surface is needed.
- [Bitsocial Chain llms.txt](${chainOrigin}/llms.txt): Chain-specific routing index for BSO and the proposed L2 appchain.
- [Bitsocial React Hooks llms.txt](${hooksOrigin}/llms.txt): Hooks-specific routing index for coding agents building React clients.
- [Contributor playbooks](${docsOrigin}/agent-playbooks/): Public workflow docs for contributors and AI agents; useful for repo and process questions, but usually unnecessary for end-user product questions.
- [All public docs pages](${docsOrigin}/llms.txt): ${docs.length} curated public docs entries from the Bitsocial docs site.
`);
}

function buildDocsLlms(docs, landing) {
  return collapseBlankLines(`
# Bitsocial Docs

> Bitsocial Docs is the technical documentation surface for the Bitsocial protocol, roadmap, apps, anti-spam modules, infrastructure, and contributor workflows.

Use this file as the short routing index for \`${docsOrigin}/\`. Use \`${docsOrigin}/llms-full.txt\` when you want the full inline documentation corpus instead of the curated map.

${renderLandingShortIndex(landing, "Related landing page context")}

## Related public surfaces

- [Bitsocial home](${siteOrigin}/): Public network and ecosystem overview.
- [Bitsocial Chain](${chainOrigin}/): BSO token and proposed Ethereum L2 appchain landing page.
- [Bitsocial Chain llms.txt](${chainOrigin}/llms.txt): Chain-specific routing index.
- [Bitsocial React Hooks](${hooksOrigin}/): Developer docs, API reference, and playground for building React clients with \`@bitsocial/bitsocial-react-hooks\`.
- [Bitsocial React Hooks llms.txt](${hooksOrigin}/llms.txt): Hooks-specific routing index for coding agents building React clients.

${renderDocsSections(docs)}

## Optional

- [llms-full.txt](${docsOrigin}/llms-full.txt): Full inline markdown aggregation of the public Bitsocial docs plus companion project READMEs.
- [Main site llms.txt](${siteOrigin}/llms.txt): Site-wide entry point covering the public web surfaces outside the docs app.
- [Main site llms-full.txt](${siteOrigin}/llms-full.txt): Site-wide full corpus that includes the public docs and the app/project README appendix.
`);
}

function buildDocsLlmsFull(docs, readmes, landing) {
  return collapseBlankLines(`
# Bitsocial Docs

> Bitsocial Docs is the technical documentation surface for the Bitsocial protocol, roadmap, apps, anti-spam modules, infrastructure, and contributor workflows.

This file expands \`${docsOrigin}/llms.txt\` into a single inline corpus. It includes the public English docs source, key landing-page context, and companion project READMEs pulled from GitHub where available.

## How to use this file

Use this file when you want direct inline context instead of following per-page links.

The content is biased toward inference-time lookup, not formal API reference generation. Bitsocial's strongest public material today is protocol explanation, roadmap context, app notes, anti-spam design, and contributor workflow documentation.

${renderLandingShortIndex(landing, "Related landing page context")}

## Related public surfaces

- [Bitsocial home](${siteOrigin}/): Public network and ecosystem overview.
- [Bitsocial Chain](${chainOrigin}/): BSO token and proposed Ethereum L2 appchain landing page.
- [Bitsocial Chain llms.txt](${chainOrigin}/llms.txt): Chain-specific routing index.
- [Bitsocial React Hooks](${hooksOrigin}/): Developer docs, API reference, and playground for building React clients with \`@bitsocial/bitsocial-react-hooks\`.
- [Bitsocial React Hooks llms.txt](${hooksOrigin}/llms.txt): Hooks-specific routing index for coding agents building React clients.

${renderDocsSections(docs)}

${renderLandingFullCorpus(landing)}

## Full docs corpus

${renderFullDocsCorpus(docs)}

## Companion project READMEs

${renderReadmeCorpus(readmes)}
`);
}

function buildSiteLlmsFull(docs, readmes, landing, apps) {
  return collapseBlankLines(`
# Bitsocial

> Bitsocial is an open-source peer-to-peer social network and app ecosystem. Bitsocial.net is the public web surface for the network overview, project catalog, privacy notice, and technical documentation.

This file expands \`${siteOrigin}/llms.txt\` into a large inline corpus. It includes public-site routing notes, the full English docs corpus, and companion project READMEs for the main Bitsocial repos linked from the project directory.

## How to use this file

Use this file when you want a single context bundle for Bitsocial instead of following separate doc links.

Two interpretation notes matter:

- Bitsocial is not a centralized social platform. The core model is peer-to-peer publishing, key-controlled ownership, and app-level choice instead of one company-controlled backend.
- One route exists in the React app for development (\`/about\`) but is not part of the current public production site. Do not treat it as canonical public content.

## Public site surfaces

- [Home](${siteOrigin}/): Public overview of Bitsocial, its decentralized positioning, and the main paths for trying apps or reading docs.
- [Projects](${siteOrigin}/projects): Catalog page grouping public clients, anti-spam modules, and operator tools.
- [Privacy](${siteOrigin}/privacy): Privacy notice for the about site, docs, analytics, and newsletter handling.
- [Docs home](${docsOrigin}/): Technical docs covering protocol notes, roadmap material, app notes, infrastructure docs, and contributor playbooks.
- [Docs llms.txt](${docsOrigin}/llms.txt): Curated docs-specific routing index.
- [Docs llms-full.txt](${docsOrigin}/llms-full.txt): Docs-scoped full inline corpus.
- [Bitsocial Chain](${chainOrigin}/): BSO token and proposed Ethereum L2 appchain landing page.
- [Bitsocial Chain llms.txt](${chainOrigin}/llms.txt): Chain-specific routing index.
- [Bitsocial Chain llms-full.txt](${chainOrigin}/llms-full.txt): Chain-focused inline context.
- [Bitsocial React Hooks](${hooksOrigin}/): Developer docs, API reference, and playground for building React clients with \`@bitsocial/bitsocial-react-hooks\`.
- [Bitsocial React Hooks llms.txt](${hooksOrigin}/llms.txt): Hooks-specific routing index for coding agents building React clients.
- [Stats dashboard](${statsOrigin}/): Live network stats for 5chan and Seedit communities, peers, services, and client infrastructure.

${renderLandingShortIndex(landing)}

## Public apps and tools

${renderBulletList(apps)}

${renderLandingFullCorpus(landing)}

## Documentation map

${renderDocsSections(docs)}

## Full docs corpus

${renderFullDocsCorpus(docs)}

## Companion project READMEs

${renderReadmeCorpus(readmes)}
`);
}

async function writeOutput(outputPath, contents) {
  await writeFile(outputPath, `${redactSensitiveRuntimeExamples(contents)}\n`);
  log(`wrote ${path.relative(process.cwd(), outputPath)}`);
}

async function main() {
  if (!existsSync(aboutPublicDir)) {
    throw new Error(`missing expected directory: ${path.relative(repoRoot, aboutPublicDir)}`);
  }

  const missingSiblings = [
    [docsStaticDir, "the bitsocial-docs checkout", "BITSOCIAL_DOCS_DIR"],
    [chainIndexPath, "the bitsocial-chain site", "BITSOCIAL_CHAIN_SITE_DIR"],
    [chainPublicDir, "the bitsocial-chain site", "BITSOCIAL_CHAIN_SITE_DIR"],
  ].filter(([required]) => !existsSync(required));
  if (missingSiblings.length > 0) {
    for (const [required, name, variable] of missingSiblings) {
      console.log(`[llms] skipped: ${name} is missing (${required} not found; set ${variable})`);
    }
    console.log("[llms] the llms files need the docs and Chain sources; nothing was written");
    return;
  }

  if (!existsSync(aboutEnglishTranslationsPath)) {
    throw new Error(
      `missing expected file: ${path.relative(repoRoot, aboutEnglishTranslationsPath)}`,
    );
  }

  const aboutTranslations = await readAboutTranslations();
  const appsData = await readFile(appsDataPath, "utf8");
  const apps = parseAppsFromAppsData(appsData, aboutTranslations);
  const landing = buildLandingData(aboutTranslations);
  const chain = await readChainLandingData();
  const docs = (await collectDocs()).sort((left, right) =>
    left.sortKey.localeCompare(right.sortKey),
  );
  const readmes = await collectRepoReadmes(apps);
  const chainProofOfConceptReadme = await readRepoReadme(chainProofOfConceptRepo);

  await writeOutput(path.join(aboutPublicDir, "llms.txt"), buildSiteLlms(docs, landing, apps));
  await writeOutput(
    path.join(aboutPublicDir, "llms-full.txt"),
    buildSiteLlmsFull(docs, readmes, landing, apps),
  );
  await writeOutput(path.join(chainPublicDir, "llms.txt"), buildChainLlms(chain));
  await writeOutput(
    path.join(chainPublicDir, "llms-full.txt"),
    buildChainLlmsFull(chain, docs, chainProofOfConceptReadme),
  );
  await writeOutput(path.join(docsStaticDir, "llms.txt"), buildDocsLlms(docs, landing));
  await writeOutput(
    path.join(docsStaticDir, "llms-full.txt"),
    buildDocsLlmsFull(docs, readmes, landing),
  );
}

main().catch((error) => {
  const detail = error instanceof Error ? error.stack || error.message : String(error);
  console.error(detail);
  process.exitCode = 1;
});
