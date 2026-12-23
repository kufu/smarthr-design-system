import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import {
  type ArticlePage,
  buildNameRules,
  collectPageBlocks,
  collectProseBlocks,
  collectTokenReferences,
  extractLinkedPages,
  extractTokenNames,
  inlineMdxImports,
  loadArticlePages,
  matchesRules,
  parseMarkdownTables,
  renderTokenReferences,
} from './token-references.js';

const page = (dir: string, title: string, mdx = ''): ArticlePage => ({
  dir,
  title,
  url: `https://smarthr.design/${dir}/`,
  mdxFiles: mdx ? [{ file: `${dir}/index.mdx`, source: mdx }] : [],
});

describe('parseMarkdownTables', () => {
  it('先頭と末尾の | を省いた表も読む', () => {
    const tables = parseMarkdownTables(['大きさ | 幅トークン', ':--- | :---', '`NARROW` | `col6`', '', '本文']);
    assert.equal(tables.length, 1);
    assert.deepEqual(tables[0].rows, [['`NARROW`', '`col6`']]);
  });
});

describe('extractTokenNames', () => {
  it('表の1列目のトークン名と、ColorToken・ColorPalette のトークン名を集める', () => {
    const mdx = `---
title: 't'
---
| トークン名 | 値 |
| :--- | :--- |
| \`NORMAL\`（標準） | 1.5 |
| *chatplus* | 9999 |

<ColorToken name="MAIN" value="#0077c7">
</ColorToken>

<ColorPalettesWrapper>
  <ColorPalette colorName="GREY_5" colorValue="#f8f7f6" />
  <ColorPalette colorValue="#00a5ab" colorName="旧" />
</ColorPalettesWrapper>
`;
    assert.deepEqual(extractTokenNames(mdx).sort(), ['GREY_5', 'MAIN', 'NORMAL']);
  });
});

describe('extractLinkedPages', () => {
  it('コンポーネントとデザインパターンへのリンクだけを集める', () => {
    const mdx =
      '[Container](/products/components/layout/container/#h3-0) [色](/products/design-tokens/color/) [表](/products/design-patterns/smarthr-table/)';
    assert.deepEqual(extractLinkedPages(mdx), ['products/components/layout/container', 'products/design-patterns/smarthr-table']);
  });
});

describe('buildNameRules / matchesRules', () => {
  const rules = buildNameRules(['1.5', 'LAYER2', 'S', 'DEFAULT'], new Set(['DEFAULT']));

  it('名前の形で探し方を決める', () => {
    assert.deepEqual(
      rules.map((r) => r.kind),
      ['numeric', 'distinctive', 'backtick', 'backtick'],
    );
  });

  it('数字の名前は px を添えた書き方だけを拾う', () => {
    assert.ok(matchesRules('画面の下辺から 1.5（24px）の余白', rules, false));
    assert.ok(!matchesRules('1.5 倍', rules, false));
    assert.ok(!matchesRules('11.5（184px）', rules, false));
  });

  it('紛らわしい名前は、リンク先のページでバッククォートつきのものだけを拾う', () => {
    assert.ok(!matchesRules('サイズ `S` を使う', rules, false));
    assert.ok(matchesRules('サイズ `S` を使う', rules, true));
    assert.ok(!matchesRules('S サイズ', rules, true));
  });

  it('取り違えにくい名前は、どのページでも識別子の区切りで拾う', () => {
    assert.ok(matchesRules('LAYER2 を使う', rules, false));
    assert.ok(!matchesRules('LAYER20 を使う', rules, false));
  });
});

const spacingMdx = `---
title: 'よくあるテーブル'
---
## 構成

### 4. 一時操作エリア
テーブルのデータに影響しない操作をまとめたエリアです。

#### Panel外の下部に配置する操作の例

| 操作名 | 役割 |
| :--- | :--- |
| テーブルのページ送り | Pagination を配置します。 |

\`\`\`tsx
<Stack gap={0.5}>
\`\`\`

## レイアウト

### デフォルトのレイアウト
要素間の余白は以下のとおりです。

| 要素 | 余白 |
| :--- | :--- |
| テーブルを含むPanelと、Panel外の下部の一時操作エリアの間 | \`1.5（24px）\` |

実装例：

## モバイル

### 一時操作エリア
モバイルの説明。
`;

