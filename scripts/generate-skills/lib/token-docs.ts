import fs from 'node:fs';
import path from 'node:path';

/**
 * デザイントークンのページを扱うための小さな道具。
 * トークンページの mdx はスキルからシンボリックリンクでそのまま参照するので、ここでは本文の変換はしない。
 */

const SITE_ORIGIN = 'https://smarthr.design';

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
