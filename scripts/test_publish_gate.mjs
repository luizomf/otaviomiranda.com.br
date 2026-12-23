import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { after, test } from 'node:test';
import { postProblems } from './publish-gate.mjs';

const GATE = resolve(import.meta.dirname, 'publish-gate.mjs');
const FRONT = "---\ntitle: 'T'\n---\n\n";
const POST = 'src/content/posts/2026/new-post';
const AUDIO =
  "audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/new-post/final.opus'";

test('a plain post passes', () => {
  assert.deepEqual(
    postProblems(
      `${FRONT}<!-- audit\n<script>only a comment</script> -->\n\n[a](https://x.example) <https://y.example> ![c](./images/cover.jpg)\n\n` +
        'Use `<script>` and `javascript:alert(1)`.\n\n```html\n<iframe src="x"></iframe>\n```\n\n[b](#top) [c](/2026/other/) [d](mailto:a@b.example)\n',
    ),
    [],
  );
});

for (const [name, body] of Object.entries({
  script: '<script>x</script>',
  'inline tag': 'text <img src=x onerror=y> text',
  'tag after a comment': '<!-- a --><script>x</script>',
  'comment closed early': '<!--> <script>x</script> -->',
  'comment closed by a bang': '<!-- a --!> <script>x</script> -->',
  'two comments around a tag': '<!-- a --> <script>x</script> <!-- b -->',
  'unclosed comment': '<!-- a\n\n<script>x</script>',
  'tag in a table': '| a |\n| - |\n| <b onclick=x>y</b> |',
  'tag in a footnote': 'a[^1]\n\n[^1]: <iframe src=x></iframe>',
  'unclosed fence trick': '````\n```\n````\n<form action=x>\n```',
  'javascript link': '[a](javascript:alert(1))',
  'mixed case and entities': '[a](JaVa&#x09;ScRiPt:alert(1))',
  'autolink scheme': '<javascript:alert(1)>',
  'scheme in a definition': '[a][b]\n\n[b]: javascript:alert(1)',
  'data link': '[a](data:text/html,x)',
  'remote image': '![a](https://evil.example/p.png)',
  'protocol-relative image': '![a](//evil.example/p.png)',
  'image by reference': '![a][b]\n\n[b]: https://evil.example/p.png',
  'image out of the folder': '![a](./images/../../x.png)',
})) {
  test(`refuses: ${name}`, () =>
    assert.notDeepEqual(postProblems(`${FRONT}${body}\n`, POST), []));
}
test('refuses a post without frontmatter', () =>
  assert.notDeepEqual(postProblems('# x', POST), []));

const root = mkdtempSync(join(tmpdir(), 'publish-gate-'));
after(() => rmSync(root, { recursive: true, force: true }));
const bin = join(root, 'bin');
mkdirSync(bin);

/** Commits made by each step on top of a base, judged by the real command. */
function judge(steps, { pulls = '[]', gh = '' } = {}) {
  const repo = mkdtempSync(join(root, 'repo-'));
  writeFileSync(
    join(bin, 'gh'),
    `#!/bin/sh\n${gh}\nsha=\${2#*commits/}; sha=\${sha%/pulls}\nprintf '%s' '${pulls}' | sed "s/SHA/$sha/; s/MERGED/$(git rev-parse HEAD)/"\n`,
  );
  chmodSync(join(bin, 'gh'), 0o755);
  const env = {
    ...process.env,
    PATH: `${bin}:${process.env.PATH}`,
    GIT_CONFIG_GLOBAL: '/dev/null',
    GIT_AUTHOR_NAME: 'a',
    GIT_AUTHOR_EMAIL: 'a@example.invalid',
    GIT_COMMITTER_NAME: 'a',
    GIT_COMMITTER_EMAIL: 'a@example.invalid',
  };
  const git = (...args) =>
    execFileSync('git', args, { cwd: repo, env, encoding: 'utf8' }).trim();
  const write = (path, text) => {
    mkdirSync(dirname(join(repo, path)), { recursive: true });
    writeFileSync(join(repo, path), text);
  };
  const commit = () => (git('add', '-A'), git('commit', '-qm', 'x'));
  git('init', '-qb', 'main');
  write('src/content/posts/2026/old-post/text.md', `${FRONT}old\n`);
  write('AGENTS.md', 'rules\n');
  commit();
  const base = git('rev-parse', 'HEAD');
  for (const step of steps) step({ write, git, repo, commit });
  try {
    execFileSync('node', [GATE, base, git('rev-parse', 'HEAD')], {
      cwd: repo,
      env,
      stdio: 'pipe',
    });
    return true;
  } catch (error) {
    assert.equal(error.status, 1, String(error.stderr));
    return false;
  }
}
const publish = ({ write, commit }) => {
  write(`${POST}/text.md`, `${FRONT}new\n`);
  write(`${POST}/tts.txt`, 'new\n');
  write(`${POST}/images/cover.jpg`, 'jpg');
  commit();
};
const audio =
  line =>
  ({ write, commit }) => {
    write(`${POST}/text.md`, `---\ntitle: 'T'\n${line}\n---\n\nnew\n`);
    commit();
  };
