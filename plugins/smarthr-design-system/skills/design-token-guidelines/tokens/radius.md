<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/radius/index.mdx などから生成しています。直接編集しないでください。 -->

# 角丸

角丸トークンは、要素の境界の外側の角を丸めるために使います。

CSSでは`border-radius`を指しています。

## セマンティックトークン

| トークン名 | 値（px） |
| :--- | :--- |
| `s`    | 4px |
| `m`    | 6px |
| `l`    | 8px |
| `full` | 10000px |

### `s`

操作の対象となる極めて小さな要素に使います。

コンポーネント内部での使用例：[Pagination](https://smarthr.design/products/components/pagination/)

### `m`

操作の対象となる要素に使います。

コンポーネント内部での使用例：[Button](https://smarthr.design/products/components/button/)、[Input](https://smarthr.design/products/components/input/)、[Select](https://smarthr.design/products/components/select/)

### `l`

視覚的グルーピングのための矩形に、影または罫線をつける場合に使います。

コンポーネント内部での使用例：[Base](https://smarthr.design/products/components/base/)

### `full`

操作の対象となる要素、または、ラベルやタグを表現するためにテキストを囲む要素を円形またはピル形にしたい場合に使います。

コンポーネント内部での使用例：[Badge](https://smarthr.design/products/components/badge/)、[Chip](https://smarthr.design/products/components/chip/)、[RadioButton](https://smarthr.design/products/components/radio-button/)、[Switch](https://smarthr.design/products/components/switch/)

出典：https://smarthr.design/products/design-tokens/radius/
