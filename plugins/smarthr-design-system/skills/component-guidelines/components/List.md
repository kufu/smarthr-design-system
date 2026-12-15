# List

## import

```ts
import { ListItemAnchor, ListItem, List } from 'smarthr-ui'
```

## Props

> ℹ️ この Props 情報は **smarthr-ui v105.1.0** を基準に生成しています。利用中の smarthr-ui のバージョンが異なる場合、props がずれていることがあります。その場合は実際の型定義（エディタの型補完、`node_modules/smarthr-ui` の `.d.ts` / `metadata.json`）を正としてください。

### ListItemAnchor
| Props 名 | 型 | デフォルト値 | 必須 | 説明 |
|---|---|---|---|---|
| children | ReactNode | - | - | 見出しの下に表示する説明。省略した場合は説明の領域ごと描画しない |
| heading | ReactNode | - | ✓ | アイテムの見出し。`Heading` として描画され、見出しレベルは周囲のセクションから自動で決まる |
| status | ReactNode | - | - | 見出しの上に表示するステータス。`StatusLabel` などを配置する |
| href | string | - | ✓ | リンク先。`slot.renderer` に渡される  `undefined` の場合はhrefを持たない要素になり、無効なリンクとして扱われる |
| padding | ListItemPadding \| { block?: ListItemPadding; inline?: ListItemPadding; } \| { block?: { start?: ListItemPadding; end?: ListItemPadding; }; inline?: { ...; }; } | { inline: { end: 0.5 } } | - | アイテム内側の余白。指定方法は `ListItem` と同じ |
| slot | { renderer: Slot; props?: PropsWithoutRef<ComponentProps<Slot>>; } | { renderer: 'a' } | - | リンクとして描画する要素。ルーティングライブラリのLinkコンポーネントなどを使う場合に `renderer` に指定する |

### ListItem
| Props 名 | 型 | デフォルト値 | 必須 | 説明 |
|---|---|---|---|---|
| padding | ListItemPadding \| { block?: ListItemPadding; inline?: ListItemPadding; } \| { block?: { start?: ListItemPadding; end?: ListItemPadding; }; inline?: { ...; }; } | 1 | - | アイテム内側の余白。数値で上下左右をまとめて、`block`/`inline` で上下と左右を、 さらに `start`/`end` で各辺を個別に指定できる |
| slot | { renderer: Slot; props?: PropsWithoutRef<ComponentProps<Slot>>; } | { renderer: 'div' } | - | アイテムの内容を包む要素。`renderer` に描画する要素またはコンポーネントを、`props` にそのpropsを指定する |
| status | ReactNode | - | - | 見出しの上に表示するステータス。`StatusLabel` などを配置する |
| heading | ReactNode | - | ✓ | アイテムの見出し。`Heading` として描画され、見出しレベルは周囲のセクションから自動で決まる |
| action | ReactNode | - | - | アイテムの右端に配置する操作。`Button` などを配置する |
| children | ReactNode | - | - | 見出しの下に表示する説明。省略した場合は説明の領域ごと描画しない |

### List
| Props 名 | 型 | デフォルト値 | 必須 | 説明 |
|---|---|---|---|---|
| divider | false \| ListDividerWidth \| { width: ListDividerWidth; last?: boolean; } | full | - | 各アイテムの下に引く区切り線  - `'full'`: アイテムの幅いっぱいに引く - `'content'`: アイテムの左右の余白（`padding`）を除いた、内容と同じ幅で引く - `{ width, last }`: `width` に上記のいずれかを指定する。`last: true` にすると最後のアイテムの下にも引く（既定値は `false`） - `false`: 引かない  スクロール領域に配置する場合など、リストの終わりを示したい場合は `last: true` を指定してください |
| children | ReactNode | - | - | リストに並べるアイテム。`ListItem` または `ListItemAnchor` を配置してください |

## 実装ルール

### best-practice-for-consecutive-definition-list
同階層に `DefinitionList` が連続して配置されている場合に警告するルールです。

詳細は eslint-plugin-smarthr の各ルール README を参照してください。

## 使い方チェックリスト

使い方チェックリスト（Layer 3）は設定されていません。