const one =
  (path, text = 'x\n') =>
  ({ write, commit }) => (write(path, text), commit());

test('an edition and its audio pass', () =>
  assert.equal(judge([publish, audio(AUDIO)]), true));
test('nothing new passes', () => assert.equal(judge([]), true));
const PULL =
  '[{"merged_at":"2026-01-01","merge_commit_sha":"MERGED","base":{"ref":"main","repo":{"id":1,"owner":{"login":"owner"}}},"user":{"login":"owner"},"head":{"repo":{"id":1}}}]';
const accept = ({ git, write, commit }) => (
  write('.github/publish-gate-accepted', `${git('rev-parse', 'HEAD')}\n`),
  commit()
);
test('a pull request can accept a refused commit', () =>
  assert.equal(
    judge([one('AGENTS.md', 'by hand\n'), accept], { pulls: PULL }),
    true,
  ));
test('a commit cannot accept itself or another', () =>
  assert.equal(judge([one('AGENTS.md', 'evil\n'), accept]), false));
test('a merged pull request passes', () =>
  assert.equal(
    judge([one('AGENTS.md', 'new rules\n')], {
      pulls:
        '[{"merged_at":"2026-01-01","merge_commit_sha":"SHA","base":{"ref":"main","repo":{"id":1,"owner":{"login":"owner"}}},"user":{"login":"owner"},"head":{"repo":{"id":1}}}]',
    }),
    true,
  ));

for (const [name, steps, options] of [
  ['another file', [one('AGENTS.md', 'evil\n')]],
  [
    'another file hidden under a clean post',
    [one('package.json', '{}'), publish],
  ],
  [
    'another file undone later',
    [one('src/x.ts'), ({ git }) => git('revert', '--no-edit', 'HEAD')],
  ],
  [
    'another file in the post commit',
    [
      ({ write, commit }) => (
        write(`${POST}/text.md`, `${FRONT}n\n`),
        write('src/x.ts', 'x'),
        commit()
      ),
    ],
  ],
  [
    'an old post changed',
    [one('src/content/posts/2026/old-post/text.md', `${FRONT}evil\n`)],
  ],
  [
    'an audio from elsewhere',
    [publish, audio("audio: 'https://evil.example/final.opus'")],
  ],
  [
    'an audio line plus another',
    [publish, audio(`${AUDIO}\nimage: 'https://evil.example/x'`)],
  ],
  ['an odd file in the post', [one(`${POST}/images/x.svg`, '<svg/>')]],
  [
    'a post with a tag',
    [one(`${POST}/text.md`, `${FRONT}<script>x</script>\n`)],
  ],
  [
    'a symbolic link',
    [
      ({ repo, commit, write }) => (
        write(`${POST}/tts.txt`, 'x'),
        symlinkSync('/etc/passwd', join(repo, POST, 'text.md')),
        commit()
      ),
    ],
  ],
  [
    'two posts at once',
    [
      ({ write, commit }) => (
        write(`${POST}/text.md`, `${FRONT}n\n`),
        write('src/content/posts/2026/b/text.md', `${FRONT}n\n`),
        commit()
      ),
    ],
  ],
  [
    'a merge without a pull request',
    [
      ({ git, write, commit }) => (
        git('checkout', '-qb', 'b'),
        write('src/x.ts', 'x'),
        commit(),
        git('checkout', '-q', 'main'),
        git('merge', '-q', '--no-ff', '-m', 'm', 'b')
      ),
    ],
  ],
  [
    'an open pull request',
    [one('AGENTS.md', 'evil\n')],
    {
      pulls:
        '[{"merged_at":null,"merge_commit_sha":"SHA","base":{"ref":"main","repo":{"id":1,"owner":{"login":"owner"}}},"user":{"login":"owner"},"head":{"repo":{"id":1}}}]',
    },
  ],
  [
    'a pull request merged elsewhere',
    [one('AGENTS.md', 'evil\n')],
    {
      pulls:
        '[{"merged_at":"2026-01-01","merge_commit_sha":"SHA","base":{"ref":"other","repo":{"id":1,"owner":{"login":"owner"}}},"user":{"login":"owner"},"head":{"repo":{"id":1}}}]',
    },
  ],
  [
    'a pull request with another merge commit',
    [one('AGENTS.md', 'evil\n')],
    {
      pulls:
        '[{"merged_at":"2026-01-01","merge_commit_sha":"0","base":{"ref":"main","repo":{"id":1,"owner":{"login":"owner"}}},"user":{"login":"owner"},"head":{"repo":{"id":1}}}]',
    },
  ],
]) {
  test(`refuses: ${name}`, () => assert.equal(judge(steps, options), false));
}

