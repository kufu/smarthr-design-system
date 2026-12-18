/**
 * PR 本文の Markdown を、Notion API のブロックとリッチテキストに変換する。
 * PR 本文でよく使う書式（見出し・箇条書き・番号付きリスト・チェックボックス・引用・コード・
 * インラインコード・リンク・太字）だけを扱い、それ以外（表など）は段落の文字としてそのまま残す。
 */

// Notion API の上限
const MAX_TEXT_LENGTH = 2000;
const MAX_RICH_TEXT_ITEMS = 100;

export type RichText = {
  type: 'text';
  text: { content: string; link?: { url: string } };
  annotations?: { code?: boolean; bold?: boolean };
};

export type Block = {
  object: 'block';
  type: string;
  [key: string]: unknown;
};

const chunk = (value: string): string[] => {
  const chunks: string[] = [];
  for (let start = 0; start < value.length; start += MAX_TEXT_LENGTH) {
    chunks.push(value.slice(start, start + MAX_TEXT_LENGTH));
  }
  return chunks;
};

type Style = { link?: string; code?: boolean; bold?: boolean };

const textItems = (content: string, { link, code, bold }: Style = {}): RichText[] =>
  chunk(content).map((part) => {
    const item: RichText = { type: 'text', text: link ? { content: part, link: { url: link } } : { content: part } };
    if (code) item.annotations = { code };
    if (bold) item.annotations = { bold };
    return item;
  });

const tokenOf = (match: RegExpMatchArray): [string, Style] => {
  const [, code, label, href, bold, url] = match;
  if (code !== undefined) return [code, { code: true }];
  if (label !== undefined) return [label, { link: href }];
  if (bold !== undefined) return [bold, { bold: true }];
  return [url, { link: url }];
};

// `code` / [text](url) / **bold** / 裸の URL
const INLINE_PATTERN = /`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\*\*([^*]+)\*\*|(https?:\/\/[^\s<>()（）]+)/g;

/** 1 行（または複数行）のテキストを、インラインの書式つきリッチテキストにする */
export const inline = (source: string): RichText[] => {
  const result: RichText[] = [];
  let last = 0;

  for (const match of source.matchAll(INLINE_PATTERN)) {
    result.push(...textItems(source.slice(last, match.index)));
    result.push(...textItems(...tokenOf(match)));
    last = match.index + match[0].length;
  }
  result.push(...textItems(source.slice(last)));

  return result.slice(0, MAX_RICH_TEXT_ITEMS);
};

const block = (type: string, body: Record<string, unknown>): Block => ({ object: 'block', type, [type]: body });

const LIST_TYPES = new Set(['bulleted_list_item', 'numbered_list_item', 'to_do']);

/** PR 本文の Markdown を Notion のブロックの配列にする。入れ子のリストは 1 段だけ再現する */
export const markdownToBlocks = (markdown: string): Block[] => {
  const lines = markdown
    .replace(/\r\n/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n');
  const blocks: Block[] = [];
  let paragraph: string[] = [];

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push(block('paragraph', { rich_text: inline(paragraph.join('\n')) }));
      paragraph = [];
    }
  };

  // インデントされたリスト項目は、直前のリスト項目の子にする
  const pushListItem = (indented: boolean, item: Block) => {
    const parent = blocks.at(-1);
    if (indented && parent && LIST_TYPES.has(parent.type)) {
      const body = parent[parent.type] as { children?: Block[] };
      body.children = [...(body.children ?? []), item];
    } else {
      blocks.push(item);
    }
  };

  for (let index = 0; index < lines.length; index++) {
    const line = lines[index];

    const fence = line.match(/^\s*```/);
    if (fence) {
      flush();
      const code: string[] = [];
      for (index++; index < lines.length && !/^\s*```/.test(lines[index]); index++) {
        code.push(lines[index]);
      }
      blocks.push(block('code', { language: 'plain text', rich_text: textItems(code.join('\n')) }));
      continue;
    }

    if (line.trim() === '') {
      flush();
      continue;
    }

    const heading = line.match(/^#{1,6}\s+(.*)$/);
    if (heading) {
      flush();
      blocks.push(block('heading_3', { rich_text: inline(heading[1].trim()) }));
      continue;
    }

    const todo = line.match(/^(\s*)[-*]\s+\[([ xX])\]\s*(.*)$/);
    if (todo) {
      flush();
      pushListItem(todo[1].length >= 2, block('to_do', { rich_text: inline(todo[3]), checked: todo[2] !== ' ' }));
      continue;
    }

    const bullet = line.match(/^(\s*)[-*]\s+(.*)$/);
    if (bullet) {
      flush();
      if (bullet[2].trim() !== '') {
        pushListItem(bullet[1].length >= 2, block('bulleted_list_item', { rich_text: inline(bullet[2]) }));
      }
      continue;
    }

    const numbered = line.match(/^(\s*)\d+[.)]\s+(.*)$/);
    if (numbered) {
      flush();
      pushListItem(numbered[1].length >= 2, block('numbered_list_item', { rich_text: inline(numbered[2]) }));
      continue;
    }

    const quote = line.match(/^>\s?(.*)$/);
    if (quote) {
      flush();
      blocks.push(block('quote', { rich_text: inline(quote[1]) }));
      continue;
    }

    paragraph.push(line);
  }
  flush();

  return blocks;
};
