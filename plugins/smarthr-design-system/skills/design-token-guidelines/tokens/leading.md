<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/leading/index.mdx などから生成しています。直接編集しないでください。 -->

# 行送り

行送りトークンは、行ボックスの高さを定義します。

CSSでは`line-height`を指しています。
テキストに行送りを指定する場合は、[Text](https://smarthr.design/products/components/text/)を使用します。

## セマンティックトークン

| トークン名  | 値 |
| :--- | :--- |
| `NONE`    | 1    |
| `TIGHT`   | 1.25 |
| `NORMAL`（標準）  | 1.5  |
| `LOOSE` | 1.75 |

### `NONE`

どのような状況でも改行が発生しない[ラベルテキスト](https://smarthr.design/products/design-tokens/typography/#h3-4)に使います。

### `TIGHT`

以下の場合に使います。

- フォントサイズがL以上の見出しテキスト
  - コンポーネント内部での使用例：[Dialogのタイトル](https://smarthr.design/products/components/dialog/)、[Heading](https://smarthr.design/products/components/heading/)
- 1〜2行程度に収まり、コンパクトに表示したい[段落テキスト](https://smarthr.design/products/design-tokens/typography/#h3-3)・[ラベルテキスト](https://smarthr.design/products/design-tokens/typography/#h3-4)
  - コンポーネント内部での使用例：[NotificationBar](https://smarthr.design/products/components/notification-bar/)

### `NORMAL`

[段落テキスト](https://smarthr.design/products/design-tokens/typography/#h3-3)に使います。特別な意図がない場合にはこのトークンを使います。

### `LOOSE`

記事や投稿のような、長文の[段落テキスト](https://smarthr.design/products/design-tokens/typography/#h3-3)に使います。

出典：https://smarthr.design/products/design-tokens/leading/
