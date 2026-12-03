---
description: >-
  smarthr-design-system のコンポーネント mdx から checklist.yaml を生成・更新する。
  「checklist を作って」「checklist.yaml を生成して」「Layer 3 を整備して」等の
  依頼に対応する。対象コンポーネントの index.mdx を読み、使い分けガイドを
  YAML 形式で抽出する。デザインパターン（ページレイアウト等）の index.mdx にも対応する。
globs:
  - "src/content/articles/products/components/**/index.mdx"
  - "src/content/articles/products/components/**/checklist.yaml"
  - "src/content/articles/products/design-patterns/**/index.mdx"
  - "src/content/articles/products/design-patterns/**/checklist.yaml"
---

# checklist.yaml 生成 SKILL

## このスキルについて

smarthr-design-system のコンポーネントまたはデザインパターンのページ（index.mdx）から、AI エージェント向けの使い方の基準（checklist.yaml）を生成する手順書。

共通の手順は「生成フロー」に書く。対象による違いは、後ろの「コンポーネントの場合」「デザインパターンの場合」の 2 節に同じ並びで書いているので、対象に合うほうを適用する。

## 前提条件

- 抽出ルール詳細: `.github/prompts/generate-checklist.md`（severity 推測の語気手がかり、Do/Don't 変換の具体例等）
- 対象がコンポーネントかデザインパターンかを、依頼文と対象のパスから判断する

## 生成フロー

### Step 1: 対象の index.mdx を読む

対象のパスを解決して index.mdx を読む（パスの解決は対象ごとの節を参照）。sub-mdx がある場合（index.mdx 内で import されている .mdx）はそれも読む。

### Step 2: スキップ判定

index.mdx を読んだ後、**ルール候補が 0 件の場合は checklist.yaml を作らずスキップ**する。1 件以上あれば生成する（1 件でも使い方ガイドとして意味があれば出力する）。スキップになりやすいパターンは対象ごとの節を参照する。

スキップ時は理由を報告して次へ進む。

### Step 3: checklist.yaml をドラフト生成

`.github/prompts/generate-checklist.md` のルールに従い生成する。対象ごとの抽出ルールは対象ごとの節を参照する。以下は運用で確立した追加ルール:

#### 絶対ルール

1. **ハルシネーション禁止**: mdx に書かれていない知識は使わない。リンク先も辿らない
2. **「冒頭」見出しの記述は含めない**: 記事先頭の見出しなし文は description と重複する

#### 文体・表現ルール

3. **severity は提案**: must / should / avoid は元資料の語気から推測。人間レビューで確定
4. **「使用を推奨します」→「検討してよい」**: 原文の推奨表現をそのまま text にすると強い指示に誤読される
5. **text からパターン名を除去**: source_section が SKILL.md の見出しになるため、text 内に「パターン A」等を含めると重複する
6. **否定的事実記述「適していません」「不適切」等は severity avoid**: 「〜してください」のような強い指示でなくても、否定的な事実 + 暗黙の指示は禁止表現に近く、must より avoid が適切 (例: SideMenu「モバイルには適していません」)
7. **同じ表現の severity は他の checklist.yaml と整合性を取る**: 別のコンポーネントやパターンで同じ表現に同じ severity を当てる。レビュー時に既存 checklist.yaml を grep して確認 (例: 「モーダルに表示します」は FilterDropdown も SortDropdown も must)

#### 構造ルール

8. **同見出し下の avoid + 代替ペアは 1 項に統合**: 「使わない」と「代わりに〜を使う」が同じ見出し下にある場合、1 つの項目にまとめる
9. **同見出し下の関連ルール群は sub_items で階層化**: 親ルール + sub_items の構造にすると読みやすい
10. **sub-mdx は source_section に `via xxx.mdx` 表記**: index.mdx から import される sub-mdx 由来の項目は出典を明示
11. **WIP モバイルルール**: smarthr-ui 未実装だが mdx に記載されているルールは `note: "smarthr-ui未実装（モバイル対応時に有効化）"` 付きで残す
12. **チェックリスト自己参照を除外**: `## 使い方チェックリスト` 節と、その中の `<Checklist ... />`（checklist.yaml を表示するコンポーネント）は抽出対象外。生成物を表示するための節でありルールの出典ではない（自己参照・循環を防ぐ。詳細は generate-checklist.md の除外ルール）

### Step 4: 事前セルフレビュー

人間レビューに渡す前に、AI が自分でドラフトを精査する。以下の 3 つの観点で各項目を再評価する。

