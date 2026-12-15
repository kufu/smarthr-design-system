<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/width/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# 幅：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## ActionDialog

出典：https://smarthr.design/products/components/dialog/action-dialog/

### レイアウト > 基準サイズ

SmartHR UIでは、ダイアログの横幅をサイズ（`size`props）で指定できます。各サイズの基準値は[幅のセマンティックトークン](https://smarthr.design/products/design-tokens/width/#h3-2)を参照しています。

### レイアウト > 基準サイズ > `XS`

入力要素を1つだけ持つダイアログなど、内容が極めて少ないダイアログに使います。

### レイアウト > 基準サイズ > `S`

要素が少なく、要素が垂直方向に並ぶ、広い横幅を必要としないダイアログに使います。

### レイアウト > 基準サイズ > `M`

数行に渡るテキストを表示したり、水平方向に要素を並べて表示したりする標準的なダイアログに使います。

### レイアウト > 基準サイズ > `L`

テーブルを表示したり、ダイアログを複数カラムに分割するなど、広い横幅が必要なダイアログに使います。

### レイアウト > 基準サイズ > `XL`

テーブルを表示したり、ダイアログを複数カラムに分割するなど、広い横幅が必要なダイアログに使います。`L`ではどうしてもコンテンツが収まりきらない場合に使います。

### レイアウト > 基準サイズ > `XXL`

テーブルを表示したり、ダイアログを複数カラムに分割するなど、広い横幅が必要なダイアログに使います。`XL`ではどうしてもコンテンツが収まりきらない場合に使います。

### レイアウト > 基準サイズ > `FULL`

テーブルを表示したり、ダイアログを複数カラムに分割するなど、広い横幅が必要なダイアログに使います。`XXL`ではどうしてもコンテンツが収まりきらない場合に使います。

### チェックリスト

- [should] 入力要素を 1 つだけ持つなど、内容が極めて少ないダイアログには `XS` を使う
- [should] 要素が少なく、要素が垂直方向に並ぶ、広い横幅を必要としないダイアログには `S` を使う
- [should] 数行に渡るテキストの表示や、水平方向に要素を並べて表示する標準的なダイアログには `M` を使う
- [should] テーブルの表示やダイアログを複数カラムに分割するなど、広い横幅が必要なダイアログには `L` を使う
- [should] 広い横幅が必要で、`L` ではコンテンツが収まりきらないダイアログには `XL` を使う
- [should] 広い横幅が必要で、`XL` ではコンテンツが収まりきらないダイアログには `XXL` を使う
- [should] 広い横幅が必要で、`XXL` ではコンテンツが収まりきらないダイアログには `FULL` を使う（MessageDialog・ModelessDialog にも同じ基準）

## Container

出典：https://smarthr.design/products/components/layout/container/

### レイアウト

指定された大きさを保ちながら、左右中央に配置されます。コンテナの大きさよりウィンドウ幅が小さい場合は、パディングを保ちながらコンテナの幅が狭くなります。

### レイアウト > コンテナの大きさ

`size` props を使ってコンテナの大きさを指定できます。デフォルトは`DEFAULT`です。

### レイアウト > コンテナの大きさ > `NARROW`

フォーム要素が中心の画面など、ページ内の要素が横幅を広く必要とせず、`DEFAULT`では不要な余白が大きくなってしまう画面に使います。

### レイアウト > コンテナの大きさ > `DEFAULT`

コレクションやシングルの標準的な画面に使います。特に理由がない場合にはこの幅を使います。

### レイアウト > コンテナの大きさ > `WIDE`

複数カラムのレイアウトで1つのカラムに1ページ相当の情報を表示する画面に使います。
主に以下のページレイアウトが対象です。
- [サイドナビゲーションとコンテンツの2カラム](https://smarthr.design/products/design-patterns/page-layout/#h3-12)
- [コレクションとシングルの2カラム](https://smarthr.design/products/design-patterns/page-layout/#h3-13)
- [シングル（2カラム）](https://smarthr.design/products/design-patterns/page-layout/#h3-10)

### レイアウト > コンテナの大きさ > `FULL`

横スクロールを必須とするような大量のデータを表示する画面に使います。

### チェックリスト

- [should] フォーム要素が中心で `DEFAULT` では余白が大きくなりすぎる画面の場合は `NARROW` を検討する
- [should] コレクションやシングルの標準的な画面や、特に理由がない場合は `DEFAULT` を使う
- [should] 複数カラムのレイアウトで 1 つのカラムに 1 ページ相当の情報を表示する場合は `WIDE` を検討する
- [should] 横スクロールを必須とするような大量のデータを表示する場合は `FULL` を検討する

## MessageDialog

出典：https://smarthr.design/products/components/dialog/message-dialog/

### レイアウト > 基準サイズ

SmartHR UIでは、ダイアログの横幅をサイズ（`size`props）で指定できます。各サイズの基準値は[幅のセマンティックトークン](https://smarthr.design/products/design-tokens/width/#h3-2)を参照しています。

## ModelessDialog

出典：https://smarthr.design/products/components/dialog/modeless-dialog/

### レイアウト > 基準サイズ

SmartHR UIでは、ダイアログの横幅をサイズ（`size`props）で指定できます。各サイズの基準値は[幅のセマンティックトークン](https://smarthr.design/products/design-tokens/width/#h3-2)を参照しています。
