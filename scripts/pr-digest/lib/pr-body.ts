/**
 * PR 本文を `## 見出し` ごとに分ける。
 * テンプレートのコメント（<!-- -->）と、書き換えられずに残った「-」だけの行は取り除く。
 */
export const splitSections = (body: string): Map<string, string> => {
  const cleaned = body
    .replace(/\r\n/g, '\n')
    .replace(/<!--[\s\S]*?-->/g, '')
    .split('\n')
    .filter((line) => line.trim() !== '-')
    .join('\n');

  const sections = new Map<string, string>();
  let heading: string | null = null;
  let lines: string[] = [];

  const flush = () => {
    if (heading !== null) {
      sections.set(heading, lines.join('\n').trim());
    }
  };

  for (const line of cleaned.split('\n')) {
    const match = line.match(/^##\s+(.+?)\s*$/);
    if (match) {
      flush();
      heading = match[1];
      lines = [];
    } else {
      lines.push(line);
    }
  }
  flush();

  return sections;
};

export const getSection = (body: string, heading: string): string => splitSections(body).get(heading) ?? '';
