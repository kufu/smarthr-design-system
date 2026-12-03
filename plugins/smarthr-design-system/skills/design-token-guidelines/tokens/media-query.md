<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/media-query/index.mdx などから生成しています。直接編集しないでください。 -->

# メディアクエリ

メディアクエリトークンは、環境（ブラウザのビューポート幅・カラーパレットの制限設定・動きの最小化の要求など）に応じたスタイルの変更に使います。
主にブラウザのビューポート幅ごとに最適なレイアウトを提供することが目的です。

> それぞれのメディアクエリが環境と一致するか、簡単に判定できる機能をsmarthr-uiで提供予定です。

## セマンティックトークン

| トークン名 | 値 | 説明 |
| :--- | :--- | :--- |
| `SCREEN_SMALL`       | `(width < 752px)` | ブラウザのビューポート幅が小さい環境（モバイル端末） |
| `COLOR_MODE_FORCED`  | `(forced-colors: active)` | 強制カラーモードが有効な環境 |
| `COLOR_SCHEME_LIGHT` | `(prefers-color-scheme: light)` | 明るいカラースキームの環境（ライトモード） |
| `COLOR_SCHEME_DARK`  | `(prefers-color-scheme: dark)` | 暗いカラースキームの環境（ダークモード） |
| `MOTION_REDUCED`     | `(prefers-reduced-motion: reduce)` | 動きの最少化が求められる環境 |

## プリミティブトークン

ほとんどの場合、この値を直接使うことはありません。セマンティックトークンに定義されていない、イレギュラーな処理をする場合にのみ使ってください。

### ブラウザのビューポート幅（ブレークポイント）

SmartHRでは管理者・従業員により端末の利用傾向が異なること、また多くのプロダクトはデスクトップでの利用を基準としていることから、`@media`の使用は`max-width`を指定することでデスクトップのレイアウトを基準にスタイルを調整する考え方を採用しています。

基準値について、モバイル環境は端末により最適値の幅が大きいため、おおよその端末をカバーできる値に設定しています。

| トークン名 | 値（px） |
| :--- | :--- |
| `SMALL` | 752px未満 |

出典：https://smarthr.design/products/design-tokens/media-query/
