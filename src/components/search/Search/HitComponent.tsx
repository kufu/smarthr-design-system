import styles from './HitComponent.module.scss';

import type { Hit } from 'algoliasearch';

interface Categories {
  introduction: string;
  foundation: string;
  basics: string;
  products: string;
  accessibility: string;
  communication: string;
  'operational-guideline': string;
}

const categories = {
  introduction: 'はじめに',
  foundation: '基本原則',
  basics: '基本要素',
  products: 'プロダクト',
  accessibility: 'アクセシビリティ',
  communication: 'コミュニケーション',
  'operational-guideline': '運用ガイドライン',
} as Categories;

type Props = {
  hit: Hit & {
    title: string;
    description: string;
    category: keyof Categories;
  };
};

export default function HitComponent(props: Props) {
  const categoryKey = props.hit.category;

  return (
    <div className={styles.wrapper}>
      <a href={`/${props.hit.path}`}>
        {props.hit.title}&nbsp;{categories[categoryKey] && <span>|&nbsp;{categories[categoryKey]}</span>}
      </a>
      {props.hit.description && <p className={styles.paragraph}>{props.hit.description}</p>}
    </div>
  );
}
