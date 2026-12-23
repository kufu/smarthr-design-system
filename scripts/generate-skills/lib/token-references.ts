import fs from 'node:fs';
import path from 'node:path';

import matter from 'gray-matter';

import { articlePathToUrl } from './render-doc-urls.js';
import { absolutizeLinks, splitByCodeFence, stripImports } from './token-docs.js';

/**
 * トークンページにない基準を、コンポーネントやデザインパターンのページから集める（計画 3-0b の案2）。
 *
 * トークンページには、コンポーネントやデザインパターンに書いてある基準を載せない方針なので、
 * スキルの側で、それらのページから「そのトークンにかかわる基準」を機械的に集めて添える。
 * 何を集めるかはトークンページ（トークン名・リンク先）とほかのページの書き方だけで決まり、手で管理する一覧は持たない。
 *
 * 集めるもの（どれも mdx の本文から。checklist.yaml は本文の言い換えなので読まない）
 * 1. 余白のように値が数字のトークンは、`1.5（24px）` の形で値を書いている Markdown の表（とその節の説明文）
 * 2. 1 の表の「場所」の列に出てくる用語が、同じページの見出しになっている場合は、その節（用語の説明と表）
 * 3. トークンページからリンクしているページで、見出しがトークン名そのものの節（Container の `WIDE` の説明など）
 * 4. 本文の段落・リストの項目のうち、トークンページへのリンクか、トークン名を含むもの（Tooltip の「アイコンの色には `TEXT_GREY`」など）
 *
 * ほかの mdx を取り込んでいるページ（Dialog の `_components/ExpandedDialogPadding.mdx` など）は、
 * 取り込んでいる場所に中身を展開してから読む。同じ段落が複数のページに出てくる場合は、最初のページにだけ載せる。
 */

export type MdTable = { header: string[]; rows: string[][]; lines: string[] };

const SEPARATOR = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)*\|?\s*$/;

/** 表のセルに埋め込まれたアイコンなどの JSX（`<FaCloudArrowDownIcon alt="..." />`）を落とす */
function stripInlineJsx(line: string): string {
  return line.replace(/\s*<[A-Z][A-Za-z0-9]*\b[^>]*\/>\s*/g, ' ');
}

function splitRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, '')
    .replace(/\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim());
}

/** Markdown の表を集める（先頭と末尾の `|` を省いた書き方にも対応する） */
export function parseMarkdownTables(lines: string[]): Array<MdTable & { start: number; end: number }> {
  const tables: Array<MdTable & { start: number; end: number }> = [];
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!lines[i].includes('|') || !SEPARATOR.test(lines[i + 1])) continue;
    let end = i + 2;
    while (end < lines.length && lines[end].includes('|') && lines[end].trim() !== '') end++;
    const tableLines = lines.slice(i, end).map((l) => stripInlineJsx(l.trim()));
    tables.push({
      header: splitRow(lines[i]),
      rows: lines.slice(i + 2, end).map(splitRow),
      lines: tableLines,
      start: i,
      end,
    });
    i = end - 1;
  }
  return tables;
}