describe('collectPageBlocks', () => {
  const rules = buildNameRules(['1.5'], new Set());

  it('値を書いた表を、祖先の節の説明文と一緒に集める', () => {
    const blocks = collectPageBlocks(spacingMdx, rules);
    const layout = blocks.find((b) => b.path.join(' > ') === 'レイアウト > デフォルトのレイアウト');
    assert.ok(layout);
    assert.deepEqual(layout.tables[0].prose, ['要素間の余白は以下のとおりです。']);
    assert.match(layout.tables[0].lines.join('\n'), /1\.5（24px）/);
  });

  it('表に出てくる用語の節（最初の1つ）を、説明と表ごと集める', () => {
    const paths = collectPageBlocks(spacingMdx, rules).map((b) => b.path.join(' > '));
    assert.deepEqual(paths, [
      '構成 > 4. 一時操作エリア',
      '構成 > 4. 一時操作エリア > Panel外の下部に配置する操作の例',
      'レイアウト > デフォルトのレイアウト',
    ]);
  });

  it('数字のトークンがなければ何も集めない', () => {
    assert.deepEqual(collectPageBlocks(spacingMdx, buildNameRules(['LAYER2'], new Set())), []);
  });
});

describe('collectPageBlocks（トークン名の節）', () => {
  const containerMdx = `---
title: 'Container'
---
## レイアウト

### コンテナの大きさ

\`size\` props を使ってコンテナの大きさを指定できます。

大きさ | 幅トークン
:--- | :---
\`WIDE\` | \`col9\`

#### \`WIDE\`

複数カラムのレイアウトに使います。

主に以下のページレイアウトが対象です。
- [サイドナビゲーションとコンテンツの2カラム](/products/design-patterns/page-layout/#h3-12)

### コンテナのパディング

関係のない節。
`;
  const rules = buildNameRules(['WIDE', 'col9'], new Set());

  it('リンク先のページでは、見出しがトークン名の節を祖先の説明文ごと集める', () => {
    const blocks = collectPageBlocks(containerMdx, rules, true);
    assert.deepEqual(
      blocks.map((b) => b.path.join(' > ')),
      ['レイアウト > コンテナの大きさ', 'レイアウト > コンテナの大きさ > `WIDE`'],
    );
    assert.deepEqual(blocks[0].prose, ['`size` props を使ってコンテナの大きさを指定できます。']);
    assert.match(blocks[1].prose.join('\n'), /主に以下のページレイアウトが対象です。\n- \[サイドナビゲーション/);
  });

  it('リンクしていないページでは集めない', () => {
    assert.deepEqual(collectPageBlocks(containerMdx, rules, false), []);
  });
});

describe('collectProseBlocks', () => {
  const rules = buildNameRules(['TEXT_GREY', 'M'], new Set());
  const mdx = `---
title: 'Tooltip'
---
import { Foo } from './foo'

## レイアウト

### アイコン

補足する対象の横に <FaCircleInfoIcon color="TEXT_GREY" /> アイコンを配置します。
アイコンの色には[\`TEXT_GREY\`](/products/design-tokens/color/#h3-2)を使います。

関係のない段落です。

### 文字

文字の大きさは[フォントサイズ](/products/design-tokens/color/)を参照し、\`M\` 以上を使ってください。

## 関連するページ

* [色](/products/design-tokens/color/)
* [余白](/products/design-tokens/spacing/)

## 一覧

使い分けは次のとおりです。
- 補足には TEXT_GREY を使う
- 関係のない項目

| 列 | 値 |
| :-- | :-- |
| 色 | TEXT_GREY |
`;

  it('トークンページへのリンクかトークン名を含む段落を、見出しの並びと一緒に集める', () => {
    const blocks = collectProseBlocks(mdx, rules, { tokenPagePath: 'products/design-tokens/color' });
    assert.deepEqual(blocks[0].path, ['レイアウト', 'アイコン']);
    assert.deepEqual(blocks[0].paragraphs, [
      [
        '補足する対象の横に `<FaCircleInfoIcon color="TEXT_GREY" />` アイコンを配置します。',
        'アイコンの色には[`TEXT_GREY`](/products/design-tokens/color/#h3-2)を使います。',
      ],
    ]);
    assert.deepEqual(blocks[1].path, ['レイアウト', '文字']);
  });

  it('リンクだけのリストと、表の行は集めない', () => {
    const out = JSON.stringify(collectProseBlocks(mdx, rules, { tokenPagePath: 'products/design-tokens/color' }));
    assert.doesNotMatch(out, /関連するページ|\[色\]|\| 色/);
  });

  it('リストは、当たった項目だけを前置きの行と一緒に集める', () => {
    const blocks = collectProseBlocks(mdx, rules, { tokenPagePath: 'products/design-tokens/color' });
    assert.deepEqual(blocks.at(-1), {
      path: ['一覧'],
      paragraphs: [['使い分けは次のとおりです。', '- 補足には TEXT_GREY を使う']],
    });
  });

  it('紛らわしい名前は、トークンページからリンクしているページでだけ拾う', () => {
    const src = "---\ntitle: 't'\n---\n## 見出し\n\n大きさは `M` にします。\n";
    assert.equal(collectProseBlocks(src, rules).length, 0);
    assert.equal(collectProseBlocks(src, rules, { linked: true }).length, 1);
  });
});

describe('inlineMdxImports', () => {
  it('取り込んでいる mdx を、置いている行に展開する', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inline-mdx-'));
    fs.mkdirSync(path.join(dir, '_components'));
    fs.mkdirSync(path.join(dir, 'step'));
    fs.writeFileSync(
      path.join(dir, '_components', 'Padding.mdx'),
      "import Foo from 'foo'\n\n左右のパディングは`0（0px）`とします。\n",
    );
    const file = path.join(dir, 'step', 'index.mdx');
    const src = "---\ntitle: 't'\n---\nimport Padding from '../_components/Padding.mdx'\n\n## 余白\n\n<Padding />\n";
    const out = inlineMdxImports(src, file);
    assert.match(out, /## 余白\n\n左右のパディングは`0（0px）`とします。\n/);
    assert.doesNotMatch(out, /<Padding \/>|import Foo/);
  });
});

describe('loadArticlePages', () => {
  it('非推奨のページは読み込まない', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'load-pages-'));
    for (const [name, front] of [
      ['base', "title: 'Base'\ndeprecated: true"],
      ['panel', "title: 'Panel'"],
    ]) {
      fs.mkdirSync(path.join(dir, 'products/components', name), { recursive: true });
      fs.writeFileSync(path.join(dir, 'products/components', name, 'index.mdx'), `---\n${front}\n---\n本文\n`);
    }
    assert.deepEqual(
      loadArticlePages(dir).map((p) => p.title),
      ['Panel'],
    );
  });
});