#### 4-1. 各項目の精査

各項目に対して以下を自問する。Yes が出たら削除候補としてマークする。

- これは smarthr-ui の自動挙動の説明か？（props を渡すと自動で〜になる、等）
- これは props 規約のフォーマット指定のみか？（実装者の判断材料を含まないか）
- description で同等内容が既に言及されているか？

例:
- AppHeader「企業アカウント切り替え機能を提供しない場合はアカウント名のみ表示」→ tenants props の自動挙動 → 削除候補
- Disclosure「AccordionPanel で実現できない独自の開閉 UI に使う」→ description と重複 → 削除候補

#### 4-2. severity 横串確認

各項目の text に含まれる特徴的な表現（「モーダルに表示します」「を使わない」等）を、既存の checklist.yaml で検索する。コンポーネントとデザインパターンの両方を対象にする。

```bash
grep -r "<特徴的な表現>" src/content/articles/products/components/**/checklist.yaml src/content/articles/products/design-patterns/**/checklist.yaml
```

同じ表現に異なる severity が当たっていれば整合性を取る（例: 「モーダルに表示します」は FilterDropdown も SortDropdown も must）。

#### 4-3. 文体パターンの検知

- 「適していません」「不適切」等の否定的事実記述に must が当たっていないか → avoid に変更検討
- 「〜を推奨します」「〜が望ましい」を text にそのまま入れていないか → 「検討してよい」表現に変更

セルフレビューで検知した修正候補を反映してから次の Step に進む。

### Step 5: バリデーション

```sh
pnpm --filter ./scripts/generate-skills validate
```

`error` がないことを確認する。`warn` は内容に応じて対応する。項目数の目安は対象ごとの節を参照する。

### Step 6: 対象ごとの確認とレポート

対象ごとの節にある「確認」と「報告に加えるもの」を行い、生成結果と合わせて報告する。

### Step 7: サイトに表示する

checklist.yaml を新しく作った場合は、index.mdx に `## 使い方チェックリスト` 節を置き、`<Checklist ... />` を追加する（置き場所と書き方は対象ごとの節を参照）。

## コンポーネントの場合

対象が `src/content/articles/products/components/` 配下のコンポーネントの場合。生成した checklist.yaml は、マージ後に CI が `plugins/smarthr-design-system/skills/component-guidelines/components/<PascalCase>.md` の Layer 3 として取り込み、smarthr-ui コンポーネントを正しく使うためのガイドになる。

- **パス**: `src/content/articles/products/components/` 配下を `find` / glob で探索し、コンポーネント名（kebab-case）に対応するディレクトリを特定する。基本は `components/<dir>/index.mdx` で、ネストする場合あり（`dialog/message-dialog/`、`combobox/single-combobox/` 等）。checklist.yaml は同じディレクトリに置く
- **参考例**: 下の「参考例: Button の checklist.yaml」
- **抽出時の追加ルール**: eslint ルール（Layer 2）でカバーされる項目は checklist.yaml に入れず、コミットメッセージで「Layer 2 でカバー済み」と記録する（`render-skill.ts` は全項目を出力するため、入れると重複する）。紐付け前に eslint ルール README を読み、mdx 記述と同じ概念をカバーしているか必ず確認する。名前が似ていても別概念ならば紐付けない (例: `best-practice-for-text-component` は「Text コンポーネント最適化」で、mdx「HTML validity」とは別物 → 紐付け不可)
- **スキップ判定**: スキップになりやすいのは次のパターン
  - **Every Layout 外部委譲**: Stack / Cluster / Center / Reel 等。機能説明のみで指示文がない
  - **索引のみの親ページ**: Combobox 親、Dropdown 親。子コンポーネントへのリンク集のみ。子への使い分けガイドがある親ページ（Dialog 親、ErrorScreen 親）は生成する
  - **機能説明のみ**: SectioningContent 等。「〜できます」の記述はあるが Do/Don't がない
  - **自動挙動・props 規約のみのコンポーネント**: AppHeader 等。「props を渡すと自動で〜になる」「props に入れる内容のフォーマット規約」のみで利用者の判断材料が少ない
  - **deprecated 指定のコンポーネント**: frontmatter に `deprecated: true` がセットされているコンポーネントは `deprecatedMessage` で代替を示しているため checklist.yaml 不要 (例: AppLauncher)
  - **description で十分カバーされる内容**: 「〜の場合に使う」「〜の場合は使わない」が description と重複している場合 (例: Header / Calendar / LanguageSwitcher / Disclosure)
  - **mdx 冒頭の見出しなし説明文に規定が含まれ Layer 1 でカバーされる場合**: mdx 本文が短く「冒頭説明文 + props」の構造のコンポーネント (例: ErrorScreen 子 5 種) では、冒頭文がそのまま Layer 1 として取り込まれるため、Layer 3 に入れると重複する
  - 例外として、**a11y 必須ルール**（例: Badge のドット表示時のアクセシブル名）と**レイアウト判断ルール**（例: SpreadsheetTable の Reel 組み合わせ）は、1 項目でも生成する