/** トークンページの表の1列目にあるトークン名と、`<ColorToken name>`・`<ColorPalette colorName>` のトークン名 */
export function extractTokenNames(mdxSource: string): string[] {
  const { content } = matter(mdxSource);
  const names = new Set<string>();
  const textOnly = splitByCodeFence(content)
    .filter((s) => !s.code)
    .map((s) => s.text)
    .join('\n');
  for (const table of parseMarkdownTables(textOnly.split('\n'))) {
    for (const row of table.rows) {
      const m = row[0]?.match(/`([^`]+)`/);
      if (m) names.add(m[1].trim());
    }
  }
  for (const m of textOnly.matchAll(/<ColorToken\b[^>]*\bname="([^"]+)"/g)) names.add(m[1]);
  // 新旧比較の「新」「旧」のような見出し用の名前は除き、トークン名の形のものだけを拾う
  for (const m of textOnly.matchAll(/<ColorPalette\b[^>]*\bcolorName="([A-Z][A-Z0-9_]*)"/g)) names.add(m[1]);
  return [...names];
}

/** トークンページからリンクしているコンポーネント・デザインパターンのページ（`products/components/layout/container` の形） */
export function extractLinkedPages(mdxSource: string): string[] {
  const pages = new Set<string>();
  for (const m of mdxSource.matchAll(
    /\]\((?:https:\/\/smarthr\.design)?\/(products\/(?:components|design-patterns)\/[^)#\s]*)/g,
  )) {
    pages.add(m[1].replace(/\/+$/, ''));
  }
  return [...pages].sort();
}

export type TokenNameRule = { name: string; kind: 'numeric' | 'distinctive' | 'backtick' };

const isNumeric = (name: string) => /^\d+(\.\d+)?$/.test(name);

/**
 * トークン名ごとに、ほかのページの文中でどう探すかを決める。
 * - numeric：数字の名前（余白の `1.5` など）は、`1.5（24px）` のように px を添えた書き方だけを拾う
 * - distinctive：4文字以上で大文字か数字を含み、ほかのトークンページと名前がかぶらないもの（`TEXT_GREY`・`LAYER2`・`col6` など）は、どのページでも拾う
 * - backtick：それ以外（`S`・`M`・`full`・かぶる名前の `DEFAULT` など）は、トークンページからリンクしているページで、バッククォートで囲んだものだけを拾う
 */
export function buildNameRules(names: string[], namesOfOtherPages: Set<string>): TokenNameRule[] {
  return names.map((name) => {
    if (isNumeric(name)) return { name, kind: 'numeric' };
    if (name.length >= 4 && /[A-Z0-9]/.test(name) && !namesOfOtherPages.has(name)) return { name, kind: 'distinctive' };
    return { name, kind: 'backtick' };
  });
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function ruleRegExp(rule: TokenNameRule): RegExp {
  const n = escapeRe(rule.name);
  switch (rule.kind) {
    case 'numeric':
      return new RegExp(`(?<![\\d.])${n}（\\d+(?:\\.\\d+)?px）`);
    case 'distinctive':
      return new RegExp(`(?<![A-Za-z0-9_])${n}(?![A-Za-z0-9_])`);
    case 'backtick':
      return new RegExp('`' + n + '`');
  }
}

export function matchesRules(text: string, rules: TokenNameRule[], linked: boolean): boolean {
  return rules.some((rule) => (linked || rule.kind !== 'backtick') && ruleRegExp(rule).test(text));
}

// ---------------------------------------------------------------------------
// ページの読み込み

export type ArticlePage = {
  /** `products/components/layout/container` の形 */
  dir: string;
  title: string;
  url: string;
  /** ページの mdx（index.mdx に、取り込んでいるほかの mdx を展開したもの） */
  mdxFiles: Array<{ file: string; source: string }>;
};

function walk(dir: string, out: string[] = []): string[] {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

const MDX_IMPORT = /^import\s+([A-Z][A-Za-z0-9]*)\s+from\s+['"](\.{1,2}\/[^'"]+\.mdx)['"];?\s*$/gm;

/**
 * `import Foo from '../_components/Foo.mdx'` で取り込んでいる mdx を、`<Foo />` を置いている行に展開する。
 * 取り込んだ側の見出しの下に入るので、節の見出しのパスも取り込んだ側のものになる
 */
export function inlineMdxImports(source: string, file: string, depth = 0): string {
  if (depth > 3) return source;
  const partials = new Map<string, string>();
  for (const [, name, rel] of source.matchAll(MDX_IMPORT)) {
    const target = path.resolve(path.dirname(file), rel);
    if (!fs.existsSync(target)) continue;
    const partial = matter(fs.readFileSync(target, 'utf-8')).content;
    partials.set(name, stripImports(inlineMdxImports(partial, target, depth + 1)).trim());
  }
  if (partials.size === 0) return source;
  return source.replace(/^[ \t]*<([A-Z][A-Za-z0-9]*)\s*\/>[ \t]*$/gm, (line, name: string) => partials.get(name) ?? line);
}

/** コンポーネントとデザインパターンのページを読み込む（トークンページと、非推奨のページは含めない） */
export function loadArticlePages(articlesDir: string): ArticlePage[] {
  const pages = new Map<string, ArticlePage>();
  for (const root of ['products/components', 'products/design-patterns']) {
    const abs = path.join(articlesDir, root);
    if (!fs.existsSync(abs)) continue;
    for (const file of walk(abs).sort()) {
      if (!file.endsWith('index.mdx')) continue;
      const dir = path.relative(articlesDir, path.dirname(file)).split(path.sep).join('/');
      const source = fs.readFileSync(file, 'utf-8');
      const { data } = matter(source);
      // 非推奨のページ（Base など）は、新しく使うものではないので集めない
      if (data.deprecated) continue;
      pages.set(dir, {
        dir,
        title: String(data.title ?? dir),
        url: articlePathToUrl(dir),
        mdxFiles: [{ file, source: inlineMdxImports(source, file) }],
      });
    }
  }
  return [...pages.values()];
}

// ---------------------------------------------------------------------------
// 値の表（余白など）

type Section = {
  level: number;
  title: string;
  path: string[];
  /** 子の見出しより前にある、この節の説明文（表・画像・JSX・コードを除く） */
  prose: string[];
  tables: Array<MdTable & { proseBefore: string[] }>;
  /** 子孫の節の添字 */
  descendants: number[];
  ancestors: number[];
};

const isProse = (line: string) => {
  const t = line.trim();
  return t !== '' && !/^[<!{|]/.test(t) && !t.startsWith('import ') && !/^[-*]?\s*$/.test(t);
};

/** mdx を見出しで区切る。コードブロックと JSX の行は読まない */
export function parseSections(mdxSource: string): Section[] {
  const { content } = matter(mdxSource);
  const lines = splitByCodeFence(stripImports(content))
    .map((seg) => (seg.code ? seg.text.replace(/[^\n]/g, '') : seg.text))
    .join('\n')
    .split('\n');
  const tables = parseMarkdownTables(lines);
  const sections: Section[] = [];
  const stack: number[] = [];
  let current: Section | null = null;
  let pendingProse: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const table = tables.find((t) => t.start === i);
    if (table) {
      current?.tables.push({ ...table, proseBefore: pendingProse });
      pendingProse = [];
      i = table.end - 1;
      continue;
    }
    const heading = lines[i].match(/^(#{2,6})\s+(.+?)\s*$/);
    if (heading) {
      const level = heading[1].length;
      while (stack.length && sections[stack[stack.length - 1]].level >= level) stack.pop();
      const ancestors = [...stack];
      const section: Section = {
        level,
        title: heading[2],
        path: [...ancestors.map((a) => sections[a].title), heading[2]],
        prose: [],
        tables: [],
        descendants: [],
        ancestors,
      };
      sections.push(section);
      const idx = sections.length - 1;
      for (const a of ancestors) sections[a].descendants.push(idx);
      stack.push(idx);
      current = section;
      pendingProse = [];
      continue;
    }
    if (current && isProse(lines[i])) {
      // 表より前の説明文。表の後の行（「実装例：」など）は次の表の前置きになるが、表がなければ節の説明文として扱う
      const line = lines[i].replace(/\s+$/, '');
      if (current.tables.length === 0) current.prose.push(line);
      pendingProse.push(line);
    }
  }
  return sections;
}

function stripHeadingNumber(title: string): string {
  return title.replace(/^\d+\.\s*/, '').replace(/`/g, '');
}

