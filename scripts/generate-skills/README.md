# generate-skills

`smarthr-design-system` プラグインのコンポーネントガイドドキュメントを生成するスクリプト。3 レイヤー（Layer 1: smarthr-ui `metadata.json` / Layer 2: `eslint-plugin-smarthr` の各ルール README / Layer 3: `src/content/articles/products/components/**/checklist.yaml`）を合成し、`plugins/smarthr-design-system/skills/component-guidelines/` 配下に書き出します。

あわせて、デザインパターンの `src/content/articles/products/design-patterns/<slug>/checklist.yaml` から、`plugins/smarthr-design-system/skills/design-pattern-guidelines/checklists/<slug>.md` を生成します（Layer 3 のみ）。

さらに、デザイントークンのガイド（`plugins/smarthr-design-system/skills/design-token-guidelines/` の `tokens/`・`references/`・`tailwind-classes.md`）も生成します。詳しくは「[デザイントークンのガイド](#デザイントークンのガイド)」を参照してください。

## セットアップ

リポジトリルートで依存をインストールします。

```sh
pnpm install
```

## 実行

```sh
# リポジトリルートで
pnpm --filter ./scripts/generate-skills generate
```

出力先（リポジトリルートから相対）:

- `plugins/smarthr-design-system/skills/component-guidelines/components/<PascalCase>.md`（個別コンポーネントドキュメント）
- `plugins/smarthr-design-system/skills/component-guidelines/component-selector.md`（コンポーネント選定ガイド）
- `plugins/smarthr-design-system/skills/design-pattern-guidelines/checklists/<slug>.md`（デザインパターンのチェックリスト）
- `plugins/smarthr-design-system/skills/design-review/references/doc-urls.md`（ガイド → 公式ドキュメントの URL の対応表。design-review が指摘の根拠に URL を付けるために使う）
- `plugins/smarthr-design-system/skills/design-token-guidelines/tokens/<slug>.mdx`（各デザイントークンのページへのシンボリックリンク）
- `plugins/smarthr-design-system/skills/design-token-guidelines/references/<slug>.md`（各デザイントークンについて、ほかのページから集めた基準）
- `plugins/smarthr-design-system/skills/design-token-guidelines/tailwind-classes.md`（smarthr-ui の Tailwind CSS のクラス名とトークンの対応表）

エントリポイントの `plugins/smarthr-design-system/skills/component-guidelines/SKILL.md` は手動管理であり、`pnpm generate` では上書きしません。`design-token-guidelines` の `SKILL.md` と `token-selector.md` も手動管理です。

## 入力ソース

| Layer | ソース | 取得方法 |
| --- | --- | --- |
| 1 (Props) | `smarthr-ui/metadata.json` | npm パッケージ同梱、直接 import |
| 1 (description / deprecated / relatedComponents) | `src/content/articles/products/components/**/index.mdx` の frontmatter | 同リポジトリ内、`parseIndexMdx` で抽出 |
| 2 (eslint) | `kufu/tamatebako` の `packages/eslint-plugin-smarthr/rules/*/README.md` | コミット済みスナップショット `eslint-rules-snapshot.json` を読み込み（無い場合のみ GitHub API から取得） |
| 3 (checklist) | `src/content/articles/products/components/**/checklist.yaml` | 同リポジトリ内、直接読み込み |
| 3 (パターンの checklist) | `src/content/articles/products/design-patterns/<slug>/checklist.yaml` と同じディレクトリの `index.mdx` の frontmatter（title / description） | 同リポジトリ内、直接読み込み |

デザイントークンのガイドの入力は次のとおりです。

| ソース | 使い方 |
| --- | --- |
| `src/content/articles/products/design-tokens/<slug>/index.mdx` | `tokens/<slug>.mdx` からシンボリックリンクで参照する。トークン名を読み取る |
| `src/content/articles/products/{components,design-patterns}/**/index.mdx`・`_components/*.mdx` | 値を書いた表を集める（`lib/token-references.ts`） |
| `smarthr-ui/lib/smarthr-ui-preset`（smarthr-ui の Tailwind CSS の preset） | クラス名と値を読み、トークンページの値と突き合わせる（`lib/token-tailwind.ts`） |

Layer 2 のルール README はリポジトリにコミット済みのスナップショット `eslint-rules-snapshot.json` から読み込みます。**通常の `pnpm generate` はこのスナップショットを使うため、ネットワークも `GITHUB_TOKEN` も不要**です。

上流（`kufu/tamatebako`）のルールが更新されたときだけ、スナップショットを再生成します。

```sh
rm scripts/generate-skills/eslint-rules-snapshot.json
GITHUB_TOKEN=<token> pnpm --filter ./scripts/generate-skills generate   # API から取得し直しスナップショットを更新
```

スナップショットが無い状態で実行すると GitHub API から取得します。`GITHUB_TOKEN` 未設定だと unauthenticated rate limit (60 req/hour) にかかる可能性があるため、再生成時は設定を推奨します（未設定時は警告を出力）。レートリミット遭遇時は `X-RateLimit-Reset` / `Retry-After` を見て自動的に待機・再試行します（最大 3 回）。再生成後は更新された `eslint-rules-snapshot.json` をコミットしてください。

`pnpm generate` 実行時、上流の全ルール名（除外前）一覧を `.github/data/eslint-rule-names.txt` に自動書き出しします。これは Claude の `checklist.yaml` 生成プロンプト (`.github/prompts/generate-checklist.md` 等) が参照する AI 向けリファレンスです。手動更新は不要です。

## 環境変数

| 変数 | デフォルト | 用途 |
| --- | --- | --- |
| `GITHUB_TOKEN` | なし | GitHub API 認証（レートリミット緩和）。スナップショット再生成時のみ使用。通常の生成では不要 |
| `OUTPUT_DIR` | `<repoRoot>/plugins/smarthr-design-system/skills` | 出力先 |
| `DESIGN_SYSTEM_DIR` | `<repoRoot>/src/content/articles/products/components` | Layer 3 入力 |
| `DESIGN_PATTERNS_DIR` | `<repoRoot>/src/content/articles/products/design-patterns` | デザインパターンの checklist 入力 |

## `coverage-baseline.json` の運用

`scripts/generate-skills/coverage-baseline.json` は `pnpm coverage`（および `pnpm generate` 内部の整合性チェック）における既知違反の例外リストです。ここに列挙されたエントリは違反として報告されず、CI でも `exit 1` しません。新規違反のみ PR ブロック対象になります。

### ファイル構造

| キー | 内容 | 用途 |
| --- | --- | --- |
| `newComponents` | smarthr-ui の `metadata.json` には存在するが設計システム側 `index.mdx` が未対応な displayName | smarthr-ui 新規追加コンポーネントの段階的取り込み |
| `orphanDirs` | 設計システムに `index.mdx` あるが smarthr-ui 側 displayName が消えた dir | smarthr-ui 側 rename / 削除の追従猶予 |
| `missingDescriptions` | 子 dir なし & `relatedComponents.description` 未指定 (形式: `"<name> (parent: <parentName>)"`) | 親 mdx 側で description を追加するまでの猶予 |
| `unknownRelatedNames` | `relatedComponents.name` が smarthr-ui の公開 export に存在しない (形式: `"<name> (parent: <parentName>)"`) | typo / smarthr-ui 内部実装参照を別 PR で解消するまでの猶予 |

### 追加するタイミング

PR で coverage チェックに新規違反が出たとき、以下のいずれかで対処します。

1. **その PR で解消する** (推奨): `index.mdx` を作成する、`relatedComponents` を修正する等で違反を解消
2. **別 PR に切り出す**: smarthr-ui アップデート PR で新規コンポーネント追加だけ後回しにする等のケース。違反エントリを `coverage-baseline.json` の該当キー配列に追加して CI を通す

### 削除するタイミング

baseline に登録された違反を別 PR で解消したら、対応するエントリを `coverage-baseline.json` から削除してください。削除を忘れた場合、`pnpm coverage` が次のように通知します。

```
ℹ️  baseline に列挙されているが既に解消済みのエントリ (N):
   - newComponents: Foo
   → scripts/generate-skills/coverage-baseline.json からこれらを削除してください
```

この通知は exit code に影響しません（CI を fail させない）。気付いたタイミングで削除 PR を出してください。

### ローカル動作確認

```sh
pnpm --filter ./scripts/generate-skills coverage
```

baseline 適用後の結果のみが表示されます。baseline で隠れている内容を確認したい場合は、一時的に `coverage-baseline.json` を空にして実行してください。

### 例

```json
{
  "$comment": "coverage チェックの既知違反リスト。運用方法は scripts/generate-skills/README.md の「coverage-baseline.json の運用」を参照。",
  "newComponents": ["Balloon"],
  "orphanDirs": [],
  "missingDescriptions": [],
  "unknownRelatedNames": []
}
```

## 設計

- 整備済み（`checklist.yaml` がある）コンポーネントは Layer 1+2+3 の完全版を、それ以外は Layer 1+2 のみの簡易版を生成します。
- 個別コンポーネントドキュメント（`.md`）は YAML frontmatter を持ちません。skill ではなくドキュメントとして配置されるためです（Phase 7: Progressive Disclosure 化）。
- エントリポイント `SKILL.md` は手動管理の固定ファイルで、`description` と `paths` を持ちます。コンポーネントの増減で変更不要です。
- コンポーネント選定ガイド（`component-selector.md`）はコンポーネント一覧とガイドファイルへの相対パスを持つドキュメントです。
- サブコンポーネント（`Controlled*` 派生、Table 系内部部品、Dialog/ErrorScreen/Picker 配下のカテゴリメンバーなど）は親 mdx の `relatedComponents` 宣言で接続し、本文・checklist を継承します。`description` のみ派生先固有の文を採用します。smarthr-ui の親ディレクトリ単位グループから `relatedComponents` 宣言済みの displayName を自動分離し、個別ドキュメントを生成します。
- smarthr-ui のディレクトリ構成が変わってもガイドの構成が変わらないよう、親ディレクトリ単位のグループは、各 index.mdx の `<ComponentPropsTable name="..." />` の記述に合わせて組み替えます（`lib/props-table-groups.ts`）。ページの 1 つ目に書かれた displayName をそのページの主コンポーネントとみなし、2 つ目以降の displayName は主コンポーネントと同じドキュメントにまとめます（例: `DropdownMenuGroup` は `DropdownMenuButton.md`）。
- デザインパターンは smarthr-ui の metadata・eslint ルールと紐付かないため、Layer 3（`checklist.yaml`）だけから `design-pattern-guidelines/checklists/<slug>.md` を生成します（`lib/pattern-checklists.ts`）。パターン本文の `patterns/<slug>.mdx` はシンボリックリンクのまま配布し、チェックリストから相対リンクします。`checklist.yaml` は `<slug>/index.mdx` と同じディレクトリに置きます。
- 生成時にインストール済みの smarthr-ui の `package.json` からバージョンを読み取り、各コンポーネントドキュメントの Props セクションと `component-selector.md` の冒頭にバージョン注記を埋め込みます。利用プロジェクトの smarthr-ui バージョンが異なる場合のワークアラウンドも併記されます。
- スクリプトの詳細仕様は Notion の「M1: SKILL.md 自動生成スクリプト 入出力仕様書」と「M4 プラグイン設計調査」を参照してください。

### コンポーネントドキュメント本文の整形方針

`index.mdx` は人間向けドキュメントのため Markdown 記法のまま維持し、生成される個別ドキュメント（`components/<Name>.md`）の `# <Name>` 見出し直下の説明段落（`description` と `leadParagraph` 相当）のみ `lib/format-skill-body-text.ts` の `formatSkillBodyText` でエージェント向けプレーンテキストに変換します。

> 注: Phase 7 以降、個別ドキュメントは frontmatter を持ちません。ここでの「`description`」は `index.mdx` の frontmatter から抽出した定義文を指し、出力側ドキュメントでは見出し直下の段落として描画されます。

- **対象**: コンポーネントドキュメント本文の定義文・追記段落（`render-skill.ts`）
- **対象外**: `index.mdx` 由来の定義文を整形する前のソース、`component-selector.md` の一覧表、checklist / eslint セクション
- **重複除去**: `stripMarkdownInline` による一致に加え、本文が定義文の略称版（先頭文同一かつ短い）や lead が定義文の追記のみ（先頭一致かつ長い）のケースも除外（`isSubstantivelyDuplicate` / `isLeadSupersetOfDescription`）
- **import の除外**: `extractLeadParagraph` は `import` 文（複数行 import の途中行・`} from '...'` 行を含む）をスキップする。`index.mdx` は import ブロックを本文より前に置く convention を推奨
- **リンク変換**:
  - `/products/components/` 配下 → ラベルのみ（例: `[Table](/products/components/table/)` → `Table`）
  - その他の相対パス → ラベル + 絶対 URL（例: `[よくあるテーブル](/products/design-patterns/smarthr-table/)` → `よくあるテーブル（https://smarthr.design/...）`）
  - 絶対 URL → ラベル + URL（括弧付き）
- **インラインコード**: バッククォートを除去（例: `` `table` `` → `table`）。`input[type="text"]` や JSX 属性の引用符は保持する（引用符除去は重複比較用の `stripMarkdownInline` のみ）

## デザイントークンのガイド

`design-tokens/<slug>/index.mdx` ごとに、次の 2 つを作ります。あわせて、全体で 1 つの `tailwind-classes.md` を作ります（トップの `design-tokens/index.mdx` は対象外）。LLM は使いません。

- `tokens/<slug>.mdx`：トークンページの mdx へのシンボリックリンク。デザインパターンの `patterns/` と同じく、本文は変換せずにそのまま読ませます。色の値も、`<ColorToken name="MAIN" value="#0077c7">`・`<ColorPalette colorName="GREY_5" colorValue="#f8f7f6" />` のように mdx に直接書いてあるので、そのまま読めます。トークンページの書き方を変えても、生成側の変更はいりません。
- `references/<slug>.md`：コンポーネントやデザインパターンのページから集めた、そのトークンにかかわる基準。集めるものがなければ作りません（今は角丸がそう）。

トークンページを新しく足したときは、ローカルで `pnpm --filter ./scripts/generate-skills generate` を実行し、できたシンボリックリンクを同じ PR にコミットしてください。マージ後に CI で再生成する workflow は、安全のためシンボリックリンクを変更する差分を push しません。

トークンページには、コンポーネントやデザインパターンのページに書いてある基準（場所ごとの余白、Container の `size` の使い分けなど）を載せない方針です。そこで、ガイドの側で、それらのページから「そのトークンにかかわる基準」を集めて `references/<slug>.md` に載せます。何を集めるかは、トークンページとほかのページの書き方だけで決まり、手で管理する一覧は持ちません。ガイドラインを更新する人が、生成のために特別なことをする必要はありません。

### Tailwind CSS のクラス名との対応表（`lib/token-tailwind.ts`）

プロダクトのコードでは、`shr-bg-column`・`shr-z-fixed-menu` のように smarthr-ui の Tailwind CSS の preset のクラス名でトークンを使うことがあります。クラス名とトークン名は一致しないことがあるので、preset の theme（色・余白・影・角丸・z-index・文字の大きさ・行送り・幅）を読み、トークンページの値と突き合わせた表を `tailwind-classes.md` に書き出します。

- クラス名から決まるトークン名（`bg-column` → `COLUMN`、`text-grey` → `TEXT_GREY`、`shadow-layer-3` → `LAYER3`、`text-sm` → `S` など）がトークンページにあれば、それを対応するトークンにする。値が食い違えば、備考に「トークンページの値は …」と書く。
- トークンページにない名前は、値が同じトークンを備考に挙げる。`-darken` の色は、マウスオーバー時などに使う濃い色として、元の色のトークンを備考に書く。
- トークンページの値は、表（px の列を優先）と `<ColorToken>`・`<ColorPalette>` から読む。

### ほかのページから集める基準（`lib/token-references.ts`）

トークン名は、トークンページの表の 1 列目（バッククォートで囲んだもの）と、`<ColorToken>` の `name`・`<ColorPalette>` の `colorName`（トークン名の形のものだけ）から集めます。トークン名ごとに、ほかのページでの探し方を決めます。

| トークン名の形 | 例 | 探し方 |
| --- | --- | --- |
| 数字 | 余白の `1.5` | `1.5（24px）` のように px を添えた書き方だけ。どのページでも探す |
| 4 文字以上で大文字か数字を含み、ほかのトークンページと名前がかぶらない | `TEXT_GREY`・`LAYER2`・`col6`・`NARROW` | どのページでも、識別子の区切りで探す |
| それ以外 | `S`・`M`・`full`・かぶっている `DEFAULT` | トークンページからリンクしているページだけで、バッククォートで囲んだものを探す |

集めるものは次の 4 つです。どれも mdx の本文から集めます。checklist.yaml は本文の言い換えなので読みません。

1. **値の表**：数字のトークン（余白）について、値を書いている Markdown の表を、その節と祖先の節の説明文ごと集めます（「余白の取り方」「よくあるテーブル」の余白の表など）。
2. **用語の節**：1 の表の 1 列目に、同じページの見出し（番号を除いて 5 文字以上）が出てくるときは、その節の説明と表も集めます（例：「Panel外の下部の一時操作エリア」の「一時操作エリア」の節。そこに Pagination を置くことが書かれている）。同じ見出しが複数あるときは最初の節だけです。
3. **トークン名の節**：トークンページからリンクしているページで、見出しがトークン名そのものの節を、祖先の節の説明文ごと集めます（例：Container の「`WIDE`」の節。対象のページレイアウトが書かれている）。
4. **本文の段落**：本文の段落とリストの項目のうち、そのトークンページへのリンクか、上の表の探し方に当たるトークン名を含むものを、見出しの並びと一緒に集めます（例：Tooltip の「アイコンの色には `TEXT_GREY` を使います」、よくあるリストの「フォントサイズ`S`、行送り`TIGHT`」）。リストは、前置きの行が当たればまとめて、当たらなければ当たった項目だけを前置きの行と一緒に集めます。リンクだけのリスト（「関連するページ」など）と、1〜3 で集めた行と重なる段落は除きます。文中のアイコンなどの JSX は、属性が読めるようにコードとして残します。

ページの並びは、値の表が多いページを先にし、次にデザインパターン、コンポーネントの順（それぞれパスの順）です。ページの中は、値の表・トークン名の節、本文の段落の順です。

ほかの mdx を取り込んでいるページ（Dialog の `_components/ExpandedDialogPadding.mdx` など）は、`<ExpandedDialogPadding />` を置いている場所に中身を展開してから読みます。節の見出しも取り込んだ側のものになります。同じ段落が複数のページに出てくるときは最初のページにだけ載せ、「（MessageDialog・StepFormDialog にも同じ記述）」のようにほかのページ名を添えます。

## Progressive Disclosure アーキテクチャ

Phase 7 で導入した構成。105 個の個別スキルを 1 つのエントリポイントスキル（`component-guidelines/SKILL.md`）配下のドキュメントファイルに変換し、Claude Code の `skillListingBudgetFraction` 超過問題を解消しています。

```
skills/component-guidelines/
├── SKILL.md                  ← 唯一のスキル（手動管理）
├── component-selector.md     ← 自動生成（コンポーネント一覧）
└── components/               ← 自動生成（PascalCase = import 名）
    ├── Button.md
    ├── Table.md
    └── ...
```