- **項目数の目安**: 1〜20 項目。20 を超える場合は統合の余地がないか確認する
- **確認（Layer 1 重複チェック）**: Layer 3 に入れようとしている項目が Layer 1（mdx 冒頭の説明文）と重複していないか確認し、重複する項目は削除する。短い「冒頭説明 + props」構造のコンポーネントで起きやすい。反映結果を手元で確認したい場合のみ `pnpm --filter ./scripts/generate-skills generate` を実行し、生成された `components/<PascalCase>.md` の Layer 1 部分と突き合わせる（生成物はコミットしない）
- **報告に加えるもの**: Layer 2 でカバー済みのため除外した項目（該当 eslint ルール名を併記）
- **サイト表示**: `## Props` 節の前に `## 使い方チェックリスト` 節を置き、`<Checklist name="<PascalCase>" />` を書く（例: Button の `<Checklist name="Button" />`）。`Checklist` の import も必要
- **CI**: `validate` と `checklist-sync`（index.mdx を変えた PR で checklist.yaml も更新されているかの確認）の対象

## デザインパターンの場合

対象が `src/content/articles/products/design-patterns/` 配下のパターン（例: ページレイアウト）の場合。生成した checklist.yaml は、マージ後に CI が `plugins/smarthr-design-system/skills/design-pattern-guidelines/checklists/<slug>.md` として配布し、`design-pattern-guidelines` スキルが元の mdx（`patterns/<slug>.mdx`）と併せて読む。

- **パス**: `src/content/articles/products/design-patterns/<slug>/index.mdx` を読み、同じディレクトリに `checklist.yaml` を置く。`<slug>` はパターンのディレクトリ名（例: `page-layout`）
- **参考例**: `src/content/articles/products/design-patterns/page-layout/checklist.yaml`
- **抽出時の追加ルール**: `.github/prompts/generate-checklist.md` の「デザインパターンページの追加ルール」に従う（実装例のコードブロック・利用例・DoAndDont・パターン間の参照の扱い）。「ヘッダーには AppHeader を使う」のように、パターン内でどのコンポーネントを使うかはパターン固有のルールのため、コンポーネント名は text に残す
- **スキップ判定**: 概念説明や索引のみで指示文がないパターンはスキップする
- **項目数の目安**: パターンページは長く節が多いため、1〜40 項目（validate の warn 上限）を目安にする。超える場合は sub_items への統合を検討する
- **確認**: Layer 1・Layer 2 に当たる情報はないため、eslint ルールによる除外と Layer 1 重複チェックは行わない
- **報告に加えるもの**: 「本文にない基準の候補」と「実装例の修正候補」（中身は `.github/prompts/generate-checklist.md` の同名ルールを参照）。PR の説明欄に転記してもらい、採用するかはレビューで判断する。採用した候補は mdx の本文に書き足してから、`update-checklist` SKILL で checklist.yaml に反映する
- **サイト表示**: index.mdx の末尾に `## 使い方チェックリスト` 節を置き、`<Checklist name="<slug の PascalCase>" title="<frontmatter の title>" />` を書く（例: `<Checklist name="PageLayout" title="ページレイアウト" />`）。`Checklist` の import も必要
- **CI**: `validate` の対象だが、`checklist-sync` の対象外。パターンの index.mdx を変更したときは、自主的に `update-checklist` SKILL を実行する

## 成果物とコミット

この SKILL の成果物は `checklist.yaml` と、新しく作った場合の index.mdx の `## 使い方チェックリスト` 節（Step 7）。**コミット対象はこの 2 つだけ**で、コンポーネントガイド・パターンのチェックリスト（`plugins/...`）への反映はマージ後に CI（`generate-skills.yml`）が自動実行する。ローカルで `pnpm generate` を実行して生成物をコミットする必要はない。

## checklist.yaml のフォーマット

