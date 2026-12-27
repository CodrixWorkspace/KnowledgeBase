import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { marked } from "marked";
import { checkArticle, checkUrl } from "./check.js";

const root = mkdtempSync(path.join(tmpdir(), "articles-"));
mkdirSync(path.join(root, "articles/images"), { recursive: true });
writeFileSync(path.join(root, "articles/other.md"), "# Other");
writeFileSync(path.join(root, "articles/images/a.png"), "");

const DETAILS = `<!--
title: "Mastering Records: A Guide"
description: Learn how Java records cut boilerplate, with examples you can copy and run today.
topic: Java
tags: [java, records]
-->
`;
const PROSE = "Records keep small data classes short and easy to read. ".repeat(25);
const article = ({ details = DETAILS, heading = "# Records", body = "" } = {}) =>
  `${details}\n${heading}\n\n${PROSE}\n\n${body}\n`;
const keys = (source) => checkArticle(source, { root }).problems.map((p) => p.key);

test("a finished article passes", () => {
  assert.deepEqual(keys(article()), []);
  assert.deepEqual(keys(article().replace(/\n/g, "\r\n")), []);
});

test("the site hides the details block", () => {
  assert.doesNotMatch(marked(article()).replace(/<!--[\s\S]*?-->/g, ""), /topic|boilerplate/);
});

test("details must be present, complete and hidden", () => {
  assert.deepEqual(keys(article({ details: "" })), ["details"]);
  assert.deepEqual(keys(article({ details: "---\ntitle: x\n---\n" })).slice(0, 1), ["details"]);
  assert.deepEqual(keys(article({ details: "<!--\ntitle: A: B\n-->\n" })), ["details"]);
  for (const field of ["title", "description", "topic", "tags"])
    assert.deepEqual(
      keys(article({ details: DETAILS.replace(new RegExp(`^${field}:.*\n`, "m"), "") })),
      [`details:${field}`]
    );
  assert.deepEqual(keys(article({ details: DETAILS.replace("[java, records]", "[]") })), ["details:tags"]);
  assert.deepEqual(keys(article({ details: DETAILS.replace("topic: Java", "topic: TBD") })), ["details:topic"]);
  assert.deepEqual(
    keys(article({ details: DETAILS.replace("topic", "level: expert\ndate: 2027-02-30\ntopic") })),
    ["details:level", "details:date"]
  );
});

test("there is exactly one main heading, ignoring code", () => {
  assert.deepEqual(keys(article({ heading: "" })), ["main-heading"]);
  assert.deepEqual(keys(article({ body: "# Second\n\nText" })), ["main-heading"]);
  assert.deepEqual(keys(article({ body: "<h1>Second</h1>" })), ["main-heading"]);
  assert.deepEqual(keys(article({ body: "```bash\n# comment\n```" })), []);
});

test("placeholders and unfinished sections fail", () => {
  for (const body of ["Install it (TBD)", "TODO: explain", "Coming soon...", "- [ ] FIXME", "[add link here]"])
    assert.deepEqual(keys(article({ body })), ["placeholder"], body);
  for (const body of ["Build a TODO app.", "Java 27 is coming soon to SDKMAN.", "`TBD`"])
    assert.deepEqual(keys(article({ body })), [], body);
  assert.deepEqual(keys(article({ body: "## Add a test" })), ["empty:Add a test"]);
  assert.deepEqual(keys(article({ body: "## Steps\n\n### One\n\nText" })), []);
  assert.deepEqual(keys(`${DETAILS}\n# Records\n\nShort.`), ["length"]);
});

test("links that can't work on the site fail without a request", () => {
  const raw = "https://raw.githubusercontent.com/CodrixWorkspace/KnowledgeBase/main/articles/images";
  const view = "https://skillhunt.codrixtech.com/guide/view?id=1&src=";
  for (const url of ["other.md", "images/a.png", "#nowhere", `${raw}/b.png`, `${view}gone.md`])
    assert.deepEqual(keys(article({ body: `[x](${url})` })), [`link:${url}`]);
  for (const url of ["http://localhost:8080/api", `${raw}/a.png`, `${view}other.md`, "mailto:a@b.co"])
    assert.deepEqual(keys(article({ body: `[x](${url})` })), []);
  assert.deepEqual(keys(article({ body: '[x](#here)\n\n<a id="here"></a>' })), []);
  for (const text of ["x", "http://localhost:8080/api"])
    assert.match(keys(article({ body: `[${text}](Open: http://localhost:8080)` }))[0], /^link-syntax/);
});

test("web links are listed once, for fetching", () => {
  const body = "[a](https://a.dev/x) [b](https://a.dev/x) [c](/guides/one) `[d](https://d.dev)`";
  assert.deepEqual(
    checkArticle(article({ body }), { root }).webLinks.map((l) => l.url),
    ["https://a.dev/x", "https://skillhunt.codrixtech.com/guides/one"]
  );
});

test("only proof that a page is gone counts as broken", async () => {
  const answer = (status) => async () => new Response(null, { status });
  const fail = (error) => async () => { throw error; };
  const state = async (fetch) => (await checkUrl("https://a.dev", { fetch })).state;
  assert.equal(await state(answer(200)), "ok");
  assert.equal(await state(answer(404)), "broken");
  assert.equal(await state(answer(403)), "unsure");
  assert.equal(await state(answer(500)), "unsure");
  assert.equal(await state(fail(new TypeError("fetch failed", { cause: { code: "ENOTFOUND" } }))), "broken");
  assert.equal(await state(fail(new DOMException("slow", "TimeoutError"))), "unsure");
});
