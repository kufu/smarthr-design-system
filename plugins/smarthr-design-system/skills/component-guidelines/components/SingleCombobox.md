# SingleCombobox

選択肢から1つの値を選択しつつテキスト入力での絞り込みや値追加もできる選択コンポーネントです。6個以上の選択肢から検索しながら1つを選択するときに使います。

## import

```ts
import { SingleCombobox } from 'smarthr-ui'
```

## Props

> ℹ️ この Props 情報は **smarthr-ui v104.0.0** を基準に生成しています。利用中の smarthr-ui のバージョンが異なる場合、props がずれていることがあります。その場合は実際の型定義（エディタの型補完、`node_modules/smarthr-ui` の `.d.ts` / `metadata.json`）を正としてください。

| Props 名 | 型 | デフォルト値 | 必須 | 説明 |
|---|---|---|---|---|
| className | string | - | - | コンポーネント内の一番外側の要素に適用するクラス名 |
| prefix | ReactNode | - | - | コンポーネント内の先頭に表示する内容 |
| onFocus | () => void | - | - | コンポーネントがフォーカスされたときに発火するコールバック関数 |
| onBlur | () => void | - | - | コンポーネントからフォーカスが外れた時に発火するコールバック関数 |
| onSelect | (item: ComboboxItem<T>) => void | - | - | アイテムが選択された時に発火するコールバック関数 |
| error | boolean | - | - | `true` のとき、コンポーネントの外枠が `DANGER` カラーになる |
| disabled | boolean | - | - | input 要素の `disabled` 属性の値 |
| name | string | - | - | input 要素の `name` 属性の値。 `MultiCombobox` では、選択済みアイテムの値を保持する hidden input 群の `name` にそのまま使われ、 検索用テキストボックスの `name` には `query_${name}` が設定される。 複数の hidden input は同じ `name` を持つため、Railsなど配列として受け取りたい場合は `name="ids[]"` のように `[]` を含めて指定すること（自動では付与されない） |
| placeholder | string | - | - | input 要素の `placeholder` 属性の値 |
| required | boolean | - | - | input 要素の `required` 属性の値 |
| width | string \| number | - | - | input 要素の `width` スタイルに適用する値 |
| items | ComboboxItem<T>[] | - | ✓ | 選択可能なアイテムのリスト |
| creatable | boolean | - | - | `true` のとき、 `items` 内に存在しないアイテムを新しく追加できるようになる  新規追加したアイテムは選択状態に自動では反映されないため、 `selectedItem` / `selectedItems` による制御（`onAdd` で `items` に追加した上で選択状態を更新する）と組み合わせて使用すること。 `defaultSelectedItem` / `defaultSelectedItems` のみを指定した非制御の使用方法では、新規追加したアイテムは選択されない。 |
| disableFiltering | boolean | - | - | `true` のとき、`inputValue` による絞り込みを無効化する。 サーバーサイド検索と組み合わせるなど、`items` が既に絞り込み済みの場合に指定する |
| isLoading | boolean | - | - | `true` のとき、ドロップダウンリスト内にローダーを表示する |
| dropdownHelpMessage | ReactNode | - | - | ドロップダウンリスト内に表示するヘルプメッセージ |
| dropdownWidth | string \| number | auto | - | ドロップダウンリストの `width` スタイルに適用する値 |
| onChangeInput | (e: ChangeEvent<HTMLInputElement, Element>) => void | - | - | input 要素の `value` が変わった時に発火するコールバック関数 |
| onAdd | (label: string) => void | - | - | `items` 内に存在しないアイテムが追加されたときに発火するコールバック関数  このコールバックは追加の通知のみを行い、選択状態の更新は行わない。 `items` への追加と選択状態の更新（`selectedItem` / `selectedItems` と `onChangeSelected` 等）は呼び出し側で行うこと。 |
| selectedItem | ComboboxItem<T> | - | - | 選択されているアイテム |
| defaultSelectedItem | ComboboxItem<T> | - | - | 非制御(uncontrolled)コンポーネントとして使う場合の初期値。`selectedItem` を指定した場合は無視される |
| emptySelectionFallbackItem | ComboboxItem<T> | - | - | フォーカスが外れた際、selectedItemが未選択の場合に自動選択されるアイテム |
| onClear | () => void | - | - | 選択されているアイテムがクリアされた時に発火するコールバック関数 |
| onClearClick | (e: MouseEvent<Element, MouseEvent>) => void | - | - | 選択されているアイテムがクリアされた時に発火するコールバック関数 指定している場合、クリア時にonClickを実行せずにonClearClickのみ実行する |
| onChangeSelected | (selectedItem: ComboboxItem<T>) => void | - | - | 選択されているアイテムのリストが変わった時に発火するコールバック関数 |
| noResultText | ReactNode | - | - | 検索結果が0件の時に表示するコンテンツ |

## 実装ルール

SingleCombobox に直接関連する eslint-plugin-smarthr のルールは現時点ではありません。

## 使い方チェックリスト

> ℹ️ 各項目は SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。`[must]` に合わせない場合や `[avoid]` の使い方を採用する場合は、理由を明示してください。

### 使用上の注意 > 単一選択の場合に使用する
- [must] 値を複数選択させたい場合は MultiCombobox を使用する

### 使用上の注意 > 選択肢が6個以上の場合に使用する
- [should] 選択肢の数が 6 個以上で、ユーザーにテキスト入力で値を追加させたり、値を絞り込んで選択させたい場合は SingleCombobox を使用する
- [should] 選択肢が 5 個以下であれば、初期状態で選択肢が一覧できる RadioButton を使用する
- [should] RadioButton を配置する十分スペースがない場合は、SingleCombobox や Select の使用を検討する

### 使用上の注意 > 入力補助のヒントメッセージとしてプレースホルダを使用しない
- [avoid] 入力補助のヒントメッセージとしてプレースホルダ（`placeholder`）を使用しない
- [must] 入力補助のヒントメッセージを表示したい場合は、`dropdownHelpMessage` または FormControl の `helpMessage` を使用する
- [must] ヒントメッセージを常に表示したい場合は、FormControl の `helpMessage` を使用する

### 状態 > 無効（disabled）
- [should] 無効状態にする場合は、そもそも無効ではなくフォーム自体を非表示にしたり、無効状態の理由を付近に表示することを検討する

### 状態 > 選択肢にない値の追加
- [should] ユーザーがその場で選択肢を追加できるようにしたい場合は、`creatable` を適用してコールバック関数 `onAdd` を適切に実装する