```yaml
items:
  # カテゴリ名（mdx の見出し構造から決定）
  - severity: must | should | avoid
    text: "Do/Don't 形・終止形の1行要約"
    source_section: "元 mdx の見出しパス（h2 > h3 > h4）"
    sub_items:
      - "関連する補足ルール1"
      - "関連する補足ルール2"
    note: "補足情報（WIP モバイル等）"
```

フィールド順: severity → text → source_section → sub_items → note
null フィールドは省略（sub_items / note がない場合は書かない）

## 参考例: Button の checklist.yaml

以下は整備済みの Button の checklist.yaml（27 項目）。形式・粒度・文体はこれに合わせる。

```yaml
items:
  # 使用上の注意 > type="button" について
  - severity: must
    text: "form submit を使う場合は `type=\"submit\"` を明記する"
    source_section: "使用上の注意 > type=\"button\" について"
  
  # 種類 > Primary
  - severity: must
    text: "1 つの画面で Primary ボタンは最大 1 つまでにする"
    source_section: "種類 > Primary"
    sub_items:
      - "主要な操作が複数ある場合は、画面内の主要な操作が 1 つになるように情報設計と画面構成を見直す"
  
  - severity: avoid
    text: "ユーザーからの注目（視線）を集めることだけを目的に Primary ボタンを使用しない"
    source_section: "種類 > Primary"
  
  # 種類 > Secondary
  - severity: should
    text: "Secondary ボタンが多い場合は情報設計・画面構成の見直しや DropdownMenuButton の利用を検討する"
    source_section: "種類 > Secondary"
    note: "多すぎる の定義不在。要人間判断"
  
  # 種類 > Tertiary
  - severity: should
    text: "Tertiary ボタンは Secondary ボタンより重要度の低い操作に使う"
    source_section: "種類 > Tertiary"
  
  - severity: must
    text: "他の画面へ移動するリンクとして使いたい場合は TextLink を使う"
    source_section: "種類 > Tertiary"
  
  # 種類 > Danger
  - severity: should
    text: "Danger ボタンは主に削除ダイアログで使用する"
    source_section: "種類 > Danger"
  
  - severity: should
    text: "警告色（DANGER）に頼らず、ボタン配置のコンテキストやラベルテキストだけでもユーザーに伝わるよう検討する"
    source_section: "種類 > Danger"
  
  # 種類 > Text
  - severity: should
    text: "Text ボタンは Secondary ボタンの装飾（枠線）が過剰な場合に使う"
    source_section: "種類 > Text"
    sub_items:
      - "コンポーネントに内包する場合（例: DropdownMenuButton）"
      - "多くのボタンを並べて表示する場合"
  
  - severity: must
    text: "Text ボタンを単独で使う場合は prefix または suffix にアイコンを設定する"
    source_section: "種類 > Text"
  
  # 種類 > AnchorButton
  - severity: must
    text: "アクションボタンとして表現したい場合は Button を使用する"
    source_section: "種類 > AnchorButton"
  
  # レイアウト > ボタンサイズ
  - severity: should
    text: "レイアウトの都合上スペースを節約したいときはサイズ `小` を使う"
    source_section: "レイアウト > ボタンサイズ"
  
  # レイアウト > アイコンの有無 > アイコン付きボタン
  - severity: should
    text: "アイコン付き（左）はボタンを押したときに実行される操作を想起させるために使用する"
    source_section: "レイアウト > アイコンの有無 > アイコン付きボタン"
  
  - severity: must
    text: "同じ操作のボタンには同じアイコンを指定する"
    source_section: "レイアウト > アイコンの有無 > アイコン付きボタン"
  
  - severity: should
    text: "アイコン付き（右）はボタンを押したときに特定の UI が表示される場合に使用する"
    source_section: "レイアウト > アイコンの有無 > アイコン付きボタン"
  
  # レイアウト > アイコンの有無 > アイコン付きボタン > `アイコン付き`にする判断基準
  - severity: must
    text: "アイコンは左右どちらかにのみ指定する"
    source_section: "レイアウト > アイコンの有無 > アイコン付きボタン > `アイコン付き`にする判断基準"
    sub_items:
      - "どちらにもアイコンをつけられそうな場合は、アイコン付き（右）（サフィックス）を優先し、アイコン付き（左）（プレフィックス）には指定しない"
  
  # レイアウト > アイコンの有無 > アイコン付きボタン > `アイコン付き（左）`（プレフィックス）の判断基準
  - severity: should
    text: "SmartHR 上で頻出する操作に関してはアイコンをつけるのを推奨する"
    source_section: "レイアウト > アイコンの有無 > アイコン付きボタン > `アイコン付き（左）`（プレフィックス）の判断基準"
    note: "頻出する の定義不在。要人間判断"
  
  - severity: avoid
    text: "明確な必要性や理由がなければ、アイコンをつけることは極力避ける"
    source_section: "レイアウト > アイコンの有無 > アイコン付きボタン > `アイコン付き（左）`（プレフィックス）の判断基準"
    note: "明確な必要性 の定義不在。要人間判断"
  
  # レイアウト > アイコンの有無 > アイコンボタン
  - severity: should
    text: "アイコンのみのボタンは、ラベルテキストを表示するレイアウト上の余裕がない場合に使う"
    source_section: "レイアウト > アイコンの有無 > アイコンボタン"
  
  - severity: must
    text: "アイコンには必ず代替テキストを含める"
    source_section: "レイアウト > アイコンの有無 > アイコンボタン"
  
  # 状態 > 無効（disabled）
  - severity: avoid
    text: "無効状態のボタンはできるだけ使わない"
    source_section: "状態 > 無効（disabled）"
    sub_items:
      - "そもそも無効ではなくボタン自体を非表示にしたり、無効状態の理由を付近に表示することを検討する"
      - "無効状態の理由を配置するスペースがどうしてもない場合、`disabledReason` props で理由を表示することを検討する"
  
  # ライティング
  - severity: must
    text: "ボタンラベルには動詞の終止形を使用する"
    source_section: "ライティング"
  
  # モバイル > ボタンの大きさ > 通常サイズのボタンを使う
  - severity: should
    text: "モバイルでは基本的に `通常` サイズを使用する"
    source_section: "モバイル > ボタンの大きさ > 通常サイズのボタンを使う"
  
  - severity: avoid
    text: "モバイルで `サイズ小` のボタンを使うことは避ける"
    source_section: "モバイル > ボタンの大きさ > 通常サイズのボタンを使う"
  
  - severity: must
    text: "レイアウトの都合上 `サイズ小` のボタンにする必要がある場合、間隔を十分にあける"
    source_section: "モバイル > ボタンの大きさ > 通常サイズのボタンを使う"
    sub_items:
      - "その場合、アイコンボタンとして使うことはなるべく避ける"
  
  # モバイル > 複数のボタンの並べ方 > ボタンを並べる方向
  - severity: should
    text: "複数のボタンは基本的に垂直方向に並べる"
    source_section: "モバイル > 複数のボタンの並べ方 > ボタンを並べる方向"
  
  # モバイル > 複数のボタンの並べ方 > ボタンを並べる順番
  - severity: must
    text: "複数の操作を並べる場合は Primary ボタンの位置を一貫させる"
    source_section: "モバイル > 複数のボタンの並べ方 > ボタンを並べる順番"
    sub_items:
      - "水平方向に並べる場合は、識字方向の後方に Primary ボタンが来るようにレイアウトする（LTR では右側）"
      - "垂直方向に並べる場合は、Primary ボタンの下に Secondary ボタンを置く"
