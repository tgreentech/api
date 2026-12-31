import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import semver from 'semver';

const template = readFileSync(
  new URL('../releases/MODELO.md', import.meta.url),
  'utf8',
);

const sections = new Map([
  ['breaking', '⚠️ Mudanças incompatíveis'],
  ['feat', '✨ Novidades'],
  ['fix', '🐛 Correções'],
  ['perf', '⚡ Desempenho'],
  ['docs', '📖 Documentação'],
  ['test', '🧪 Testes'],
  ['other', '🛠️ Outras mudanças'],
]);

export function parseCommit(sha, message) {
  const [title, ...lines] = message.trim().split(/\r?\n/);
  const match = /^(\w+)(?:\(([^)]+)\))?(!)?:\s+(.+)$/.exec(title);
  const breaking = match?.[3] || /^BREAKING[ -]CHANGE:/m.test(message);
  const type = match?.[1]?.toLowerCase();
  const body = lines
    .filter((line) => !/^(Co-authored-by|Signed-off-by):/i.test(line))
    .join('\n')
    .trim();
  return {
    sha,
    section: breaking ? 'breaking' : sections.has(type) ? type : 'other',
    scope: match?.[2],
    subject: match?.[4] ?? title,
    body,
  };
}

export function nextVersion(initial, previous, commits) {
  if (!previous || semver.gt(initial, previous)) return initial;
  if (semver.prerelease(previous)) return semver.inc(previous, 'prerelease');
  const types = new Set(commits.map((commit) => commit.section));
  if (types.has('breaking')) return semver.inc(previous, 'major');
  if (types.has('feat')) return semver.inc(previous, 'minor');
  return semver.inc(previous, 'patch');
}

function escapeMarkdown(text) {
  return text.replace(/[\\`*_[\]<>#|~]/g, '\\$&');
}

function entry({ sha, scope, subject, body }, repo) {
  const label = scope ? `**${escapeMarkdown(scope)}** · ` : '';
  const link = `[\`${sha.slice(0, 7)}\`](${repo}/commit/${sha})`;
  const details = body
    ? `\n\n  ${escapeMarkdown(body).replaceAll('\n', '\n  ')}`
    : '';
  return `- ${label}${escapeMarkdown(subject)} (${link})${details}`;
}

export function renderNotes({ version, commits, repo, sha, previous }) {
  const groups = [];
  for (const [key, heading] of sections) {
    const items = commits.filter((commit) => commit.section === key);
    if (items.length) {
      groups.push(
        `### ${heading}\n\n${items.map((item) => entry(item, repo)).join('\n')}`,
      );
    }
  }
  const changesUrl = previous
    ? `${repo}/compare/${previous}...${sha}`
    : `${repo}/commits/${sha}`;
  return template
    .replaceAll('../../public/images/', `${repo}/raw/${sha}/public/images/`)
    .replace('{{version}}', version)
    .replace('{{changesUrl}}', changesUrl)
    .replace('{{changes}}', () => groups.join('\n\n'));
}
