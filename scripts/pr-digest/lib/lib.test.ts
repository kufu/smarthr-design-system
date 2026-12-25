import assert from 'node:assert/strict';
import { test } from 'node:test';

import { type PullRequestInfo, judge } from './judge.ts';
import { changedPagePaths, pageUrl } from './page-url.ts';
import { getSection } from './pr-body.ts';

const basePr: PullRequestInfo = {
  number: 1,
  title: 'docs: Heading の使用上の注意を追記',
  body: '',
  url: 'https://github.com/kufu/smarthr-design-system/pull/1',
  authorLogin: 'someone',
  authorType: 'User',
  labels: [],
  mergedAt: '2026-12-01T00:00:00Z',
  files: [{ filename: 'src/content/articles/products/components/heading/index.mdx', status: 'modified' }],
};

test('記事を変更した人の PR は対象', () => {
  assert.equal(judge(basePr).target, true);
});

test('Bot の PR は対象外', () => {
  assert.equal(judge({ ...basePr, authorLogin: 'renovate[bot]', authorType: 'Bot' }).target, false);
});

test('chore: のタイトルは対象外', () => {
  assert.equal(judge({ ...basePr, title: 'chore(deps): update astro' }).target, false);
});

test('記事を変更していない PR は対象外', () => {
  assert.equal(judge({ ...basePr, files: [{ filename: 'scripts/foo.ts', status: 'modified' }] }).target, false);
});

test('digest ラベルがあれば対象、no-digest ラベルがあれば対象外（no-digest を優先）', () => {
  assert.equal(judge({ ...basePr, title: 'chore: x', labels: ['digest'] }).target, true);
  assert.equal(judge({ ...basePr, labels: ['no-digest'] }).target, false);
  assert.equal(judge({ ...basePr, labels: ['digest', 'no-digest'] }).target, false);
});

test('PR テンプレートの節を抜き出す', () => {
  const body = [
    '## 課題・背景',
    '',
    '<!--',
    '簡単な概要を書こう。',
    '-->',
    '見出しの順番が書かれていない。',
    '',
    '## やったこと',
    '- 使用上の注意に追記',
    '',
    '## やらなかったこと',
    '- ',
  ].join('\r\n');
  assert.equal(getSection(body, '課題・背景'), '見出しの順番が書かれていない。');
  assert.equal(getSection(body, 'やったこと'), '- 使用上の注意に追記');
  assert.equal(getSection(body, 'やらなかったこと'), '');
  assert.equal(getSection(body, '存在しない節'), '');
});

test('変更ファイルからページのパスを求める', () => {
  const pages = new Set(['products/components/heading', 'products/components/dialog', 'accessibility', 'basics/illustration']);
  const exists = (path: string) => pages.has(path);
  const files = [
    'src/content/articles/products/components/heading/index.mdx',
    'src/content/articles/products/components/heading/checklist.yaml',
    'src/content/articles/products/components/dialog/_components/ActionDialog.mdx',
    'src/content/articles/products/components/dialog/_check/Sample.tsx',
    'src/content/articles/accessibility/images/low-vision-1.png',
    'src/content/articles/basics/illustration.mdx',
    'src/layouts/ArticleBody.astro',
  ].map((filename) => ({ filename, status: 'modified' }));

  assert.deepEqual(changedPagePaths(files, exists), [
    'accessibility',
    'basics/illustration',
    'products/components/dialog',
    'products/components/heading',
  ]);
});

test('削除されたファイルと、存在しないページは除く', () => {
  const files = [
    { filename: 'src/content/articles/old/index.mdx', status: 'removed' },
    { filename: 'src/content/articles/gone/index.mdx', status: 'modified' },
  ];
  assert.deepEqual(
    changedPagePaths(files, () => false),
    [],
  );
});

test('ページの URL は末尾スラッシュ付き', () => {
  assert.equal(pageUrl('products/components/heading'), 'https://smarthr.design/products/components/heading/');
});