describe('collectTokenReferences', () => {
  it('同じ段落は最初のページにだけ載せ、ほかのページ名を添える', () => {
    const rules = buildNameRules(['FULL', 'S'], new Set());
    const mdx = "---\ntitle: 't'\n---\n## 余白\n\n横幅には `FULL` を使います。\n";
    const refs = collectTokenReferences({
      rules,
      linkedPages: [],
      pages: [
        page('products/components/dialog/action-dialog', 'ActionDialog', mdx),
        page('products/components/dialog/message-dialog', 'MessageDialog', mdx),
        page('products/components/button', 'Button', "---\ntitle: 't'\n---\n## 概要\n\n関係のない段落です。\n"),
      ],
    });
    assert.equal(refs.length, 1);
    const out = renderTokenReferences(refs, 'ダミー');
    assert.match(out, /^# ダミー：ほかのページにある基準\n/);
    assert.match(out, /## ActionDialog\n\n出典：https:\/\/smarthr\.design\/products\/components\/dialog\/action-dialog\//);
    assert.match(out, /横幅には `FULL` を使います。\n（MessageDialog にも同じ記述）\n/);
    assert.doesNotMatch(out, /## MessageDialog|関係のない段落|チェックリスト|\[must\]/);
  });

  it('値の表が多いページを先に並べる', () => {
    const refs = collectTokenReferences({
      rules: buildNameRules(['1.5'], new Set()),
      linkedPages: [],
      pages: [
        page(
          'products/components/float-area',
          'FloatArea',
          "---\ntitle: 't'\n---\n## 余白\n\n下辺から 1.5（24px）の余白を取ります。\n",
        ),
        page('products/design-patterns/smarthr-table', 'よくあるテーブル', spacingMdx),
      ],
    });
    assert.deepEqual(
      refs.map((r) => r.page.title),
      ['よくあるテーブル', 'FloatArea'],
    );
  });

  it('集めるものがなければ空文字を返す', () => {
    assert.equal(renderTokenReferences([], 'ダミー'), '');
  });
});
