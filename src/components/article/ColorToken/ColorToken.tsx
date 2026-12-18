import { Cluster, FaLinkIcon } from 'smarthr-ui';

import { hexToRgb } from '@/lib/hexToRgb';

import styles from './ColorToken.module.scss';

import type { ReactNode } from 'react';

type Props = {
  /** セマンティックトークン名 */
  name: string;
  /** 色の値（例：`#0077c7`、`rgba(3,3,2,0.15)`） */
  value: string;
  /** トークンの説明（MDX の本文） */
  children?: ReactNode;
};

/**
 * トークン名の見出し・色見本と、説明の本文を Cluster の grow で横並びにする
 *
 * Cluster の grow は直下の最後の子要素を伸ばすため、
 * Astro コンポーネントのスロット経由ではなく React から2つの子要素を直接渡している
 */
export default function ColorToken({ name, value, children }: Props) {
  const rgb = hexToRgb(value);

  return (
    <Cluster grow="end" gap={{ row: 1.5, column: 2 }} className={styles.wrapper}>
      <div className={styles.summary}>
        {/* data-index-nav: ページ内目次（IndexNav）に含める h4 であることを示す */}
        <h4 id={name} className={styles.title} data-index-nav>
          <a href={`#${name}`}>
            <code>{name}</code>
            <FaLinkIcon className={styles.icon} />
          </a>
        </h4>
        <span className={styles.swatch} style={{ backgroundColor: value }} />
        <span className={styles.values}>
          <span>{value}</span>
          {rgb && <span className={styles.sub}>{rgb}</span>}
        </span>
      </div>
      <div className={styles.body}>{children}</div>
    </Cluster>
  );
}