```

## よくある判断パターン

| パターン | 判断 |
|---------|------|
| Every Layout 委譲（Stack/Cluster/Center/Reel） | スキップ |
| 索引のみの親ページ（Combobox/Dropdown） | スキップ |
| 自動挙動・props 規約のみ（AppHeader 等） | スキップ |
| deprecated 指定のコンポーネント（AppLauncher 等） | スキップ |
| description と内容が重複する記述しかない | スキップ |
| mdx 冒頭の見出しなし説明文に規定が含まれる（Layer 1 でカバー） | スキップ |
| 子への使い分けガイドがある親ページ（Dialog/ErrorScreen） | 生成する |
| a11y 必須ルール / レイアウト判断ルール | 1 項目でも生成する |
| eslint ルールでカバーされる項目 | checklist.yaml に含めない（README で意味的一致を確認） |
| WIP モバイルルール | note 付きで残す |
| 同見出し下の avoid + 代替 | 1 項に統合 |
| description と重複する冒頭記述 | 含めない |
| sub-mdx import がある | 読み込んで source_section に via 表記 |
| text にパターン名が含まれる | source_section と重複するため除去 |
| 「適していません」「不適切」等の否定的事実 | severity avoid 推奨 |
| 同じ表現の severity | 他コンポーネントと整合性を取る |
