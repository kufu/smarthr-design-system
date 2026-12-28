import { createRequire } from 'node:module';

import matter from 'gray-matter';

import { splitByCodeFence } from './token-docs.js';
import { parseMarkdownTables } from './token-references.js';

/**
 * smarthr-ui の Tailwind CSS の preset（`smarthr-ui/lib/smarthr-ui-preset`）のクラス名と、
 * トークンページのトークン名との対応表を作る。
 *
 * - preset の theme の値（`backgroundColor.column` など）から、クラス名（`shr-bg-column`）を作る
 * - トークン名とは名前で突き合わせる（`column` → `COLUMN`、文字色は `TEXT_` を付けた名前も見る）
 * - 名前で当たらないものは、値が同じトークンを添える
 * - `-darken` の付いたものは、マウスオーバー時などの色としてトークンページにないことを書く
 * - トークンページの値と preset の値が違うものは、備考に書く
 * 手で管理する一覧は持たない。ただし、Tailwind の名前の付け方の違い（`2xs` と `XXS` など）は下の表で対応づける。
 */

export type PresetTheme = Record<string, unknown>;

/** preset の theme を、関数（`backgroundColor` など）を解決した形で返す */
export function loadPresetTheme(): PresetTheme {
  const require = createRequire(import.meta.url);
  const mod = require('smarthr-ui/lib/smarthr-ui-preset');
  const config = (mod.default ?? mod) as { theme: Record<string, unknown> };
  const theme = config.theme;
  const lookup = (p: string) => p.split('.').reduce<unknown>((o, k) => (o as Record<string, unknown>)?.[k], theme);
  const resolve = (v: unknown) => (typeof v === 'function' ? (v as (a: unknown) => unknown)({ theme: lookup }) : v);
  const out: PresetTheme = {};
  for (const [k, v] of Object.entries(theme)) {
    if (k === 'extend') continue;
    out[k] = resolve(v);
  }
  for (const [k, v] of Object.entries((theme.extend as Record<string, unknown>) ?? {})) {
    const base = out[k];
    const value = resolve(v);
    out[k] = base && typeof base === 'object' && value && typeof value === 'object' ? { ...base, ...value } : (value ?? base);
  }
  return out;
}

/** `{ grey: { 5: '#f8f7f6', DEFAULT: '#706d65' } }` を `[['grey-5', ...], ['grey', ...]]` にする */
function flatten(obj: unknown, prefix = ''): Array<[string, string]> {
  if (!obj || typeof obj !== 'object') return [];
  const out: Array<[string, string]> = [];
  for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
    const key = k === 'DEFAULT' ? prefix : prefix ? `${prefix}-${k}` : k;
    if (v && typeof v === 'object') out.push(...flatten(v, key));
    else if (v !== undefined && v !== null) out.push([key, String(v)]);
  }
  return out;
}

// ---------------------------------------------------------------------------
// トークンページの値

