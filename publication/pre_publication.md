# ✅ Pre-Publication SEO Checklist

## 1. Technical Setup

- Title tag: Confirm exact keyword, ≤ 60–65 chars.
- Meta description: ~150 chars, includes keyword once, unique.
- Canonical tag: Present, pointing to the final URL.
- Robots: robots.txt allows crawling; page not marked noindex.
- Clean URL slug: skillhunt.com/guides/run-llms-locally-ollama.

## 2. Content & Structure

- H1: Matches page title.
- H2/H3 hierarchy: Flows logically, no skipped levels.
- Internal links: Add at least one link to another SkillHunt guide.
- External links: Include one authoritative reference (Ollama docs).
- Readability: Short paragraphs, bullets, and code blocks.

## 3. Media

- Images:
  - Filenames descriptive (ollama-local-setup-terminal.png).
  - Alt text keyword-rich and human-friendly.
  - Compressed (WebP/AVIF if possible).
- Lazy loading enabled (loading="lazy").

## 4. Performance & Accessibility

- Run Lighthouse locally: SEO ≥ 90, Performance ≥ 90.
- Alt text check: All images have alt attributes.
- Contrast check: Use axe DevTools or Lighthouse accessibility report.

## 5. Structured Data & Social

- JSON-LD Article schema embedded (TechArticle/Article).
- Open Graph tags for title, description, image.
- Twitter card set (summary_large_image).

## 6. Baseline Capture (Pre-Go Live)

- Save the raw HTML of the draft page.
- Screenshot the Lighthouse report (Performance + SEO).
- Export Screaming Frog crawl of the draft URL (if accessible).