# デザイントークン セレクター

実装シーンから、どのトークンのドキュメントを読むかを決めるための対応表。
**事前知識でトークンの値を決めず、対応するファイルを読んでから選ぶこと。**

## 対応表

| 実装シーン | 読むファイル |
|-----------|----------------|
| `Stack` や `Cluster` の `gap`、`Panel` の `padding`、`margin`・`padding`・`top`/`left` などの余白の指定 | `tokens/spacing.md` |
| `bgColor`、背景色・テキスト色・枠線色・アイコンの色の選択（`StatusLabel` の `type` などコンポーネントが決める色は除く） | `tokens/color.md` |
| フォントサイズ（`Text` の `size`）、テキストスタイル（見出し・段落・ラベル）の選択 | `tokens/typography.md` |
| `Text` の `leading`、`line-height`（行送り）の指定 | `tokens/leading.md` |
| `Container` の `size`、Dialog の `size` の選択 | `tokens/width.md` |
| `Panel`（`Base`）の `layer`、`shr-shadow-layer-1` などの Tailwind CSS のクラス名 | `tokens/shadow.md` |
| `Panel`（`Base`）の `radius`、`shr-rounded-m` などの Tailwind CSS のクラス名 | `tokens/radius.md` |
| 固定表示の要素やポータル・外部サービスとの前後関係を決める `z-index` の指定（親の中で隣り合う要素の前後を入れ替えるだけの `shr-z-1` などは対象外。SKILL.md 参照） | `tokens/z-index.md` |
| `@media` などで環境に応じてスタイルを切り替える | `tokens/media-query.md` |

## よくある使用箇所とトークンの対応

### 余白（spacing）
- `<Stack gap={1.5}>`、`<Cluster gap={0.5}>`、`<Panel padding={1.5}>`、`className="shr-p-1"` → `tokens/spacing.md` の「ほかのページにある基準」で、その場所の余白を探す
- セクション同士・タイトルエリアと最初のセクション・UpwardLink と画面タイトルの間など → 「余白の取り方」の表
- テーブルまわりの余白 → 「よくあるテーブル」の表

### 色（color）
- `<Panel bgColor="COLUMN">`、`<div className="shr-bg-background">` → `tokens/color.md` の該当するセマンティックトークン
- テキスト色・枠線色・アイコン色 → `tokens/color.md` のセマンティックトークン

### フォントサイズ（typography）
- `<Text size="S">` → `tokens/typography.md` のフォントサイズとテキストスタイル

### 行送り（leading）
- `<Text leading="TIGHT">`、`line-height` の指定 → `tokens/leading.md`

### 幅（width）
- `<Container size="WIDE">` → `tokens/width.md` の Container と「ほかのページにある基準」
- ダイアログの `size` → `tokens/width.md` の Dialog と「ほかのページにある基準」

### 影（shadow）
- `<Panel layer={2}>`、`shr-shadow-layer-3` → `tokens/shadow.md` のセマンティックトークン

### 角丸（radius）
- `<Panel radius="m">`、`shr-rounded-l` → `tokens/radius.md` のセマンティックトークン

## 注意

- 色は**セマンティックトークンを優先**する。セマンティックトークンだけで視覚設計を十分に行えない場合にだけ、プリミティブトークンを使う（`tokens/color.md` 参照）。
- 余白のセマンティックトークン（`XS`、`S`、`M` など）は**非推奨**。プリミティブトークン（数値）で指定する（`tokens/spacing.md` 参照）。