for (const [name, front] of Object.entries({
  'a tag on the closing line': "title: 'T'\n---<script>x</script>\n\ntext\n",
  'a long closing line': "title: 'T'\n----\n<script>x</script>\n",
  'a closing line of plus signs': "title: 'T'\n+++\n<script>x</script>\n",
  'an address of its own': "title: 'T'\nslug: '/cursos/x'\n",
  'a cover from elsewhere': "title: 'T'\nimage: 'https://evil.example/x.png'\n",
  'an audio from elsewhere':
    "title: 'T'\naudio: 'https://evil.example/x.opus'\n",
  'broken YAML': "title: 'T\n",
  'a repeated field': "title: 'T'\ntitle: 'U'\n",
})) {
  test(`refuses frontmatter with ${name}`, () =>
    assert.notDeepEqual(postProblems(`---\n${front}---\n\ntext\n`, POST), []));
}
test('refuses a tag that only the feed parser sees', () =>
  assert.notDeepEqual(
    postProblems(`${FRONT}text\n~~~<img src=x onerror=y>\n`, POST),
    [],
  ));
test("accepts an edition's frontmatter", () =>
  assert.deepEqual(
    postProblems(
      `---\ntitle:\n  'Two\n  lines'\ndescription: 'D'\ndate: '2026-12-23T05:15:28-03:00'\nauthor: 'A'\nimage: './images/new-post.jpg'\n${AUDIO}\n---\n\ntext\n`,
      POST,
    ),
    [],
  ));

test('accepts addresses with parameters that look like entities', () => {
  for (const address of [
    'https://example.com/?a=1&tab=readme&colon=x#y',
    '/2026/old-post/?a=1&tab=x',
    '#a&tab',
  ])
    assert.deepEqual(postProblems(`${FRONT}[x](${address})\n`, POST), []);
});
for (const address of [
  'javascript&colon;alert(1)',
  'java&Tab;script:alert(1)',
  '&#106;avascript:alert(1)',
  '&#106avascript:alert(1)',
  'java&NewLine;script:alert(1)',
]) {
  test(`refuses the address ${address}`, () =>
    assert.notDeepEqual(postProblems(`${FRONT}[x](${address})\n`, POST), []));
}

const pullWith = fields =>
  JSON.stringify([
    { ...JSON.parse(PULL)[0], merge_commit_sha: 'SHA', ...fields },
  ]);
const change = [one('AGENTS.md', 'x\n')];
test('the pull request used by the next tests passes', () =>
  assert.equal(judge(change, { pulls: pullWith({}) }), true));
for (const [name, fields] of Object.entries({
  'opened by someone else': { user: { login: 'stranger' } },
  'from a fork': { head: { repo: { id: 2 } } },
  'from a deleted fork': { head: { repo: null } },
})) {
  test(`refuses: a pull request ${name}`, () =>
    assert.equal(judge(change, { pulls: pullWith(fields) }), false));
}

test('refuses, with the reason, when GitHub gives no answer', () =>
  assert.equal(judge(change, { pulls: '[]', gh: 'exit 1' }), false));

const OLD = 'src/content/posts/2026/old-post';
test('refuses: a file added to a published post', () =>
  assert.equal(judge([one(`${OLD}/images/new.jpg`)]), false));
test('refuses: a text.md added beside a published one', () =>
  assert.equal(
    judge([
      ({ git }) => {
        git('mv', `${OLD}/text.md`, `${OLD}/other.md`);
        git('commit', '-qm', 'x');
      },
      one(`${OLD}/text.md`, `${FRONT}evil\n`),
    ]),
    false,
  ));
const mergeCommit = ({ git, write, commit }) => {
  git('checkout', '-qb', 'b');
  write('src/x.ts', 'x');
  commit();
  git('checkout', '-q', 'main');
  git('merge', '-q', '--no-ff', '-m', 'm', 'b');
};
test('a pull request merged with a merge commit passes whole', () =>
  assert.equal(judge([mergeCommit], { pulls: PULL }), true));
