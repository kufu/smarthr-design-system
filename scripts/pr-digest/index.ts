/**
 * main にマージされた PR が、ガイドラインや基準に関わる変更なら Notion の「DS更新ログ」に追加する。
 * 依存パッケージは使わない（Node.js の型ストリップでそのまま実行する）。
 *
 * 環境変数
 * - PR_NUMBER（必須）: 対象の PR 番号
 * - GITHUB_TOKEN（必須）: PR と変更ファイルの取得に使う
 * - GITHUB_REPOSITORY: owner/repo（省略時は kufu/smarthr-design-system）
 * - NOTION_TOKEN / NOTION_DATABASE_ID: どちらかが無ければ、判定結果だけを表示する
 * - DRY_RUN: 'true' なら Notion に書き込まず、書き込む内容を表示する
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { fetchPullRequest } from './lib/github.ts';
import { ARTICLES_DIR, judge } from './lib/judge.ts';
import { type DigestEntry, createPage, findPageByPrNumber } from './lib/notion.ts';
import { changedPagePaths, pageUrl } from './lib/page-url.ts';
import { getSection } from './lib/pr-body.ts';

const ROOT = join(import.meta.dirname, '..', '..');

const requireEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`環境変数 ${name} がありません`);
  return value;
};

const pageExists = (pagePath: string): boolean =>
  existsSync(join(ROOT, ARTICLES_DIR, pagePath, 'index.mdx')) || existsSync(join(ROOT, ARTICLES_DIR, `${pagePath}.mdx`));

const main = async () => {
  const prNumber = Number(requireEnv('PR_NUMBER'));
  if (!Number.isInteger(prNumber) || prNumber <= 0) throw new Error(`PR_NUMBER が不正です: ${process.env.PR_NUMBER}`);

  const github = {
    token: requireEnv('GITHUB_TOKEN'),
    repository: process.env.GITHUB_REPOSITORY || 'kufu/smarthr-design-system',
  };
  const pr = await fetchPullRequest(github, prNumber);
  console.log(`#${pr.number} ${pr.title}（作者: ${pr.authorLogin}、ラベル: ${pr.labels.join(', ') || 'なし'}）`);

  if (!pr.mergedAt) {
    console.log('マージされていないため、何もしません。');
    return;
  }

  const judgement = judge(pr);
  console.log(`判定: ${judgement.target ? '対象' : '対象外'}（${judgement.reason}）`);
  if (!judgement.target) return;

  const entry: DigestEntry = {
    pr,
    pageUrls: changedPagePaths(pr.files, pageExists).map(pageUrl),
    background: getSection(pr.body, '課題・背景'),
    changes: getSection(pr.body, 'やったこと'),
  };

  const notionToken = process.env.NOTION_TOKEN ?? '';
  const notionDatabaseId = process.env.NOTION_DATABASE_ID ?? '';
  const hasNotion = notionToken !== '' && notionDatabaseId !== '';
  if (process.env.DRY_RUN === 'true' || !hasNotion) {
    if (!hasNotion) {
      console.log('::warning::NOTION_TOKEN か NOTION_DATABASE_ID が設定されていないため、Notion には書き込みません。');
    }
    console.log('書き込む内容（dry run）:');
    console.log(
      JSON.stringify(
        {
          タイトル: pr.title,
          PR番号: pr.number,
          PR: pr.url,
          マージ日: pr.mergedAt,
          作者: pr.authorLogin,
          対象ページ: entry.pageUrls,
          '課題・背景': entry.background,
          やったこと: entry.changes,
        },
        null,
        2,
      ),
    );
    return;
  }

  const notion = { token: notionToken, databaseId: notionDatabaseId };
  const existing = await findPageByPrNumber(notion, pr.number);
  if (existing) {
    console.log(`既に追加済みです: ${existing}`);
    return;
  }

  const url = await createPage(notion, entry);
  console.log(`Notion に追加しました: ${url}`);
};

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
