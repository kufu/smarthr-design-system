<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/z-index/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# レイヤー順序：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## 「基本機能」の共通設定

出典：https://smarthr.design/products/design-patterns/main-admin-core-features/

### C. アクションビュー > レイアウト > フォーム送信エリアの位置

フォーム送信エリアは、右側のコンテンツエリアに対して縦方向の中心位置に幅を左右に`0.5（8px）`ずつ広くとり、画面の描画領域の下辺から`1.5（24px）`上の位置で配置します。
このとき、画面上の他のコンテンツの前面に表示されるよう[レイヤー順序](https://smarthr.design/products/design-tokens/z-index/)を参考に調節してください。

## FloatArea

出典：https://smarthr.design/products/components/float-area/

### レイアウト > 基本的な考え方

FloatAreaには、画面全体、もしくは画面の一部を対象としたボタンやテキストを置きます。**画面内のどの部分が対象の領域なのかを視覚的に示す**ことを目指して、FloatAreaの位置や幅、[レイヤー順序](https://smarthr.design/products/design-tokens/z-index/)を調整してください。
