import assert from 'node:assert/strict';
import { test } from 'node:test';
import { nextVersion, parseCommit, renderNotes } from './release-notes.mjs';

const sha = '1234567890abcdef';
const initial = '0.1.0-beta.1';
const feature = parseCommit(
  sha,
  'feat(api): adicionar rota de saúde\n\nRetorna HTTP 200.',
);
const fix = parseCommit(sha, 'fix: corrigir a porta padrão');

test('usa a versão inicial e incrementa a beta sem editar o pacote', () => {
  assert.equal(nextVersion(initial, null, [feature]), initial);
  assert.equal(nextVersion(initial, initial, [fix]), '0.1.0-beta.2');
  assert.equal(
    nextVersion(initial, '0.1.0-beta.9', [feature]),
    '0.1.0-beta.10',
  );
  assert.equal(nextVersion('0.1.0', initial, [fix]), '0.1.0');
});

test('em versões estáveis prevalece a mudança de maior impacto', () => {
  const breaking = parseCommit(sha, 'refactor(api)!: remover rota antiga');
  const footer = parseCommit(
    sha,
    'fix: mudar resposta\n\nBREAKING CHANGE: novo formato',
  );
  assert.equal(nextVersion(initial, '1.0.0', [fix]), '1.0.1');
  assert.equal(nextVersion(initial, '1.0.0', [fix, feature]), '1.1.0');
  assert.equal(nextVersion(initial, '1.0.0', [feature, breaking]), '2.0.0');
  assert.equal(footer.section, 'breaking');
});

test('preenche apenas as seções usadas e preserva o texto dos commits', () => {
  const notes = renderNotes({
    repo: 'https://github.com/tgt/api',
    version: initial,
    sha,
    commits: [feature, fix, parseCommit(sha, 'Ajustar o README')],
  });
  assert.match(notes, /Novidades[\s\S]+adicionar rota de saúde/);
  assert.match(notes, /Retorna HTTP 200\./);
  assert.match(notes, /Correções[\s\S]+corrigir a porta padrão/);
  assert.match(notes, /Outras mudanças[\s\S]+Ajustar o README/);
  assert.ok(notes.includes(`/commit/${sha}`));
  assert.ok(notes.includes(`/raw/${sha}/public/images/site/tgt.svg`));
  assert.doesNotMatch(notes, /{{|### 📖 Documentação/);
});
