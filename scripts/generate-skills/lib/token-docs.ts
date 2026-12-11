import fs from 'node:fs';
import path from 'node:path';

import matter from 'gray-matter';

const SITE_ORIGIN = 'https://smarthr.design';

/** `src/constants/colorTokens.ts` の色の定数（グループ名 → トークン名 → 値） */
export type ColorTokenGroups = Record<string, Record<string, string>>;

export type TokenDocOptions = {
  /** ページの URL（例: https://smarthr.design/products/design-tokens/color/）。ページ内リンクを絶対 URL にするのに使う */
  pageUrl: string;
  /** 色の定数。`<ColorToken>`・`<ColorPaletteList>`・`<ColorPalette>` の値を引く */
  colorTokens?: ColorTokenGroups;
  /** プリミティブトークンのグループ名（例: BASE_COLORS）。セマンティックトークンが参照しているプリミティブトークン名を添えるのに使う */
  primitiveColorGroups?: string[];
};

export type TokenDoc = {
  title: string;
  description: string;
  /** AI が読める Markdown にした本文（`# タイトル` から始まる） */
  markdown: string;
};

/**
 * 値を持たない見た目だけのサンプル。ブロックごと（子要素も含めて）落とす。
 * 新しいコンポーネントがトークンページに使われたら、ここか convertJsx の変換に足す（足さないと生成が止まる）。
 */
const VISUAL_ONLY_BLOCKS = ['ComponentPreview', 'ShadowSample', 'SampleText'];
/** タグだけ落として中身を残すラッパー */
const TRANSPARENT_WRAPPERS = ['TableWrapper', 'Groupbox', 'BaseColumn', 'ColorPalettesWrapper'];

