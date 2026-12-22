# AGENTS.md

> **Public repository.** Code, commits, issues and PRs here are public: keep
> secrets, credentials, private IPs or paths, and personal context out of them.

Personal site and blog. Astro SSG, deployed to GitHub Pages by
`.github/workflows/deploy.yml`, manual dispatch only:
`gh workflow run deploy.yml --ref main`.

## Checks

- `npm run build`: search-index, CSS-token and social-meta checks around
  `astro check` and the build.
- `npm run lint`: `astro check` plus Prettier (`npm run lint:fix` rewrites).
- `npm run test:search`, `test:fonts`, `test:css-tokens`, `test:rss`,
  `test:utils`, and `test:pages` after a build; CI (`test.yml`) runs these, the
  build and `test:editor` on every PR and push to `main`.
- `npm run visual-diff -- <before-dist> <after-dist>`: any CSS change that isn't
  meant to change the look proves it here (README).
- `npm run test:editor`: Playwright against a running dev server (README).

## Key paths

| Path                    | What                                                                         |
| ----------------------- | ---------------------------------------------------------------------------- |
| `src/pages/`            | File-based routing. `[...slug].astro` = posts, `blog/[page].astro` = archive |
| `src/components/`       | All UI components (see comments inside each file)                            |
| `src/layouts/`          | `BaseLayout` (all pages) · `BlankLayout` (editor only)                       |
| `src/styles/global.css` | Global CSS only — variables, reset, cross-component rules                    |
| `src/content/posts/`    | Posts: `<year>/<slug>/text.md` + frontmatter, `images/`, `tts.txt`           |
| `src/content.config.ts` | Zod schema for content collection                                            |
| `src/config/`           | Static data (courses, testimonials, contacts, coupon)                        |
| `src/utils/`            | `post-date.ts`, `post-path.ts` — helpers for content collection              |
| `scripts/`              | Build checks, their tests, `new_post.mjs`, one-off migration scripts         |
| `astro.config.mjs`      | Astro config — site URL, integrations, image settings                        |

## Automated daily posts

An automated job publishes a daily news roundup from a checkout of this repo: it
commits a new post under `src/content/posts/<year>/<slug>/`, pushes straight to
`main` and dispatches a deploy; later it adds the post's `audio:` frontmatter
and deploys again. Its working files live in the ignored `run_dir/`.

- Pushing your own work to `main` is fine, and so is a PR; pick what fits.
- The job fetches first and stops when its checkout isn't a clean `main` equal
  to `origin/main`. After landing something on `main` from elsewhere,
  fast-forward the job's checkout (`git pull --ff-only`), and leave any checkout
  you work in back on a clean `main`.
- Force-pushing `main` would drop or fork the job's published posts; push
  normally.

## Architecture decisions (stable)

- **Scoped styles by default.** CSS that belongs to one component lives in its
  `<style>` block. Only truly global/cross-component CSS goes in `global.css`.
- **`:global()` for parent-context selectors** (e.g.
  `:global(.section-dark) li`).
- **`containerClass` vs `linkClass` in PillLink:** `containerClass` lands on
  ColorfulBorder's root div (gets page scope ✓). `linkClass` lands on the inner
  `<a>` (only has PillLink scope) — parent pages must use
  `.wrapper :global(.linkClass)` to style it.
- **Dark mode:** `data-theme="dark"` on `.article-section` elements. Scoped to
  post/blog/contacts pages only. Toggle saves to `localStorage`.
- **SectionHeader classes stay global** (`.section-header`, `.section-eyeball`,
  `.section-title`, `.section-line`) because `.section-line` is used as slotted
  content in contacts.astro and scoped styles wouldn't reach it.

## Conventions

- Conventional commits (`feat`, `fix`, `refactor`, `chore`, `docs`), with the
  why in the body.
- Repository artifacts (code, docs, commits, PRs, issues) are in English; post
  content is in Brazilian Portuguese.

## GitHub Discussions

Discussions is the site's dev forum and its **blog comment system** via
[giscus](https://giscus.app): each post maps to a Discussion in the "Geral"
category, which the giscus bot creates on the first comment. Categories: Geral,
Novidades, Perguntas e Respostas, Mostrar algo, Ideias, Enquetes.

## Editor page note

`/editor/` uses Monaco 0.56.0 + monaco-vim 0.4.4 via pinned AMD CDN builds. The
workspace modules live in `src/scripts/editor/`, bundled by Astro with marked
and DOMPurify. Shiki highlighting is lazy-loaded from a pinned CDN. Preview HTML
is always sanitized. Browser regressions: `npm run test:editor` against a
running local server (see README).
