<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/z-index/index.mdx などから生成しています。直接編集しないでください。 -->

# レイヤー順序

レイヤー順序トークンは、コンポーネント・レイアウトのレイヤー順序を設定します。

CSSでは`z-index`を指しています。

## 前提
- 定義した抽象トークンの値は、[ポータル（portal）](https://ja.reactjs.org/docs/portals.html)として提供するUIコンポーネント<sup>※</sup>が、[Dialog](https://smarthr.design/products/components/dialog/)よりも背面に表示されないことを前提に定義しています。
- [ポータル（portal）](https://ja.reactjs.org/docs/portals.html)として提供されるコンポーネントを多重に表示することは想定していません（排他制御）。

*※ [Dialog](https://smarthr.design/products/components/dialog/), [Dropdown](https://smarthr.design/products/components/dropdown/), [Tooltip](https://smarthr.design/products/components/tooltip/) などが対象*

## 値の考え方
`z-index`の値は外部サービスの値に合わせています。

レイヤー順序は`z-index`のスタックレベルだけでなく、要素がもつスタッキングコンテキストによっても変動します。詳しい仕様は参考情報を確認してください。

## セマンティックトークン

| トークン名 | 値 | 利用コンポーネント |
| :--- | :--- | :--- |
| `AUTO` | auto |  |
| `DEFAULT` | 0 |  |
| `FIXED_MENU` | 100 | [FloatArea](https://smarthr.design/products/components/float-area/)<br />[thead](https://smarthr.design/products/components/table/)（`fixedHead={true}`） |
| *chatplus*（外部サービス） | 9999 | ChatPlusが利用している値。root設置の前提で、この要素よりも上位レイヤーにコンポーネントを配置したい場合、9999以上の値を設定する。 |
| `OVERLAP_BASE` | 10000 | [Dropdown](https://smarthr.design/products/components/dropdown/)<br />[Dialog](https://smarthr.design/products/components/dialog/) |
| *ヘルプセンター*（基本機能） | 10001 | 基本機能で使用されているヘルプセンターを表示するモードレスダイアログの値 |
| `OVERLAP` | 10500 | [Tooltip](https://smarthr.design/products/components/tooltip/) |
| *intercom*（外部サービス） | 2147483000 | ChatPlusから起動するオンラインチャットウィンドウの値 |
| *karte*（外部サービス） | 2147483640 | Karteで利用されている値 |

- <small>（外部サービス）および（基本機能）と書かれているトークン名は、SmartHR UIの外部で定義された値です。</small>

出典：https://smarthr.design/products/design-tokens/z-index/

## ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

### 「基本機能」の共通設定

出典：https://smarthr.design/products/design-patterns/main-admin-core-features/

#### C. アクションビュー > レイアウト > フォーム送信エリアの位置

フォーム送信エリアは、右側のコンテンツエリアに対して縦方向の中心位置に幅を左右に`8px`ずつ広くとり、画面の描画領域の下辺から`24px`上の位置で配置します。
このとき、画面上の他のコンテンツの前面に表示されるよう[レイヤー順序](https://smarthr.design/products/design-tokens/z-index/)を参考に調節してください。

### FloatArea

出典：https://smarthr.design/products/components/float-area/

#### レイアウト > 基本的な考え方

FloatAreaには、画面全体、もしくは画面の一部を対象としたボタンやテキストを置きます。**画面内のどの部分が対象の領域なのかを視覚的に示す**ことを目指して、FloatAreaの位置や幅、[レイヤー順序](https://smarthr.design/products/design-tokens/z-index/)を調整してください。
