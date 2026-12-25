import { ARTICLES_DIR, type ChangedFile } from './judge.ts';

export const SITE_URL = 'https://smarthr.design';

// ページそのものではなく、ページに付属するファイルを置くディレクトリ
const ASSET_DIR_PATTERN = /\/(images|_check|_components)(\/.*)?$/;

/**
 * 変更ファイルから、変更があったページのパス（src/content/articles/ からの相対パス、拡張子なし）を求める。
 * Astro の記事 ID と同じく、`foo/index.mdx` は `foo`、`foo/bar.mdx` は `foo/bar` になる。
 * 画像などのファイルは、いちばん近い祖先のページに対応させる。
 *
 * @param pageExists ページのパスを受け取り、そのページが今も存在するかを返す（削除されたページを除くため）
 */
export const changedPagePaths = (files: ChangedFile[], pageExists: (pagePath: string) => boolean): string[] => {
  const paths = new Set<string>();

  for (const { filename, status } of files) {
    if (!filename.startsWith(ARTICLES_DIR) || status === 'removed') continue;
    const relative = filename.slice(ARTICLES_DIR.length);

    let candidate: string;
    if (relative.endsWith('.mdx') && !/\/_components\//.test(relative)) {
      candidate = relative.replace(/(\/index)?\.mdx$/, '');
    } else {
      candidate = relative.replace(/\/?[^/]+$/, '').replace(ASSET_DIR_PATTERN, '');
    }

    const page = findNearestPage(candidate, pageExists);
    if (page !== null) paths.add(page);
  }

  return [...paths].sort();
};

const findNearestPage = (start: string, pageExists: (pagePath: string) => boolean): string | null => {
  let current = start;
  while (current !== '') {
    if (pageExists(current)) return current;
    current = current.includes('/') ? current.replace(/\/[^/]+$/, '') : '';
  }
  return null;
};

export const pageUrl = (pagePath: string): string => `${SITE_URL}/${pagePath}/`;
