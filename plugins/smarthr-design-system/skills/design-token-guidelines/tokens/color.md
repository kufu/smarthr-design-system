<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/color/index.mdx などから生成しています。直接編集しないでください。 -->

# 色

ブランドカラーを反映した意味のある色によって、プロダクトの印象に統一感を与えます。

プロダクトを構成するために必要な最低限の色を定義しています。

コンポーネントの設計において、色を選択する手間を効率化するために、それぞれの色には**役割に応じた名前**を割り当てています。

色は情報を伝え、動作を示し、反応を促しますが、唯一の視覚的手段にしてはいけません。すべての利用者が同じ情報を知覚できる必要があります。

## セマンティックトークン

### メイン

プライマリーカラーである`MAIN`と、コンポーネントのベースカラーとなる`WHITE`を定めています。

プライマリーカラーは、プロダクトの印象を司る箇所に使います。具体的な使用箇所は、各コンポーネントを参照してください。

#### `MAIN`

値：`#0077c7`（プリミティブトークン `BLUE_100`）

##### 利用用途

- 画面内で強調させたい最も重要な操作要素の背景色
- 選択状態を表すための背景色、線

##### コンポーネント内部での使用例

- variant propsが`primary`の[Button](https://smarthr.design/products/components/button) の背景色
- 選択状態の[Checkbox](https://smarthr.design/products/components/checkbox/)の背景色

#### `WHITE`

値：`#ffffff`

##### 利用用途

- 視覚的グルーピングのための矩形の背景色
- 操作可能な状態を示すための背景色

##### コンポーネント内部での使用例

- [Panel](https://smarthr.design/products/components/panel/)の背景色
- [Dialog](https://smarthr.design/products/components/dialog/)の背景色
- 操作可能な状態の[Checkbox](https://smarthr.design/products/components/checkbox/)の背景色

##### 使用上の注意

- テキストには`TEXT_WHITE`を使ってください。

### アクセント

コンテキストに応じた色を定めています。

`MAIN`と合わせて、ユーザーのメインアクションや、アクションに対する結果、ヘルプの表示、オブジェクトの状態を表します。

具体的な使用箇所は、各コンポーネントを参照してください。

#### `DANGER`

値：`#e01e5a`（プリミティブトークン `RED_100`）

##### 利用用途

- エラー状態を示す要素の背景色、線
- 削除など破壊的な操作を示す要素の背景色、線

##### 使用上の注意

- エラー状態や破壊的操作ではないが、注意を促す警告には`WARNING_YELLOW`を使ってください。

#### `WARNING_YELLOW`

値：`#ffcc17`（プリミティブトークン `YELLOW_100`）

##### 利用用途

警告を示す要素の背景色、線に使います。

##### 使用上の注意

- エラー状態や、破壊的な操作を示す場合には`DANGER`を使ってください。

### 文字

テキストの状態に応じた文字の色を定めています。

強調などの文字スタイルは、[タイポグラフィ](https://smarthr.design/products/design-tokens/typography/)を参照してください。

#### `TEXT_BLACK`

値：`#23221e`（プリミティブトークン `GREY_100`）

##### 利用用途

標準的な[見出し](https://smarthr.design/products/design-tokens/typography/#h3-2)、[段落テキスト](https://smarthr.design/products/design-tokens/typography/#h3-3)、[ラベルテキスト](https://smarthr.design/products/design-tokens/typography/#h3-4)に使います。
**特別な意図がない場合にはこのトークンを選択します**。

##### 使用上の注意

- ジャンプ率が文字の大きさで確保できないときは`TEXT_GREY`を使ってください。

#### `TEXT_GREY`

値：`#706d65`（プリミティブトークン `GREY_65`）

##### 利用用途

- 本文に対しての補足の文字色
- 文字の階層や強弱を文字の大きさ（ジャンプ率）で表現しづらい場合の文字色

##### コンポーネント内部での使用例

- [DefinitionList](https://smarthr.design/products/components/definition-list/)の文字色
- [Heading](https://smarthr.design/products/components/heading/)の文字色

#### `TEXT_LINK`

値：`#0071c1`（プリミティブトークン `BLUE_101`）

##### 利用用途

- リンクを表す文字色、下線
- インタラクション可能な要素の文字色

##### コンポーネント内部での使用例

- [TextLink](https://smarthr.design/products/components/text-link/)
- variant propsが`tertiary`の[Button](https://smarthr.design/products/components/button/)の文字色

#### `TEXT_DISABLED`

値：`#c1bdb7`（プリミティブトークン `GREY_30`）

##### 利用用途

非活性状態を表す文字色に使います。

##### コンポーネント内部での使用例

- 非活性状態の[Button](https://smarthr.design/products/components/button/)の文字色

##### 使用上の注意

- 単なるグレーテキストの場合は使わない
  - ジャンプ率を確保したいだけのときは`TEXT_GREY`を使ってください。
- 線や塗りの色には使わない

#### `TEXT_WHITE`

値：`#ffffff`（プリミティブトークン `WHITE`）

##### 利用用途

`DANGER`、`MAIN`などの強い塗りの上にある文字色に使います。

##### コンポーネント内部での使用例

- variant propsが`primary`の[Button](https://smarthr.design/products/components/button/)の文字色

##### 使用上の注意

- 線や塗りには`WHITE`を使ってください。

### 線

線の色を定めています。
具体的な使用箇所は、各コンポーネントを参照してください。

#### `BORDER`

値：`#d6d3d0`（プリミティブトークン `GREY_20`）

##### 利用用途

線の色に使います。

##### コンポーネント内部での使用例

- variant propsが`secondary`の[Button](https://smarthr.design/products/components/button/)の枠線の色

#### `TRANSPARENT`

値：`rgba(255,255,255,0)`

##### 利用用途

例外的に、コンポーネントの枠線などを消すときに使います。

### 背景

背景の色を定めています。
具体的な使用箇所は、各コンポーネントを参照してください。

#### `ACTION_BACKGROUND`

値：`#d6d3d0`（プリミティブトークン `GREY_20`）

##### 利用用途

周囲の要素の背景色に`WHITE`、`OVER_BACKGROUND`、`COLUMN`などがすでに使われている状況で、操作要素を配置する領域をそれらと区別したい場合に背景色として使います。

##### コンポーネント内部での使用例

- [Table](https://smarthr.design/products/components/table)のTableBulkActionRowの背景色

##### 使用上の注意

- テーブルヘッダーの背景色には`HEAD`を使ってください。

#### `HEAD`

値：`#edebe8`（プリミティブトークン `GREY_9`）

##### 利用用途

- テーブルヘッダーの背景色
- 視覚的グルーピングの`COLUMN`以上のネストが必要なとき

##### コンポーネント内部での使用例

- [Table](https://smarthr.design/products/components/table)のテーブルヘッダーの背景色

##### 使用上の注意

- TableBulkActionRowには`ACTION_BACKGROUND`を使ってください。

#### `OVER_BACKGROUND`

値：`#f2f1f0`（プリミティブトークン `GREY_7`）

##### 利用用途

`BACKGROUND`の上で使う囲み色（要素をグルーピングするときに使う色）に使います。

##### 使用上の注意

- 画面の背景色では使わない
  - `BACKGROUND`を使ってください。
- [Panel](https://smarthr.design/products/components/panel/)の中など、`WHITE`の上では使わない
  - `COLUMN`を使ってください。

#### `COLUMN`

値：`#f8f7f6`（プリミティブトークン `GREY_5`）

##### 利用用途

`WHITE`の上で使う囲み色（要素をグルーピングするときに使う色）に使います。

##### コンポーネント内部での使用例

- [DropZone](https://smarthr.design/products/components/drop-zone/)の背景色
- [SideNav](https://smarthr.design/products/components/side-nav/)の背景色

##### 使用上の注意

- 画面の背景色では使わない
  - `BACKGROUND`を使ってください。
- `BACKGROUND`の上では使わない
  - 色が`BACKGROUND`と同じなため、`BACKGROUND`の上にはおかないでください。
  - `OVER_BACKGROUND`を使ってください。

#### `BACKGROUND`

値：`#f8f7f6`（プリミティブトークン `GREY_5`）

##### 利用用途

ページの最背面の背景色に使います。

##### 使用上の注意

- `WHITE`の上では`COLUMN`を使ってください。

#### `OVERLAY`

値：`rgba(3,3,2,0.15)`（プリミティブトークン `TRANSPARENCY_15`）

##### 利用用途

ボタンなどhover時に重ねる色に使います。

> 現在`OVERLAY`は使用されていません。

#### `SCRIM`

値：`rgba(3,3,2,0.5)`（プリミティブトークン `TRANSPARENCY_50`）

##### 利用用途

モーダル表示時のスクリム（モーダルの下の画面に重ねる）の色に使います。

### チャート（グラフ）

チャートで使用する色を定めています。チャートには指定された順序で色を使用します。

#### 多色チャート

| トークン名 | 値 |
| :--- | :--- |
| `CHART_COLOR_1` | `#00c4cc` |
| `CHART_COLOR_2` | `#ffcd00` |
| `CHART_COLOR_3` | `#ff9100` |
| `CHART_COLOR_4` | `#e65537` |
| `CHART_COLOR_5` | `#2d4b9b` |
| `CHART_COLOR_6` | `#2d7df0` |
| `CHART_COLOR_7` | `#69d7ff` |
| `CHART_COLOR_8` | `#4bb47d` |
| `CHART_COLOR_9` | `#05878c` |
| `CHART_COLOR_10` | `#005a64` |

#### 単色チャート

| トークン名 | 値 |
| :--- | :--- |
| `SINGLE_CHART_COLOR_1` | `#a1e3e6` |
| `SINGLE_CHART_COLOR_2` | `#00c4cc` |
| `SINGLE_CHART_COLOR_3` | `#00acb3` |
| `SINGLE_CHART_COLOR_4` | `#05868b` |
| `SINGLE_CHART_COLOR_5` | `#055659` |
| `SINGLE_CHART_COLOR_6` | `#033033` |

## プリミティブトークン
**セマンティックトークンだけで視覚設計を十分に行えない場合のみ**、プリミティブトークンから色を使用できます。

### 基本色
| トークン名 | 値 |
| :--- | :--- |
| `BLACK` | `#030302` |
| `WHITE` | `#ffffff` |
| `BLUE_100` | `#0077c7` |
| `BLUE_101` | `#0071c1` |
| `GREEN_100` | `#0f7f85` |
| `ORANGE_100` | `#f56121` |
| `RED_100` | `#e01e5a` |
| `YELLOW_100` | `#ffcc17` |
| `SMARTHR_BLUE` | `#00c4cc` |

### グレースケール
| トークン名 | 値 |
| :--- | :--- |
| `GREY_5` | `#f8f7f6` |
| `GREY_6` | `#f5f4f3` |
| `GREY_7` | `#f2f1f0` |
| `GREY_9` | `#edebe8` |
| `GREY_20` | `#d6d3d0` |
| `GREY_30` | `#c1bdb7` |
| `GREY_65` | `#706d65` |
| `GREY_100` | `#23221e` |

### 透明色
| トークン名 | 値 |
| :--- | :--- |
| `TRANSPARENCY_15` | `rgba(3,3,2,0.15)` |
| `TRANSPARENCY_30` | `rgba(3,3,2,0.3)` |
| `TRANSPARENCY_50` | `rgba(3,3,2,0.5)` |

## 色の新旧比較
2021年2月にプロダクトの色をアップデートしました。

概要は、お知らせ「[SmartHR の画面のカラーが新しくなります](https://smarthr.jp/update/21763)」を参考にしてください。

### メイン
#### MAIN

- 新：`#0077c7`
- 旧：`#00a5ab`

#### WHITE

- 新 ※変更なし：`#ffffff`
- 旧：`#fff`

### アクセント
#### DANGER

- 新：`#e01e5a`
- 旧：`#ef475b`

#### WARNING（WARNING_YELLOW）

- 新：`#ffcc17`
- 旧：`#ff8800`

### 文字
#### TEXT_BLACK

- 新：`#23221e`
- 旧：`#333333`

#### TEXT_GREY

- 新：`#706d65`
- 旧：`#767676`

#### TEXT_LINK

- 新：`#0071c1`
- 旧：`#007bc2`

#### TEXT_DISABLED

- 新：`#c1bdb7`
- 旧：`#c1c1c1`

#### TEXT_WHITE（新のみ）

- 新：`#ffffff`

### 線
#### BORDER

- 新：`#d6d3d0`
- 旧：`#d6d6d6`

#### TRANSPARENT

- 新 ※変更なし：`rgba(255,255,255,0)`
- 旧：`rgba(255,255,255,0)`

### 背景
#### ACTION_BACKGROUND（新のみ）

- 新：`#d6d3d0`

#### HEAD（新のみ）

- 新：`#edebe8`

#### OVER_BACKGROUND（新のみ）

- 新：`#f2f1f0`

#### COLUMN

- 新：`#f8f7f6`
- 旧：`#f9f9f9`

#### BACKGROUND

- 新：`#f8f7f6`
- 旧：`#f5f6fa`

#### OVERLAY

- 新：`rgba(3,3,2,0.15)`
- 旧：`rgba(0,0,0,0.15)`

#### SCRIM

- 新：`rgba(3,3,2,0.5)`
- 旧：`rgba(0,0,0,0.5)`

出典：https://smarthr.design/products/design-tokens/color/

## ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

### 権限による表示制御

出典：https://smarthr.design/products/design-patterns/access-control-pattern/

#### 種類 > 理由の表示方法

- 理由を配置するスペースがない場合、以下のような方法を検討します。
  - ボタンをdisabledにする場合、[Buttonコンポーネントの`disabledReson`](https://smarthr.design/products/components/button/#h3-10)を使用する。
  - オブジェクトの付近に `<FaCircleInfoIcon alt="情報通知" color="TEXT_GREY" />` アイコン（`FaCircleInfoIcon`）を配置し、[Tooltip](https://smarthr.design/products/components/tooltip/)と組み合わせて理由を表示する。（参考：[Tooltipのトリガーパターン](https://smarthr.design/products/components/tooltip/#h3-3)）

### 「基本機能」の共通設定の操作権限項目

出典：https://smarthr.design/products/design-patterns/access-control-setting-pattern-core-features/

#### 構成 > 2. コンテンツエリア

コンテンツエリアは、背景色に[`COLMUN`](https://smarthr.design/products/design-tokens/color/#h3-3)を指定して各項目の範囲を明示します。
内容は、以下の要素で構成されています。

### 値がない項目の表示

出典：https://smarthr.design/products/design-patterns/empty-data/

#### 基本的な考え方 > 例外

以下の場合において、値がない項目は（空白表示ではなく）**`-`を表示**し、文字色は[`TEXT_DISABLED`](https://smarthr.design/products/design-tokens/color/#h2-2)とします。

### ページレイアウト

出典：https://smarthr.design/products/design-patterns/page-layout/

#### 種類 > シングル（1カラム） > モバイル > セクションが1つの場合のレイアウト

セクションが1つの場合、コンテンツ領域にPanelを使わずレイアウトできます。Panelの代わりに、コンテンツ領域の背景色が`WHITE`になるよう領域を区切ります。Panelに関連する余白がなくなるため、横幅を広く使いたいケースで特に有効です。

#### チェックリスト

- [should] セクションが1つで横幅を広く使いたい場合は、Panel を使わずにコンテンツ領域の背景色が WHITE になるよう領域を区切ることを検討してよい

### よくあるリスト

出典：https://smarthr.design/products/design-patterns/smarthr-list/

#### 構成 > 4. リスト > オブジェクトの情報

オブジェクトに付随する情報です。OOUIにおけるプロパティを指します。
[Text](https://smarthr.design/products/components/text/)（フォントサイズ`S`、行送り`TIGHT`、色`TEXT_GREY`）を使います。
一覧でオブジェクトの情報を元にオブジェクト同士を比較したい場合、リストは不適切です。[よくあるテーブル](https://smarthr.design/products/design-patterns/smarthr-table/)を使ってください。

### AccordionPanel

出典：https://smarthr.design/products/components/accordion-panel/

#### 状態 > マウスオーバー

AccordionPanelItemに触れている状態（hover状態）のスタイルです。アイコンや見出しを含む行全体が操作対象です。マウスオーバーを認知できるように、標準時の背景色に[`OVERLAY`](https://smarthr.design/products/design-tokens/color/#h3-3)を重ねて表現しています。

### Base

出典：https://smarthr.design/products/components/base/

#### 使用上の注意 > レイヤー順序に注意する

レイアウト上Baseを重ねる必要がある場合は、背景色が同色（`WHITE`）にならないように[`OVER_BACKGROUND`](https://smarthr.design/products/design-tokens/color/#h3-3)などに変更してレイヤー順序を表現してください。（例：[複数のセクションを内包するグループ](https://smarthr.design/products/design-patterns/visual-grouping/#h3-7)）

### BaseColumn

出典：https://smarthr.design/products/components/base/base-column/

#### デザインパターン > メッセージを表示するパターン

注意事項や補足事項などを見出しと内容のセットで伝えるパターンです。Baseや各種Dialog（`contentBgColor`が`WHITE`の場合）の内側など、[InformationPanel](https://smarthr.design/products/components/information-panel/)が配置できない場合に主に使います。

### Button

出典：https://smarthr.design/products/components/button/

#### 種類 > Danger

- すべてのユーザーが色を見たり、理解できるわけではありません。警告を促す赤色（[`DANGER`](https://smarthr.design/products/design-tokens/color/#h3-8)）に頼らず、ボタン配置のコンテキストやラベルテキストだけでもユーザーに伝わるように検討してください。

#### 状態 > マウスオーバー

マウスポインタでボタンに触れている状態（hover状態）のスタイルです。
マウスオーバーを認知できるように、標準時の背景色に[`OVERLAY`](https://smarthr.design/products/design-tokens/color/#h3-3)を重ねて表現します。

#### チェックリスト

- [should] 警告色（DANGER）に頼らず、ボタン配置のコンテキストやラベルテキストだけでもユーザーに伝わるよう検討する

### Groupbox

出典：https://smarthr.design/products/components/groupbox/

#### デザインパターン > メッセージを表示するパターン

注意事項や補足事項などを見出しと内容のセットで伝えるパターンです。Panelや各種Dialog（`contentBgColor`が`WHITE`の場合）の内側など、[InformationPanel](https://smarthr.design/products/components/information-panel/)が配置できない場合に主に使います。

#### チェックリスト

- [should] Panel や各種 Dialog（`contentBgColor` が `WHITE` の場合）の内側など、InformationPanel が配置できない場合に、見出しと内容のセットで注意事項や補足事項を表示するために使う
  - Panel の内側では InformationPanel の代わりに Groupbox で注意事項を表示する

### InformationPanel

出典：https://smarthr.design/products/components/information-panel/

#### 使用上の注意 > 白背景の中に配置しない

[Groupbox](https://smarthr.design/products/components/groupbox/)のなかや、背景色を[`COLUMN`や`OVER_BACKGROUND`](https://smarthr.design/products/design-tokens/color/#h3-3)などの白以外に変更したPanelやダイアログコンテンツのなかであれば配置できます。

### Input

出典：https://smarthr.design/products/components/input/

#### 状態 > 読み取り専用（readOnly） > Groupboxなど色のついた下地に置くときは`bgColor`を指定する

`readOnly`のInputは、背景色と枠線色に`COLUMN`（`WHITE`の上で使う囲み色）を使います。そのため、[Groupbox](https://smarthr.design/products/components/groupbox/)の中など`COLUMN`と同じ色の下地に置くと、Inputの背景も枠線も下地と同化して入力欄の領域がわからなくなります。画面の背景（`BACKGROUND`）の上に直接置く場合も同様です。

このような場合は、`bgColor`に`HEAD`を指定して下地と区別できるようにしてください。`WHITE`のような明るい色は編集できる入力欄に見えてしまうため、`readOnly`のInputには使用しません（Inputの`bgColor`に`WHITE`は用意していません）。

#### チェックリスト

- [must] `readOnly` の Input を Groupbox の中など `COLUMN` と同じ色の下地に置く場合は、`bgColor` に `HEAD` を指定して下地と区別できるようにする
  - `WHITE` のような明るい色は編集できる入力欄に見えてしまうため `readOnly` の Input には使用しない

### Panel

出典：https://smarthr.design/products/components/panel/

#### 使用上の注意 > レイヤー順序に注意する

レイアウト上Panelを重ねる必要がある場合は、背景色が同色（`WHITE`）にならないように[`OVER_BACKGROUND`](https://smarthr.design/products/design-tokens/color/#h3-3)などに変更してレイヤー順序を表現してください。（例：[複数のセクションを内包するグループ](https://smarthr.design/products/design-patterns/visual-grouping/#h3-7)）

#### チェックリスト

- [must] レイアウト上 Panel を重ねる必要がある場合は、背景色が同色（WHITE）にならないよう OVER_BACKGROUND などに変更してレイヤー順序を表現する

### Text

出典：https://smarthr.design/products/components/text/

#### 種類 > 色

`color` propsで指定できます。値は[色の文字](https://smarthr.design/products/design-tokens/color/#h3-2)のデザイントークンを参照してください。

### HelpLink

出典：https://smarthr.design/products/components/text-link/help-link/

#### レイアウト

- リンクを同ウィンドウで開く場合は、テキストの左側に `<FaCircleQuestionIcon alt="ヘルプセンター" color="TEXT_LINK" />` アイコン（`FaCircleQuestionIcon`）が配置されます。

### Tooltip

出典：https://smarthr.design/products/components/tooltip/

#### デザインパターン > Tooltipのトリガーパターン > A. テキスト＋アイコン

テキストに対して、Tooltipでさらに補足したい場合に使います。
補足する対象となるテキストの横に「`<FaCircleInfoIcon color="TEXT_GREY" />`」アイコン（`FaCircleInfoIcon`）を配置し、Tooltipの存在を明確に示します。
アイコンの色には[`TEXT_GREY`](https://smarthr.design/products/design-tokens/color/#h3-2)を使います。

#### デザインパターン > Tooltipのトリガーパターン > B. アイコンのみ

テキストなどの他の要素と合わせず、アイコン単体で配置する場合は、マウスオーバーが可能であることを示唆するためにリンク色（[`TEXT_LINK`](https://smarthr.design/products/design-tokens/color/#h3-2)）を使います。

#### デザインパターン > Tooltipのトリガーパターン > B. アイコンのみ > テキストとあわせて使用

トリガーとなるのはアイコンのみで、タイトルや[よくあるテーブルのオブジェクト名](https://smarthr.design/products/design-patterns/smarthr-table/#h4-0)のテキストとあわせて使います。
アイコンの色には[`TEXT_GREY`](https://smarthr.design/products/design-tokens/color/#h3-2)を使います。

#### チェックリスト

- [must] テキスト＋アイコンパターンのアイコンの色には `TEXT_GREY` を使う
- [must] アイコン単体でテキストなど他の要素と合わせず配置する場合は、リンク色（`TEXT_LINK`）を使う
- [must] テキストとあわせて使うアイコンの色には `TEXT_GREY` を使う
