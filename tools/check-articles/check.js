// The rules an article has to meet. See "Article checks" in the README.
import { existsSync } from "node:fs";
import path from "node:path";
import { Marked } from "marked"; // same version as skillhunt-web, so we see what the site shows
import { parse as parseYaml } from "yaml";

export const SITE = "https://skillhunt.codrixtech.com";
const RAW_IMAGES =
  "https://raw.githubusercontent.com/CodrixWorkspace/KnowledgeBase/main/";

const TITLE_MAX = 65;
const DESCRIPTION_MIN = 50;
const DESCRIPTION_MAX = 160;
const WORDS_MIN = 200;
const LEVELS = ["beginner", "intermediate", "advanced"];

const PLACEHOLDERS = [
  /\bTBD\b/,
  /\bFIXME\b/,
  /\bTODO\s*:|\(\s*TODO\b|^\s*TODO\s*$/, // "a TODO app" is fine
  /\blorem ipsum\b/i,
  /^\W*(coming soon|work in progress|to be (added|written|completed|continued))\W*$/i,
  /\b(insert|add|paste) [\w ]{0,30}\bhere\b\s*[\])>]/i,
];

const marked = new Marked();

/**
 * Check one article without using the network.
 *
 * Returns problems ({ key, message, line, always }) and the web links still to
 * be fetched ({ url, line }). `key` identifies a problem across two versions of
 * an article. `always` marks one that fails even if it was there before.
 */
export function checkArticle(source, { root }) {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const problems = [];
  const webLinks = [];
  const add = (key, message, line = 1, always = false) =>
    problems.push({ key, message, line, always });

  const linkSyntax = (written, line) =>
    add(
      `link-syntax:${written}`,
      "A link is written incorrectly, so readers see its brackets. Use [text](https://address).",
      line
    );

  checkDetails(text, add);

  const tokens = marked.lexer(text);
  const lines = topLevelLines(tokens);

  let words = 0;
  const mainHeadings = [];
  const anchors = new Set();
  const links = [];

  tokens.forEach((top, index) => {
    const line = lines[index];
    marked.walkTokens([top], (token) => {
      if (token.type === "heading" && token.depth === 1) {
        mainHeadings.push(line);
      } else if (token.type === "link" || token.type === "image") {
        links.push({ href: token.href, line });
      } else if (token.type === "html") {
        const html = token.text.replace(/<!--[\s\S]*?-->/g, "");
        for (const _ of html.matchAll(/<h1[\s>]/gi)) mainHeadings.push(line);
        for (const [, , id] of html.matchAll(/\s(id|name)=["']([^"']+)["']/gi))
          anchors.add(id);
        for (const [, href] of html.matchAll(
          /<(?:a|img)\s[^>]*?\b(?:href|src)=["']([^"']*)["']/gi
        ))
          links.push({ href, line });
      } else if (token.type === "text" && !token.tokens) {
        words += token.text.split(/\s+/).filter(Boolean).length;
        if (token.text.includes("](")) linkSyntax(token.text, line);
        const match = PLACEHOLDERS.map((p) => token.text.match(p)).find(Boolean);
        if (match)
          add(
            "placeholder",
            `Placeholder text "${match[0].trim()}" is still in the article.`,
            line,
            true
          );
      }
    });
  });

  if (mainHeadings.length === 0)
    add("main-heading", 'There is no main heading. Add one line that starts with "# ".');
  else if (mainHeadings.length > 1)
    add(
      "main-heading",
      `There are ${mainHeadings.length} main headings. Keep one "# " heading and use "## " for the rest.`,
      mainHeadings[1]
    );

  checkEmptySections(tokens, lines, add);

  if (words < WORDS_MIN)
    add(
      "length",
      `The article has only ${words} words outside code, so it looks unfinished. The minimum is ${WORDS_MIN}.`
    );

  const seen = new Set();
  for (const { href, line } of links) {
    if (seen.has(href)) continue;
    // [https://a.dev](oops https://a.dev) becomes a link to "https://a.dev]"
    if (href.endsWith("]")) {
      linkSyntax(href, line);
      continue;
    }
    seen.add(href);
    const url = checkLink(href, line, { root, anchors, add });
    if (url) webLinks.push({ url, href, line });
  }

  return { problems, webLinks };
}

