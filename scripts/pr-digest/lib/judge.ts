export type ChangedFile = {
  filename: string;
  status: string;
};

export type PullRequestInfo = {
  number: number;
  title: string;
  body: string;
  url: string;
  authorLogin: string;
  authorType: string;
  labels: string[];
  mergedAt: string | null;
  files: ChangedFile[];
};

export type Judgement = {
  target: boolean;
  reason: string;
};

export const DIGEST_LABEL = 'digest';
export const NO_DIGEST_LABEL = 'no-digest';
export const ARTICLES_DIR = 'src/content/articles/';

// Conventional Commits のうち、ガイドラインの内容に関わらない種類
const SYSTEM_TITLE_PATTERN = /^(chore|ci|build)(\([^)]*\))?!?:/i;

/**
 * マージされた PR が、ガイドラインや基準に関わる変更かどうかを判定する。
 * 上から順に評価し、最初に当てはまったルールで決める。
 */
export const judge = (pr: PullRequestInfo): Judgement => {
  if (pr.labels.includes(NO_DIGEST_LABEL)) {
    return { target: false, reason: `\`${NO_DIGEST_LABEL}\` ラベルが付いている` };
  }
  if (pr.labels.includes(DIGEST_LABEL)) {
    return { target: true, reason: `\`${DIGEST_LABEL}\` ラベルが付いている` };
  }
  if (pr.authorType === 'Bot') {
    return { target: false, reason: `作者が Bot（${pr.authorLogin}）` };
  }
  if (pr.labels.includes('renovate')) {
    return { target: false, reason: '`renovate` ラベルが付いている' };
  }
  if (SYSTEM_TITLE_PATTERN.test(pr.title)) {
    return { target: false, reason: 'タイトルが chore: / ci: / build: で始まる' };
  }
  if (pr.files.some((file) => file.filename.startsWith(ARTICLES_DIR))) {
    return { target: true, reason: `${ARTICLES_DIR} の変更を含む` };
  }
  return { target: false, reason: `${ARTICLES_DIR} の変更を含まない` };
};
