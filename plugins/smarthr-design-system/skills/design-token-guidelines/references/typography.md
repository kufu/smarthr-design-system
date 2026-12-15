<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/typography/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# タイポグラフィ：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## Heading

出典：https://smarthr.design/products/components/heading/

### 種類 > セクションタイトル

サイズは`XXL`、`XL`、`L`から選択できます。デフォルトは`L`です。

### モバイル

モバイルでは、サイズがXXLのタイポグラフィは小さく調整されます。詳しくは[タイポグラフィ](https://smarthr.design/products/design-tokens/typography/)のページを参照してください。

## Text

出典：https://smarthr.design/products/components/text/

### 概要

[タイポグラフィのデザイントークン](https://smarthr.design/products/design-tokens/typography/)を使ってテキストを表示するためのコンポーネントです。本文や説明文、ラベルテキストにデザイントークン準拠のフォントサイズ・ウェイト・色・行送り・見出しスタイルなどを適用するときに使います。

### 種類 > フォントサイズ

`size` propsで指定できます。値は[タイポグラフィのフォントサイズ](https://smarthr.design/products/design-tokens/typography/#h2-1)のデザイントークンを参照してください。

## Textarea

出典：https://smarthr.design/products/components/textarea/

### モバイル

- 一部のモバイル向けブラウザでは、Textareaのフォントサイズが16px未満の場合、入力時に画面が拡大表示されることがあります。意図しない拡大を避けるため、Textareaの[フォントサイズ](https://smarthr.design/products/design-tokens/typography/#h3-0)は`M`以上を使用してください。
