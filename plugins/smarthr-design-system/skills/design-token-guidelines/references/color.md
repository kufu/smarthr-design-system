<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/color/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# 色：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## 権限による表示制御

出典：https://smarthr.design/products/design-patterns/access-control-pattern/

### 種類 > 理由の表示方法

- 理由を配置するスペースがない場合、以下のような方法を検討します。
  - ボタンをdisabledにする場合、[Buttonコンポーネントの`disabledReson`](https://smarthr.design/products/components/button/#h3-10)を使用する。
  - オブジェクトの付近に `<FaCircleInfoIcon alt="情報通知" color="TEXT_GREY" />` アイコン（`FaCircleInfoIcon`）を配置し、[Tooltip](https://smarthr.design/products/components/tooltip/)と組み合わせて理由を表示する。（参考：[Tooltipのトリガーパターン](https://smarthr.design/products/components/tooltip/#h3-3)）

## 「基本機能」の共通設定の操作権限項目

出典：https://smarthr.design/products/design-patterns/access-control-setting-pattern-core-features/

### 構成 > 2. コンテンツエリア

コンテンツエリアは、背景色に[`COLUMN`](https://smarthr.design/products/design-tokens/color/#h3-3)を指定して各項目の範囲を明示します。
内容は、以下の要素で構成されています。

## 値がない項目の表示

出典：https://smarthr.design/products/design-patterns/empty-data/

### 基本的な考え方 > 例外

以下の場合において、値がない項目は（空白表示ではなく）**`-`を表示**し、文字色は[`TEXT_DISABLED`](https://smarthr.design/products/design-tokens/color/#h2-2)とします。

## ページレイアウト

出典：https://smarthr.design/products/design-patterns/page-layout/

### 種類 > シングル（1カラム） > モバイル > セクションが1つの場合のレイアウト

セクションが1つの場合、コンテンツ領域にPanelを使わずレイアウトできます。Panelの代わりに、コンテンツ領域の背景色が`WHITE`になるよう領域を区切ります。Panelに関連する余白がなくなるため、横幅を広く使いたいケースで特に有効です。

### チェックリスト

- [should] セクションが1つで横幅を広く使いたい場合は、Panel を使わずにコンテンツ領域の背景色が WHITE になるよう領域を区切ることを検討してよい

## よくあるリスト

出典：https://smarthr.design/products/design-patterns/smarthr-list/

### 構成 > 4. リスト > オブジェクトの情報

オブジェクトに付随する情報です。OOUIにおけるプロパティを指します。
[Text](https://smarthr.design/products/components/text/)（フォントサイズ`S`、行送り`TIGHT`、色`TEXT_GREY`）を使います。
一覧でオブジェクトの情報を元にオブジェクト同士を比較したい場合、リストは不適切です。[よくあるテーブル](https://smarthr.design/products/design-patterns/smarthr-table/)を使ってください。

## AccordionPanel

出典：https://smarthr.design/products/components/accordion-panel/

### 状態 > マウスオーバー

AccordionPanelItemに触れている状態（hover状態）のスタイルです。アイコンや見出しを含む行全体が操作対象です。マウスオーバーを認知できるように、標準時の背景色に[`OVERLAY`](https://smarthr.design/products/design-tokens/color/#h3-3)を重ねて表現しています。

## Base

出典：https://smarthr.design/products/components/base/

### 使用上の注意 > レイヤー順序に注意する

レイアウト上Baseを重ねる必要がある場合は、背景色が同色（`WHITE`）にならないように[`OVER_BACKGROUND`](https://smarthr.design/products/design-tokens/color/#h3-3)などに変更してレイヤー順序を表現してください。（例：[複数のセクションを内包するグループ](https://smarthr.design/products/design-patterns/visual-grouping/#h3-7)）

## BaseColumn

出典：https://smarthr.design/products/components/base/base-column/

### デザインパターン > メッセージを表示するパターン

注意事項や補足事項などを見出しと内容のセットで伝えるパターンです。Baseや各種Dialog（`contentBgColor`が`WHITE`の場合）の内側など、[InformationPanel](https://smarthr.design/products/components/information-panel/)が配置できない場合に主に使います。

## Button

出典：https://smarthr.design/products/components/button/

### 種類 > Danger

- すべてのユーザーが色を見たり、理解できるわけではありません。警告を促す赤色（[`DANGER`](https://smarthr.design/products/design-tokens/color/#h3-8)）に頼らず、ボタン配置のコンテキストやラベルテキストだけでもユーザーに伝わるように検討してください。

### 状態 > マウスオーバー

マウスポインタでボタンに触れている状態（hover状態）のスタイルです。
マウスオーバーを認知できるように、標準時の背景色に[`OVERLAY`](https://smarthr.design/products/design-tokens/color/#h3-3)を重ねて表現します。

### チェックリスト

- [should] 警告色（DANGER）に頼らず、ボタン配置のコンテキストやラベルテキストだけでもユーザーに伝わるよう検討する

## Groupbox

出典：https://smarthr.design/products/components/groupbox/

### デザインパターン > メッセージを表示するパターン

注意事項や補足事項などを見出しと内容のセットで伝えるパターンです。Panelや各種Dialog（`contentBgColor`が`WHITE`の場合）の内側など、[InformationPanel](https://smarthr.design/products/components/information-panel/)が配置できない場合に主に使います。

### チェックリスト

- [should] Panel や各種 Dialog（`contentBgColor` が `WHITE` の場合）の内側など、InformationPanel が配置できない場合に、見出しと内容のセットで注意事項や補足事項を表示するために使う
  - Panel の内側では InformationPanel の代わりに Groupbox で注意事項を表示する

## InformationPanel

出典：https://smarthr.design/products/components/information-panel/

### 使用上の注意 > 白背景の中に配置しない

InformationPanelの背景色は白（[`WHITE`](https://smarthr.design/products/design-tokens/color/#WHITE)）のため、[Panel](https://smarthr.design/products/components/panel/)やダイアログコンテンツなど背景が白い要素の中にそのまま配置しないでください。

[Groupbox](https://smarthr.design/products/components/groupbox/)のなかや、背景色を[`COLUMN`や`OVER_BACKGROUND`](https://smarthr.design/products/design-tokens/color/#h3-3)などの白以外に変更したPanelやダイアログコンテンツのなかであれば配置できます。

## Input

出典：https://smarthr.design/products/components/input/

### 状態 > 読み取り専用（readOnly） > Groupboxなど色のついた下地に置くときは`bgColor`を指定する

`readOnly`のInputは、背景色と枠線色に`COLUMN`（`WHITE`の上で使う囲み色）を使います。そのため、[Groupbox](https://smarthr.design/products/components/groupbox/)の中など`COLUMN`と同じ色の下地に置くと、Inputの背景も枠線も下地と同化して入力欄の領域がわからなくなります。画面の背景（`BACKGROUND`）の上に直接置く場合も同様です。

このような場合は、`bgColor`に`HEAD`を指定して下地と区別できるようにしてください。`WHITE`のような明るい色は編集できる入力欄に見えてしまうため、`readOnly`のInputには使用しません（Inputの`bgColor`に`WHITE`は用意していません）。

### チェックリスト

- [must] `readOnly` の Input を Groupbox の中など `COLUMN` と同じ色の下地に置く場合は、`bgColor` に `HEAD` を指定して下地と区別できるようにする
  - `WHITE` のような明るい色は編集できる入力欄に見えてしまうため `readOnly` の Input には使用しない

## Panel

出典：https://smarthr.design/products/components/panel/

### 使用上の注意 > レイヤー順序に注意する

レイアウト上Panelを重ねる必要がある場合は、背景色が同色（`WHITE`）にならないように[`OVER_BACKGROUND`](https://smarthr.design/products/design-tokens/color/#h3-3)などに変更してレイヤー順序を表現してください。（例：[複数のセクションを内包するグループ](https://smarthr.design/products/design-patterns/visual-grouping/#h3-7)）

### チェックリスト

- [must] レイアウト上 Panel を重ねる必要がある場合は、背景色が同色（WHITE）にならないよう OVER_BACKGROUND などに変更してレイヤー順序を表現する

## Text

出典：https://smarthr.design/products/components/text/

### 種類 > 色

`color` propsで指定できます。値は[色の文字](https://smarthr.design/products/design-tokens/color/#h3-2)のデザイントークンを参照してください。

## HelpLink

出典：https://smarthr.design/products/components/text-link/help-link/

### レイアウト

- リンクを同ウィンドウで開く場合は、テキストの左側に `<FaCircleQuestionIcon alt="ヘルプセンター" color="TEXT_LINK" />` アイコン（`FaCircleQuestionIcon`）が配置されます。

## Tooltip

出典：https://smarthr.design/products/components/tooltip/

### デザインパターン > Tooltipのトリガーパターン > A. テキスト＋アイコン

テキストに対して、Tooltipでさらに補足したい場合に使います。
補足する対象となるテキストの横に「`<FaCircleInfoIcon color="TEXT_GREY" />`」アイコン（`FaCircleInfoIcon`）を配置し、Tooltipの存在を明確に示します。
アイコンの色には[`TEXT_GREY`](https://smarthr.design/products/design-tokens/color/#h3-2)を使います。

### デザインパターン > Tooltipのトリガーパターン > B. アイコンのみ

テキストなどの他の要素と合わせず、アイコン単体で配置する場合は、マウスオーバーが可能であることを示唆するためにリンク色（[`TEXT_LINK`](https://smarthr.design/products/design-tokens/color/#h3-2)）を使います。

### デザインパターン > Tooltipのトリガーパターン > B. アイコンのみ > テキストとあわせて使用

トリガーとなるのはアイコンのみで、タイトルや[よくあるテーブルのオブジェクト名](https://smarthr.design/products/design-patterns/smarthr-table/#h4-0)のテキストとあわせて使います。
アイコンの色には[`TEXT_GREY`](https://smarthr.design/products/design-tokens/color/#h3-2)を使います。

### チェックリスト

- [must] テキスト＋アイコンパターンのアイコンの色には `TEXT_GREY` を使う
- [must] アイコン単体でテキストなど他の要素と合わせず配置する場合は、リンク色（`TEXT_LINK`）を使う
- [must] テキストとあわせて使うアイコンの色には `TEXT_GREY` を使う
