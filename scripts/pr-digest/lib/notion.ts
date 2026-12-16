import type { PullRequestInfo } from './judge.ts';

const API = 'https://api.notion.com/v1';
// データソース対応前のバージョン。データソースが1つの DB なら database_id のまま扱える
const NOTION_VERSION = '2022-06-28';

// Notion API の上限
const MAX_TEXT_LENGTH = 2000;
const MAX_RICH_TEXT_ITEMS = 100;
const MAX_CHILDREN = 100;

type NotionContext = {
  token: string;
  databaseId: string;
};

const request = async <T>({ token }: NotionContext, path: string, body: unknown): Promise<T> => {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
        'Notion-Version': NOTION_VERSION,
      },
      body: JSON.stringify(body),
    });
    if (response.status === 429 && attempt < 3) {
      const wait = Number(response.headers.get('retry-after') ?? '1');
      await new Promise((resolve) => setTimeout(resolve, wait * 1000));
      continue;
    }
    if (!response.ok) {
      throw new Error(`Notion API ${path} が失敗しました: ${response.status} ${await response.text()}`);
    }
    return (await response.json()) as T;
  }
};

export const truncate = (value: string, max = MAX_TEXT_LENGTH): string =>
  value.length <= max ? value : `${value.slice(0, max - 1)}…`;

type RichText = { type: 'text'; text: { content: string; link?: { url: string } | null } };

const text = (content: string): RichText[] => (content === '' ? [] : [{ type: 'text', text: { content: truncate(content) } }]);

const links = (urls: string[]): RichText[] =>
  urls
    .slice(0, Math.floor(MAX_RICH_TEXT_ITEMS / 2))
    .flatMap((url, index) => [
      ...(index === 0 ? [] : [{ type: 'text' as const, text: { content: '\n' } }]),
      { type: 'text' as const, text: { content: url, link: { url } } },
    ]);

export const findPageByPrNumber = async (context: NotionContext, prNumber: number): Promise<string | null> => {
  const result = await request<{ results: Array<{ url: string }> }>(context, `/databases/${context.databaseId}/query`, {
    filter: { property: 'PR番号', number: { equals: prNumber } },
    page_size: 1,
  });
  return result.results[0]?.url ?? null;
};

export type DigestEntry = {
  pr: PullRequestInfo;
  pageUrls: string[];
  background: string;
  changes: string;
};

// プロパティに入りきらない PR 本文の全文と変更ファイルを、ページ本文に残す
const buildChildren = ({ pr }: DigestEntry) => {
  const heading = (content: string) => ({ object: 'block', type: 'heading_2', heading_2: { rich_text: text(content) } });
  const paragraphs = pr.body
    .replace(/\r\n/g, '\n')
    .split(/\n{2,}/)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk !== '')
    .map((chunk) => ({ object: 'block', type: 'paragraph', paragraph: { rich_text: text(chunk) } }));

  const files = pr.files.map(({ filename, status }) => ({
    object: 'block',
    type: 'bulleted_list_item',
    bulleted_list_item: { rich_text: text(`${filename}（${status}）`) },
  }));

  const bodyBlocks = paragraphs.slice(0, 60);
  const fileBlocks = files.slice(0, MAX_CHILDREN - 2 - bodyBlocks.length - 1);
  const omitted = files.length - fileBlocks.length;

  return [
    heading('PR 本文'),
    ...bodyBlocks,
    heading('変更ファイル'),
    ...fileBlocks,
    ...(omitted > 0
      ? [{ object: 'block', type: 'paragraph', paragraph: { rich_text: text(`ほか ${omitted} 件（PR を参照）`) } }]
      : []),
  ];
};

export const createPage = async (context: NotionContext, entry: DigestEntry): Promise<string> => {
  const { pr } = entry;
  const result = await request<{ url: string }>(context, '/pages', {
    parent: { database_id: context.databaseId },
    properties: {
      タイトル: { title: text(pr.title) },
      PR番号: { number: pr.number },
      PR: { url: pr.url },
      マージ日: pr.mergedAt ? { date: { start: pr.mergedAt } } : { date: null },
      作者: { rich_text: text(pr.authorLogin) },
      対象ページ: { rich_text: links(entry.pageUrls) },
      '課題・背景': { rich_text: text(entry.background) },
      やったこと: { rich_text: text(entry.changes) },
      状態: { status: { name: '判断待ち' } },
    },
    children: buildChildren(entry),
  });
  return result.url;
};