/** mdx の本文を、コードブロック（```〜```）とそれ以外に分ける。コードブロックの中は変換しない */
export function splitByCodeFence(body: string): Array<{ code: boolean; text: string }> {
  const segments: Array<{ code: boolean; text: string }> = [];
  const lines = body.split('\n');
  let buf: string[] = [];
  let inFence = false;
  for (const line of lines) {
    const isFence = /^\s*```/.test(line);
    if (isFence && !inFence) {
      if (buf.length) segments.push({ code: false, text: buf.join('\n') });
      buf = [line];
      inFence = true;
      continue;
    }
    buf.push(line);
    if (isFence && inFence) {
      segments.push({ code: true, text: buf.join('\n') });
      buf = [];
      inFence = false;
    }
  }
  if (buf.length) segments.push({ code: inFence, text: buf.join('\n') });
  return segments;
}

/** import 文（複数行も含む）を落とす */
export function stripImports(text: string): string {
  return text
    .replace(/^import\s[\s\S]*?\sfrom\s+['"][^'"]+['"];?[ \t]*$/gm, '')
    .replace(/^import\s+['"][^'"]+['"];?[ \t]*$/gm, '');
}

/**
 * サイト内リンクを絶対 URL にする。
 * - `/products/...` → `https://smarthr.design/products/...`
 * - `#h3-2` のようなページ内リンク → `<pageUrl>#h3-2`
 * スキルの中のファイルへのパスにはしない（ページの構成が変わってもリンクが切れないように、公式サイトを指す）。
 */
export function absolutizeLinks(text: string, pageUrl: string): string {
  return text.replace(/\]\((\/[^)\s]*|#[^)\s]*)\)/g, (_m, href: string) => {
    if (href.startsWith('#')) return `](${pageUrl}${href})`;
    return `](${SITE_ORIGIN}${href})`;
  });
}

function findPrimitiveName(value: string, options: TokenDocOptions): string | null {
  const groups = options.colorTokens ?? {};
  const norm = (v: string) => v.toLowerCase().replace(/\s/g, '');
  for (const groupName of options.primitiveColorGroups ?? []) {
    for (const [name, v] of Object.entries(groups[groupName] ?? {})) {
      if (norm(v) === norm(value)) return name;
    }
  }
  return null;
}

function lookupColor(expr: string, options: TokenDocOptions): string {
  // colorValue={SEMANTIC_COLORS.MAIN} のような参照
  const ref = expr.match(/^\{\s*([A-Z_]+)\.([A-Z0-9_]+)\s*\}$/);
  if (ref) {
    const value = options.colorTokens?.[ref[1]]?.[ref[2]];
    if (value === undefined) throw new Error(`色の定数 ${ref[1]}.${ref[2]} が見つかりません`);
    return value;
  }
  const literal = expr.match(/^["'](.*)["']$/) ?? expr.match(/^\{\s*["'](.*)["']\s*\}$/);
  if (literal) return literal[1];
  throw new Error(`色の値を読めません: ${expr}`);
}

function attr(tag: string, name: string): string | null {
  const m = tag.match(new RegExp(`\\b${name}=(\\{[^}]*\\}|"[^"]*"|'[^']*')`));
  return m ? m[1] : null;
}

function unquote(v: string | null): string | null {
  if (v === null) return null;
  const m = v.match(/^["'](.*)["']$/) ?? v.match(/^\{\s*["'](.*)["']\s*\}$/);
  return m ? m[1] : v;
}

/** `<Table><thead>…<Th>…</Th>…</thead><tbody><tr><Td>…</Td></tr></tbody></Table>` を Markdown の表にする。中身が空になった列は落とす */
export function convertJsxTable(tableJsx: string): string {
  const rows = [...tableJsx.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map((m) =>
    [...m[1].matchAll(/<(Th|Td)>([\s\S]*?)<\/\1>/g)].map((c) => cellText(c[2])),
  );
  if (rows.length === 0) return '';
  const width = Math.max(...rows.map((r) => r.length));
  const keep: number[] = [];
  for (let col = 0; col < width; col++) {
    if (rows.slice(1).some((r) => (r[col] ?? '') !== '')) keep.push(col);
  }
  const line = (r: string[]) => `| ${keep.map((c) => r[c] ?? '').join(' | ')} |`;
  return [line(rows[0]), `| ${keep.map(() => ':---').join(' | ')} |`, ...rows.slice(1).map(line)].join('\n');
}

function cellText(inner: string): string {
  let s = inner;
  for (const name of VISUAL_ONLY_BLOCKS) {
    s = s.replace(new RegExp(`<${name}\\b[^>]*?/>`, 'g'), '');
    s = s.replace(new RegExp(`<${name}\\b[^>]*>[\\s\\S]*?</${name}>`, 'g'), '');
  }
  return s
    .replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
    .replace(/\s+/g, ' ')
    .trim();
}

function renderColorValue(name: string, value: string, options: TokenDocOptions): string {
  const primitive = findPrimitiveName(value, options);
  const notes = [primitive && primitive !== name ? `プリミティブトークン \`${primitive}\`` : null].filter(Boolean);
  return `\`${value}\`${notes.length ? `（${notes.join('、')}）` : ''}`;
}

/** トークンページで使っている JSX を、値が読める Markdown に置き換える。知らないコンポーネントが残っていたらエラーにする */
export function convertJsx(text: string, options: TokenDocOptions): string {
  let s = text;

  // 見た目だけのサンプルを落とす
  for (const name of VISUAL_ONLY_BLOCKS) {
    s = s.replace(new RegExp(`<${name}\\b[^>]*?/>`, 'g'), '');
    s = s.replace(new RegExp(`<${name}\\b[^>]*>[\\s\\S]*?</${name}>`, 'g'), '');
  }

  // smarthr-ui の Table → Markdown の表
  s = s.replace(/^[ \t]*<Table\b[^>]*>[\s\S]*?<\/Table>/gm, (m) => convertJsxTable(m));

  // <ColorToken name="X"> → 見出しと値（サイトでは h4 で描画している）
  s = s.replace(/<ColorToken\b([^>]*)>/g, (_m, attrs: string) => {
    const name = unquote(attr(attrs, 'name'));
    if (!name) throw new Error('<ColorToken> に name がありません');
    const value = options.colorTokens?.SEMANTIC_COLORS?.[name];
    if (value === undefined) throw new Error(`SEMANTIC_COLORS.${name} が見つかりません`);
    return `#### \`${name}\`\n\n値：${renderColorValue(name, value, options)}\n`;
  });
  s = s.replace(/<\/ColorToken>/g, '');

  // <ColorPaletteList colors={GROUP} /> → トークン名と値の表
  s = s.replace(/<ColorPaletteList\b([^>]*?)\/>/g, (_m, attrs: string) => {
    const ref = attr(attrs, 'colors')?.match(/^\{\s*([A-Z_]+)\s*\}$/);
    const group = ref ? options.colorTokens?.[ref[1]] : undefined;
    if (!ref || !group) throw new Error(`<ColorPaletteList> の colors を読めません: ${attrs}`);
    const rows = Object.entries(group).map(([name, value]) => `| \`${name}\` | \`${value}\` |`);
    return ['| トークン名 | 値 |', '| :--- | :--- |', ...rows].join('\n');
  });

  // <ColorPalette colorValue=... colorName="新" /> → 「- 新：`#xxxxxx`」
  s = s.replace(/^[ \t]*<ColorPalette\b([^>]*?)\/>/gm, (_m, attrs: string) => {
    const valueExpr = attr(attrs, 'colorValue');
    if (!valueExpr) throw new Error(`<ColorPalette> に colorValue がありません: ${attrs}`);
    const name = unquote(attr(attrs, 'colorName')) ?? '';
    return `- ${name}：\`${lookupColor(valueExpr, options)}\``;
  });

  // お知らせ → 引用
  s = s.replace(
    /^[ \t]*<ResponseMessage\b[^>]*>([\s\S]*?)<\/ResponseMessage>/gm,
    (_m, inner: string) => `> ${inner.replace(/\s+/g, ' ').trim()}`,
  );

  for (const name of TRANSPARENT_WRAPPERS) {
    s = s.replace(new RegExp(`^[ \\t]*<${name}\\b[^>]*>[ \\t]*$`, 'gm'), '');
    s = s.replace(new RegExp(`^[ \\t]*</${name}>[ \\t]*$`, 'gm'), '');
  }

  const leftover = s.match(/<\/?([A-Z][A-Za-z0-9]*)\b/);
  if (leftover) {
    throw new Error(
      `トークンページの <${leftover[1]}> を変換できません。scripts/generate-skills/lib/token-docs.ts に扱いを足してください`,
    );
  }
  return s;
}

const normalize = (s: string) => s.replace(/[\s`*]/g, '');

/** トークンページの mdx を、AI が読める Markdown にする */
export function convertTokenMdx(source: string, options: TokenDocOptions): TokenDoc {
  const { data, content } = matter(source);
  const title = String(data.title ?? '');
  const description = String(data.description ?? '');

  const body = splitByCodeFence(content)
    .map((seg) => (seg.code ? seg.text : absolutizeLinks(convertJsx(stripImports(seg.text), options), options.pageUrl)))
    .join('\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const parts = [`# ${title}`, ''];
  // 本文の最初の段落が description と同じなら、description は出さない
  const firstParagraph = body.split(/\n\s*\n/)[0] ?? '';
  // （言い回しが少し違うだけのことがあるので、先頭の15文字で比べる）
  if (description && normalize(firstParagraph).slice(0, 15) !== normalize(description).slice(0, 15)) {
    parts.push(description, '');
  }
  parts.push(body, '');
  return { title, description, markdown: parts.join('\n') };
}

export type TokenPage = {
  /** ディレクトリ名（例: color） */
  slug: string;
  /** `src/content/articles/` からの相対パス（例: products/design-tokens/color/index.mdx） */
  articlePath: string;
  source: string;
};

/** `design-tokens/<slug>/index.mdx` を集める。トップの design-tokens/index.mdx（トークンの説明）は対象外 */
export function collectTokenPages(articlesDir: string): TokenPage[] {
  const tokensDir = path.join(articlesDir, 'products/design-tokens');
  if (!fs.existsSync(tokensDir)) return [];
  return fs
    .readdirSync(tokensDir, { withFileTypes: true })
    .filter((e) => e.isDirectory() && fs.existsSync(path.join(tokensDir, e.name, 'index.mdx')))
    .map((e) => e.name)
    .sort()
    .map((slug) => {
      const articlePath = `products/design-tokens/${slug}/index.mdx`;
      return { slug, articlePath, source: fs.readFileSync(path.join(articlesDir, articlePath), 'utf-8') };
    });
}