/** トークンページから、トークン名と値の対応を読む（表の1・2列目、`<ColorToken name value>`、`<ColorPalette colorName colorValue>`） */
export function extractTokenValues(mdxSource: string): Map<string, string> {
  const { content } = matter(mdxSource);
  const text = splitByCodeFence(content)
    .filter((s) => !s.code)
    .map((s) => s.text)
    .join('\n');
  const values = new Map<string, string>();
  for (const table of parseMarkdownTables(text.split('\n'))) {
    for (const row of table.rows) {
      const name = row[0]?.match(/`([^`]+)`/)?.[1]?.trim();
      // 余白のように rem と px の列があるときは px を使う
      const px = row.slice(1).find((c) => /^-?[\d.]+px$/.test(c.trim()));
      const value = (px ?? row[1])?.trim();
      if (name && value && !values.has(name)) values.set(name, value);
    }
  }
  for (const m of text.matchAll(/<ColorToken\b[^>]*\bname="([^"]+)"[^>]*\bvalue="([^"]+)"/g)) values.set(m[1], m[2]);
  for (const m of text.matchAll(/<ColorPalette\b[^>]*>/g)) {
    const name = m[0].match(/\bcolorName="([A-Z][A-Z0-9_]*)"/)?.[1];
    const value = m[0].match(/\bcolorValue="([^"]+)"/)?.[1];
    if (name && value && !values.has(name)) values.set(name, value);
  }
  return values;
}

/** 比べられる形にする。比べられない値（rgba・関数など）は文字列のまま小文字にする */
function normalize(value: string): { num?: number; unit?: string; text: string } {
  let v = value.trim().toLowerCase().replace(/\s+/g, '');
  const hex = v.match(/^#([0-9a-f]{3})$/);
  if (hex) v = `#${[...hex[1]].map((c) => c + c).join('')}`;
  const n = v.match(/^(-?[\d.]+)(px|rem)?$/);
  if (n) {
    const num = parseFloat(n[1]);
    return n[2] === 'rem' ? { num: num * 16, unit: 'px', text: v } : { num, unit: n[2] ?? '', text: v };
  }
  return { text: v };
}

/** 表示用。`0.6666666666666666rem` のような長い小数を丸める */
function displayValue(value: string): string {
  return value.replace(/\d+\.\d{4,}/g, (n) => String(Math.round(parseFloat(n) * 1000) / 1000));
}

export function sameValue(a: string, b: string): boolean {
  const x = normalize(a);
  const y = normalize(b);
  if (x.num !== undefined && y.num !== undefined) {
    if (x.num === 0 && y.num === 0) return true;
    return x.unit === y.unit && Math.abs(x.num - y.num) < 0.02;
  }
  return x.text === y.text;
}

// ---------------------------------------------------------------------------
// 対応表

export type TailwindRow = {
  className: string;
  value: string;
  /** 対応するトークン名。なければ null */
  token: string | null;
  note: string;
};

export type TailwindSection = {
  title: string;
  /** トークンページ（`tokens/<slug>.mdx`） */
  slug: string;
  description: string;
  rows: TailwindRow[];
};

type SectionSpec = {
  title: string;
  slug: string;
  themeKey: string;
  classPrefix: string;
  description: string;
  /** クラス名の後ろの部分から、トークン名の候補を作る */
  candidates: (key: string) => string[];
  /** 表に載せないキー（負の余白など） */
  skip?: (key: string) => boolean;
};

const upper = (key: string) => key.replace(/[-.]/g, '_').toUpperCase();

/** Tailwind の大きさの名前と、トークンの名前の付け方の違い */
const FONT_SIZE_NAMES: Record<string, string> = {
  '2xs': 'XXS',
  xs: 'XS',
  sm: 'S',
  base: 'M',
  lg: 'L',
  xl: 'XL',
  '2xl': 'XXL',
};

const SPECS: SectionSpec[] = [
  {
    title: '背景色',
    slug: 'color',
    themeKey: 'backgroundColor',
    classPrefix: 'shr-bg-',
    description: '`shr-bg-*` のクラス。',
    candidates: (k) => [upper(k)],
  },
  {
    title: '文字色',
    slug: 'color',
    themeKey: 'textColor',
    classPrefix: 'shr-text-',
    description: '`shr-text-*` のクラス。`shr-text-left` などの文字揃えや、文字の大きさのクラスは含まない。',
    candidates: (k) => [`TEXT_${upper(k)}`, upper(k)],
  },
  {
    title: '線の色',
    slug: 'color',
    themeKey: 'borderColor',
    classPrefix: 'shr-border-',
    description:
      '`shr-border-*` の色のクラスのうち、線の色の専用のもの。`shr-border`（`default`）が `BORDER` にあたる。「そのほかの色」の色も `shr-border-*` で使える。',
    candidates: (k) => (k === 'default' ? ['BORDER'] : [upper(k), `BORDER_${upper(k)}`]),
  },
  {
    title: 'そのほかの色',
    slug: 'color',
    themeKey: 'colors',
    classPrefix: 'shr-*-',
    description:
      '`shr-border-*`・`shr-fill-*`・`shr-stroke-*` などで使う色（`*` の部分にクラスの種類が入る）。プリミティブトークン（`GREY_5` など）にあたるものが多い。',
    candidates: (k) => [upper(k), `TEXT_${upper(k)}`],
  },
  {
    title: '余白',
    slug: 'spacing',
    themeKey: 'spacing',
    classPrefix: 'shr-*-',
    description:
      '`shr-p-1`・`shr-mt-1.5`・`shr-gap-0.5`・`shr-top-1`・`shr-min-h-1` など、余白や位置・大きさを指定するクラスの数字（`*` の部分にクラスの種類が入る）。負の値（`shr-mt--1` など）も同じ数字の分だけある。',
    candidates: (k) => [k],
    skip: (k) => k.startsWith('-'),
  },
  {
    title: '影',
    slug: 'shadow',
    themeKey: 'boxShadow',
    classPrefix: 'shr-shadow-',
    description: '`shr-shadow-*` のクラス。',
    candidates: (k) => [upper(k.replace('layer-', 'layer'))],
  },
  {
    title: '角丸',
    slug: 'radius',
    themeKey: 'borderRadius',
    classPrefix: 'shr-rounded-',
    description: '`shr-rounded-*` のクラス。',
    candidates: (k) => [k],
  },
  {
    title: 'レイヤー順序（z-index）',
    slug: 'z-index',
    themeKey: 'zIndex',
    classPrefix: 'shr-z-',
    description:
      '`shr-z-*` のクラス。`shr-z-1` などの扱いは SKILL.md の「レイヤー順序（z-index）のトークンが対象にする範囲」を参照。',
    candidates: (k) => [upper(k)],
  },
  {
    title: '文字の大きさ',
    slug: 'typography',
    themeKey: 'fontSize',
    classPrefix: 'shr-text-',
    description: '`shr-text-*` の大きさのクラス。Tailwind の名前（`sm`・`base` など）とトークン名（`S`・`M` など）が違う。',
    candidates: (k) => (FONT_SIZE_NAMES[k] ? [FONT_SIZE_NAMES[k]] : []),
  },
  {
    title: '行送り',
    slug: 'leading',
    themeKey: 'lineHeight',
    classPrefix: 'shr-leading-',
    description: '`shr-leading-*` のクラス。',
    candidates: (k) => [upper(k)],
  },
  {
    title: '幅',
    slug: 'width',
    themeKey: 'width',
    classPrefix: 'shr-w-',
    description: '`shr-w-col*` のクラス。`shr-basis-col*` も同じ値を持つ。Tailwind 標準の `shr-w-full` などは含まない。',
    candidates: (k) => [k],
    skip: (k) => !/^col\d+$/.test(k),
  },
];

/** 値が同じトークン。名前の付け方の違いで当たらないもの（`shr-z-0` と `DEFAULT` など）を拾う */
function tokensWithSameValue(value: string, values: Map<string, string>): string[] {
  return [...values].filter(([, v]) => sameValue(v, value)).map(([name]) => name);
}

export function buildTailwindSections(
  theme: PresetTheme,
  tokenPages: Array<{ slug: string; names: string[]; values: Map<string, string> }>,
): TailwindSection[] {
  const bySlug = new Map(tokenPages.map((p) => [p.slug, p]));
  const sections: TailwindSection[] = [];
  for (const spec of SPECS) {
    const page = bySlug.get(spec.slug);
    if (!page) continue;
    const names = new Set(page.names);
    const rows: TailwindRow[] = [];
    for (const [key, value] of flatten(theme[spec.themeKey])) {
      if (spec.skip?.(key)) continue;
      if (['inherit', 'transparent', 'current', 'color-inherit', 'none', 'auto', 'em', 'px'].includes(key)) {
        // CSS のキーワードや単位そのものの値。TRANSPARENT など、トークンにあるものだけ載せる
        if (!spec.candidates(key).some((c) => names.has(c))) continue;
      }
      const className = `${spec.classPrefix}${key}`;
      const darken = key.endsWith('-darken');
      const token = darken ? null : (spec.candidates(key).find((c) => names.has(c)) ?? null);
      const notes: string[] = [];
      if (darken) {
        const baseToken = spec.candidates(key.replace(/-darken$/, '')).find((c) => names.has(c));
        notes.push(`マウスオーバー時などに使う濃い色。トークンページにはない${baseToken ? `（元の色は \`${baseToken}\`）` : ''}`);
      } else if (token) {
        // リンクを外す。別のトークンを使って書いた値（影の `TRANSPARENCY_30` など）は比べない
        const pageValue = page.values.get(token)?.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
        if (pageValue && !pageValue.includes('`') && !sameValue(pageValue, value)) {
          notes.push(`トークンページの値は ${pageValue}`);
        }
      } else {
        const same = tokensWithSameValue(value, page.values);
        notes.push(
          same.length
            ? `トークンページにない名前。値が同じトークン：${same.map((n) => `\`${n}\``).join('・')}`
            : 'トークンページにない',
        );
      }
      rows.push({ className, value: displayValue(value), token, note: notes.join('。') });
    }
    if (rows.length) sections.push({ title: spec.title, slug: spec.slug, description: spec.description, rows });
  }
  return sections;
}

export function renderTailwindClasses(sections: TailwindSection[], smarthrUiVersion: string): string {
  const parts: string[] = [
    '# Tailwind CSS のクラス名とトークン',
    '',
    `smarthr-ui（v${smarthrUiVersion}）の Tailwind CSS の preset にあるクラス名と、トークンページのトークン名の対応表。クラス名には \`shr-\` の接頭辞が付く。`,
    '',
    '- コードの中のクラス名から、どのトークンにあたるかを調べるときに使う。トークンの用途や使い分けは、対応するトークンページ（`tokens/<token>.mdx`）で確認すること。',
    '- 「トークンページにない」ものも、smarthr-ui の preset に定義されたクラスであり、デザインシステムの外の値ではない。マウスオーバー時の色（`-darken`）などがこれにあたる。トークンにないことだけを理由に指摘しない。',
    '- preset にない値（`shr-bg-[#f00]` のような任意の値や、Tailwind 標準のクラス）は、この表には載っていない。',
    '',
  ];
  for (const section of sections) {
    parts.push(`## ${section.title}（\`tokens/${section.slug}.mdx\`）`, '', section.description, '');
    parts.push('| クラス名 | 値 | トークン | 備考 |', '| --- | --- | --- | --- |');
    for (const row of section.rows) {
      parts.push(
        `| \`${row.className}\` | ${row.value.replace(/\|/g, '\\|')} | ${row.token ? `\`${row.token}\`` : '—'} | ${row.note} |`,
      );
    }
    parts.push('');
  }
  return parts.join('\n');
}
