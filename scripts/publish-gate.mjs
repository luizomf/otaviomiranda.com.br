#!/usr/bin/env node
/**
 * Refuses to deploy commits that nobody reviewed, unless they only publish a post.
 *
 * Usage: node publish-gate.mjs <deployed-commit> <new-commit>   (in the repository)
 * Works before a push too: origin/main's hash and your commit's.
 *
 * Every commit between the two must be one of:
 *   - the merge into main of a pull request the repository's owner opened from a
 *     branch of this repository;
 *   - a new post: files added to one new src/content/posts/<year>/<slug>/ folder;
 *   - a post's audio: one `audio:` line added to a text.md.
 * A post is plain Markdown: no HTML except comments, no link or image scheme
 * other than http(s) and mailto, and images only from its own folder. The page and
 * the feed read Markdown with different parsers, so it must be plain to both. Its
 * frontmatter has only known fields: Astro takes `slug`, for one, as an address.
 *
 * A refused commit stays in history, so undoing it isn't enough: a pull request
 * that adds its full hash to .github/publish-gate-accepted lets it through.
 *
 * deploy.yml names the commit whose copy of this file (and packages) it runs, so a
 * commit can't change the rules it is judged by: after changing this file, a second
 * pull request points deploy.yml at the merged version. GitHub's
 * answer about pull requests comes from `gh`. Exit 0 publishes, 1 refuses.
 */
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { Marked } from 'marked';
import { unified } from 'unified';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';

const POST_FILE =
  /^(src\/content\/posts\/\d{4}\/[a-z0-9]+(?:-[a-z0-9]+)*)\/(text\.md|tts\.txt|images\/[a-z0-9][a-z0-9._-]*\.(?:jpe?g|png|webp|avif))$/;
const AUDIO_LINE = slug =>
  `audio: 'https://r2-content.otaviomiranda.com.br/${slug.replace(/^src\//, '')}/final.opus'`;
// One comment as a browser reads it: `<!-->` and `--!>` end one too.
const ONE_COMMENT = /^<!--(?!-?>)(?:(?!--!?>)[\s\S])*-->$/;
const ACCEPTED_FILE = '.github/publish-gate-accepted';
// Astro ends the frontmatter at the first line that starts with --- or +++, whatever
// follows on it.
const FRONTMATTER = /^---\n((?:(?!---|\+\+\+).*\n)*)---\n/;
const FIELDS = [
  'title',
  'description',
  'date',
  'author',
  'image',
  'cover',
  'audio',
];
const POST_IMAGE = /^\.\/images\/[a-z0-9][a-z0-9._-]*$/;
const git = (...args) =>
  execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

function frontmatterProblems(text, folder) {
  let data;
  try {
    data = yaml.load(text);
  } catch {
    return ['frontmatter is not YAML'];
  }
  if (!data || typeof data !== 'object' || Array.isArray(data))
    return ['frontmatter is not a map'];
  const problems = Object.keys(data)
    .filter(field => !FIELDS.includes(field))
    .map(field => `frontmatter field: ${field}`);
  for (const field of ['image', 'cover'])
    if (data[field] != null && !POST_IMAGE.test(String(data[field])))
      problems.push(`${field} from outside the post`);
  if (data.audio != null && `audio: '${data.audio}'` !== AUDIO_LINE(folder))
    problems.push('audio from elsewhere');
  return problems;
}

