# smarthr-design-system プラグイン

SmartHR Design SystemのコンポーネントガイドラインとデザインパターンガイドラインをAIコーディングエージェント（Claude Code / Cursor / Codex）に提供するプラグイン。

- smarthr-uiのコンポーネントを正しく選択・使用するための知識（Props仕様・eslintルール・使い方チェックリスト）
- SmartHRプロダクトのページレイアウトやUIパターンを正しく実装するためのデザインパターンガイドライン
- 実装の変更差分を上の2つのガイドに照らしてレビューするデザインレビュー
- 情報設計のアウトプット（概念モデル・オブジェクトモデル）を記事に照らし、作者に振り返ってもらう問いを返すレビュー

をスキルとして配布する。

スキルが伝えるガイドラインは守らなければならない規則ではなく、プロダクト開発を助けるための基準（[ガイドラインとの向き合いかた](https://smarthr.design/products/#h2-2)）。各`SKILL.md`の「ガイドラインの位置づけ」で、AIエージェントにもこの前提を伝えている。

## 導入方法

プラグインはマーケットプレイス経由でインストールする。詳細な手順はNotionの「SmartHR Design SystemのAIコーディングエージェント向けスキルプラグイン」を参照。

### Claude Code

```sh
/plugin marketplace add kufu/smarthr-design-system
/plugin install smarthr-design-system@smarthr-design-system
```

### Cursor

Settings > Plugins > Browse Marketplaceから「SmartHR Design System」を検索してインストール。

## スキル構成

プラグインは**4つのスキル**を提供する。ガイドの2つは[Progressive Disclosureパターン](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices#progressive-disclosure-patterns)を採用しており、AIが必要に応じて段階的にドキュメントを読み込む。`design-review`はこの2つのガイドを使ってレビューする。`ia-output-review`は実装ではなく、情報設計のアウトプットをレビューする。

### `component-guidelines`

smarthr-uiの各コンポーネントを正しく使うためのガイド。

```
skills/component-guidelines/
├── SKILL.md                       エントリポイント（手動管理）
├── component-selector.md          コンポーネント選定ガイド（自動生成）
└── components/                    各コンポーネントガイド（自動生成）
    ├── Button.md
    ├── ActionDialog.md
    └── ...（104件）
```

各コンポーネントガイドは3層で構成される:

| 層 | 内容 | ソース |
|-|-|-|
| Layer 1 | Props・型情報 | `smarthr-ui/metadata.json` |
| Layer 2 | 実装ルール（Do/Don't） | `eslint-plugin-smarthr`のルールREADME |
| Layer 3 | 使い方チェックリスト | `checklist.yaml`（人手レビュー済み） |

### `design-pattern-guidelines`

SmartHRプロダクトのページレイアウトやUIパターンを正しく実装するためのガイド。

```
skills/design-pattern-guidelines/
├── SKILL.md                       エントリポイント（手動管理）
├── pattern-selector.md            パターン選定ガイド（手動管理）
├── patterns/                      各パターンガイド（src/content へのシンボリックリンク）
│   ├── page-layout.mdx
│   ├── smarthr-table.mdx
│   └── ...（24件）
└── checklists/                    パターンごとのチェックリスト（自動生成）
    └── page-layout.md
```

チェックリストは、パターンの`checklist.yaml`（人手レビュー済み）から生成する。`checklist.yaml`があるパターンのみ生成される。

### `design-review`

smarthr-uiを使った実装（`.tsx`/`.jsx`）を`component-guidelines`と`design-pattern-guidelines`に照らしてレビューし、ガイドと異なる箇所を重大度を付けて報告する。ガイドはルールではなく補助線なので、指摘は「どれくらい直すことを勧めるか」として伝え、ガイドに沿わせるかはデザインの意図を確かめて決める。`--fix`を付けたときだけ、「直すことを勧める」指摘を直す。

| 重大度 | 意味 | 一覧の見出し |
| --- | --- | --- |
| S4 | 動かない（存在しないpropや値、eslint-plugin-smarthrのルールへの違反） | 直すことを勧める |
| S3 | 基本は直す（ガイドが求めている。`[must]`など） | 直すことを勧める |
| S2 | 意図を確かめて決める（ガイドが勧めている、またはコードだけでは決められない） | デザインの意図を確かめる |
| S1 | 参考（選択肢や参考になる情報） | 参考 |

```
skills/design-review/
├── SKILL.md                       エントリポイント（手動管理）
└── references/
    ├── reviewer-prompt.md         レビュアー（サブエージェント）への指示の雛形（手動管理）
    └── doc-urls.md                ガイド → 公式ドキュメントのURLの対応表（自動生成）
```

使い方（Claude Code）:

```
/smarthr-design-system:design-review                  # 未コミットの変更をレビュー（報告のみ）
/smarthr-design-system:design-review --fix            # レビューして、「直すことを勧める」指摘を直す
/smarthr-design-system:design-review 123              # PR #123 の差分
/smarthr-design-system:design-review main             # main との差分
/smarthr-design-system:design-review src/Foo.tsx      # 指定したファイル（差分が無ければファイル全体）
/smarthr-design-system:design-review src/Foo.tsx --no-existing  # 既存のコードと比べず、全体を新しいコードとして見る
```

- pattern（`design-pattern-guidelines`）とcomponent（`component-guidelines`）の2つの観点を、サブエージェントが並列にレビューする
- 根拠はガイドの文の引用。重大度はガイドの文の強さで決まる。余白の値など、コードだけで判定できない指摘は「デザインの意図を確かめる」に、既存のコードと同じ書き方は「リポジトリ全体の課題」に分けて出す
- `--no-existing`を付けると、既存のコードと比べず、対象の全部を新しいコードとして扱う（重大度を下げず、「リポジトリ全体の課題」にも回さない）。独立した試作やサンプルが並び、ほかのファイルの書き方に合わせる理由が無いリポジトリ向け。コードを変えない引数なので、ほかのスキルから付けて呼んでもよい（`--fix`はユーザーが自分で書いたときだけ有効）
- ガイドと異なる箇所があれば、FigmaのURLを渡して実装とデザインカンプを突き合わせることや、デザインの意図を確かめることを案内する
- レビューのスキルは、AIが自分でできると判断して起動しないことがある。確実に使うときは名前で呼ぶ

### `ia-output-review`

FigJam（または画像）で描かれた概念モデルとオブジェクトモデルを、デザインシステムの記事（[情報設計のアウトプット](https://smarthr.design/products/information-architecture/ia-outputs/)）に照らして読み、作者に振り返ってもらうための問いを返す。合否や正解は付けず、図をそう描いた理由を尋ねる。

- 問いには、記事の「妥当性を判断する観点」の引用、図の位置、前提（ユーザーの業務の説明やPRD）のどこに照らしたかを付ける。前提が理由を答えていることは問わない
- FigJamはリモートのFigma MCPの`use_figma`で読む（必須）。問いを作る前に、図をMermaidに書き写し、推測しないと書き写せないところ（凡例に無い色、つながっていない矢印、読み取れない要素など）をユーザーに確かめる。同じ名前、複数の親、2つの図の差など、機械的に分かることはスクリプトが「事実の一覧」にし、AIはその中から問いにするものを選ぶことと、意味の判断が要る観点、前提との食い違いに集中する。事実ごとの判断と問いは、作業中のディレクトリの`./tmp/ia-output-review/`に書き出し（gitの対象外にする）、出す前に別のサブエージェント1つがそのファイルを確かめる
- 問いはまずチャットに出す。ユーザーが了承したものだけを、FigJamにコメントとして付ける（付けたコメントはスキルからは消せない）
- 画像を渡したときは、記事や前提を知らないサブエージェント2つが別々に書き写し、食い違うところを確認の項目にする。ユーザーに画像と見比べて確かめてもらってから問いを作る。色や線の種類を確かに読めないので、構造と名前についてだけ問う。コメントは付けない

```
skills/ia-output-review/
├── SKILL.md                       エントリポイント（手動管理）
├── references/
│   ├── conceptual-model.mdx       概念モデルの記事（src/content へのシンボリックリンク）
│   ├── object-model.mdx           オブジェクトモデルの記事（src/content へのシンボリックリンク）
│   ├── mermaid-format.md          書き写しの決まりとスクリプトの結果の読み方（手動管理）
│   └── question-format.md         問いの書式と決まり（手動管理）
└── scripts/                       use_figma に渡すスクリプト（手動管理）
    ├── list-sections.js           ページやセクションの中のセクションの一覧（読み取りのみ）
    ├── extract-diagram.js         図の書き写し、確認の項目、事実の一覧、前提（読み取りのみ）
    └── post-comments.js           問いをコメントとして付ける
```

使い方（Claude Code）:

```
/smarthr-design-system:ia-output-review https://www.figma.com/board/<fileKey>/...?node-id=<セクションのID>
```

## 開発者向け情報

### component-guidelines

`components/*.md`と`component-selector.md`は`scripts/generate-skills/`で自動生成される。直接編集せず、入力ソースを更新して再生成すること。`SKILL.md`のみ手動管理。

### design-pattern-guidelines

`patterns/*.mdx`はデザインシステムサイトのコンテンツ（`src/content/articles/products/design-patterns/`）へのシンボリックリンク。既存パターンの更新にはそのまま追従するが、新規パターンを追加した場合はシンボリックリンクを手動で追加する必要がある。`SKILL.md`と`pattern-selector.md`は手動管理。

`checklists/*.md`は`src/content/articles/products/design-patterns/<slug>/checklist.yaml`から`scripts/generate-skills/`で自動生成される。直接編集せず、`checklist.yaml`を更新して再生成すること。

### design-review

`references/doc-urls.md`は`scripts/generate-skills/`で自動生成される。コンポーネントの対応はcomponent-guidelinesの生成と同じ対応付け（専用のページが無いものは`relatedComponents`の親のページ）から、パターンの対応は`patterns/*.mdx`のシンボリックリンクの先から作る。URLは人間向けの情報なので、AIが読むガイド本体には入れない。`SKILL.md`と`references/reviewer-prompt.md`は手動管理。

### ia-output-review

`references/*.mdx`はデザインシステムサイトの記事（`src/content/articles/products/information-architecture/ia-outputs/`）へのシンボリックリンクで、記事の更新にそのまま追従する。`SKILL.md`、`references/question-format.md`、`references/mermaid-format.md`、`scripts/*.js`は手動管理。

`extract-diagram.js`の事実の一覧と`question-format.md`は、記事の観点を番号で指している。記事の観点の番号や意味を変えたときは、この2つも合わせて直すこと。

`scripts/*.js`は`use_figma`の`code`にそのまま渡すスクリプトで、先頭の定数（`TARGET_IDS`や`COMMENTS`など）だけを置き換えて使う。`post-comments.js`は、FigJamのPlugin APIの`figma.comments.create`（型定義に載っていない）を使う。動作確認でコメントを付けるときは、自分で用意したテスト用のファイルを使うこと。公開リポジトリなので、プロダクトのFigJamやPRDの内容をリポジトリに置かない。

### ローカル動作確認

```sh
claude --plugin-dir ./plugins/smarthr-design-system
```

### 再生成

```sh
pnpm --filter ./scripts/generate-skills generate
```

### バリデーション

```sh
pnpm --filter ./scripts/generate-skills validate
```

### 関連ドキュメント

- 生成スクリプト仕様: `scripts/generate-skills/README.md`
- checklist.yamlの運用: `CONTRIBUTING.md`の「smarthr-uiコンポーネント向けAIスキルの整備」
- プロジェクト詳細: Notion「SmartHR Design SystemのAIコーディングエージェント向けスキルプラグイン」