function checkDetails(text, add) {
  if (/^\s*---\n/.test(text)) {
    add(
      "details",
      "The article details are between --- lines, which the site shows as text. Put them between <!-- and --> instead."
    );
    return;
  }
  const block = text.match(/^\s*<!--\n([\s\S]*?)\n-->/);
  if (!block) {
    add(
      "details",
      "The article details are missing. Start the file with a <!-- --> block that has title, description, topic and tags."
    );
    return;
  }

  let details;
  try {
    details = parseYaml(block[1]);
  } catch (error) {
    add("details", `The article details can't be read: ${error.message.split("\n")[0]} If a value contains a colon, put it in quotes.`);
    return;
  }
  if (!details || typeof details !== "object" || Array.isArray(details)) {
    add("details", 'The article details must be lines such as "title: My guide".');
    return;
  }

  const filled = (value) => typeof value === "string" && value.trim() !== "";
  const isPlaceholder = (value) => PLACEHOLDERS.some((p) => p.test(value));

  for (const field of ["title", "description", "topic"]) {
    const value = details[field];
    if (!filled(value)) add(`details:${field}`, `The ${field} is missing from the article details.`);
    else if (isPlaceholder(value))
      add(`details:${field}`, `The ${field} is still a placeholder.`, 1, true);
  }
  if (filled(details.title) && details.title.length > TITLE_MAX)
    add(
      "details:title",
      `The title has ${details.title.length} characters. The most is ${TITLE_MAX}, so search results don't cut it.`
    );
  if (filled(details.description)) {
    const { length } = details.description;
    if (length < DESCRIPTION_MIN || length > DESCRIPTION_MAX)
      add(
        "details:description",
        `The description has ${length} characters. Use ${DESCRIPTION_MIN} to ${DESCRIPTION_MAX}.`
      );
  }
  const { tags, level, date } = details;
  if (!Array.isArray(tags) || tags.length === 0 || !tags.every(filled))
    add("details:tags", 'The tags are missing or not a list. Write them as "tags: [java, spring boot]".');

  // Optional until the catalogue file needs them, but never wrong.
  if (level !== undefined && !LEVELS.includes(level))
    add("details:level", `The level must be one of: ${LEVELS.join(", ")}.`);
  if (date !== undefined && !isDate(date))
    add("details:date", 'The date must be a real date, written like "date: 2027-01-05".');
}

function isDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkEmptySections(tokens, lines, add) {
  const content = tokens
    .map((token, index) => ({ token, line: lines[index] }))
    .filter(
      ({ token }) =>
        !["space", "hr"].includes(token.type) &&
        !(token.type === "html" && /^\s*(<!--[\s\S]*?-->\s*)*$/.test(token.text))
    );
  content.forEach(({ token, line }, index) => {
    if (token.type !== "heading") return;
    const next = content[index + 1]?.token;
    if (!next || (next.type === "heading" && next.depth <= token.depth))
      add(`empty:${token.text}`, `The section "${token.text}" is empty.`, line);
  });
}

/** Checks what can be known from the repository; returns a URL if it must be fetched. */
function checkLink(href, line, { root, anchors, add }) {
  const bad = (message) => add(`link:${href}`, message, line);

  if (!href || href === "#") return void bad("A link has no address.");
  if (/^(mailto|tel):/i.test(href)) return;
  if (href.startsWith("#")) {
    if (!anchors.has(decode(href.slice(1))))
      bad(`The link ${href} goes nowhere: the site gives headings no anchors, so add <a id="${href.slice(1)}"></a> at the target.`);
    return;
  }
  if (!/^(https?:)?\/\//i.test(href) && !href.startsWith("/"))
    return void bad(
      `The address ${href} only works inside the repository. Use the full https:// address.`
    );

  let url;
  try {
    url = new URL(href, SITE);
  } catch {
    return void bad(`The address ${href} is not valid.`);
  }

  // A reader's own machine, as in "open http://localhost:8080".
  if (/^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])$/.test(url.hostname)) return;

  // Files from this repository may be new in the same pull request, so look on disk.
  if (url.href.startsWith(RAW_IMAGES)) {
    const file = decode(url.pathname.split("/main/").slice(1).join("/main/"));
    if (!existsSync(path.join(root, file))) bad(`${file} is not in the repository.`);
    return;
  }
  if (url.origin === SITE && url.pathname === "/guide/view") {
    const file = url.searchParams.get("src") ?? "";
    if (!file || !existsSync(path.join(root, "articles", file)))
      return void bad(`The guide link points to "${file}", which is not in articles/.`);
  }
  url.hash = "";
  return url.href;
}

function decode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function topLevelLines(tokens) {
  let line = 1;
  return tokens.map((token) => {
    const start = line;
    line += token.raw.split("\n").length - 1;
    return start;
  });
}

/**
 * Fetch a link. Only an answer that proves the page is gone is "broken". Sites
 * often refuse or slow down automated requests, so the rest is "unsure".
 */
export async function checkUrl(url, { fetch = globalThis.fetch, timeout = 10_000 } = {}) {
  let reason;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(timeout),
        headers: { "user-agent": "Mozilla/5.0 (compatible; link-check)", accept: "*/*" },
      });
      await response.body?.cancel();
      if (response.ok) return { state: "ok" };
      reason = `it answered ${response.status}`;
      if ([404, 410].includes(response.status)) return { state: "broken", reason };
      if (response.status < 500) return { state: "unsure", reason };
    } catch (error) {
      if (error.name === "TimeoutError")
        return { state: "unsure", reason: "it took too long to answer" };
      const code = error.cause?.code;
      reason = `it could not be reached (${code ?? error.message})`;
      if (code === "ENOTFOUND")
        return { state: "broken", reason: "the site does not exist" };
    }
  }
  return { state: "unsure", reason };
}
