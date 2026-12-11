import fs from 'node:fs';
import path from 'node:path';

import { articlePathToUrl } from './render-doc-urls.js';
import { type ColorTokenGroups, collectTokenPages, convertTokenMdx } from './token-docs.js';
import {
  buildNameRules,
  collectTokenReferences,
  extractLinkedPages,
  extractTokenNames,
  loadArticlePages,
  renderTokenReferences,
} from './token-references.js';

/** `src/constants/colorTokens.ts` のうち、プリミティブトークンのグループ */
export const PRIMITIVE_COLOR_GROUPS = ['BASE_COLORS', 'GREY_SCALE', 'TRANSPARENCY_SCALE'];

const GENERATED_NOTICE = (articlePath: string) =>
  `<!-- このファイルは scripts/generate-skills が src/content/articles/${articlePath} などから生成しています。直接編集しないでください。 -->`;

/**
 * design-token-guidelines の tokens/<slug>.md を生成する。
 * トークンページの本文（色の値は定数から展開）に、コンポーネント・デザインパターンのページから集めた基準を足す。
 * 戻り値は生成したファイル名（slug.md）の一覧。
 */
export function generateTokenGuides(options: {
  articlesDir: string;
  tokensOutputDir: string;
  colorTokens: ColorTokenGroups;
}): Array<{ file: string; referencedPages: number }> {
  const { articlesDir, tokensOutputDir, colorTokens } = options;
  const tokenPages = collectTokenPages(articlesDir);
  const articlePages = loadArticlePages(articlesDir);
  const namesBySlug = new Map(tokenPages.map((p) => [p.slug, extractTokenNames(p.source, colorTokens)]));

  fs.mkdirSync(tokensOutputDir, { recursive: true });
  const expected = new Set(tokenPages.map((p) => `${p.slug}.md`));
  for (const existing of fs.readdirSync(tokensOutputDir)) {
    if (existing.endsWith('.md') && !expected.has(existing)) fs.rmSync(path.join(tokensOutputDir, existing));
  }

  const results: Array<{ file: string; referencedPages: number }> = [];
  for (const page of tokenPages) {
    const doc = convertTokenMdx(page.source, {
      pageUrl: articlePathToUrl(page.articlePath),
      colorTokens,
      primitiveColorGroups: PRIMITIVE_COLOR_GROUPS,
    });
    const namesOfOtherPages = new Set([...namesBySlug].filter(([slug]) => slug !== page.slug).flatMap(([, names]) => names));
    const refs = collectTokenReferences({
      rules: buildNameRules(namesBySlug.get(page.slug) ?? [], namesOfOtherPages),
      linkedPages: extractLinkedPages(page.source),
      pages: articlePages,
      tokenPagePath: page.articlePath.replace(/\/index\.mdx$/, ''),
    });
    const content = [
      GENERATED_NOTICE(page.articlePath),
      '',
      doc.markdown.trimEnd(),
      '',
      `出典：${articlePathToUrl(page.articlePath)}`,
      '',
      renderTokenReferences(refs),
    ]
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd();
    const file = `${page.slug}.md`;
    fs.writeFileSync(path.join(tokensOutputDir, file), `${content}\n`, 'utf-8');
    results.push({ file, referencedPages: refs.length });
  }
  return results;
}
