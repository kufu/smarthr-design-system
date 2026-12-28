import assert from 'node:assert/strict';
import { test } from 'node:test';

import { inline, markdownToBlocks } from './markdown.ts';

test('インラインコード・リンク・太字・裸の URL を書式つきにする', () => {
  assert.deepEqual(inline('`screenTitle` を [Heading](https://smarthr.design/) に **追記** https://example.com'), [
    { type: 'text', text: { content: 'screenTitle' }, annotations: { code: true } },
    { type: 'text', text: { content: ' を ' } },
    { type: 'text', text: { content: 'Heading', link: { url: 'https://smarthr.design/' } } },
    { type: 'text', text: { content: ' に ' } },
    { type: 'text', text: { content: '追記' }, annotations: { bold: true } },
    { type: 'text', text: { content: ' ' } },
    { type: 'text', text: { content: 'https://example.com', link: { url: 'https://example.com' } } },
  ]);
});

test('2000 文字を超えるテキストは分割する', () => {
  const items = inline('あ'.repeat(4500));
  assert.deepEqual(
    items.map((item) => item.text.content.length),
    [2000, 2000, 500],
  );
});

test('見出し・箇条書き・チェックボックス・番号付きリスト・コードをブロックにする', () => {
  const blocks = markdownToBlocks(
    [
      '## 課題・背景',
      '<!-- テンプレートのコメント -->',
      '一行目',
      '二行目',
      '',
      '## やったこと',
      '- 追記した',
      '  - 入れ子',
      '- ',
      '1. 手順',
      '- [x] 済み',
      '- [ ] 未',
      '```ts',
      'const a = 1',
      '```',
      '> 引用',
    ].join('\r\n'),
  );

  assert.deepEqual(
    blocks.map((block) => block.type),
    ['heading_3', 'paragraph', 'heading_3', 'bulleted_list_item', 'numbered_list_item', 'to_do', 'to_do', 'code', 'quote'],
  );

  const paragraph = blocks[1].paragraph as { rich_text: Array<{ text: { content: string } }> };
  assert.equal(paragraph.rich_text[0].text.content, '一行目\n二行目');

  const bullet = blocks[3].bulleted_list_item as { children?: Array<{ type: string }> };
  assert.deepEqual(
    bullet.children?.map((child) => child.type),
    ['bulleted_list_item'],
  );

  assert.equal((blocks[5].to_do as { checked: boolean }).checked, true);
  assert.equal((blocks[6].to_do as { checked: boolean }).checked, false);

  const code = blocks[7].code as { rich_text: Array<{ text: { content: string } }> };
  assert.equal(code.rich_text[0].text.content, 'const a = 1');
});
