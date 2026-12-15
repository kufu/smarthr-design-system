# Heading

見出し要素の代替として直後のコンテンツの見出しを示すコンポーネントです。「セクション」や「ブロック」に見出しをつけるときに使います。

## import

```ts
import { Heading } from 'smarthr-ui'
```

## Props

> ℹ️ この Props 情報は **smarthr-ui v104.0.0** を基準に生成しています。利用中の smarthr-ui のバージョンが異なる場合、props がずれていることがあります。その場合は実際の型定義（エディタの型補完、`node_modules/smarthr-ui` の `.d.ts` / `metadata.json`）を正としてください。

| Props 名 | 型 | デフォルト値 | 必須 | 説明 |
|---|---|---|---|---|
| type | "sectionTitle" \| "blockTitle" \| "subBlockTitle" \| "subSubBlockTitle" | - | - | テキストのスタイル テキストのスタイル  screenTitleを使用する場合、PageHeadingコンポーネントを使用してください |
| size | "L" \| "XL" \| "XXL" | 'L' | - | テキストのサイズ  `sectionTitle`の場合、`XXL`か`XL`か`L`を指定してください |
| icon | ReactNode \| { prefix?: ReactNode; suffix?: ReactNode; gap?: any; } | - | - | テキスト左に設置するアイコン |
| visuallyHidden | boolean | - | - | 視覚的に非表示にするフラグ |
| unrecommendedTag | "h1" \| "h2" \| "h3" \| "h4" \| "h5" \| "h6" | - | - | 可能な限り利用せず、SectioningContent(Article, Aside, Nav, Section)を使ってHeadingと関連する範囲を明確に指定する方法を検討してください |

## 実装ルール

### a11y-heading-in-sectioning-content
HeadingコンポーネントをSectioningContent(Article, Aside, Nav, Section) のいずれかで囲むことを促すルールです。<br /> 同時にSectioningContentはHeadingを内包しているか、もチェックします

❌ NG:

```jsx
// Headingがsmarthr-ui/SectioningContent(Article, Aside, Nav, Section)のいずれかで囲まれていないためNG
<div>
  <Heading>
    hoge
  </Heading>
</div>
```

```jsx
// buildinのSectioningContentではなくsmarthr-ui/SectioningContentで囲まなければ
// Headingレベルの自動計算が有効にならないためNG
<section>
  <Heading>
    hoge
  </Heading>
</section>
```

✅ OK:

```jsx
// SectioningContentにはHeadingを含む必要がある
<Section>
  <Heading>hoge</Heading>
  <Section>
    <Heading>fuga</Heading>
  </Section>
</Section>
```

```jsx
// PageHeadingはSectioningContentで囲まない
<>
  <PageHeading>Page Name.</PageHeading>
  <Section>
    <Heading>hoge</Heading>
  </Section>
  <Center as="aside">
    <Heading>piyo</Heading>
  </Center>
</>
```

### a11y-prohibit-useless-sectioning-fragment
Headingレベルの自動計算用のコンポーネントであるSectioningFragmentが不必要に利用されている場合を検知し、修正を促します

詳細は eslint-plugin-smarthr の各ルール README を参照してください。

## 使い方チェックリスト

> ℹ️ 各項目は SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。`[must]` に合わせない場合や `[avoid]` の使い方を採用する場合は、理由を明示してください。

### 使用上の注意
- [must] Heading はコンテンツのアウトラインに沿って順に使用する
  - 見出しは `screenTitle` → `sectionTitle` → `blockTitle` → `subBlockTitle` → `subSubBlockTitle` の順に使う

### 種類 > 画面タイトル
- [must] 画面のタイトルには PageHeading コンポーネントを使う

### アクセシビリティ > 開発時の考慮点 > HTMLの見出しレベルが`h1`～`h6`の順になっているかを確認する
- [must] HTMLの見出しレベルが`h1`～`h6`の順になっているかを確認する
  - `Heading`のタイプ（`type`props）とHTMLの見出しレベル（`h2`～`h6`）が合致しているか
  - ページにある見出しが`h1`～`h6`の順でマークアップされているか

### ライティング
- [must] 画面タイトルや項目名には名詞を使用する
