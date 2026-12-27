# SEO Validation & Implementation Playbook

A hands-on checklist with tools & techniques to **validate and apply** the proposed SEO changes for your SkillHunt guide:

> **Target page**: *How to Run LLMs Locally with Ollama (Step-by-Step Guide)*

---

## 0) Snapshot & Baseline (before any change)

* **Record current metrics**

  * Google Search Console (GSC) → *Performance* → filter by page → export **last 28 days** (queries, clicks, impressions, CTR, position).
  * Google Analytics (GA4) → *Reports → Engagement → Pages and screens* → export pageviews, users, avg. engagement time.
  * A rank snapshot using a lightweight tracker (e.g., *Nozzle Free SERP Checker* or manual in incognito + `pws=0` URL param). Save the top-10 SERP titles/URLs.
* **Crawl the page** with Screaming Frog/Sitebulb and save the report (HTML title, meta description, H1-H6, canonical, status code, word count, images/alt, links).
* **Performance baseline** with Lighthouse/PageSpeed Insights and store JSON or screenshots.

---

## 1) Title Tag (✅ already good)

**Goal**: Match exact keyword and be ≤ 60–65 chars (pixel width check).

**How to validate**

* Browser DevTools → Elements → `<title>`.
* Screaming Frog → *Page Titles* tab → check **Length** & **Pixel Width**.
* SERP pixel test: **Portent SERP Preview Tool** or **Mangools SERP Simulator**.

**What to apply**

```html
<title>How to Run LLMs Locally with Ollama (Step-by-Step Guide)</title>
```

---

## 2) Meta Description (\~150 chars)

**Goal**: Compelling summary \~140–160 chars, contains primary keyword once, unique.

**How to validate**

* DevTools → `<meta name="description">`.
* Screaming Frog → *Meta Description* tab (length & duplicates).

**What to apply**

```html
<meta name="description" content="Learn how to run LLMs locally using Ollama. Step-by-step guide with setup, tips, and troubleshooting for developers.">
```

---

## 3) URL Slug & Redirects

**Slug**: `https://skillhunt.com/guides/run-llms-locally-ollama`

**How to validate**

* `curl -I https://skillhunt.com/guides/run-llms-locally-ollama` → expect **200** and correct canonical.
* Ensure **only one canonical URL** is indexable (no duplicates with/without trailing slash, http→https, uppercase/lowercase).

**If changing from an old slug** → add permanent redirects:

* **NGINX**

```nginx
rewrite ^/guides/old-ollama-article$ /guides/run-llms-locally-ollama permanent;
```

* **Next.js** (`next.config.js`)

```js
async redirects() {
  return [
    {
      source: '/guides/old-ollama-article',
      destination: '/guides/run-llms-locally-ollama',
      permanent: true,
    },
  ];
}
```

---

## 4) Headings (H1, H2, H3)

**Spec**

* **H1**: page title (one per page)
* **H2**: `What is Ollama?`, `Install Ollama`, `Run Your First Model`, `Troubleshooting`
* **H3**: child steps (e.g., `brew install`, `verify`, `run llama2`)

**How to validate**

* DevTools Accessibility pane or Screaming Frog → *H1*, *H2*, *H3* exports.
* Ensure **no empty headings** and a **logical hierarchy** (H2s don’t skip beneath H1; H3s nest under the right H2).

**What to apply (HTML skeleton)**

```html
<h1>How to Run LLMs Locally with Ollama (Step-by-Step Guide)</h1>
<h2>What is Ollama?</h2>
<h2>Install Ollama</h2>
  <h3>Install with Homebrew</h3>
  <h3>Verify Installation</h3>
<h2>Run Your First Model</h2>
  <h3>Run llama2</h3>
  <h3>Basic Prompts</h3>
<h2>Troubleshooting</h2>
```

---

## 5) Images (filenames + alt text)

**Spec**: 2–3 screenshots with descriptive filenames and keyword-rich, human alt text.

**Filenames**

