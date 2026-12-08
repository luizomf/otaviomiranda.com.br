import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const checker = fileURLToPath(
  new URL('./check_css_tokens.mjs', import.meta.url),
);

function makeProject(files, { git = true } = {}) {
  const root = mkdtempSync(path.join(tmpdir(), 'css-tokens-'));

  for (const [relativePath, content] of Object.entries(files)) {
    const fullPath = path.join(root, relativePath);
    mkdirSync(path.dirname(fullPath), { recursive: true });
    writeFileSync(fullPath, content);
  }

  if (git) {
    execFileSync('git', ['init', '-q'], { cwd: root });
  }

  return root;
}

// Built at runtime so the repo-wide check doesn't read these fixtures as usages.
const use = name => `var(--${name})`;

function check(root) {
  return spawnSync(process.execPath, [checker, root], { encoding: 'utf8' });
}

const base = {
  'src/styles/global.css': `:root { --ink: #000; }\nbody { color: ${use('ink')}; }\n`,
};

test('passes when every usage resolves', t => {
  const root = makeProject(base);
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = check(root);
  assert.equal(result.status, 0, result.stderr);
});

test('reports an undefined token in an untracked, non-ignored file', t => {
  const root = makeProject({
    ...base,
    'src/components/Card.astro': `<style>p { color: ${use('missing')}; }</style>\n`,
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = check(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /--missing: src\/components\/Card\.astro/);
});

test('ignores gitignored files on disk', t => {
  const root = makeProject({
    ...base,
    '.gitignore': 'run_dir/\n',
    'run_dir/2026-12-08/12-omnews-all.json': `{"css": "a { color: ${use('scraped-token')}; }"}\n`,
  });
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = check(root);
  assert.equal(result.status, 0, result.stderr);
});

test('falls back to walking the tree outside a git repository', t => {
  const root = makeProject(
    {
      ...base,
      'src/pages/index.astro': `<style>a { color: ${use('missing')}; }</style>\n`,
      'node_modules/pkg/index.css': `a { color: ${use('vendor')}; }\n`,
    },
    { git: false },
  );
  t.after(() => rmSync(root, { recursive: true, force: true }));

  const result = check(root);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /--missing: src\/pages\/index\.astro/);
  assert.doesNotMatch(result.stderr, /--vendor/);
});
