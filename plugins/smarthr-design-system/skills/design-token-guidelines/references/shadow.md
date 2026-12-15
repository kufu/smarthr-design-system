<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/shadow/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# 影：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## 視覚的グルーピング

出典：https://smarthr.design/products/design-patterns/visual-grouping/

### 種類 > 矩形

関連する複数の要素を長方形の領域に収めることで要素のまとまりを示します。階層を示すため、[影](https://smarthr.design/products/design-tokens/shadow/)を併用することがあります。

## Base

出典：https://smarthr.design/products/components/base/

### 使用上の注意 > レイヤー順序に注意する

Baseの[レイヤー順序](https://smarthr.design/products/design-tokens/shadow/#h2-1)は`1`です。レイヤー順序が`2`以上の要素（[InformationPanel](https://smarthr.design/products/components/information-panel/)など）をBaseの上に配置しないでください、

## NotificationBar

出典：https://smarthr.design/products/components/notification-bar/

### 状態 > レイアウト > 影

[ベースあり](https://smarthr.design/products/components/notification-bar/#h4-0)を使用するユースケースで、[影の値の考え方](https://smarthr.design/products/design-tokens/shadow/#h2-0)に従って高低差を指定する場合は、`layer`を設定します。

`n`には、`0`から`4`までの数値を指定でき、それぞれ[影のセマンティックトークン](https://smarthr.design/products/design-tokens/shadow/#h2-1)の`LAYER0`から`LAYER4`に対応しています。

## Panel

出典：https://smarthr.design/products/components/panel/

### 使用上の注意 > レイヤー順序に注意する

Panelの[レイヤー順序](https://smarthr.design/products/design-tokens/shadow/#h2-1)は`1`です。レイヤー順序が`2`以上の要素（[InformationPanel](https://smarthr.design/products/components/information-panel/)など）をPanelの上に配置しないでください、
