---
name: design-token-guidelines
description: >-
  Guides correct selection of SmartHR design token values.
  Use when choosing spacing (Stack gap, Panel padding, margin), colors (bgColor, text color, border),
  font sizes, line heights, shadows (layer), radius, or container/dialog widths,
  and when reviewing whether token values in JSX/TSX fit their intended use.
  Covers semantic vs primitive token distinction, deprecated tokens,
  and when each token value is (and is not) intended to be used.
paths: ["**/*.tsx", "**/*.jsx"]
---

# SmartHR デザイントークン ガイド

SmartHRプロダクトで使うデザイントークンの値を選ぶためのガイド。

**重要**: トークンの値は事前知識で決めず、下記の該当ドキュメントを実際に読んでから選ぶこと。各トークンには「利用用途」「使用上の注意」などの基準があり、見た目が同じでも用途が異なるトークンがある（例：`COLUMN` と `BACKGROUND` は同じ色だが、置く場所が違う）。

## ガイドラインの位置づけ

デザイントークンの基準は SmartHR Design System の基準・ガイドラインであり、守らなければならない規則ではない。プロダクト開発を助けるための「補助線」で、どこまで合わせるかは開発の現場の判断が優先される（[ガイドラインとの向き合いかた](https://smarthr.design/products/#h2-2)）。

- 「必ず読む」は、記憶ではなく最新の基準を確認するための指示であり、「必ず従う」という意味ではない。
- 実装では基準に沿うことを既定とする。ただし、既存画面との整合・要件・ユーザーの指示など、合わせない理由がある場合は外してよい。そのときは基準との差分と理由を明示する。
- 基準が書かれていないことは、その使い方を禁止しているという意味ではない。
- コードをレビューするときは、基準との差分を「違反」と断定せず、差分と、意図を確認する問いとして伝える。

## どのトークンを読むか迷っているとき

**まず [token-selector.md](token-selector.md) を読む**こと。実装シーンからどのファイルを読むかの対応表がある。

## 対象のトークンが分かっているとき

**`tokens/<token>.mdx` と `references/<token>.md` の両方を読んでから**値を選ぶこと。

| カテゴリ | トークンページ | ほかのページにある基準 | 主な用途 |
|---------|---------|---------|---------|
| 余白 | `tokens/spacing.mdx` | `references/spacing.md` | `gap`、`padding`、`margin` の数値 |
| 色 | `tokens/color.mdx` | `references/color.md` | `bgColor`、テキスト色、枠線色 |
| タイポグラフィ | `tokens/typography.mdx` | `references/typography.md` | フォントサイズ、テキストスタイル |
| 行送り | `tokens/leading.mdx` | `references/leading.md` | `Text` の `leading`、`line-height` |
| 幅 | `tokens/width.mdx` | `references/width.md` | `Container` の `size`、`Dialog` の `size` |
| 影 | `tokens/shadow.mdx` | `references/shadow.md` | `Panel` の `layer`、`shr-shadow-layer-1` などの Tailwind CSS のクラス名 |
| 角丸 | `tokens/radius.mdx` | なし | `Panel` の `radius`、`shr-rounded-m` などの Tailwind CSS のクラス名 |
| レイヤー順序 | `tokens/z-index.mdx` | `references/z-index.md` | `z-index` |
| メディアクエリ | `tokens/media-query.mdx` | `references/media-query.md` | ビューポート幅などに応じたスタイルの切り替え |

## コードの Tailwind CSS のクラス名からトークンを調べるとき

`shr-bg-column`・`shr-text-grey`・`shr-z-fixed-menu` などのクラス名がどのトークンにあたるかは、**[tailwind-classes.md](tailwind-classes.md)** で調べること。smarthr-ui の Tailwind CSS の preset から自動で作った対応表で、`shr-bg-column-darken` のようにトークンページにないクラス（マウスオーバー時の色など）も載っている。これらは preset に定義された値なので、トークンページにないことだけを理由に指摘しない。

## ドキュメントの読み方

1. **`tokens/*.mdx`（トークンページ）**：SmartHR Design System のトークンページの MDX そのもの。トークン一覧の表（名前と値）と、トークンごとの「利用用途」「使用上の注意」などがある。
   - 色のトークンは `<ColorToken name="MAIN" value="#0077c7">` の `name` と `value`、一覧は `<ColorPalette colorName="GREY_5" colorValue="#f8f7f6" />` の `colorName` と `colorValue` が、トークン名と値。
   - 先頭の `import` 文や、`<ComponentPreview>`・`<ShadowSample>`・`<SampleText>` などの見本は、サイトでの表示のためのもの。基準ではないので読み飛ばしてよい。
   - `/products/...` で始まるリンクは `https://smarthr.design/products/...` のページ。`#h3-2` のようなリンクは同じページ内の見出し。
2. **`references/*.md`（ほかのページにある基準）**：そのトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているもの。トークンページには載っていない、場所ごとの基準がここにある。`scripts/generate-skills` が各ページから自動で集めている。
   - 余白（`references/spacing.md`）は、「余白の取り方」パターンと「よくあるテーブル」パターンの余白の表がここにある。**余白の値は、トークンページの一覧ではなく、この表で場所から選ぶ**こと。
   - 幅（`references/width.md`）は、`Container` の `size` と各 Dialog の `size` の使い分けがここにある。
   - 同じ記述が複数のページにあるときは最初のページにだけ載せ、「（〇〇にも同じ記述）」とほかのページ名を添えている。

「使用上の注意」には、取り違えやすい別のトークンへの案内（「〇〇には△△を使ってください」）がある。色では `BACKGROUND`・`COLUMN`・`OVER_BACKGROUND` のように、見た目が似ていても使い分けるものがあるので、特に確認すること。

## レイヤー順序（z-index）のトークンが対象にする範囲

レイヤー順序のトークンは、固定表示の要素・ポータルで表示するコンポーネント（Dialog・Dropdown・Tooltip など）・外部サービスのように、ページ全体で重なり合うもの同士の前後関係を決めるための値である。

- `position: fixed` / `sticky` の要素や、ポータル・外部サービスと前後を競う要素の `z-index` は、`tokens/z-index.mdx` のトークンから選ぶ。
- 親要素の中に閉じたスタッキングコンテキストで、隣り合う要素の前後を入れ替えるだけの小さな値（`shr-z-1 shr-relative` など）は、トークンの対象外として扱い、トークンにない値として指摘しない。

## コンポーネントやパターンと合わせて使う

トークンの値は、コンポーネントの props（`Stack` の `gap`、`Panel` の `layer` など）として指定することが多い。props の型や既定値は `component-guidelines` スキルの `components/<ComponentName>.md` で確認すること。ページ全体のレイアウトは `design-pattern-guidelines` スキルのパターンを参照すること。
