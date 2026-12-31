import { execFileSync } from 'node:child_process';
import process from 'node:process';
import pkg from '../../package.json' with { type: 'json' };
import { nextVersion, parseCommit, renderNotes } from './release-notes.mjs';

const {
  BEFORE_SHA,
  GH_TOKEN,
  GITHUB_API_URL,
  GITHUB_REF,
  GITHUB_REPOSITORY,
  GITHUB_SHA,
  GITHUB_SERVER_URL,
} = process.env;

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8' }).trimEnd();
}

async function request(path, payload) {
  const url = `${GITHUB_API_URL}/repos/${GITHUB_REPOSITORY}/releases${path}`;
  const response = await globalThis.fetch(url, {
    method: payload ? 'POST' : 'GET',
    headers: {
      Authorization: `Bearer ${GH_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });
  if (!payload && response.status === 404) return null;
  if (!response.ok) {
    throw new Error(
      `GitHub Releases retornou HTTP ${response.status} em ${url}.`,
    );
  }
  return response.json();
}

function readCommits(previous) {
  const start = previous
    ? `refs/tags/${previous}`
    : BEFORE_SHA && !/^0+$/.test(BEFORE_SHA)
      ? BEFORE_SHA
      : null;
  const range = start ? `${start}..${GITHUB_SHA}` : GITHUB_SHA;
  const log = git(
    'log',
    '-z',
    '--reverse',
    '--no-merges',
    '--format=%H%x00%B',
    range,
    '--',
  );
  const fields = log.split('\0');
  const commits = [];
  for (let i = 0; i + 1 < fields.length; i += 2) {
    commits.push(parseCommit(fields[i], fields[i + 1]));
  }
  return commits;
}

async function publish() {
  if (GITHUB_REF !== 'refs/heads/main' || !GH_TOKEN) {
    throw new Error(
      'A publicação exige um push na main e o token do GitHub Actions.',
    );
  }
  const latest = await request('/latest');
  const previous = latest?.tag_name;
  const commits = readCommits(previous);
  if (!commits.length) {
    process.stdout.write('Nenhum commit novo para publicar.\n');
    return;
  }

  const version = nextVersion(pkg.version, previous, commits);
  const tag = git('tag', '--list', version);
  if (tag && git('rev-list', '-1', `refs/tags/${version}`) !== GITHUB_SHA) {
    throw new Error(`A tag ${version} já aponta para outro commit.`);
  }
  const body = renderNotes({
    version,
    previous,
    commits,
    repo: `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}`,
    sha: GITHUB_SHA,
  });
  const result = await request('', {
    tag_name: version,
    name: version,
    target_commitish: GITHUB_SHA,
    make_latest: 'true',
    body,
  });
  process.stdout.write(`Release publicada em ${result.html_url}\n`);
}

await publish();
