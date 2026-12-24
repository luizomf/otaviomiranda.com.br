# Otávio Miranda — Blog & Personal Site

Source code for the [otaviomiranda.com.br](https://otaviomiranda.com.br)
website.

This is an open lab. Read the code, open issues, and submit posts.

---

## Stack

- **[Astro](https://astro.build)** — Static Site Generation
- **GitHub Pages** — hosting
- **GitHub Actions** — deploy (manual trigger)
- **Shiki** — syntax highlighting
- **Vite** — asset optimization

---

## Running locally

```bash
git clone https://github.com/luizomf/otaviomiranda.com.br.git
cd otaviomiranda.com.br
npm install
npm run dev
```

Visit `http://localhost:4321`.

### Common commands

```bash
npm run dev        # dev server
npm run build      # production build
npm run preview    # preview the build locally
npm run lint       # Astro check + Prettier
npm run test:search # search-output guard fixtures
npm run test:css-tokens # CSS token checker fixtures
npm run test:utils # post date and URL helpers
npm run test:pictures # the check of the published pictures
npm run test:pages # smoke checks on the built pages (build first)
```

The `Test` workflow (`.github/workflows/test.yml`) runs lint and every `test:*`
script on pull requests and pushes to `main`. Add a step there when you add a
new one.

`npm run visual-diff -- <before-dist> <after-dist>` proves that a CSS refactor
kept the look: it renders two builds in Chrome (phone and desktop, light and
dark, at rest and hovered) and fails on any different pixel. Build `main`, copy
its `dist/` aside, build your branch, compare. It runs locally only, with no
stored screenshots, because the pages change daily and fonts render differently
on each OS.

The production build removes only the previous `dist/pagefind` output before
building, then checks the generated browser bundle, entry manifest, language
metadata/WASM, and nonempty index/fragments. A successful Astro exit alone does
not establish a working search build. Missing search output fails the build; it
must not be replaced with placeholder files or silently disabled.

Pagefind and its browser component are pinned to `1.5.0`: the `1.5.2` Linux
ARM64 binary aborts on 16 KiB kernel pages. Keep the wrapper, platform binaries,
and UI aligned in the lockfile. Test both the Node API and real index generation
on a 16 KiB host before lifting this compatibility pin.

---

## Fonts

The site self-hosts full Fira Mono Nerd Font WOFF2 faces; editor code uses the
same family without programming ligatures. See
[font provenance, licenses, conversion, and size tradeoffs](public/fonts/fira-mono-nerd/README.md).
Run `npm run test:fonts` for asset and integration guards.

## Writing a post

### Quick way

```bash
npm run post "Your post title"
```

Creates the folder, images directory, and `text.md` with frontmatter ready to
fill.

### Manual way

1. Create `src/content/posts/YEAR/your-post-slug/text.md`
2. Add images to `src/content/posts/YEAR/your-post-slug/images/`

### Frontmatter (required)

```yaml
---
title: 'Your post title'
description: 'One or two lines summarizing the post.'
author: 'Your name'
date: 2026-01-01
---
```

---

## RSS images

Root RSS images are optional. Markdown image references such as
`./images/photo.jpg` and `images/photo.jpg` resolve relative to the post's
source file, not its URL slug. Existing assets use Astro's emitted URL; unmapped
relative images are omitted only from RSS. Post bodies, frontmatter, and covers
are not rewritten. External and public-root image references keep Marked's
existing behavior; RSS does not fetch or optimize remote images.

Local lookup supports literal, case-sensitive paths within `src/content/posts/`
(including nested directories and `../`) with lowercase `png`, `jpg`, `jpeg`,
`gif`, `webp`, `avif`, `tiff`, or `svg` extensions. Percent-encoded references,
query strings, fragments, unsupported extensions, and paths outside that tree
are not resolved. Raw HTML `<img>` tags are unchanged; root-relative URLs are
public URLs, not source-file paths.

This is an RSS rendering policy, not a relaxation of Astro's article validation:
a missing image imported by the native Markdown collection can still fail the
site build before RSS runs. Other build and programming errors remain errors.

Run `npm run test:rss` for isolated builds of the real RSS endpoint with fixture
collection entries and real Astro assets. Fixtures bypass native article
rendering to exercise RSS's missing-image behavior independently. Run
`npm run build` to also verify the site's actual collection and article
pipeline.

---

## Published pictures

GitHub Pages holds 1 GB, so the build publishes the pictures that something
loads: the copies that pages show, the social cards, and the originals that the
feed links. The feed shows 30 posts, but readers keep old items, so the
originals of every post that has been in it stay online, as do the ones that
were social cards before 2026-04-25 (`src/utils/shared-pictures.ts`).

`npm run build` fails when one of those is missing. Pictures that nothing uses
are a warning there and an error in `npm run test:pages`: name the picture in
the post or delete it.

---

## Contributing a post

Want to write a guest post? Start by opening an issue using the **Content**
template.

**If you're a Brazilian contributor: content and blog post issues may be written
in Portuguese or English. Code-related issues (bug, refactor, feature) must be
written in English only.**

**🇧🇷 Se você é um contribuidor brasileiro: issues de conteúdo e posts do blog
podem ser escritas em português ou em inglês. Issues relacionadas a código (bug,
refactor, feature) devem ser escritas apenas em inglês.**

Use that issue to pitch:

- The topic
- Who the post is for
- What you want to cover
- A rough outline (even short bullet points are enough)

We review the pitch first so nobody wastes time writing a full draft that does
not fit the site.

If the topic is a good fit, the next step is simple:

1. You write the post in your fork or branch following the structure above
2. We review the draft and may suggest scope, clarity, or editorial changes
3. Final approval, edit, and merge stay with the maintainer

Accepted posts are merged like any other contribution here, so yes: this counts
as an open source contribution.

### Editorial line

- Technical content aimed at developers
- Clear, no fluff, no ads, no popups
- Code examples when relevant
- Your own words — no AI-generated filler

### Submitting

1. Fork the repo
2. Create a branch: `git checkout -b post/your-post-slug`
3. Write your post following the approved issue
4. Open a PR using the PR template and fill in all fields
5. Reference the issue in the PR body: `closes #N`

---

## Contributing code

Same flow as above but use the appropriate issue template (Bug, Feature, or
Refactor) before starting.

---

## Deploy

Triggered manually via GitHub Actions. Go to **Actions → Deploy to GitHub Pages
→ Run workflow**, or from a terminal: `gh workflow run deploy.yml --ref main`.

---

## Editor

The browser-based Markdown workspace at `/editor/` includes:

- Write, split, and read layouts; a draggable divider (double-click to reset).
- Zen mode in every layout, with an exit handle and Escape shortcut.
- Word wrap (`Alt+Z`), optional Vim motions, and synchronized scrolling.
- `Ctrl+M` (`Ctrl+Shift+M` on a Mac) makes Tab leave the editor instead of
  typing.
- Light/dark preview with styled tables, quotes, task lists, and highlighted
  code.
- Open or drop one `.md`, `.markdown`, or `.txt` file (up to 10 MB).
- Save (`Cmd/Ctrl+S`), Save as (`Cmd/Ctrl+Shift+S`), and undoable frontmatter
  insertion.

Dropped files and fallback uploads open as copies: Save asks for a destination.
On browsers with the File System Access API, connected files autosave every
minute once write permission is granted. Other browsers download a copy; the
editor cannot confirm a download completed and keeps unsaved-edit warnings.
Replacing unsaved content requires confirmation. Preferences, but **not document
contents**, are stored locally. Save your work before closing the page.

Markdown parsing and sanitization are bundled locally. Monaco, Vim, and optional
Shiki highlighting load from pinned CDNs; embedded images may contact remote
hosts. Preview HTML is always sanitized.

### Editor browser tests

With Google Chrome installed, start the local server in one terminal:

```sh
npm run dev -- --host 127.0.0.1 --port 4321
```

In another terminal, run `npm run test:editor`. Set `EDITOR_TEST_URL` to test
another running server. CI runs them against `npm run preview`, the built site:
the dev server reloads open pages while it warms up. Tests use a separate
headless browser profile, never your personal tabs.
