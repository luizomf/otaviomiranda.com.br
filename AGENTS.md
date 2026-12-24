# AGENTS.md

> **Public repository.** Code, commits, issues and PRs here are public: keep
> secrets, credentials, private IPs or paths, and personal context out of them.

Personal site and blog. Astro SSG, deployed to GitHub Pages by
`.github/workflows/deploy.yml`, manual dispatch only:
`gh workflow run deploy.yml --ref main`.

## Checks

- `npm run build`: search-index, CSS-token, social-meta and picture checks
  around `astro check` and the build.
- `npm run lint`: `astro check` plus Prettier (`npm run lint:fix` rewrites); CI
  runs it too.
- `npm run test:search`, `test:fonts`, `test:css-tokens`, `test:rss`,
  `test:pictures`, `test:utils`, and `test:pages` after a build; CI (`test.yml`)
  runs these, the build and `test:editor` on every PR and push to `main`.
- `npm run visual-diff -- <before-dist> <after-dist>`: any CSS change that isn't
  meant to change the look proves it here (README).
- `npm run test:editor`: Playwright against a running site; CI serves the build
  (README).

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
| `src/utils/`            | `post-author.ts`, `post-date.ts`, `post-path.ts`, `shared-pictures.ts`       |
| `scripts/`              | Build checks, their tests, `new_post.mjs`, one-off migration scripts         |
| `astro.config.mjs`      | Astro config — site URL, integrations, image settings                        |

## Automated daily posts

An automated job publishes a daily news roundup from a checkout of this repo: it
commits a new post under `src/content/posts/<year>/<slug>/`, pushes straight to
`main` and dispatches a deploy; later it adds the post's `audio:` frontmatter
and deploys again. Its working files live in the ignored `run_dir/`.

- **Your own work reaches `main` by a PR, reverts included.** The deploy refuses
  any commit pushed straight to `main` that isn't a new plain post or a post's
  `audio:` line (`scripts/publish-gate.mjs`), and keeps refusing, the daily post
  too, until a PR lists that commit in `.github/publish-gate-accepted`; the
  deploy's log gives the exact lines.
- The job's live run fetches first and catches its checkout up with
  `origin/main` by itself. After landing something on `main` from elsewhere,
  leave that checkout alone: a plain `git pull` there replaces ignored files.
  Leave any checkout you work in back on a clean `main`.
- Force-pushing `main` would drop or fork the job's published posts; push
  normally.

## Architecture decisions (stable)

- **Scoped styles by default.** CSS that belongs to one component lives in its
  `<style>` block. Only truly global/cross-component CSS goes in `global.css`.
- **`:global()` for parent-context selectors** (e.g.
  `:global(.section-dark) li`).
- **A class passed to a child component doesn't bring the page's scope.** Astro
  hands the scope id over as a separate prop, so the page's scoped rule matches
  only where the child spreads its rest props. Give the component a prop, or
  style a wrapper the page renders. `PillLink` fills whatever wraps it.
- **Dark mode:** `html[data-theme='dark']` gives every `.article-section` a dark
  `color-scheme`; components inside write `light-dark(light, dark)` colors in
  their own styles, so `global.css` lists no component. The build compiles
  `light-dark()` for older browsers. The toggle saves to `localStorage`.
- **`SectionHeader` owns its styles.** Rich text for the description goes in its
  `description` slot; anything else goes in the default slot.

- **Only pictures that something loads are published.** Pages show resized
  copies. Reading any property of an imported picture (`image.width`) makes
  Astro publish its original too: ask `getImage` instead, as `[...slug].astro`
  does. Originals that feed readers and old social cards hold stay online on
  purpose (`src/utils/shared-pictures.ts`); `scripts/check_pictures.mjs` guards
  both.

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