export type ValueTableBlock = {
  /** 見出しの並び（ページの見出しは含まない） */
  path: string[];
  /** 表のない節（祖先の節）の説明文 */
  prose: string[];
  /** 表と、その前にある説明文 */
  tables: Array<{ prose: string[]; lines: string[] }>;
};

/**
 * ページから、トークンにかかわる節を集める。
 * - 値を数字で書くトークン（余白）について、値を書いている表を、節の説明文ごと集める
 * - その表の1列目に出てくる用語が同じページの見出しになっていれば、その節の説明と表も集める（例: smarthr-table の「一時操作エリア」）
 * - トークンページからリンクしているページ（linked）では、見出しがトークン名そのものの節（例: Container の「#### `WIDE`」）を集める
 */
export function collectPageBlocks(mdxSource: string, rules: TokenNameRule[], linked = false): ValueTableBlock[] {
  const numericRules = rules.filter((r) => r.kind === 'numeric');
  if (numericRules.length === 0 && !linked) return [];
  const sections = parseSections(mdxSource);
  const selected = new Map<number, 'full' | 'prose'>();
  const terms: string[] = [];
  const select = (idx: number) => {
    selected.set(idx, 'full');
    for (const a of sections[idx].ancestors) if (!selected.has(a)) selected.set(a, 'prose');
  };

  if (numericRules.length > 0) {
    sections.forEach((section, idx) => {
      const hit = section.tables.some((t) => t.rows.some((row) => row.some((cell) => matchesRules(cell, numericRules, true))));
      if (!hit) return;
      select(idx);
      for (const t of section.tables) for (const row of t.rows) terms.push(row[0] ?? '');
    });
  }

  // トークン名の節：リンク先のページで、見出しがトークン名そのもの
  if (linked) {
    const names = new Set(rules.map((r) => r.name));
    sections.forEach((section, idx) => {
      if (names.has(section.title.replace(/`/g, '').trim())) select(idx);
    });
  }
  if (selected.size === 0) return [];

  // 用語の節：見出し（番号を除いて5文字以上）が、値の表の1列目に出てくるもの。同じ見出しが複数あるときは最初の節だけ
  const seenTerms = new Set<string>();
  sections.forEach((section, idx) => {
    if (selected.get(idx) === 'full') return;
    const term = stripHeadingNumber(section.title);
    if (term.length < 5 || seenTerms.has(term) || !terms.some((t) => t.includes(term))) return;
    seenTerms.add(term);
    select(idx);
    for (const d of section.descendants) if (sections[d].tables.length > 0) selected.set(d, 'full');
  });

  const blocks: ValueTableBlock[] = [];
  for (const idx of [...selected.keys()].sort((a, b) => a - b)) {
    const section = sections[idx];
    const mode = selected.get(idx)!;
    const tables = mode === 'full' ? section.tables.map((t) => ({ prose: t.proseBefore, lines: t.lines })) : [];
    const prose = tables.length > 0 ? [] : section.prose;
    if (prose.length === 0 && tables.length === 0) continue;
    blocks.push({ path: section.path, prose, tables });
  }
  return blocks;
}

// ---------------------------------------------------------------------------
// 本文の段落

export type ProseBlock = {
  /** 見出しの並び（ページの見出しは含まない） */
  path: string[];
  /** 段落ごとの行 */
  paragraphs: string[][];
  /** 段落ごとの、同じ段落があるほかのページの名前（collectTokenReferences が埋める） */
  alsoIn?: string[][];
};

const LIST_ITEM = /^(?:[-*]|\d+\.)\s/;

/** 文中のアイコンなどの JSX は、属性（`color="TEXT_GREY"` など）が読めるようにコードとして残す */
function inlineJsxToCode(line: string): string {
  return line.replace(/<([A-Z][A-Za-z0-9]*\b[^>]*?)\s*\/>/g, (_, inner: string) => `\`<${inner.trim()} />\``);
}

/** リンクと記号を除くと、ほとんど文字が残らない行（「関連するページ」のリンクの並びなど） */
function isLinkOnly(lines: string[]): boolean {
  const remaining = lines
    .join('')
    .replace(/\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/^\s*(?:[-*]|\d+\.)\s*/gm, '')
    .replace(/[\s\p{P}\p{S}]/gu, '');
  return remaining.length < 8;
}

/** mdx の本文を、見出しの並びと段落（空行で区切った行のまとまり）に分ける。コード・JSX の行・表は読まない */
function splitParagraphs(mdxSource: string): Array<{ path: string[]; lines: string[] }> {
  const { content } = matter(mdxSource);
  const lines = splitByCodeFence(stripImports(content))
    .map((seg) => (seg.code ? seg.text.replace(/[^\n]/g, '') : seg.text))
    .join('\n')
    .split('\n');
  const tableLines = new Set<number>();
  for (const t of parseMarkdownTables(lines)) for (let i = t.start; i < t.end; i++) tableLines.add(i);

  const out: Array<{ path: string[]; lines: string[] }> = [];
  const headings: Array<{ level: number; title: string }> = [];
  let current: string[] = [];
  const flush = () => {
    if (current.length) out.push({ path: headings.map((h) => h.title), lines: current });
    current = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\s+$/, '');
    const heading = line.match(/^(#{2,6})\s+(.+?)\s*$/);
    if (heading) {
      flush();
      const level = heading[1].length;
      while (headings.length && headings[headings.length - 1].level >= level) headings.pop();
      headings.push({ level, title: heading[2] });
      continue;
    }
    const t = line.trim();
    if (t === '' || tableLines.has(i) || /^[<{!|]/.test(t) || /^[-*]?\s*$/.test(t)) {
      flush();
      continue;
    }
    current.push(inlineJsxToCode(line));
  }
  flush();
  return out;
}

/**
 * 本文の段落とリストの項目のうち、トークンページへのリンクか、トークン名を含むものを集める。
 * リストは、前置きの行が当たればまとめて、当たらなければ当たった項目だけ（前置きの行を添えて）集める。
 */
export function collectProseBlocks(
  mdxSource: string,
  rules: TokenNameRule[],
  options: { linked?: boolean; tokenPagePath?: string } = {},
): ProseBlock[] {
  const linkRe = options.tokenPagePath
    ? new RegExp(`\\]\\((?:https://smarthr\\.design)?/${escapeRe(options.tokenPagePath)}/?[)#]`)
    : null;
  const hits = (lines: string[]) => {
    const text = lines.join('\n');
    return (linkRe?.test(text) ?? false) || matchesRules(text, rules, options.linked ?? false);
  };

  const blocks: ProseBlock[] = [];
  for (const { path: headingPath, lines } of splitParagraphs(mdxSource)) {
    const firstItem = lines.findIndex((l) => LIST_ITEM.test(l));
    let picked: string[] = [];
    if (firstItem === -1 || (firstItem > 0 && hits(lines.slice(0, firstItem)))) {
      if (hits(lines)) picked = lines;
    } else {
      const items: string[][] = [];
      for (const l of lines.slice(firstItem)) {
        if (LIST_ITEM.test(l) || items.length === 0) items.push([l]);
        else items[items.length - 1].push(l);
      }
      const matched = items.filter(hits);
      if (matched.length) picked = [...lines.slice(0, firstItem), ...matched.flat()];
    }
    if (picked.length === 0 || isLinkOnly(picked)) continue;
    const last = blocks[blocks.length - 1];
    if (last && last.path.join('\u0000') === headingPath.join('\u0000')) last.paragraphs.push(picked);
    else blocks.push({ path: headingPath, paragraphs: [picked] });
  }
  return blocks;
}

// ---------------------------------------------------------------------------
// まとめ

export type PageReference = {
  page: ArticlePage;
  valueBlocks: ValueTableBlock[];
  proseBlocks: ProseBlock[];
};

export function collectTokenReferences(options: {
  rules: TokenNameRule[];
  linkedPages: string[];
  pages: ArticlePage[];
  /** トークンページのパス（`products/design-tokens/color` の形）。本文でこのページへリンクしている段落を集める */
  tokenPagePath?: string;
}): PageReference[] {
  const { rules, pages } = options;
  const linked = new Set(options.linkedPages);
  // 段落の本文 → その段落がほかに出てくるページの名前（最初に出てきたページの alsoIn と同じ配列）
  const seenParagraphs = new Map<string, string[]>();
  const refs = new Map<string, PageReference>();
  const refOf = (page: ArticlePage) => {
    if (!refs.has(page.dir)) refs.set(page.dir, { page, valueBlocks: [], proseBlocks: [] });
    return refs.get(page.dir)!;
  };

  // デザインパターンを先に、その中はパスの順に並べる
  const ordered = [...pages].sort((a, b) => {
    const pa = a.dir.startsWith('products/design-patterns') ? 0 : 1;
    const pb = b.dir.startsWith('products/design-patterns') ? 0 : 1;
    return pa - pb || a.dir.localeCompare(b.dir);
  });

  for (const page of ordered) {
    const blocks = page.mdxFiles.flatMap(({ source }) => collectPageBlocks(source, rules, linked.has(page.dir)));
    if (blocks.length > 0) refOf(page).valueBlocks.push(...blocks);

    // 値の表・トークン名の節として集めた行と重なる段落は除く
    const collectedLines = new Set(
      blocks.flatMap((b) => [...b.prose, ...b.tables.flatMap((t) => [...t.prose, ...t.lines])]).map((l) => l.trim()),
    );
    const proseBlocks = page.mdxFiles
      .flatMap(({ source }) =>
        collectProseBlocks(source, rules, { linked: linked.has(page.dir), tokenPagePath: options.tokenPagePath }),
      )
      .map((b) => {
        const paragraphs: string[][] = [];
        const alsoIn: string[][] = [];
        for (const p of b.paragraphs) {
          if (p.every((l) => collectedLines.has(l.trim()))) continue;
          const key = p.map((l) => l.trim()).join('\n');
          const seen = seenParagraphs.get(key);
          if (seen) {
            if (!seen.includes(page.title)) seen.push(page.title);
            continue;
          }
          const also: string[] = [];
          seenParagraphs.set(key, also);
          paragraphs.push(p);
          alsoIn.push(also);
        }
        return { ...b, paragraphs, alsoIn };
      })
      .filter((b) => b.paragraphs.length > 0);
    if (proseBlocks.length > 0) refOf(page).proseBlocks.push(...proseBlocks);
  }
  // 値の表が多いページ（余白なら「余白の取り方」）を先に、次に本文だけのページを並べる
  return [...refs.values()].sort(
    (a, b) => b.valueBlocks.length - a.valueBlocks.length || ordered.indexOf(a.page) - ordered.indexOf(b.page),
  );
}

const LEGEND =
  '> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。合わせない場合は、理由を明示してください。';

/** `references/<slug>.md` の本文（トークンページの外にある、そのトークンの基準）。集めるものがなければ空文字 */
export function renderTokenReferences(refs: PageReference[], tokenTitle: string): string {
  if (refs.length === 0) return '';
  const parts: string[] = [`# ${tokenTitle}：ほかのページにある基準`, '', LEGEND, ''];
  for (const { page, valueBlocks, proseBlocks } of refs) {
    parts.push(`## ${page.title}`, '', `出典：${page.url}`, '');
    for (const block of valueBlocks) {
      parts.push(`### ${block.path.map(stripInlineLinks).join(' > ')}`, '');
      if (block.prose.length) parts.push(...block.prose.map((l) => absolutizeLinks(l, page.url)), '');
      for (const table of block.tables) {
        if (table.prose.length) parts.push(...table.prose.map((l) => absolutizeLinks(l, page.url)), '');
        parts.push(...table.lines.map((l) => absolutizeLinks(l, page.url)), '');
      }
    }
    for (const block of proseBlocks) {
      parts.push(`### ${block.path.length ? block.path.map(stripInlineLinks).join(' > ') : '概要'}`, '');
      block.paragraphs.forEach((paragraph, i) => {
        parts.push(...paragraph.map((l) => absolutizeLinks(l, page.url)));
        const also = block.alsoIn?.[i] ?? [];
        if (also.length) parts.push(`（${also.join('・')} にも同じ記述）`);
        parts.push('');
      });
    }
  }
  return parts.join('\n');
}

function stripInlineLinks(s: string): string {
  return s.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
}
