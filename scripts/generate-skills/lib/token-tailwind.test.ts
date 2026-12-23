import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildTailwindSections, extractTokenValues, renderTailwindClasses, sameValue } from './token-tailwind.js';

describe('extractTokenValues', () => {
  it('表の値（px の列があれば px）と、ColorToken・ColorPalette の値を読む', () => {
    const mdx = `---
title: 't'
---
| トークン名 | 値（rem） | 値（px） |
| :--- | :--- | :--- |
| \`1.5\` | 1.5rem | 24px |

<ColorToken name="COLUMN" value="#f8f7f6">
</ColorToken>
<ColorPalette colorName="GREY_5" colorValue="#f8f7f6" />
<ColorPalette colorValue="#767676" colorName="旧" />
`;
    const values = extractTokenValues(mdx);
    assert.equal(values.get('1.5'), '24px');
    assert.equal(values.get('COLUMN'), '#f8f7f6');
    assert.equal(values.get('GREY_5'), '#f8f7f6');
    assert.equal(values.has('旧'), false);
  });
});

describe('sameValue', () => {
  it('3桁の色、rem と px、0 の単位の違いを同じとみなす', () => {
    assert.ok(sameValue('#fff', '#FFFFFF'));
    assert.ok(sameValue('1.5rem', '24px'));
    assert.ok(sameValue('0', '0px'));
    assert.ok(sameValue('0.667rem', '0.6666666666666666rem'));
    assert.ok(!sameValue('9999px', '10000px'));
  });
});

describe('buildTailwindSections', () => {
  const theme = {
    backgroundColor: { column: '#f8f7f6', 'column-darken': '#edeae8', 'base-grey': '#f5f4f3', inherit: 'inherit' },
    textColor: { grey: '#706d65' },
    borderRadius: { s: '4px', full: '9999px' },
    zIndex: { 0: '0', 'fixed-menu': '100' },
    fontSize: { sm: '0.8571428571428571rem' },
  };
  const pages = [
    {
      slug: 'color',
      names: ['COLUMN', 'TEXT_GREY', 'GREY_6'],
      values: new Map([
        ['COLUMN', '#f8f7f6'],
        ['TEXT_GREY', '#706d65'],
        ['GREY_6', '#f5f4f3'],
      ]),
    },
    {
      slug: 'radius',
      names: ['s', 'full'],
      values: new Map([
        ['s', '4px'],
        ['full', '10000px'],
      ]),
    },
    {
      slug: 'z-index',
      names: ['DEFAULT', 'FIXED_MENU'],
      values: new Map([
        ['DEFAULT', '0'],
        ['FIXED_MENU', '100'],
      ]),
    },
    { slug: 'typography', names: ['S'], values: new Map([['S', '0.857rem']]) },
  ];
  const sections = buildTailwindSections(theme, pages);
  const row = (cls: string) => sections.flatMap((s) => s.rows).find((r) => r.className === cls);

  it('名前でトークンと突き合わせる（文字色は TEXT_ を付けた名前も見る）', () => {
    assert.equal(row('shr-bg-column')?.token, 'COLUMN');
    assert.equal(row('shr-text-grey')?.token, 'TEXT_GREY');
    assert.equal(row('shr-z-fixed-menu')?.token, 'FIXED_MENU');
    assert.equal(row('shr-text-sm')?.token, 'S');
    assert.equal(row('shr-text-sm')?.value, '0.857rem');
  });

  it('-darken は、トークンページにないことと元の色を書く', () => {
    assert.equal(row('shr-bg-column-darken')?.token, null);
    assert.match(row('shr-bg-column-darken')?.note ?? '', /トークンページにはない（元の色は `COLUMN`）/);
  });

  it('名前で当たらないものは、値が同じトークンを添える', () => {
    assert.match(row('shr-bg-base-grey')?.note ?? '', /値が同じトークン：`GREY_6`/);
    assert.match(row('shr-z-0')?.note ?? '', /`DEFAULT`/);
  });

  it('トークンページの値と違うものは備考に書く', () => {
    assert.match(row('shr-rounded-full')?.note ?? '', /トークンページの値は 10000px/);
    assert.equal(row('shr-rounded-s')?.note, '');
  });

  it('CSS のキーワードはトークンにないものを載せない', () => {
    assert.equal(row('shr-bg-inherit'), undefined);
  });

  it('表にする', () => {
    const out = renderTailwindClasses(sections, '104.0.0');
    assert.match(out, /^# Tailwind CSS のクラス名とトークン\n/);
    assert.match(out, /## 背景色（`tokens\/color\.mdx`）/);
    assert.match(out, /\| `shr-bg-column` \| #f8f7f6 \| `COLUMN` \| {2}\|/);
  });
});
