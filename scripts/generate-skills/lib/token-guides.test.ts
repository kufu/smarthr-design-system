import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';

import { generateTokenGuides } from './token-guides.js';

function write(file: string, content: string) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content, 'utf-8');
}

describe('generateTokenGuides', () => {
  it('トークンページへのリンクと、ほかのページから集めた基準のファイルを作り、古いものを消す', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'token-guides-'));
    const articlesDir = path.join(root, 'articles');
    const tokensOutputDir = path.join(root, 'skill/tokens');
    const referencesOutputDir = path.join(root, 'skill/references');
    write(
      path.join(articlesDir, 'products/design-tokens/shadow/index.mdx'),
      "---\ntitle: '影'\n---\n\n| トークン名 | 値 |\n| :--- | :--- |\n| `LAYER2` | 0 2px 4px |\n",
    );
    write(
      path.join(articlesDir, 'products/design-tokens/radius/index.mdx'),
      "---\ntitle: '角丸'\n---\n\n| トークン名 | 値 |\n| :--- | :--- |\n| `m` | 6px |\n",
    );
    write(
      path.join(articlesDir, 'products/components/tooltip/index.mdx'),
      "---\ntitle: 'Tooltip'\n---\n\n## 使用上の注意\n\nTooltipには`LAYER2`の影を使います。\n",
    );
    write(path.join(tokensOutputDir, 'shadow.md'), '以前の生成物');
    write(path.join(referencesOutputDir, 'removed.md'), 'なくなったトークン');

    const results = generateTokenGuides({ articlesDir, tokensOutputDir, referencesOutputDir });

    assert.deepEqual(fs.readdirSync(tokensOutputDir).sort(), ['radius.mdx', 'shadow.mdx']);
    assert.equal(
      fs.readlinkSync(path.join(tokensOutputDir, 'shadow.mdx')),
      path.join('..', '..', 'articles/products/design-tokens/shadow/index.mdx'),
    );
    assert.match(fs.readFileSync(path.join(tokensOutputDir, 'shadow.mdx'), 'utf-8'), /title: '影'/);
    assert.deepEqual(fs.readdirSync(referencesOutputDir), ['shadow.md']);
    const references = fs.readFileSync(path.join(referencesOutputDir, 'shadow.md'), 'utf-8');
    assert.match(references, /^<!-- このファイルは scripts\/generate-skills が/);
    assert.match(references, /# 影：ほかのページにある基準/);
    assert.match(references, /Tooltipには`LAYER2`の影を使います。/);
    assert.deepEqual(
      results.map((r) => [r.page, r.references]),
      [
        ['radius.mdx', null],
        ['shadow.mdx', 'shadow.md'],
      ],
    );
  });
});
