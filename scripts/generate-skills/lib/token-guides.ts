import fs from 'node:fs';
import path from 'node:path';

import matter from 'gray-matter';

import { collectTokenPages } from './token-docs.js';
import {
  buildNameRules,
  collectTokenReferences,
  extractLinkedPages,
  extractTokenNames,
  loadArticlePages,
  renderTokenReferences,
} from './token-references.js';

const GENERATED_NOTICE = (articlePath: string) =>
  `<!-- このファイルは scripts/generate-skills が src/content/articles/${articlePath} のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->`;

export type TokenGuideResult = {
  /** トークンページへのシンボリックリンク（例: color.mdx） */
  page: string;
  /** ほかのページから集めた基準のファイル（例: color.md）。集めるものがなければ null */
  references: string | null;
  /** 基準を集めたページの数 */
  referencedPages: number;
};

/**
 * design-token-guidelines のトークンのファイルを作る。
 * - tokens/<slug>.mdx：トークンページの mdx へのシンボリックリンク（本文は変換せず、そのまま読ませる）
 * - references/<slug>.md：コンポーネント・デザインパターンのページから集めた、そのトークンの基準
 * どちらも、トークンページがなくなったものは消す。
 */
export function generateTokenGuides(options: {
  articlesDir: string;
  tokensOutputDir: string;
  referencesOutputDir: string;
}): TokenGuideResult[] {
  const { articlesDir, tokensOutputDir, referencesOutputDir } = options;
  const tokenPages = collectTokenPages(articlesDir);
  const articlePages = loadArticlePages(articlesDir);
  const namesBySlug = new Map(tokenPages.map((p) => [p.slug, extractTokenNames(p.source)]));

  fs.mkdirSync(tokensOutputDir, { recursive: true });
  fs.mkdirSync(referencesOutputDir, { recursive: true });
  const slugs = new Set(tokenPages.map((p) => p.slug));
  for (const existing of fs.readdirSync(tokensOutputDir)) {
    // 以前の生成物（変換した .md）や、なくなったトークンページへのリンクを消す
    if (!(existing.endsWith('.mdx') && slugs.has(existing.replace(/\.mdx$/, '')))) {
      fs.rmSync(path.join(tokensOutputDir, existing));
    }
  }

  const results: TokenGuideResult[] = [];
  for (const page of tokenPages) {
    const linkPath = path.join(tokensOutputDir, `${page.slug}.mdx`);
    const target = path.relative(tokensOutputDir, path.join(articlesDir, page.articlePath));
    if (fs.lstatSync(linkPath, { throwIfNoEntry: false })) fs.rmSync(linkPath);
    fs.symlinkSync(target, linkPath);

    const namesOfOtherPages = new Set([...namesBySlug].filter(([slug]) => slug !== page.slug).flatMap(([, names]) => names));
    const refs = collectTokenReferences({
      rules: buildNameRules(namesBySlug.get(page.slug) ?? [], namesOfOtherPages),
      linkedPages: extractLinkedPages(page.source),
      pages: articlePages,
      tokenPagePath: page.articlePath.replace(/\/index\.mdx$/, ''),
    });
    const referencesFile = `${page.slug}.md`;
    const referencesPath = path.join(referencesOutputDir, referencesFile);
    const body = renderTokenReferences(refs, String(matter(page.source).data.title ?? page.slug));
    if (body) {
      const content = [GENERATED_NOTICE(page.articlePath), '', body]
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trimEnd();
      fs.writeFileSync(referencesPath, `${content}\n`, 'utf-8');
    } else if (fs.existsSync(referencesPath)) {
      fs.rmSync(referencesPath);
    }
    results.push({ page: `${page.slug}.mdx`, references: body ? referencesFile : null, referencedPages: refs.length });
  }

  for (const existing of fs.readdirSync(referencesOutputDir)) {
    if (existing.endsWith('.md') && !slugs.has(existing.replace(/\.md$/, ''))) {
      fs.rmSync(path.join(referencesOutputDir, existing));
    }
  }
  return results;
}
