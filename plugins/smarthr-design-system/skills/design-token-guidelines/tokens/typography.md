<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/typography/index.mdx などから生成しています。直接編集しないでください。 -->

# タイポグラフィ

最小限に整理したフォントスタイルは可読性を高め、読み手の体験を妨げません。

## 書体
ユーザーが慣れ親しんでいる環境を尊重し、またOSの設定に委ねることでさまざまな言語で正しくレンダリングされることを期待し、以下の書体を指定します。

```css
font-family: system-ui, sans-serif;
```

## フォントサイズ
基準値は`16px`です。

[Text](https://smarthr.design/products/components/text/)を使うと、セマンティックトークンを使ってテキストのフォントサイズを指定できます。

### セマンティックトークン

フォントサイズは基本的に`M`を使います。レイアウト上不都合がある場合のみ、それ以外のフォントサイズを選択します。

| トークン名 | 値（rem）| 基準値をもとにした実値（px）|
| :--- | :--- | :--- |
| `XXS` | 0.667rem | 10.67px |
| `XS` | 0.75rem | 12px |
| `S` | 0.857rem | 13.71px |
| `M`（標準） | 1rem | 16px |
| `L` | 1.2rem | 19.2px |
| `XL` | 1.5rem | 24px |
| `XXL` | 2rem | 32px |

#### モバイル

差分のみ表示しています。

| トークン名 | 値（rem） | 基準値をもとにした実値（px）|
| :--- | :--- | :--- |
| `XXL` | 1.8rem | 28.8px |

#### セマンティックトークン（旧）
`SHORT / TALL / GRANDE / VENTI`による定義は、抽象的な名前から実値を予想しづらいため非推奨となりました。（SmartHR UI v13以降）

| トークン名 | 値（rem）| 基準値をもとにした実値（px）|
| :--- | :--- | :--- |
| `SHORT` | 0.6875rem | 11px |
| `TALL` | 0.875rem | 14px |
| `GRANDE` | 1.125rem | 18px |
| `VENTI` | 1.5rem | 24px |

### トークンの新旧対応
新旧における対応は以下のとおりです。

| 現トークン | 旧トークン |
| :--- | :--- |
| `XXS` | - |
| `XS` | - |
| `S` | `SHORT` |
| `M` | `TALL` |
| `L` | `GRANDE` |
| `XL` | `VENTI` |
| `XXL` | - |

- <small>- は対応する値がありません。</small>

## 行送り
テキストスタイルによって使用する[行送り](https://smarthr.design/products/design-tokens/leading/)が異なります。以下のテキストスタイルを参照してください。

## テキストスタイル

### 見出し
[Heading](https://smarthr.design/products/components/heading/)を参照してください。
行送りは、フォントサイズの1.25倍（[`TIGHT`](https://smarthr.design/products/design-tokens/leading/)）です。

### 段落テキスト
段落テキストに使用し、強調やリンクのスタイルを併せてとることがあります。
行送りは、基本的にフォントサイズの1.5倍（[`NORMAL`](https://smarthr.design/products/design-tokens/leading/)）です。

サイズ小とサイズ極小の積極的な使用は避け、レイアウトの都合上、どうしようもない場合に使います。

| 種類 | フォントサイズ |
| :--- | :--- |
| 標準 | `M` |
| サイズ小 | `S` |
| サイズ極小 | `XS` |

### ラベルテキスト
段落ではないボタンなどのラベルテキストに使います。
行送りは、フォントサイズの1倍（[`NONE`](https://smarthr.design/products/design-tokens/leading/)）です。

サイズ小の積極的な使用は避け、レイアウトの都合上、どうしようもない場合に使います。

| 種類 | フォントサイズ |
| :--- | :--- |
| 標準 | `M` |
| サイズ小 | `S` |

### 表
表中のテキストは、基本的に段落テキストと同じスタイルで揃えます。表で固有のスタイルは以下のとおりです。

- 表の見出し（`th`）の文字揃えは、データ（`td`）の文字揃えに合わせます。
- 表のデータに数字を表示する場合は、列を縦に読んだときに桁数を比較できるように右揃えにします。

### ウェイト、強調
テキストにウェイトや強調を指定する場合は、[Text](https://smarthr.design/products/components/text/)を使用します。

[Heading](https://smarthr.design/products/components/heading/)の見出しのスタイルの一部や、[Button](https://smarthr.design/products/components/button/)のラベルテキストが太字を指定しているように、コンポーネントがウェイトも含めて提供している場合もあります。

### リンク
テキストリンクは、以下の場合に[TextLink](https://smarthr.design/products/components/text-link/)を使用して表します。
操作を表す場合は、[Button](https://smarthr.design/products/components/button/)を使用してください。

- 他の画面やヘルプセンターなどに移動させるために、画面の説明文や補助テキストにリンクを設置する場合
- 一覧ビュー（コレクション）から詳細ビュー（シングル）に移動させるために、そのインスタンス名にリンクを設置する場合（[「よくあるテーブル」の遷移リンクのスタイル](https://smarthr.design/products/design-patterns/smarthr-table/#h5-0)を参照）

[TextLink](https://smarthr.design/products/components/text-link/)が使えないときは、テキストに下線を表示し、文字の色は[`TEXT_LINK`](https://smarthr.design/products/design-tokens/color/#h2-2)にします。

新規ウィンドウを開くリンクや、ヘルプセンターのポップアップダイアログを表示するリンクでは、移動先を事前に認知できるようにアイコンを組み合わせて使います。
[Iconの使い方](https://smarthr.design/products/components/icon/#h2-4)を参照してください。

## 参考

- https://atlassian.design/foundations/typography/

出典：https://smarthr.design/products/design-tokens/typography/

## ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

### Heading

出典：https://smarthr.design/products/components/heading/

#### 種類 > セクションタイトル

サイズは`XXL`、`XL`、`L`から選択できます。デフォルトは`L`です。

#### モバイル

モバイルでは、サイズがXXLのタイポグラフィは小さく調整されます。詳しくは[タイポグラフィ](https://smarthr.design/products/design-tokens/typography/)のページを参照してください。

### Text

出典：https://smarthr.design/products/components/text/

#### 概要

[タイポグラフィのデザイントークン](https://smarthr.design/products/design-tokens/typography/)を使ってテキストを表示するためのコンポーネントです。本文や説明文、ラベルテキストにデザイントークン準拠のフォントサイズ・ウェイト・色・行送り・見出しスタイルなどを適用するときに使います。

#### 種類 > フォントサイズ

`size` propsで指定できます。値は[タイポグラフィのフォントサイズ](https://smarthr.design/products/design-tokens/typography/#h2-1)のデザイントークンを参照してください。

### Textarea

出典：https://smarthr.design/products/components/textarea/

#### モバイル

- 一部のモバイル向けブラウザでは、Textareaのフォントサイズが16px未満の場合、入力時に画面が拡大表示されることがあります。意図しない拡大を避けるため、Textareaの[フォントサイズ](https://smarthr.design/products/design-tokens/typography/#h3-0)は`M`以上を使用してください。
