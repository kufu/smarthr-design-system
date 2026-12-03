import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { absolutizeLinks, convertJsxTable, convertTokenMdx, stripImports } from './token-docs.js';

const colorTokens = {
  BASE_COLORS: { WHITE: '#ffffff', BLUE_100: '#0077c7' },
  GREY_SCALE: { GREY_5: '#f8f7f6' },
  SEMANTIC_COLORS: { MAIN: '#0077c7', WHITE: '#ffffff', COLUMN: '#f8f7f6' },
};
const options = {
  pageUrl: 'https://smarthr.design/products/design-tokens/color/',
  colorTokens,
  primitiveColorGroups: ['BASE_COLORS', 'GREY_SCALE'],
};

describe('convertTokenMdx', () => {
  it('ColorToken を見出しと値に展開し、子要素の説明文を残す', () => {
    const mdx = `---
title: '色'
description: '色の説明'
---
import ColorToken from '@/components/article/ColorToken/ColorToken'

<ColorToken name="COLUMN">

##### 利用用途

\`WHITE\`の上で使う囲み色に使います。

</ColorToken>
`;
    const { markdown } = convertTokenMdx(mdx, options);
    assert.match(markdown, /^# 色\n\n色の説明\n/);
    assert.match(markdown, /#### `COLUMN`\n\n値：`#f8f7f6`（プリミティブトークン `GREY_5`）/);
    assert.match(markdown, /##### 利用用途\n\n`WHITE`の上で使う囲み色に使います。/);
    assert.doesNotMatch(markdown, /ColorToken|import/);
  });

  it('ColorPaletteList は定数の表に、ColorPalette は値の行にする', () => {
    const mdx = `---
title: '色'
---
<ColorPaletteList colors={BASE_COLORS} />

<ColorPalettesWrapper>
  <ColorPalette colorValue={SEMANTIC_COLORS.MAIN} colorName="新" />
  <ColorPalette colorValue="#00a5ab" colorName="旧" />
</ColorPalettesWrapper>
`;
    const { markdown } = convertTokenMdx(mdx, options);
    assert.match(markdown, /\| `WHITE` \| `#ffffff` \|\n\| `BLUE_100` \| `#0077c7` \|/);
    assert.match(markdown, /- 新：`#0077c7`\n- 旧：`#00a5ab`/);
    assert.doesNotMatch(markdown, /ColorPalette/);
  });

  it('見た目だけのサンプルは落とし、お知らせは引用にする', () => {
    const mdx = `---
title: '影'
---
import { ShadowSample } from './_components'

本文

<ComponentPreview>
  <ShadowSample depth={0} />
</ComponentPreview>

<Groupbox className="shr-mt-1">
  <ResponseMessage status="info">現在\`OVERLAY\`は使用されていません。</ResponseMessage>
</Groupbox>
`;
    const { markdown } = convertTokenMdx(mdx, options);
    assert.doesNotMatch(markdown, /ShadowSample|ComponentPreview|Groupbox/);
    assert.match(markdown, /^> 現在`OVERLAY`は使用されていません。$/m);
  });

  it('本文の最初の段落が description と同じなら、description を重ねて出さない', () => {
    const mdx = `---
title: '余白'
description: '余白トークンは、主にレイアウトで使われるトークンです。'
---
余白トークンは、主にレイアウトで使われるトークンです。
`;
    const { markdown } = convertTokenMdx(mdx, options);
    assert.equal(markdown.match(/余白トークンは/g)?.length, 1);
  });

  it('コードブロックの中は変換しない', () => {
    const mdx = `---
title: 't'
---
\`\`\`tsx
import { Foo } from 'bar'
<Unknown />
\`\`\`
`;
    const { markdown } = convertTokenMdx(mdx, options);
    assert.match(markdown, /import \{ Foo \} from 'bar'\n<Unknown \/>/);
  });

  it('扱いを決めていないコンポーネントがあれば止める', () => {
    const mdx = `---
title: 't'
---
<NewSample />
`;
    assert.throws(() => convertTokenMdx(mdx, options), /<NewSample> を変換できません/);
  });

  it('存在しない色のトークンは止める', () => {
    const mdx = `---
title: 't'
---
<ColorToken name="NOPE"></ColorToken>
`;
    assert.throws(() => convertTokenMdx(mdx, options), /SEMANTIC_COLORS.NOPE/);
  });
});

describe('convertJsxTable', () => {
  it('Th・Td を Markdown の表にし、サンプルだけの列を落とす', () => {
    const table = `<Table>
  <thead><tr><Th>種類</Th><Th>フォントサイズ</Th><Th>サンプル</Th></tr></thead>
  <tbody>
    <tr><Td>標準</Td><Td><code>M</code></Td><Td><SampleText size={'M'}>文</SampleText></Td></tr>
  </tbody>
</Table>`;
    assert.equal(convertJsxTable(table), '| 種類 | フォントサイズ |\n| :--- | :--- |\n| 標準 | `M` |');
  });
});

describe('stripImports', () => {
  it('複数行の import も落とす', () => {
    const src = "import {\n  A,\n  B,\n} from '@/x'\nimport C from './c'\n本文";
    assert.equal(stripImports(src).trim(), '本文');
  });
});

describe('absolutizeLinks', () => {
  it('サイト内リンクとページ内リンクを絶対 URL にする', () => {
    assert.equal(
      absolutizeLinks('[Panel](/products/components/panel/) と [透明色](#h3-6) と [外](https://example.com/)', options.pageUrl),
      '[Panel](https://smarthr.design/products/components/panel/) と [透明色](https://smarthr.design/products/design-tokens/color/#h3-6) と [外](https://example.com/)',
    );
  });
});
