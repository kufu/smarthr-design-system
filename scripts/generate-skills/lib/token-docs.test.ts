import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { absolutizeLinks, stripImports } from './token-docs.js';

const pageUrl = 'https://smarthr.design/products/design-tokens/color/';

describe('stripImports', () => {
  it('複数行の import も落とす', () => {
    const src = "import {\n  A,\n  B,\n} from '@/x'\nimport C from './c'\n本文";
    assert.equal(stripImports(src).trim(), '本文');
  });
});

describe('absolutizeLinks', () => {
  it('サイト内リンクとページ内リンクを絶対 URL にする', () => {
    assert.equal(
      absolutizeLinks('[Panel](/products/components/panel/) と [透明色](#h3-6) と [外](https://example.com/)', pageUrl),
      '[Panel](https://smarthr.design/products/components/panel/) と [透明色](https://smarthr.design/products/design-tokens/color/#h3-6) と [外](https://example.com/)',
    );
  });
});
