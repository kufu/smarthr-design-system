<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/leading/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# 行送り：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## よくあるリスト

出典：https://smarthr.design/products/design-patterns/smarthr-list/

### 構成 > 4. リスト > オブジェクト名

オブジェクト個別の名前です。オブジェクトを識別するために必須要素として表示します。
[Text](https://smarthr.design/products/components/text/)（フォントサイズ`M`、行送り`NORMAL`）を使います。

### 構成 > 4. リスト > オブジェクトの情報

オブジェクトに付随する情報です。OOUIにおけるプロパティを指します。
[Text](https://smarthr.design/products/components/text/)（フォントサイズ`S`、行送り`TIGHT`、色`TEXT_GREY`）を使います。
一覧でオブジェクトの情報を元にオブジェクト同士を比較したい場合、リストは不適切です。[よくあるテーブル](https://smarthr.design/products/design-patterns/smarthr-table/)を使ってください。

## Text

出典：https://smarthr.design/products/components/text/

### 種類 > 行送り

`leading` propsで指定できます。値は[行送り](https://smarthr.design/products/design-tokens/leading/)のデザイントークンを参照してください。
