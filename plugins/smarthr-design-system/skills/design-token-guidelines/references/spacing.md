<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/spacing/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# 余白：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## 余白の取り方

出典：https://smarthr.design/products/design-patterns/spacing-layout-pattern/

### マージン（Margin）

マージンとは、要素と要素の間に設定する余白のことです。
具体的な配置の基準は次のとおりです。
- セクションやブロックの見出しレベルや階層を下げるにつれて、段階的に適用する。
- 同じ意味階層となる要素同士は、ぞれぞれ同じ大きさのマージンを適用する。
以下の構成で紹介します。
- 垂直方向のマージン
  - [代表的なページ内レイアウトのマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-0)
  - [代表的なダイアログ内レイアウトのマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-1)
  - [見出しとコンテンツのマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-2)
  - [UpwardLinkと画面タイトルのマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-3)
  - [小さい要素間のマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-4)
  - [視覚的に余白が大きく見える場合のマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-5)
- 水平方向のマージン
  - [アイコンやラベルなどの小さい要素間のマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-6)

### マージン（Margin） > 垂直方向のマージン

垂直方向に要素を配置する場合は[Stack](https://smarthr.design/products/components/layout/stack/)を使用し、`gap` propsにマージンを設定してください。
モバイルでも、デスクトップと同一の余白設定を基本とします。

### マージン（Margin） > 垂直方向のマージン > 代表的なページ内レイアウトのマージン

| 場所 | デスクトップ・モバイル | 補足 |
| :--- | :--- | :--- |
| 1. セクション同士の間 | `2（32px）` | 必要に応じて`1.5（24px）`（[視覚的に余白が大きく見える場合のマージン](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h4-5)を参照） |
| 2. セクション内の要素同士の間 | `1.5（24px）` |  |
| 3. セクション内の見出しとコンテンツの間 | `1（16px）` |  |

### マージン（Margin） > 垂直方向のマージン > 代表的なダイアログ内レイアウトのマージン

| 場所 | デスクトップ・モバイル |
| :--- | :--- |
| 1. 説明テキストとフォーム要素のセクションの間 | `2（32px）` |
| 2. フォーム要素同士の間 | `1.5（24px）` |
| 3. フォーム要素内の説明テキストとフォームの間 | `1（16px）` |

### マージン（Margin） > 垂直方向のマージン > 見出しとコンテンツのマージン

| 場所 | デスクトップ・モバイル |
| :--- | :--- |
| 各セクションの見出しとコンテンツの間 | `1（16px）` |

### マージン（Margin） > 垂直方向のマージン > UpwardLinkと画面タイトルのマージン

| 場所 | デスクトップ・モバイル |
| :--- | :--- |
| [UpwardLink](https://smarthr.design/products/components/text-link/upward-link/)と画面タイトルの間 | `1（16px）` |

### マージン（Margin） > 垂直方向のマージン > 小さい要素間のマージン

コンポーネント内で確保されているものと、個別で指定する必要のあるものがあります。

| 場所 | デスクトップ・モバイル | 補足 |
| :--- | :--- | :--- |
| 1. ブロックの見出しや[Input](https://smarthr.design/products/components/input/)にラベルや説明テキストを複合的に組み合わせる場合 | `1（16px）`<br />または<br />`0.5（8px）` | [FormControl](https://smarthr.design/products/components/form-control/)では`0.5（8px）`が自動的に適用されます。<br />[Fieldset](https://smarthr.design/products/components/fieldset/)では`1（16px）`が自動的に適用され、`innerMargin`propsで`0.5（8px）`にもできます。 |
| 2. [Checkbox](https://smarthr.design/products/components/checkbox/)や[RadioButton](https://smarthr.design/products/components/radio-button/)のrow-gap | `1（16px）` | [Stack](https://smarthr.design/products/components/layout/stack/)を使用して余白を指定してください。 |

### マージン（Margin） > 垂直方向のマージン > 視覚的に余白が大きく見える場合のマージン

配置するコンポーネントによっては、実際に指定した余白の値よりも**視覚的に余白が大きく見える**場合があります。以下のような場合に例外的に小さな余白を設定することで、視覚的な余白を調整します。
- [Heading](https://smarthr.design/products/components/heading/)や[Text](https://smarthr.design/products/components/text/)にはline-heightが設定されており、InformationPanelが配置されている場合と比べて余白が大きく見える場合
- セクションの見出しとボタンが横に並んでいる場合、見出しの高さをボタンの高さに合わせることでさらに余白が大きく見える場合

| 場所 | デスクトップ・モバイル |
| :--- | :--- |
| タイトルエリアに[InformationPanel](https://smarthr.design/products/components/information-panel/)を**配置しない**場合のタイトルエリアと最初のセクションの間 | `1.5（24px）` |

### マージン（Margin） > 水平方向のマージン

水平方向に要素を配置する場合は[Cluster](https://smarthr.design/products/components/layout/cluster/)や[Reel](https://smarthr.design/products/components/layout/reel/)を使用し、`gap` propsにマージンを設定してください。
モバイルでも、デスクトップと同一の余白設定を基本とします。

### マージン（Margin） > 水平方向のマージン > アイコンやラベルなどの小さい要素間のマージン

コンポーネント内で確保されているものと、個別で指定する必要のあるものがあります。

| 場所 | デスクトップ・モバイル | 補足 |
| :--- | :--- | :--- |
| 1. [StatusLabel](https://smarthr.design/products/components/status-label/)やアイコンなどの要素をテキストと組み合わせる場合 | `0.5（8px）`<br />または<br />`0.25（4px）` | [Heading（icon props）](https://smarthr.design/products/components/heading/)、[InformationPanel](https://smarthr.design/products/components/information-panel/)や[FormControl](https://smarthr.design/products/components/form-control/)、[Fieldset](https://smarthr.design/products/components/fieldset/)、[Text（icon props）](https://smarthr.design/products/components/text/)、[TextLink](https://smarthr.design/products/components/text-link/)などを利用することで自動的に適用されます。コンポーネントで対応していない場合は、[Cluster](https://smarthr.design/products/components/layout/cluster/)を使用して余白を指定してください。 |
| 2. フォームを水平方向に配置する場合 | `1（16px）` |  |
| 3. [Checkbox](https://smarthr.design/products/components/checkbox/)や[RadioButton](https://smarthr.design/products/components/radio-button/)のcolumn-gap | `1.5（24px）` | [Cluster](https://smarthr.design/products/components/layout/cluster/)を使用して余白を指定してください。 |
| 4. [Button](https://smarthr.design/products/components/button/)同士の間 | `0.5（8px）`<br />または<br />`1（16px）` |  |

### パディング（Padding）

パディングとは、要素の内側に設定する余白のことです。
具体的な配置の基準は次のとおりです。
- セクションやブロックの見出しレベルや階層を下げるにつれて、段階的に適用する。
- 同じ意味階層となる要素同士は、ぞれぞれ同じ大きさのパディングを適用する。

### パディング（Padding） > 代表的なページ内レイアウトのパディング

| 場所 | デスクトップ | モバイル | 補足 |
| :--- | :--- | :--- | :--- |
| 1. メインコンテンツのパディング | `2（32px）` | 上下`1.5（24px）`<br />左右`1（16px）` | [Container](https://smarthr.design/products/components/layout/container/)を使用することで、自動的に適用されます。`padding`propsで値を指定できます。基本機能の共通設定で[UpwardLink](https://smarthr.design/products/components/text-link/upward-link/)がある場合は、<br />[UpwardLinkがある場合のパディング](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h3-8)を参照してContainerの`padding`propsを指定してください。 |
| 2. コンテンツエリアのパディング | `1.5（24px）` | `1（16px）` | [Panel](https://smarthr.design/products/components/panel/)の`padding`propsに値を指定してください。 |
| 3. コンテンツエリア内のグループのパディング | `1（16px）` | 同左 | [Groupbox](https://smarthr.design/products/components/groupbox/)を使用することで自動的に適用されます。 |

### パディング（Padding） > 代表的なダイアログ内レイアウトのパディング

| 場所 | デスクトップ | モバイル | 補足 |
| :--- | :--- | :--- | :--- |
| 1. コンテンツエリアのパディング | `1.5（24px）` | `1（16px）` | [Dialog](https://smarthr.design/products/components/dialog/)の各コンポーネントを使用すると、デスクトップの値が自動的に適用されます。モバイルでは`contentPadding`propsに`1`を指定してください。 |
| 2. コンテンツエリア内のグループのパディング | `1（16px）` | 同左 | [Groupbox](https://smarthr.design/products/components/groupbox/)を使用することで自動的に適用されます。 |

### パディング（Padding） > UpwardLinkがある場合のパディング

| 場所 | デスクトップ | モバイル | 補足 |
| :--- | :--- | :--- | :--- |
| 1. [UpwardLink](https://smarthr.design/products/components/text-link/upward-link/)がある場合のpadding-top | `2（32px）` | `1.5（24px）` | （[代表的なページ内レイアウトのパディング](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h3-6)の一部） |
| 2. 基本機能の共通設定において[UpwardLink](https://smarthr.design/products/components/text-link/upward-link/)がある場合のpadding-top | `22px` | 同左 | 基本機能のサイドナビゲーションとヘッダーの余白と揃えるため、この値としています。 |

### 基本的な考え方 > 基準サイズ

SmartHRにおいては、**基準サイズの16pxを`1`** とした[プリミティブトークン](https://smarthr.design/products/design-tokens/spacing/#h2-1)を使用します。

## よくあるテーブル

出典：https://smarthr.design/products/design-patterns/smarthr-table/

### 構成

`よくあるテーブル`は、次の要素で構成されています。必須項目以外は任意の表示項目です。
1. テーブル
    - [オブジェクト名](https://smarthr.design/products/design-patterns/smarthr-table/#h4-0)（必須）
    - [オブジェクトの情報](https://smarthr.design/products/design-patterns/smarthr-table/#h4-1)
    - [オブジェクトの操作](https://smarthr.design/products/design-patterns/smarthr-table/#h4-2)
2. 見出し
3. テーブル操作エリア
4. 一時操作エリア

### 構成 > 3. テーブル操作エリア

テーブルにオブジェクト（行）を追加したり、オブジェクト全体を一括で変更するなどの、**データの追加・一括変更などに関わる操作をまとめたエリア**です。
このエリアは、テーブルを含む[Panel](https://smarthr.design/products/components/panel/)外の右上（見出しの右側）に配置します。
- アクションボタンとして、[Secondaryボタン](https://smarthr.design/products/components/button/#h3-2)や、類似する操作をまとめた[ドロップダウンメニューボタン](https://smarthr.design/products/components/dropdown/dropdown-menu-button/)を配置できます。
- ユーザーが操作に迷わないように、ボタンは**最大3つを上限とします**。

### 構成 > 3. テーブル操作エリア > アクションボタンの例

ここに配置される典型的なアクションボタンの例は以下のとおりです。
以下に限らず、扱う機能やユースケースによって、データの追加・一括変更などに関わるアクションボタンを配置できます。

| 操作名 | ボタンのラベル例 | 役割・動作 |
| :--- | :--- | :--- |
| オブジェクトの追加 | `項目を追加` | オブジェクトを追加するためのボタンです。「`{オブジェクト名}`を追加」と表記します。<br />クリックすると、多くの場合、オブジェクトの追加ダイアログを表示します。 |
| オブジェクトの並べ替え | `並べ替え` | オブジェクト（行）の並べ替えをするためのボタンです。<br />クリックすると、`よくあるテーブル`が`並べ替え状態`に切り替わります。 |
| オブジェクトの一括操作 | `一括追加（CSV）`, `一括更新（CSV）` | CSVファイル等によるオブジェクトの追加・更新を一括で行う操作をするためのボタンです。<br />クリックすると、CSVファイルを追加する一括操作ダイアログを表示するほか、複数の一括操作を`ドロップダウンメニューボタン`の[「同一の操作」パターン](https://smarthr.design/products/components/dropdown/dropdown-menu-button/#h3-4)でまとめた`一括操作`ボタンとすることもあります。 |

### 構成 > 4. 一時操作エリア

テーブルの検索やフィルタリングなど、**テーブルのデータには影響しない一時的な操作をするためのボタンやフォームをまとめたエリア**です。
このエリアは、テーブルを含む[Panel](https://smarthr.design/products/components/panel/)内の上部、および[Panel](https://smarthr.design/products/components/panel/)外の下部に配置します。

### 構成 > 4. 一時操作エリア > Panel内の上部に配置する操作の例

このエリアに配置される典型的な操作の例は以下のとおりです。
以下に限らず、扱う機能やユースケースによって、一時的な操作に関するボタンやフォームを配置できます。

| 操作名 | ボタンのラベル例 | 役割・動作 |
| :--- | :--- | :--- |
| オブジェクトの検索 | `検索` | 入力ボックス（[SearchInput](https://smarthr.design/products/components/input/search-input/)）と検索ボタンがセットになった検索フォームです。 |
| オブジェクトの絞り込み | `絞り込み` | [FilterDropdown](https://smarthr.design/products/components/dropdown/filter-dropdown/)を配置します。<br />クリックすると、テーブルのオブジェクトを絞り込むオプションをドロップダウンで表示します。 |
| オブジェクト（一覧）のダウンロード | `ダウンロード`, `全件ダウンロード` | [Secondaryボタンのアイコン付き（左）](https://smarthr.design/products/components/button/#h3-1)を配置します。（ アイコン（`FaCloudArrowDownIcon`）を使用）<br />オブジェクトの絞り込み状態に依存せず、オブジェクトの全件が常にダウンロードされる場合は、ラベルを`全件ダウンロード`とします。 |
| ページ番号、テーブルのページ数 | `1-50 / 5,000` | [PageCounter](https://smarthr.design/products/components/page-counter/)を配置します。<br />多くの場合、「`{表示している順番の範囲}` / `{総件数}` 」のように、現在表示しているテーブル内容の現在位置を示します。<br />1ページあたり20件〜50件とすることが多いですが、ユースケースや表示速度を考慮して適切な件数を設定します。<br />コンテンツの横幅に応じて、表示する内容の量を検討してください。 |
| テーブルのページ送り | - | テーブルのオブジェクトの量（行数）が多くなる場合に、複数のページに分けて[Pagination](https://smarthr.design/products/components/pagination/)（`withoutNumbers = true`）を配置します。<br />コンテンツの横幅が狭い場合は省略することがあります。（[省略した例](https://smarthr.design/products/design-patterns/smarthr-table/#h3-9)） |

### 構成 > 4. 一時操作エリア > Panel外の下部に配置する操作の例

| 操作名 | ボタンのラベル例 | 役割・動作 |
| :--- | :--- | :--- |
| テーブルのページ送り | - | テーブルのオブジェクトの量（行数）が多くなる場合に、複数のページに分けて[Pagination](https://smarthr.design/products/components/pagination/)を配置します。<br />コンテンツの横幅に応じて、表示する内容の量を検討してください。 |

### レイアウト

`よくあるテーブル`のレイアウトは2パターンあります。

### レイアウト > デフォルトのレイアウト

基本的に[余白の取り方](https://smarthr.design/products/design-patterns/spacing-layout-pattern/)に従って配置します。
要素間の余白は以下のとおりです。（コンポーネント内の余白は省略）

| 要素 | 余白 |
| :--- | :--- |
| 見出し・テーブル操作エリアと、テーブルを含むPanelの間 | `1（16px）` |
| テーブル操作エリアのボタン同士の間 | `0.5（8px）` |
| Panel内の上部の一時操作エリアのパディング | `1（16px）` |
| 検索フォームの入力ボックスと検索ボタンの間 | `0.5（8px）` |
| Panel内の上部の一時操作エリアの操作同士の間 | `1（16px）` |
| テーブルを含むPanelと、Panel外の下部の一時操作エリアの間 | `1.5（24px）` |

### レイアウト > フルスクリーンレイアウト

画面幅いっぱいにテーブル、一時操作エリアを配置するレイアウトです。
表示項目が多く、テーブルを閲覧・操作することが主たる業務となりうるときに使用します。
フルスクリーンレイアウトを使用する場合、1つの画面内で複数のテーブルは使用できません。
要素間の余白は以下のとおりです。（コンポーネント内の余白は省略）

| 要素 | 余白 |
| :--- | :--- |
| ヘッダーと画面タイトルの間 | `1.5（24px）` |
| 画面タイトル・リード文と、画面の左右の端の間 | `1（16px）` |
| リード文と、見出し・テーブル操作エリアの間 | `1.5（24px）` |
| 見出し・テーブル操作エリアと、画面の左右の端の間 | `1（16px）` |
| 見出し・テーブル操作エリアと、一時操作エリアの間 | `1（16px）` |
| テーブルと、テーブル下部の一時操作エリアの間 | `1.5（24px）` |

## 「基本機能」の共通設定の操作権限項目

出典：https://smarthr.design/products/design-patterns/access-control-setting-pattern-core-features/

### レイアウト > 設定項目間の余白

- 横並び時の要素間の余白は`1.5（24px）`
- 縦並び時の要素間の余白は`1（16px）`

また、操作権限項目の親要素（Panelなど）の幅が狭くなる状況では、設定項目に折り返しが発生します。
折り返す際の余白も、それぞれ横方向は`1.5（24px）`、縦方向は`1（16px）`となります。

## 「基本機能」の共通設定

出典：https://smarthr.design/products/design-patterns/main-admin-core-features/

### C. アクションビュー > レイアウト > フォーム送信エリアの位置

フォーム送信エリアは、右側のコンテンツエリアに対して縦方向の中心位置に幅を左右に`0.5（8px）`ずつ広くとり、画面の描画領域の下辺から`1.5（24px）`上の位置で配置します。
このとき、画面上の他のコンテンツの前面に表示されるよう[レイヤー順序](https://smarthr.design/products/design-tokens/z-index/)を参考に調節してください。

## よくあるリスト

出典：https://smarthr.design/products/design-patterns/smarthr-list/

### レイアウト > モバイル > 要素間の余白

基本的に[余白の取り方/モバイル](https://smarthr.design/products/design-patterns/spacing-layout-pattern/)に従って配置しますが、オブジェクトが詳細ビューを持つ場合のリスト項目の右側のPaddingは`0.5（8px）`とします。

## Dialog

出典：https://smarthr.design/products/components/dialog/

### 概要

拡大したダイアログの画面や、コンポーネント内の余白は以下のとおりです。
基本的には、[代表的なダイアログ内レイアウトのパディング](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h3-7)に従って配置しますが、ダイアログの左右と裏側の領域（スクリムで隠されている領域）のパディングは`0（0px）`とします。

## StepFormDialog

出典：https://smarthr.design/products/components/dialog/step-form-dialog/

### チェックリスト

- [must] 拡大したダイアログの左右と裏側の領域（スクリムで隠されている領域）のパディングは `0（0px）` とする
  - 基本的には代表的なダイアログ内レイアウトのパディングに従って配置する

## FloatArea

出典：https://smarthr.design/products/components/float-area/

### レイアウト > レイアウト例 > スクロール固定中

対象の領域の左右に`0.5（8px）`ずつはみ出し、画面の下辺から`1.5（24px）`の余白をとった位置に置きます。

### レイアウト > レイアウト例 > スクロール固定解除後

対象の領域の下辺との間に `1.5（24px）` の余白を取ります。

### チェックリスト

- [must] スクロール固定中の FloatArea は、対象の領域の左右に 0.5（8px）ずつはみ出し、画面の下辺から 1.5（24px）の余白をとった位置に置く
- [must] スクロール固定解除後の FloatArea は、対象の領域の下辺との間に 1.5（24px）の余白を取る

## InformationPanel

出典：https://smarthr.design/products/components/information-panel/

### レイアウト > [WIP] モバイル > 余白

コンポーネント内部の余白は[パディング](https://smarthr.design/products/design-patterns/spacing-layout-pattern/#h2-4)の通りに`1（16px）`に変更します。

### チェックリスト

- [must] モバイルではコンポーネント内部の余白を `1（16px）` に変更する

## Layout

出典：https://smarthr.design/products/components/layout/

### 概要

これらのコンポーネントは主に余白を管理しています。内部的には[余白のデザイントークン](https://smarthr.design/products/design-tokens/spacing/)を使用しています。

## Container

出典：https://smarthr.design/products/components/layout/container/

### レイアウト > コンテナのパディング > モバイルでの表示

デフォルトで上下`1.5（24px）`、左右`1（16px）`ずつのパディングが設定されます。`padding`propsの`narrowModeBlock`と`narrowModeInline`で上書き可能です。
