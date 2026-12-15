# ControlledFormDialog

FormDialogの開閉状態を外部stateで制御する派生コンポーネントです。開閉状態をアプリケーション側で管理するときに使います。

各種基準はActionDialogと共通です。

## import

```ts
import { ControlledFormDialog } from 'smarthr-ui'
```

## Props

> ℹ️ この Props 情報は **smarthr-ui v104.0.0** を基準に生成しています。利用中の smarthr-ui のバージョンが異なる場合、props がずれていることがあります。その場合は実際の型定義（エディタの型補完、`node_modules/smarthr-ui` の `.d.ts` / `metadata.json`）を正としてください。

| Props 名 | 型 | デフォルト値 | 必須 | 説明 |
|---|---|---|---|---|
| onSubmit | (e: FormEvent<HTMLFormElement>, helpers: { close: () => void; }) => void | - | - | フォーム送信時に発火するコールバック関数  `action` と送信ボタンの `formAction` のどちらも無い場合は `preventDefault` された状態で呼ばれ、 ダイアログを閉じている間（閉じるアニメーション中）は呼ばれません。  どちらかがある場合は `preventDefault` されていない状態で呼ばれ、この中で `preventDefault` すると action は実行されません。また、ダイアログを閉じている間も呼ばれますが、その場合 action は実行されません。 |
| heading | ReactNode \| ObjectHeadingType | - | ✓ | - |
| size | "XS" \| "S" \| "M" \| "L" \| "XL" \| "XXL" \| "FULL" | - | - | ダイアログの大きさ |
| subActionArea | ReactNode | - | - | ダイアログフッターの左端操作領域 |
| responseStatus | ResponseStatus | - | - | - |
| contentBgColor | "WHITE" \| "OVER_BACKGROUND" \| "BACKGROUND" \| "COLUMN" \| "BASE_GREY" \| ... 他8個 | - | - | コンテンツ部分の背景色 |
| contentPadding | Gap \| { block?: Gap; inline?: Gap; } | - | - | - |
| onClickOverlay | () => void | - | - | オーバーレイをクリックした時に発火するコールバック関数 @todo イベントハンドラー命名規則に従い handleClickOverlay に変更すべき（影響範囲大のため別PR） |
| onPressEscape | (e: KeyboardEvent) => void | - | - | エスケープキーを押下した時に発火するコールバック関数 @todo イベントハンドラー命名規則に従い handlePressEscape に変更すべき（影響範囲大のため別PR） |
| isOpen | boolean | - | ✓ | ダイアログを開いているかどうか |
| firstFocusTarget | RefObject<HTMLElement> | - | - | ダイアログを開いた時にフォーカスする対象 |
| ariaLabel | string | - | - | ダイアログの `aria-label` |
| ariaLabelledby | string | - | - | ダイアログの `aria-labelledby` |
| portalParent | HTMLElement | - | - | DOM 上でダイアログの要素を追加する親要素。 ダイアログのマウントと同時に確定していない要素（例: ダイアログの祖先要素の ref）を 渡すと、その要素がまだ DOM に存在しない可能性があるため意図通りに動作しない。 呼び出し側で要素が確定してから渡すこと。 |
| action | string \| ((formData: FormData) => void \| Promise<void>) | - | - | form要素の action 属性  関数を渡すと送信時に `preventDefault` されず、React の form action として実行されます。 URL を渡した場合は、ブラウザ標準のフォーム送信としてページ遷移します。 children 内の送信ボタンに `formAction` を渡した場合も同様に、その action が実行されます。  action 完了後に React が非制御の入力要素をリセットするため、ダイアログを開いたままにする場合は `defaultValue` などで入力値を復元してください。 RemoteDialogTrigger 経由の FormDialog には action 完了後に閉じる手段がないため、 閉じる必要がある場合は `isOpen` を制御できる ControlledFormDialog を使ってください。 |
| closeButton | ReactNode \| { text?: ReactNode; disabled?: boolean; } | - | - | - |
| onClickClose | (e?: MouseEvent<HTMLButtonElement, MouseEvent> \| KeyboardEvent) => void | - | ✓ | 閉じるボタンをクリックした時に発火するコールバック関数 |
| actionButton | ReactNode \| { text: ReactNode; theme?: "primary" \| "danger" \| "secondary"; disabled?: boolean; } | - | ✓ | - |
| formProps | Omit<Omit<DetailedHTMLProps<FormHTMLAttributes<HTMLFormElement>, HTMLFormElement>, "ref">, "children" \| ... 2 more ... \| "action"> & { ...; } | - | - | form要素に渡す属性  `onSubmit` と `action` はそれぞれ同名の props で指定してください。 |

## 実装ルール

ControlledFormDialog に直接関連する eslint-plugin-smarthr のルールは現時点ではありません。

## 使い方チェックリスト

> ℹ️ 各項目は SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。`[must]` に合わせない場合や `[avoid]` の使い方を採用する場合は、理由を明示してください。

### 使用上の注意 > ダイアログコンテンツにフォームが含まれている場合は、FormDialogの使用を検討する
- [should] ダイアログコンテンツにフォーム要素を含む場合は FormDialog の使用を検討する
  - `Enter` キーの押下でアクションボタンの送信処理を実行する
  - アクション系コールバックは `onSubmit` で、引数は `FormEvent<HTMLFormElement>` を受け取る

### 使用上の注意 > 送信後にダイアログを閉じるタイミングを決める
- [must] 送信後にダイアログを閉じるタイミングは、処理の結果をどこで伝えるかに合わせて決める
  - 処理の完了を待ってから閉じる場合は、処理中であることやエラーをダイアログ内で伝えられる
  - 送信と同時に閉じる場合は、処理中の状態やエラーをダイアログ内で伝えられない
- [should] 送信時に入力内容のエラーが返る可能性がある場合は、処理の完了を待ってからダイアログを閉じることを検討する
- [must] エラーでダイアログを開いたままにする場合は、ユーザーが入力した内容をエラーのあとも残す
- [must] 送信と同時にダイアログを閉じる場合は、処理中の状態や処理の結果をページ上で伝える
