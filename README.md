# Byte

The website for **Byte** (نشریه‌ی علمی فرهنگی بایت) — the scientific and cultural
magazine of the Computer Engineering department at Sharif University of
Technology.

This is a **statically exported** Next.js app. It replaces the previous
Docusaurus site while preserving every published URL. There is no server
runtime: the build produces a directory of HTML/CSS/JS that any static host can
serve.

Live site: [byte-mag.ir](https://byte-mag.ir)

---

## Principles

These constraints drive the architecture. Do not fight them.

| Constraint                        | Implication                                                                                                    |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| Fully static (`output: "export"`) | No API routes, no ISR, no request-time data fetching                                                           |
| Build-time content graph          | Counts, relations, search index, and OG images are computed in `prebuild` / module init — never in the browser |
| Persian-first, RTL                | `lang="fa" dir="rtl"`; use logical CSS (`ms`/`me`/`ps`/`pe`); isolate Latin/code with `dir="ltr"`              |
| Legacy URLs stay exact            | New routes are additive only; inbound links must not break                                                     |

---

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript (strict)
- **Tailwind CSS v4** + shadcn (`base-lyra`, RTL)
- **MDX** via `next-mdx-remote-client`, frontmatter via `gray-matter` + **Zod**
- **Shiki** (`rehype-pretty-code`) for code, **KaTeX** for math, **Mermaid** (lazy)
- **Vitest** for pure logic; **pnpm** as the package manager

---

## Quick start

```bash
pnpm install
pnpm dev          # http://localhost:3000
```

```bash
pnpm build        # runs prebuild, then writes ./out
```

`prebuild` syncs co-located content assets into `public/`, builds the client
search index, and regenerates Open Graph images.

### Scripts

| Script                | What it does                                           |
| --------------------- | ------------------------------------------------------ |
| `pnpm dev`            | Dev server                                             |
| `pnpm build`          | Static export → `out/`                                 |
| `pnpm test`           | Vitest                                                 |
| `pnpm typecheck`      | `tsc --noEmit`                                         |
| `pnpm lint`           | ESLint                                                 |
| `pnpm prettier`       | Format the repo (`*.mdx` is ignored)                   |
| `pnpm prettier:check` | Prettier check only                                    |
| `pnpm sync:assets`    | Copy content images into `public/` (auto on dev/build) |
| `pnpm generate:og`    | Regenerate OG images                                   |

### Environment

| Variable                   | Default                                          | Purpose                                                                                     |
| -------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_PDF_BASE_URL` | `https://byte-mag.s3.ir-thr-at1.arvanstorage.ir` | CDN base for issue / codenameh PDFs                                                         |
| `NEXT_PUBLIC_BASE_PATH`    | _(empty)_                                        | Only if the site is hosted under a subpath (not needed for `byte-mag.ir` / org `github.io`) |

Expected layout on the CDN:

- Issues: `<base>/mags/<issue>.pdf`
- Codenameh: `<base>/codenameh/<id>.pdf`

---

## Repository map

```
app/                 Routes (App Router)
components/          UI, layout, cards, landing sections, motion, MDX widgets
content/             Source of truth — MDX + typed data
content/data/        authors, staff, codenameh, workshops, code-night (TypeScript modules)
lib/content/         Zod schemas, filesystem reader, resolved content graph
lib/mdx/             Remark/rehype pipeline + global MDX component map
lib/persian.ts       Digits, Jalali formatting, search normalization
scripts/             Asset sync, search index, OG generation
public/              Static assets (synced images, search index, OG, fonts)
```

---

## Content graph

`lib/content/graph.ts` loads `content/` **once per process** and returns a
frozen object graph with inverse relations already filled in:

- `author.articles` / `author.articleCount`
- `issue.articles` (ordered)
- `tag.articles` / `tag.count`
- related articles, prev/next within an issue

Invalid frontmatter **fails the build** with the file and field named. Prefer
fixing the graph over re-deriving counts in UI code.

Author credits come from frontmatter `authors` **and** `<AuthorCallout>` tags
in the MDX body (some multi-voice pieces leave frontmatter empty). Placeholder
avatars (`/img/authors/noone.svg`) and blank titles are normalized away so
grids sort by real profile signal: article count → real photo → entry year.

---

## Authoring

Every document is an `index.mdx` next to its assets:

```
content/issues/00001000/my-article/
  index.mdx
  img/diagram.png
```

### Article frontmatter

```yaml
---
title: عنوان مقاله
description: One-line summary
authors: [AuthorId]
tags: [برچسب]
date: "2025-09-22" # ISO; UI renders Jalali
updated: "2025-10-01" # optional; set only after a substantive edit
issue: "00000101"
order: 1 # position within the issue
cover: ./img/1.png # optional
---
```

Blog posts omit `issue` / `order`. Workshop docs use `title`, `description`,
`order`, and `workshop`.

`updated` drives `dateModified`, the sitemap `lastmod`, and a visible
"به‌روزرسانی" date. Leave it out for typo fixes; search engines discount
dates that move without real changes.

Dates stay ISO in source (sitemaps, sorting, JSON-LD). Readers see Jalali via
`Intl.DateTimeFormat` with the `persian` calendar — no date library.

### MDX components (global — no imports)

```mdx
<Tooltip tip="Quantum Computing">رایانش کوانتومی</Tooltip>

<Callout type="tip" title="نکته">
  …
</Callout>

:::warning هشدار
Short admonition form is still supported.
:::

<AuthorCallout author="AuthorId">…</AuthorCallout>

<Timeline>
  <TimelineItem title="…" date="۱۴۰۴">
    …
  </TimelineItem>
</Timeline>
```

Callout types: `note`, `info`, `tip`, `warning`, `danger`.  
Math: `$…$` / `$$…$$`. Mermaid: fenced ` ```mermaid ` blocks (lazy-loaded).

### Code Night notes

Code Night (`/code-night`) is a series of short notes for new students, with a
palette of its own. Each note is `content/code-night/<slug>/index.mdx`:

```yaml
---
title: عنوان یادداشت
description: One-line summary
authors: [AuthorId] # optional
order: 3 # release order; the intro is 0 and shows as note 00
section: مبانی # a part listed in content/data/code-night.ts; omit for the intro
aiPrompt: روی printf تاکید کن # optional; extra instructions for the AI tutor
---
```

Parts (title + blurb) live in `content/data/code-night.ts`. Notes come out in
any order, whatever their part: the landing page shows the newest note on top,
then every note newest first, with a filter per part. The build fails only if a
note names an unlisted part.

Code Night notes get extra boxes on top of the global components (they do not
exist in other documents). The landing page's reading guide is generated from
the same list, in `components/code-night/boxes.tsx`:

```mdx
<Concept title="…">…</Concept>
<NightTip title="…">…</NightTip>
<CommonMistake title="…">…</CommonMistake>
<DeepDive title="…">…</DeepDive>
<Exercise title="…">…</Exercise>
<Solution>…</Solution> {/* right after an Exercise; hidden until opened */}
<Summary>…</Summary>
<NightSignature href="https://t.me/…" linkLabel="@…">
  …
</NightSignature>
```

Colours are defined once in `lib/code-night/palette.ts`; the Code Night layout
applies them page-wide, and code blocks use the series' own Shiki theme.

#### Learn a note with AI

Every note has a "learn this note with AI" menu under its title. There is no
AI call of our own (the site is static); the menu hands the note to the
student's own AI chat, in this order: ChatGPT (tagged as recommended), Grok,
Gemini, Claude, DeepSeek, then "copy" for any other AI.

The chats get a short prompt with two links on GitHub, to the tutor's
instructions (`content/code-night/ai-tutor.md`) and to the note's own MDX
file, and are told to follow the instructions for that note. The links point
at `Byte-Magazine/byte-new-website` on `main` (`SOURCE_BASE` in
`lib/code-night/ai.ts`), so a change goes live for the AIs once it is merged
there. A note can add its own instructions with frontmatter `aiPrompt`, which
the instructions file tells the AI to follow.

- **ChatGPT, Grok** open straight away with the prompt in their box, so the
  student only presses Send: ChatGPT after `#` (`chatgpt.com/#?q=…`), Grok in
  `?q=` (`grok.com/?q=…`). Grok refuses a whole note in `?q=`, but a prompt
  with only links fits.
- **Gemini, Claude, DeepSeek** take no prompt from their address. Choosing one
  shows a pop-up that says to paste; "agree" copies the prompt and opens the
  chat, and runs by itself after 15 seconds unless the student presses
  "disagree". Without a click, browsers may refuse to copy (the pop-up then
  stays and a toast asks for a press) and usually refuse a new tab (the chat
  then opens in the same tab).
- **Copy** copies the instructions with the whole note, for an AI that can't
  open links.

Status messages ("copied, paste it in …", "the browser refused the copy") are
toasts from [sonner](https://sonner.emilkowal.ski), mounted once in
`app/layout.tsx` through `components/ui/sonner.tsx`; call `toast()` from
`sonner` anywhere on the site.

The tutor instructions are in `content/code-night/ai-tutor.md`, and a note can
add its own with frontmatter `aiPrompt`. The chats, the prompt
and the MDX-to-text conversion live in `lib/code-night/ai.ts`; a new box in
`components/code-night/boxes.tsx` needs a label there too (a test checks this).

### New issue checklist

1. Add `content/issues/<binary>/meta.json` (`number`, `title`, `description`,
   ISO `date`, `cover`, `themeColor`).
2. Put the cover under `public/img/` (or sync path used by the issue).
3. Add article folders under the issue.
4. Upload the PDF to the CDN as `mags/<binary>.pdf`.

`themeColor` becomes the accent on that issue’s pages.

### New author checklist

Append to `content/data/authors.ts`:

```ts
{
  id: "AuthorId",
  name: "نام نویسنده",
  title: "کارشناسی ۱۴۰۲",          // entry / class year when known
  image: "/img/authors/AuthorId.png", // real headshot only — not noone.svg
  socials: { github: "https://github.com/…" },
}
```

Reference `id` from frontmatter (or `AuthorCallout`). The author page, lists,
and counts are generated from the graph.

---

## RTL & Persian search

- Prefer logical Tailwind utilities; avoid physical `ml` / `mr` / `left` /
  `right` unless the property is truly physical (e.g. cover docked to the
  visual left edge).
- Search normalization in `lib/persian.ts` folds Arabic/Persian yeh & kaf,
  ZWNJ, diacritics, and digit sets so queries match regardless of input variant.

---

## Theme

Dark is the **default**. Visitors can switch to light (or system) via the
header toggle; the choice is persisted. A blocking head script applies the
stored theme before first paint to avoid a flash.

The accent follows the newest issue's cover. Sections with an identity of
their own — ByteCast (base blue) and Code Night (lavender) — are listed in
`lib/section-accents.ts`: their layouts put their colour back on their pages,
and their header pills wear it on every page.

---

## Deployment

```bash
pnpm build   # → out/
```

On every push to `main`, GitHub Actions builds the site and force-pushes `out/`
to [`Byte-Magazine/Byte-Magazine.github.io`](https://github.com/Byte-Magazine/Byte-Magazine.github.io)
`main`. That repository is the org Pages site (`byte-magazine.github.io` /
[byte-mag.ir](https://byte-mag.ir)) and deploys automatically from `main`.

Required secret on **this** repo (`byte-new-website`):

| Secret           | Purpose                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| `GH_PAGES_TOKEN` | Fine-grained or classic PAT with **Contents: Read and write** on `Byte-Magazine/Byte-Magazine.github.io` |

Do **not** set `NEXT_PUBLIC_BASE_PATH` for this deploy — the site is served at the
domain root. Keep `public/CNAME` (`byte-mag.ir`) so GitHub Pages does not drop
the custom domain on each publish.

Override `NEXT_PUBLIC_PDF_BASE_URL` (repo variable) if the PDF CDN moves.

### Analytics

Google Analytics 4 and Microsoft Clarity are wired in
`components/layout/analytics.tsx`. Set `GA4_MEASUREMENT_ID` (`G-…`) and
`CLARITY_PROJECT_ID` there; an empty ID emits no script. Both load after the
page is interactive and only report from `byte-mag.ir`, so local builds and
previews never send data.

### Telegram Instant View

Link previews alone are not enough — Instant View needs a domain template on
[instantview.telegram.org](https://instantview.telegram.org/). Article, blog,
and workshop pages expose stable `data-iv` markers. Paste the rules from
[`docs/telegram-instant-view.md`](./docs/telegram-instant-view.md) into the
editor for `byte-mag.ir`, track ~15 URLs, then submit for Telegram review.
Until approval, only the personal `t.me/iv?url=…&rhash=…` test link works.

---

## License

Magazine content © Byte / Sharif CE. See the repository for details.
