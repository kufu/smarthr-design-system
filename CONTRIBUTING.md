# Contribution guide

このドキュメントはSmartHR Design Systemの開発者向けです。Astroに関すること、独自に実装している機能、デプロイなどについて記載します。

ローカルでの環境構築や、サイトのコンテンツに関することは[README.md](./README.md)を参照してください。

## Astroに関すること

Astroの機能や導入しているプラグインの概要です。

### Astro本体

バージョン7系を使っています。

### ページとルーティング

`src/pages/`以下にあります。

|ファイル|対応するパス|
|-|-|
| index.astro | / (= トップページ) |
| 404.astro | /404 (= 404ページ) |
| search.astro | /search |
| [...slug].astro | /{slug} |

`[...slug].astro`は、`src/content/articles/`以下にある.mdxファイルから生成しています。

### コンテンツとMDX

[@astrojs/mdx](https://github.com/withastro/astro/tree/main/packages/integrations/mdx/)を使っています。
内部で使用されているMDXのバージョンは3系です。

ページ生成時には、`src/layouts/ArticleLayout.astro`をレイアウトに使用し、`[...slug].astro`でMDXをレンダリングしています。

#### ArticleLayout.astro でやっていること

- 左サイドバーに表示するメニューの生成
- ページ全体（ヘッダー・サイドバー・フッター）のレイアウト
- 記事本文まわり（目次・本文・前後リンク）は`ArticleBody.astro`に委譲

詳しくはテンプレート内のコメントもあわせて参照してください。

#### ArticleBody.astro でやっていること

- 記事本文のレンダリング
- 右サイドバーに表示する目次の生成
- 各ページ最後にある「前へ」「次へ」リンクの生成

目次にはMDX内に埋め込まれたコンポーネントが生成する見出しも含める必要があるため、`Astro.slots.render()`で本文を一度だけHTML文字列にレンダリングし、
そのHTMLから見出しを抽出（`src/lib/getNestedHeadings.ts`）しつつ、同じHTMLを本文としても出力しています。
本文をレイアウト側ではなくこのコンポーネントで文字列化しているのは、ドキュメント上の出現順どおりにレンダリングさせるためです（詳細はファイル内のコメントを参照）。

#### [...slug].astro でやっていること

- タグ変換時のカスタムコンポーネントの適用
- MDXのレンダリング

#### remarkプラグイン

以下のプラグインで、マークダウン変換時に絵文字の変換やマークアップに必要なデータの生成などをしています。

- remark-emoji
- remark-code-block (独自)
- remark-index-id-header (独自)

詳しくは独自プラグインの階層にある[README.md](./src/remark/README.md)を参照してください。

### コンポーネント

`src/components/article/`以下には、MDX内から呼び出すコンポーネントがあります。

また、コードの表示・ライブエディタやSmartHR UIのStorybookを表示しているコンポーネントなどは、Reactで実装されています。
詳しくはそれぞれの階層以下にあるREADME.mdを参照してください。

#### importしたSmartHR UIコンポーネントを直接アイランドにせずにラップする

MDXや`.astro`で`client:load`などのクライアントディレクティブを付ける場合、`smarthr-ui`から直接importしたコンポーネントに付けないでください。

```jsx
// NG: smarthr-uiのbarrel自体がクライアントエントリーになり、smarthr-ui全体（pdfjsなども含む）が全ページ共通のチャンクに入ってしまう
import { CurrencyInput } from 'smarthr-ui';

<CurrencyInput name="example" client:load />
```

`_components/`以下にラッパーとなるReactコンポーネントを作り、そちらにクライアントディレクティブを付けてください。

```jsx
// OK: ラッパーがエントリーになるため、使っているコンポーネントだけがバンドルされる
import { SampleInputWithPrefixText } from './_components';

<SampleInputWithPrefixText client:load />
```

### キャッシュ

ビルド時に`scripts/fetch-ui-data.ts`を実行してSmartHR UIのデータを取得し、`node_modules/.cache/smarthr-ui@v<バージョン>/data.json`に保存しています。同じバージョンのキャッシュがあれば再取得しません。

キャッシュは`node_modules`配下にあるため、リポジトリには含まれません。

## SDS独自の機能

Astroと直接関連しない、独自の機能もいくつかあります。

### スクリプトと自動実行

`/scripts`以下に、コンテンツの生成やチェックに使うスクリプトがあります。また、それらのスクリプトやLinterを、GitHub Actionsやhuskyなどで自動実行しています。詳しくは以下の各ディレクトリを参照してください。

- `/scripts` : 独自に用意しているスクリプト
- `.husky` : コミット時に自動実行されるもの
- `.github/workflows` : GitHub Actionsで自動実行されるもの

## 外部サービスの利用

### Algolia

検索機能にAlgoliaを利用しています。Algoliaのインデックスは、mainブランチのビルド時に更新されます。

インデックスの登録には`scripts/update-algoliasearch.ts`を、検索UIには[algoliasearch](https://www.npmjs.com/package/algoliasearch)と[react-instantsearch](https://www.npmjs.com/package/react-instantsearch)を使っています。

### Cloudinary

OGP画像の動的生成とGoatcha画像のホスティングに[Cloudinary](https://cloudinary.com/)を利用しています。

----
## smarthr-uiコンポーネント向けAIスキルの整備

このセクションは、コンポーネントページ（`index.mdx`）を執筆する人向けの説明です。

smarthr-uiを使うAIエージェント（Claude Code / Cursorなど）向けに、コンポーネントごとの利用ガイドを`plugins/smarthr-design-system/skills/component-guidelines/components/<PascalCase>.md`として配布しています。ガイドは以下の3層から自動合成されます。

- Layer 1: `metadata.json`（コンポーネント基本情報）
- Layer 2: `eslint-plugin-smarthr`のルールREADME（自動検出可能なルール）
- Layer 3: `checklist.yaml`（このリポジトリで管理する、人手で作成する使い方の基準）

このうちLayer 3の`checklist.yaml`は、`index.mdx`から「AIエージェントに伝えたい使い方の基準」を抜き出したファイルです。各項目の`severity`（`must` / `should` / `avoid`）は基準の強さを表すもので、守らなければならない規則であることを意味しません（[ガイドラインとの向き合いかた](https://smarthr.design/products/#h2-2)）。AIアシスタントに依頼すれば自動で作成・更新できるため、YAMLを手書きする必要はありません。あわせて`index.mdx`のfrontmatterで宣言する`relatedComponents`の運用についても本セクションで説明します。

### 事前準備

ターミナル操作は、本リポジトリのルートディレクトリ（`smarthr-design-system/`）で実行します。初回のみ、依存パッケージのインストールが必要です。

```sh
pnpm install
```

### checklist.yamlの新規作成

1. 対象コンポーネントの`index.mdx`を整備します。
2. Claude CodeまたはCursorのAgentモードのチャットで、コンポーネント名を明示して依頼します。

   ```
   Button の checklist.yaml を作って
   ```

   複数のコンポーネントを同時に作成する場合は、対象をすべて列挙します。

   ```
   Button と Dialog の checklist.yaml を作って
   ```

   依頼すると`generate-checklist` SKILLが自動で読み込まれ、`index.mdx`と`_components/*.mdx`から基準を抽出します。Cursorでも同じSKILLが動作します。

3. バリデーションを実行し、形式エラーがないことを確認します。

   ```sh
   pnpm --filter ./scripts/generate-skills validate
   ```

   `error`が出た場合は、AIアシスタントに「validateのエラーを直して」と依頼すれば自動修正できます。`warn`の対処は[出力の見方](#バリデーション出力の見方)を参照してください。

4. `checklist.yaml`の内容を確認します。以下の観点でチェックし、必要に応じて修正します。
   - **`severity`の妥当性**: 各項目の`severity`（`must` / `should` / `avoid`）が`index.mdx`の語気と一致しているか
   - **項目の網羅性**: `index.mdx`に書かれている基準が漏れなく抽出されているか
   - **不要項目の混入**: 自動挙動の説明やprops規約のみの項目など、AIエージェント向けの判断材料にならない項目が含まれていないか
   - **`text`の表現**: Do/Don't形・終止形になっているか（「〜してください」など強い指示の言い回しが残っていないか）
5. `checklist.yaml`をコミットしてPRを出します。**コミット対象は`checklist.yaml`のみ**です。

   コンポーネントガイド（`plugins/smarthr-design-system/skills/component-guidelines/components/<PascalCase>.md`）への反映は、マージ後にCI（`generate-skills`ワークフロー）が自動実行します。手元で`pnpm --filter ./scripts/generate-skills generate`を実行して生成物をコミットする必要はありません（反映結果を確認したい場合のみ実行できます。生成物はコミットしません）。

### checklist.yamlの更新

`index.mdx`を変更した場合、既存の`checklist.yaml`に差分を反映します。

1. AIアシスタントに依頼します。

   ```
   Button の checklist.yaml を更新して
   ```

   依頼すると`update-checklist` SKILLが自動で読み込まれ、差分のみを既存の項目にマージします。レビュー済みの項目（`severity`・本文・補足など）は自動的に保護されます。

2. バリデーションを実行し、形式エラーがないことを確認します。

   ```sh
   pnpm --filter ./scripts/generate-skills validate
   ```

3. 差分の内容を確認します。AIアシスタントは追加・削除・更新の差分をレポートするため、以下の観点でチェックし、必要に応じて修正します。
   - **追加項目**: 提案された`severity`（`must` / `should` / `avoid`）が`index.mdx`の語気と一致しているか
   - **削除項目**: 該当する基準が`index.mdx`から本当に削除されているか（誤削除でないか）
   - **更新項目**: 変更前後のdiffが`index.mdx`の変更意図と一致しているか
   - **無変更項目**: 既存のレビュー済み項目が誤って書き換わっていないか
4. `checklist.yaml`をコミットしてPRを出します。新規作成と同じく**コミット対象は`checklist.yaml`のみ**で、コンポーネントガイドへの反映はマージ後にCIが自動実行します。

### CIでの自動チェック（`validate-skills` ワークフロー）

PRを出すと、GitHub Actionsで以下が自動実行されます。

- **`validate`**: 上記の`pnpm --filter ./scripts/generate-skills validate`をCI上で実行します。`error`があるとマージブロックされます。
- **`checklist-sync`**: `index.mdx`または`_components/*.mdx`を変更したコンポーネントについて、同一PR内で`checklist.yaml`も更新されているかを確認します。未更新の場合はマージブロックされます。
- **`coverage`**: smarthr-uiの`metadata.json`と設計システム側`index.mdx`/`relatedComponents`の追従整合性をチェックします。`scripts/generate-skills/coverage-baseline.json`に列挙された既知違反は除外され、新規違反のみPRブロックの対象になります。

`checklist-sync`が失敗した場合の対応は以下のいずれか:

まず対象コンポーネントで生成/更新スキル（`generate-checklist` / `update-checklist`）を実行します。typo・descriptionのみの軽微な変更でも、更新要否は作業者が判断せずスキルに委ねます。実行結果に応じて以下のいずれかで対応します。

1. スキルが差分を出した場合 → その`checklist.yaml`をPRに含める
2. スキルを実行したが差分が出なかった場合（既存項目でカバー済み、または新規コンポーネントでスキップ判定）→ 差分が出なかった理由をPR descriptionに書き、PRに `skip-checklist-update` ラベルを付与
3. 複数コンポーネントを変更し、一部は差分あり・一部は差分なしが混在する場合 → 差分ありの`checklist.yaml`をPRに含めたうえで、`checklist-sync`は現状PR単位判定のため `skip-checklist-update` ラベルを付与する。このときラベルは「更新がない」意味ではなく「CIをPR単位でスキップする」ためのもの。差分が出なかったコンポーネントと理由はPR descriptionに明記し、レビュアーが妥当性を確認できるようにする

**スキップ判定の典型例**（`generate-checklist` SKILLが自動判定します）:

- Every Layout の外部委譲（`Stack` / `Cluster` / `Center` / `Reel`）
- 索引のみの親ページ（`Combobox` 親、`Dropdown` 親）
- 機能説明のみで指示文がないコンポーネント
- 自動挙動・props 規約のみ（`AppHeader` 等）
- `deprecated: true` 指定（`deprecatedMessage` で代替を示すため不要）
- `description`で十分カバーされる内容
- `index.mdx`冒頭の説明文がそのままコンポーネントガイドの Layer 1 に取り込まれるケース

新規コンポーネント追加時は、`generate-checklist` SKILLを実行すると上記スキップ判定パターンに該当する場合は自動的に作成をスキップし、理由を報告します。報告された理由をPR descriptionに転記してラベルを付与してください。

#### `coverage`が失敗した場合の対応

`coverage`ジョブは、smarthr-uiに新しく追加された未対応コンポーネントや、`relatedComponents`の`name`がsmarthr-uiの公開exportに存在しないケース（typo・rename等）を検知します。

対応のいずれか:

1. 該当コンポーネントの`index.mdx`を新規作成、または親mdxの`relatedComponents`で紐付ける
2. 別PRでの対応にしたい場合（smarthr-uiアップデートPRで新コンポーネント追加だけ後回しにする等）→ `scripts/generate-skills/coverage-baseline.json`に追加してCIを通す
3. baselineに追加した違反は別PRで解消したら、`coverage-baseline.json`から削除する（解消済みエントリは`coverage`実行時に警告として通知されます）

### マージ後の自動再生成（`generate-skills` ワークフロー）

`main`にマージされると、コンポーネントガイド（`plugins/smarthr-design-system/skills/component-guidelines/`配下）とデザインパターンのチェックリスト（`plugins/smarthr-design-system/skills/design-pattern-guidelines/checklists/`配下）が自動再生成され、差分があれば `github-actions[bot]` が自動コミット&pushします。手動で`pnpm --filter ./scripts/generate-skills generate`を実行する必要はありません。

### バリデーション出力の見方

- **`error`**: 必須項目の欠落、型の不正、YAML構文エラーなど。CIで失敗するため必ず修正します。AIアシスタントに「validateのエラーを直して」と依頼すれば自動修正できます。
- **`warn`**: 項目数の上限超過、`relatedComponents`の`description`欠落（`missingDescriptions`）など。内容に応じて対応します。なお`relatedComponents`の`description`欠落はCIでも失敗扱いです。

### relatedComponentsの宣言

`relatedComponents`は、`index.mdx`の先頭にあるfrontmatter（`---`で囲まれたYAMLブロック）で宣言する項目です。「このコンポーネントに付随する派生コンポーネントや内部部品の一覧」を記載し、ドキュメントページ上での関連コンポーネント表示と、AIエージェント向けコンポーネントガイドの関連情報の両方に使われます。

書き方は、`name`（smarthr-uiのコンポーネント名）と、必要に応じて`description`（説明文）を並べます。

```yaml
---
relatedComponents:
  - name: Th
    description: 'th要素の代替としてテーブルの列見出しセルを表すコンポーネントです。'
  - name: Td
    description: 'td要素の代替としてテーブルのデータセルを表すコンポーネントです。'
---
```

`description`が必要かどうかは、サブコンポーネントが独自のページ（子`index.mdx`）を持っているかで決まります。

- **子`index.mdx`あり**（`Dialog`配下の`ActionDialog`など）: `description`は省略できます。子`index.mdx`の冒頭説明文が自動で採用されます。
- **子`index.mdx`なし**（`Table`配下の`Th` / `Td`など）: `description`を必ず書きます。書き忘れるとバリデーションで警告（`missingDescriptions`）となり、CIでも失敗します。

サブコンポーネントの典型的な分類:

|分類|例|子`index.mdx`|`description`|
|-|-|-|-|
| 派生継承 | `ControlledDialog`などの`Controlled*` | なし | 必須 |
| 内部部品 | `Th` / `Td`など | なし | 必須 |
| カテゴリメンバー | `Dialog` / `ErrorScreen` / `Picker`配下 | あり | 省略可 |

### デザインパターンのchecklist.yaml

デザインパターン（`src/content/articles/products/design-patterns/`配下）でも、コンポーネントと同じ手順で`checklist.yaml`を作成・更新できます。段階導入中のため、現在はページレイアウト（`page-layout`）のみ整備しています。

- **依頼例**: 「ページレイアウトの checklist.yaml を作って」「page-layout の checklist.yaml を更新して」。`generate-checklist` / `update-checklist` SKILLがパターン用の手順で処理します
- **置き場所**: `design-patterns/<slug>/checklist.yaml`（`index.mdx`と同じディレクトリ）
- **反映先**: マージ後にCIが`plugins/smarthr-design-system/skills/design-pattern-guidelines/checklists/<slug>.md`を生成し、`design-pattern-guidelines`スキルがパターンのmdxと併せて読みます。コンポーネントのLayer 1・Layer 2に当たる情報はありません
- **CIでのチェック**: `validate`の対象です。`checklist-sync`の対象外のため、パターンの`index.mdx`を変更したときは自主的に`update-checklist` SKILLを実行してください
- **本文にない基準の候補**: `checklist.yaml`は本文だけを出典にするため、実装例のコードにしか書かれていない構成や配置（例：2カラムで、副情報を左カラム、主情報を右カラムに置く）は入りません。コンポーネントのLayer 1・Layer 2のような受け皿もないため、SKILLはこうした内容を「本文にない基準の候補」として報告します。使っているコンポーネントのページや、本文がリンクしているパターンのページにすでに書かれている内容は、候補から外したものとして別に報告します。実装例が既存の基準と食い違っている場合は、「実装例の修正候補」として報告します。報告はPRの説明欄に転記し、基準として採用するかをレビューで判断してください。採用する場合は`index.mdx`の本文に書き足し、`update-checklist` SKILLで`checklist.yaml`に反映します
- **サイトでの表示**: コンポーネントページと同様に、`index.mdx`の末尾に`## 使い方チェックリスト`節を置き、`<Checklist name="PageLayout" title="ページレイアウト" />`のように書くとページに表示されます（`name`はディレクトリ名のPascalCase、`title`はページのタイトル）

### 関連ファイル（参考）

仕組みを詳しく知りたい開発者向けの参照先です。通常の運用では触りません。

|ファイル|役割|
|-|-|
| `.claude/skills/generate-checklist/SKILL.md` | 新規生成用のSKILL定義 |
| `.claude/skills/update-checklist/SKILL.md` | 差分更新用のSKILL定義 |
| `.github/prompts/generate-checklist.md` | 抽出ルールの詳細仕様 |
| `.github/prompts/update-checklist.md` | 差分更新プロンプトの詳細仕様 |
| `scripts/generate-skills/validate.ts` | バリデーションスクリプト |
| `scripts/generate-skills/index.ts` | コンポーネントガイド（`components/*.md`・`component-selector.md`）とデザインパターンのチェックリスト（`checklists/*.md`）の再生成スクリプト |