* `ollama-local-setup-terminal.png`
* `ollama-run-llama2-first-inference.png`
* `ollama-model-list-and-pull.png`

**Alt text pattern**

* `alt="Run LLM locally with Ollama installation example"`
* `alt="Run llama2 with Ollama on macOS terminal"`

**How to validate**

* Screaming Frog → *Images* → check **Alt Text** completeness.
* Lighthouse → *Accessibility* → **Image elements have `[alt]` attributes**.

**What to apply (example)**

```html
<img src="/images/ollama-local-setup-terminal.png" alt="Run LLM locally with Ollama installation example" loading="lazy" width="1200" height="675" />
```

> Tip: Export screenshots at **1200×675 (16:9)** or **1280×720**, compress with *Squoosh*/*ImageOptim*, and serve **WebP/AVIF** with a PNG fallback if possible.

---

## 6) Internal Links

**Spec**: Add at least 2–3 **contextual** links to relevant SkillHunt guides (e.g., *What is an LLM?*, *Build Your First AI Agent*).

**How to validate**

* Crawl → *Inlinks/Outlinks* report.
* Check anchor diversity and position (intro body > footer/nav).

**What to apply (example)**

```md
See: [What is an LLM?](/guides/what-is-an-llm) and [Build Your First AI Agent](/guides/first-ai-agent).
```

---

## 7) External Links (authority)

**Spec**: Link to **Ollama docs** and possibly model pages (Llama 2/Mistral).

**How to validate**

* Ensure external links open normally; optionally add `rel` attributes.

**What to apply (HTML)**

```html
<a href="https://github.com/ollama/ollama" rel="noopener">Ollama Docs</a>
```

---

## 8) Structured Data (Article)

**Goal**: Help Google understand the page and enable rich results.

**How to validate**

* **Rich Results Test** / **Schema.org validator**.

**What to apply (JSON-LD)**

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "headline": "How to Run LLMs Locally with Ollama (Step-by-Step Guide)",
  "description": "Learn how to run LLMs locally using Ollama. Step-by-step guide with setup, tips, and troubleshooting for developers.",
  "author": {"@type": "Person", "name": "Prasath Basavaraj"},
  "datePublished": "2025-09-01",
  "dateModified": "2025-09-01",
  "mainEntityOfPage": {"@type": "WebPage", "@id": "https://skillhunt.com/guides/run-llms-locally-ollama"}
}
</script>
```

---

## 9) Canonical, Open Graph, Twitter Cards

**Canonical**

```html
<link rel="canonical" href="https://skillhunt.com/guides/run-llms-locally-ollama" />
```

**Open Graph**

```html
<meta property="og:type" content="article"/>
<meta property="og:title" content="How to Run LLMs Locally with Ollama (Step-by-Step Guide)"/>
<meta property="og:description" content="Learn how to run LLMs locally using Ollama. Step-by-step guide with setup, tips, and troubleshooting for developers."/>
<meta property="og:url" content="https://skillhunt.com/guides/run-llms-locally-ollama"/>
<meta property="og:image" content="https://skillhunt.com/images/ollama-local-setup-terminal.png"/>
```

**Twitter**

```html
<meta name="twitter:card" content="summary_large_image"/>
<meta name="twitter:title" content="How to Run LLMs Locally with Ollama (Step-by-Step Guide)"/>
<meta name="twitter:description" content="Learn how to run LLMs locally using Ollama."/>
<meta name="twitter:image" content="https://skillhunt.com/images/ollama-local-setup-terminal.png"/>
```

---

## 10) Technical SEO Quick Wins

* Ensure **200 OK** status and **noindex** is **not** set:

```bash
curl -I https://skillhunt.com/guides/run-llms-locally-ollama
# Check: HTTP/2 200, no X-Robots-Tag: noindex
```

* Add page to **XML sitemap** and submit in GSC:

```xml
<url>
  <loc>https://skillhunt.com/guides/run-llms-locally-ollama</loc>
  <changefreq>weekly</changefreq>
  <priority>0.8</priority>
</url>
```

* Verify **robots.txt** doesn’t block the path.
* **Lazy-load** images (`loading="lazy"`) and provide width/height.
* Use **preconnect** for critical CDNs to speed up FCP:

```html
<link rel="preconnect" href="https://fonts.googleapis.com" crossorigin>
```

---

## 11) Content Quality Checks (E-E-A-T hints)

* Add a short **author bio** with credentials and a link to your GitHub/Medium.
* Include **date updated** near the title.
* Add **FAQs** (2–4 Q\&A) at the end and mark them up with FAQPage schema if relevant.
* Provide **code blocks** and **screenshots** for each key step.

---

## 12) Accessibility & Readability

* Headings in logical order; no skipped levels.
* All images have descriptive `alt`.
* Contrast check (e.g., with **axe DevTools**).
* Short paragraphs; use bullets and step lists.

---

## 13) Deployment Checklist

* [ ] Title & meta description in `<head>`
* [ ] Canonical URL
* [ ] OG/Twitter tags with absolute image URL
* [ ] Structured data (Article/TechArticle)
* [ ] H1/H2/H3 hierarchy
* [ ] 2–3 optimized images with alt text
* [ ] Internal links to related guides
* [ ] External link to Ollama docs
* [ ] Added to XML sitemap
* [ ] 301 redirect from any old slug
* [ ] Performance pass (Lighthouse ≥ 90 for Performance & SEO)

---

## 14) Validation Tools (quick links)

* **Crawling**: Screaming Frog, Sitebulb
* **On-page**: Lighthouse (Chrome DevTools → *Lighthouse*), WebPageTest
* **Rich Results**: Google Rich Results Test, Schema.org Validator
* **SERP preview**: Portent/Mangools SERP Simulators
* **Robots & headers**: `curl -I`, httpstatus.io
* **Image**: Squoosh, ImageOptim; AVIF/WebP encoders

*(You can keep these as bookmarks in a QA folder.)*

---

## 15) Post-Launch Measurement Plan

* **Annotate** the change date in GA4 and GSC (use notes/annotations).
* **7/14/28 day checks**:

  * Queries driving impressions for variations of `run llms locally`, `ollama tutorial`, `run llama2 local`.
  * CTR changes by query.
  * Average position and coverage in *Indexing → Pages* (ensure *Indexed*).
* **If performance stalls** after 4–6 weeks:

  * Expand FAQs; add a small comparison table (Ollama vs LM Studio vs llama.cpp CLI).
  * Earn an external link (GitHub README *“Read the full guide”* link).

---

## 16) Optional Enhancements

* **Table of contents** with anchor links for jump navigation (improves UX & sitelinks chances).
* **Code copy buttons** for terminal blocks.
* **Estimated read time** (use \~200–250 wpm heuristic).
* **Glossary**: LLM, GGUF, VRAM, quantization, model pulling.

---

## 17) Fast QA Script (local/Dev)

Use this quick checklist after each deploy:

```bash
# 1) Status & canonical
curl -I https://skillhunt.com/guides/run-llms-locally-ollama

# 2) Fetch raw HTML and grep for tags
curl -s https://skillhunt.com/guides/run-llms-locally-ollama | \
  grep -E "<title|meta name=\"description\"|rel=\"canonical\"|application/ld\+json|og:|twitter:"

# 3) Check headings quickly (rough)
curl -s https://skillhunt.com/guides/run-llms-locally-ollama | \
  sed -n 's/.*\(<h[1-6][^>]*>[^<]*<\/h[1-6]>\).*/\1/p'
```

---

### Final Notes

* Keep the **keyword use natural** (1× in title, 1× in H1, early in intro, and scattered where relevant).
* Prioritize **helpful content**: cover installation pitfalls, OS differences, GPU/CPU notes, and how to verify a successful run.
* Re-crawl the site after publishing to ensure **internal link discovery** and **no orphan pages**.
