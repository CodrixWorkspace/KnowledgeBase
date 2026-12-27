// Usage:
//   node cli.js                      check every article
//   node cli.js articles/my_guide.md check these articles
//   node cli.js --base <commit>      check the articles changed since <commit>
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { checkArticle, checkUrl } from "./check.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const git = (...args) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });

const { values, positionals } = parseArgs({
  options: { base: { type: "string" } },
  allowPositionals: true,
});

const articles = values.base ? changedArticles(values.base) : namedArticles(positionals);
if (articles.length === 0) {
  console.log("No articles changed, so there is nothing to check.");
  process.exit(0);
}

const fetched = new Map();
const fetchOnce = (url) => {
  if (!fetched.has(url)) fetched.set(url, checkUrl(url));
  return fetched.get(url);
};

const results = await Promise.all(
  articles.map(async ({ file, before }) => {
    const { problems, webLinks } = checkArticle(readFileSync(path.join(root, file), "utf8"), { root });
    const old = before === undefined ? undefined : checkArticle(before, { root });
    const known = new Set(old?.problems.map((p) => p.key));
    const knownLinks = new Set(old?.webLinks.map((l) => l.url));

    const found = problems.map((p) => ({ ...p, fails: p.always || !known.has(p.key) }));
    await Promise.all(
      webLinks.map(async ({ url, href, line }) => {
        const { state, reason } = await fetchOnce(url);
        if (state === "broken")
          found.push({ line, message: `The link ${href} is broken: ${reason}.`, fails: !knownLinks.has(url) });
        else if (state === "unsure")
          found.push({ line, message: `Check the link ${href} by hand: ${reason}.`, fails: false });
      })
    );
    return { file, found: found.sort((a, b) => a.line - b.line) };
  })
);

let failed = 0;
for (const { file, found } of results) {
  const fails = found.some((p) => p.fails);
  if (fails) failed++;
  console.log(`${fails ? "FAIL" : "ok  "} ${file}`);
  for (const { message, line, fails } of found) report(file, line, message, fails);
}
console.log(`\n${results.length} checked, ${failed} failed.`);
process.exitCode = failed ? 1 : 0;

function report(file, line, message, fails) {
  if (process.env.GITHUB_ACTIONS) {
    const escape = (s) => s.replace(/%/g, "%25").replace(/\r/g, "%0D").replace(/\n/g, "%0A");
    const property = (s) => escape(s).replace(/:/g, "%3A").replace(/,/g, "%2C");
    console.log(
      `::${fails ? "error" : "warning"} file=${property(file)},line=${line}::${escape(message)}`
    );
  } else {
    console.log(`     ${fails ? "error  " : "warning"} line ${line}: ${message}`);
  }
}

function changedArticles(base) {
  // -z: status NUL path NUL, with a second path for a rename
  const parts = git(
    "diff", "-z", "--name-status", "--find-renames", "--diff-filter=AMR", base, "HEAD", "--", "articles"
  ).split("\0");
  const changed = [];
  while (parts.length > 1) {
    const status = parts.shift();
    const from = parts.shift();
    const file = status.startsWith("R") ? parts.shift() : from;
    if (!file.endsWith(".md")) continue;
    const existed = !status.startsWith("A") && from.endsWith(".md");
    changed.push({ file, before: existed ? git("show", `${base}:${from}`) : undefined });
  }
  return changed;
}

function namedArticles(names) {
  if (names.length === 0)
    return readdirSync(path.join(root, "articles"), { recursive: true })
      .filter((name) => name.endsWith(".md"))
      .sort()
      .map((name) => ({ file: path.join("articles", name) }));
  // npm runs scripts from the package folder, so also resolve from where the user is
  return names.map((name) => {
    const here = path.resolve(process.env.INIT_CWD ?? process.cwd(), name);
    const full = existsSync(here) ? here : path.join(root, name);
    return { file: path.relative(root, full) };
  });
}