function addressProblems(address) {
  // Browsers ignore these characters inside a scheme.
  const url = address.replace(/[\u0000-\u0020\u007f-\u009f]/g, '');
  const scheme = /^([a-z][a-z0-9+.-]*):/i.exec(url)?.[1].toLowerCase();
  if (scheme && !['http', 'https', 'mailto'].includes(scheme))
    return [`link scheme: ${scheme}`];
  // The feed's parser leaves entities as they are, and a reader decodes them: they
  // could spell a scheme, but not after a plain one or in a path or fragment.
  if (scheme || /^[/#.?]/.test(url) || !url.includes('&')) return [];
  return ['entity where a scheme could be'];
}

/** Why this post's Markdown can't be published, or [] when it's plain. */
export function postProblems(source, folder) {
  const front = FRONTMATTER.exec(source);
  if (!front) return ['no frontmatter'];
  const body = source.slice(front[0].length);
  const problems = frontmatterProblems(front[1], folder);
  const visit = node => {
    if (node.type === 'html') {
      if (!ONE_COMMENT.test(node.value.trim()))
        problems.push(`HTML: ${node.value.slice(0, 60)}`);
    }
    if (typeof node.url === 'string') {
      problems.push(...addressProblems(node.url));
      if (node.type === 'image' && !POST_IMAGE.test(node.url))
        problems.push('image from outside the post');
    }
    // `![x][ref]` takes its address from a definition: posts don't use it.
    if (node.type === 'imageReference') problems.push('image by reference');
    node.children?.forEach(visit);
  };
  visit(unified().use(remarkParse).use(remarkGfm).parse(body));
  // The feed, src/pages/rss.xml.ts, gets the text as Astro stores it: trimmed.
  const feed = new Marked();
  feed.walkTokens(feed.lexer(body.trim()), token => {
    if (token.type === 'html' && !ONE_COMMENT.test(token.raw.trim()))
      problems.push(`HTML in the feed: ${token.raw.slice(0, 60)}`);
    if (typeof token.href === 'string')
      problems.push(...addressProblems(token.href));
    if (token.type === 'image' && !POST_IMAGE.test(token.href))
      problems.push('image from outside the post');
  });
  return [...new Set(problems)];
}

/** Why one commit can't be published without a pull request, or []. */
export function commitProblems({ parents, changes, exists, read, audioDiff }) {
  if (parents !== 1) return ['a merge that no pull request made'];
  const files = changes.map(({ status, mode, path }) => ({
    status,
    mode,
    path,
    match: POST_FILE.exec(path),
  }));
  const outside = files.find(file => !file.match || file.mode !== '100644');
  if (outside)
    return [
      `outside a post, or not a plain file: ${JSON.stringify(outside.path)}`,
    ];
  const folders = new Set(files.map(file => file.match[1]));
  if (folders.size !== 1) return [`${folders.size} posts in one commit`];
  const [folder] = folders;
  if (files.every(file => file.status === 'A')) {
    if (!files.some(file => file.match[2] === 'text.md'))
      return ['a post without text.md'];
    if (exists(folder)) return ['adds files to a published post'];
    return postProblems(read(`${folder}/text.md`), folder);
  }
  if (
    files.length === 1 &&
    files[0].status === 'M' &&
    files[0].match[2] === 'text.md'
  ) {
    const { added, removed } = audioDiff();
    if (
      removed.length === 0 &&
      added.length === 1 &&
      added[0] === AUDIO_LINE(folder)
    )
      return [];
  }
  return ['changes a published post by more than its audio line'];
}

function fromGit(commit) {
  const parents =
    git('rev-list', '--parents', '-n1', commit).trim().split(' ').length - 1;
  const raw = git(
    'diff-tree',
    '-r',
    '-z',
    '--no-renames',
    '--no-commit-id',
    '--root',
    commit,
  ).split('\0');
  const changes = [];
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const [, mode, , , status] = raw[i].split(' ');
    changes.push({ status, mode, path: raw[i + 1] });
  }
  return {
    parents,
    changes,
    exists: folder => git('ls-tree', `${commit}^`, '--', folder) !== '',
    read: path => git('show', `${commit}:${path}`),
    audioDiff: () => {
      const lines = git(
        'diff-tree',
        '-p',
        '-U0',
        '--no-ext-diff',
        '--no-textconv',
        '--no-commit-id',
        commit,
      )
        .split('\n')
        .slice(4);
      const taken = sign =>
        lines.filter(line => line.startsWith(sign)).map(line => line.slice(1));
      return { added: taken('+'), removed: taken('-') };
    },
  };
}

/** Hashes listed by a commit already known to be a pull request's merge. */
function acceptedIn(commit) {
  if (!git('ls-tree', commit, '--', ACCEPTED_FILE)) return [];
  return git('show', `${commit}:${ACCEPTED_FILE}`)
    .split('\n')
    .filter(line => /^[0-9a-f]{40}$/.test(line));
}

function mergedByPullRequest(commit) {
  let answer;
  try {
    answer = execFileSync(
      'gh',
      ['api', `repos/{owner}/{repo}/commits/${commit}/pulls`],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    );
  } catch (error) {
    // Before a push GitHub doesn't know the commit; no answer is never a yes.
    console.error(`No answer about ${commit}: ${String(error.stderr).trim()}`);
    return false;
  }
  return JSON.parse(answer).some(
    pr =>
      pr.merged_at &&
      pr.merge_commit_sha === commit &&
      pr.base.ref === 'main' &&
      // Anyone can open one from a fork.
      pr.user.login === pr.base.repo.owner.login &&
      pr.head.repo?.id === pr.base.repo.id,
  );
}

if (
  process.argv[1] &&
  import.meta.url === new URL(`file://${process.argv[1]}`).href
) {
  const [base, head] = process.argv.slice(2);
  if (![base, head].every(sha => /^[0-9a-f]{40}$/.test(sha ?? ''))) {
    console.error(
      'Usage: publish-gate.mjs <deployed-commit> <new-commit> (full hashes)',
    );
    process.exit(1);
  }
  git('merge-base', '--is-ancestor', base, head);
  const refused = [];
  const accepted = new Set();
  // Newest first: the pull request that accepts a commit comes after it.
  // A merge is judged whole, so the commits inside a pull request aren't walked.
  for (const commit of git('rev-list', '--first-parent', `${base}..${head}`)
    .split('\n')
    .filter(Boolean)) {
    const problems = commitProblems(fromGit(commit));
    let verdict = 'post';
    if (problems.length > 0) {
      if (mergedByPullRequest(commit)) {
        verdict = 'pull request';
        acceptedIn(commit).forEach(hash => accepted.add(hash));
      } else if (accepted.has(commit))
        verdict = 'accepted by a later pull request';
      else {
        verdict = `REFUSED: ${problems.join('; ')}`;
        refused.push(commit);
      }
    }
    console.log(`${commit.slice(0, 8)} ${verdict}`);
  }
  if (refused.length > 0) {
    console.log(
      `\nNot published. After looking at each refused commit, a pull request that adds\nthese lines to ${ACCEPTED_FILE} lets them through:\n${refused.join('\n')}`,
    );
  }
  process.exit(refused.length > 0 ? 1 : 0);
}
