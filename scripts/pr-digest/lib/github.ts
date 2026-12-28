import type { ChangedFile, PullRequestInfo } from './judge.ts';

const API = 'https://api.github.com';

type GitHubContext = {
  token: string;
  repository: string; // owner/repo
};

const request = async <T>({ token }: GitHubContext, path: string): Promise<T> => {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${path} が失敗しました: ${response.status} ${await response.text()}`);
  }
  return (await response.json()) as T;
};

type PullResponse = {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  merged_at: string | null;
  user: { login: string; type: string };
  labels: Array<{ name: string }>;
};

type FileResponse = Array<{ filename: string; status: string }>;

const listFiles = async (context: GitHubContext, number: number): Promise<ChangedFile[]> => {
  const files: ChangedFile[] = [];
  // API が返すのは最大 3000 件（100 件 × 30 ページ）
  for (let page = 1; page <= 30; page++) {
    const chunk = await request<FileResponse>(
      context,
      `/repos/${context.repository}/pulls/${number}/files?per_page=100&page=${page}`,
    );
    files.push(...chunk.map(({ filename, status }) => ({ filename, status })));
    if (chunk.length < 100) break;
  }
  return files;
};

export const fetchPullRequest = async (context: GitHubContext, number: number): Promise<PullRequestInfo> => {
  const pull = await request<PullResponse>(context, `/repos/${context.repository}/pulls/${number}`);
  return {
    number: pull.number,
    title: pull.title,
    body: pull.body ?? '',
    url: pull.html_url,
    authorLogin: pull.user.login,
    authorType: pull.user.type,
    labels: pull.labels.map((label) => label.name),
    mergedAt: pull.merged_at,
    files: await listFiles(context, number),
  };
};
