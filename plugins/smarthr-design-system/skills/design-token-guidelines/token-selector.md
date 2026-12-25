# デザイントークン セレクター

実装シーンから、どのトークンのドキュメントを読むかを決めるための対応表。
**事前知識でトークンの値を決めず、対応するファイルを読んでから選ぶこと。**

コードの Tailwind CSS のクラス名（`shr-bg-column` など）からトークンを調べるときは、[tailwind-classes.md](tailwind-classes.md) を使う。

## 対応表

| 実装シーン | 読むファイル |
|-----------|----------------|
| `Stack` や `Cluster` の `gap`、`Panel` の `padding`、`margin`・`padding`・`top`/`left` などの余白の指定 | `tokens/spacing.mdx` |
| `bgColor`、背景色・テキスト色・枠線色・アイコンの色の選択（`StatusLabel` の `type` などコンポーネントが決める色は除く） | `tokens/color.mdx` |
| フォントサイズ（`Text` の `size`）、テキストスタイル（見出し・段落・ラベル）の選択 | `tokens/typography.mdx` |
| `Text` の `leading`、`line-height`（行送り）の指定 | `tokens/leading.mdx` |
| `Container` の `size`、Dialog の `size` の選択 | `tokens/width.mdx` |
| `Panel` の `layer`、`shr-shadow-layer-1` などの Tailwind CSS のクラス名 | `tokens/shadow.mdx` |
| `Panel` の `radius`、`shr-rounded-m` などの Tailwind CSS のクラス名 | `tokens/radius.mdx` |
| 固定表示の要素やポータル・外部サービスとの前後関係を決める `z-index` の指定（親の中で隣り合う要素の前後を入れ替えるだけの `shr-z-1` などは対象外。SKILL.md 参照） | `tokens/z-index.mdx` |
| `@media` などで環境に応じてスタイルを切り替える | `tokens/media-query.mdx` |

どのトークンも、`tokens/<token>.mdx` とあわせて `references/<token>.md`（コンポーネントやデザインパターンのページにある基準）を読むこと。角丸だけは `references/` のファイルがない。

## よくある使用箇所とトークンの対応

### 余白（spacing）
- `<Stack gap={1.5}>`、`<Cluster gap={0.5}>`、`<Panel padding={1.5}>`、`className="shr-p-1"` → `references/spacing.md` で、その場所の余白を探す
- セクション同士・タイトルエリアと最初のセクション・UpwardLink と画面タイトルの間など → 「余白の取り方」の表
- テーブルまわりの余白 → 「よくあるテーブル」の表

### 色（color）
- `<Panel bgColor="COLUMN">`、`<div className="shr-bg-background">` → `tokens/color.mdx` の該当するセマンティックトークン
- テキスト色・枠線色・アイコン色 → `tokens/color.mdx` のセマンティックトークン

### フォントサイズ（typography）
- `<Text size="S">` → `tokens/typography.mdx` のフォントサイズとテキストスタイル

### 行送り（leading）
- `<Text leading="TIGHT">`、`line-height` の指定 → `tokens/leading.mdx`

### 幅（width）
- `<Container size="WIDE">` → `tokens/width.mdx` の Container と `references/width.md`
- ダイアログの `size` → `tokens/width.mdx` の Dialog と `references/width.md`

### 影（shadow）
- `<Panel layer={2}>`、`shr-shadow-layer-3` → `tokens/shadow.mdx` のセマンティックトークン

### 角丸（radius）
- `<Panel radius="m">`、`shr-rounded-l` → `tokens/radius.mdx` のセマンティックトークン

## 注意

- 色は**セマンティックトークンを優先**する。セマンティックトークンだけで視覚設計を十分に行えない場合にだけ、プリミティブトークンを使う（`tokens/color.mdx` 参照）。
- 余白のセマンティックトークン（`XS`、`S`、`M` など）は**非推奨**。プリミティブトークン（数値）で指定する（`tokens/spacing.mdx` 参照）。
