---
description: >-
  smarthr-design-system のコンポーネント mdx の変更に応じて、既存の
  checklist.yaml を差分更新する。「checklist を更新して」「checklist.yaml を
  更新して」「index.mdx の変更を checklist に反映して」等の依頼に対応する。
  対象の index.mdx と既存 checklist.yaml を読み、差分のみを既存 items に
  マージする。デザインパターン（ページレイアウト等）の checklist.yaml にも対応する。
globs:
  - "src/content/articles/products/components/**/index.mdx"
  - "src/content/articles/products/components/**/checklist.yaml"
  - "src/content/articles/products/design-patterns/**/index.mdx"
  - "src/content/articles/products/design-patterns/**/checklist.yaml"
---

# checklist.yaml 差分更新 SKILL

## このスキルについて

コンポーネントまたはデザインパターンの `index.mdx` の変更に応じて、既存の `checklist.yaml` を差分更新する手順書。新規生成（`generate-checklist` SKILL）と異なり、人間レビューで確定済みの項目（severity・text・sub_items・note）を保護しつつ、変更が必要な項目のみを更新する。

共通の手順は「更新フロー」に書く。対象による違いは、後ろの「コンポーネントの場合」「デザインパターンの場合」の 2 節に同じ並びで書いているので、対象に合うほうを適用する。

## 関連プロンプト・SKILL の役割分担

- **`.github/prompts/generate-checklist.md`**: ルール抽出方法の詳細仕様（抽出対象・除外パターン・見出し処理・sub_items 判別・severity 推測・Do/Don't 変換）。新規項目の抽出はこのプロンプトを参照する。
- **`.github/prompts/update-checklist.md`**: 既存 checklist.yaml と再抽出結果の突き合わせ・差分マージ方法に専念。Layer 2 除外方針も含む。
- **`generate-checklist` SKILL**: 対象ごとの節（パス・参考例・抽出時の追加ルール・スキップ判定・項目数の目安）は、この SKILL でもそのまま使う。
- **本 SKILL**: スキップ判定・親ページの扱い・severity 横串確認・Layer 1 重複チェック・文体パターン等の **運用判断** を担う。

## 前提条件

- 対象がコンポーネントかデザインパターンかを、依頼文と対象のパスから判断する
- 対象の `checklist.yaml` がすでにあること（ない場合は `generate-checklist` SKILL を使う）

## 更新フロー

### Step 1: 対象を特定

依頼文から対象を抽出する。複数指定可。パスの解決は `generate-checklist` SKILL の対象ごとの節を参照する。

### Step 2: 入力を読み込む

各対象について以下を読む。対象ごとに読み足すものは、対象ごとの節を参照する。

- 変更後の `index.mdx`
- `index.mdx` から import されている `.mdx`（`_components/*.mdx` 等）
- 既存の `checklist.yaml`（更新前の確定版）

### Step 3: スキップ判定（更新後の index.mdx で再評価）

`index.mdx` の変更内容によっては、既存 checklist.yaml ごと不要になる場合がある。対象ごとの節のスキップ判定に該当するか再評価する。

スキップが妥当と判断したら、既存項目をすべて削除する旨を報告して更新を打ち切る。

### Step 4: 差分マージ案を作成

`.github/prompts/update-checklist.md` のステップ 0〜4 に従う。要点:

- **既存項目は極力維持**: severity・text・sub_items・note を上書きしない
- **変更が必要な項目のみ更新**: index.mdx の変更に影響を受ける項目を特定
- **新規項目は severity を提案**: 既存項目の severity パターンを参照して整合性を取る
- **削除が必要な項目を明示**: index.mdx から削除された記述に対応する項目は削除
- **ハルシネーション禁止**: mdx に書かれていない知識は使わない。リンク先も辿らない
- 対象ごとの抽出ルール（Layer 2 の除外など）は、対象ごとの節を参照する

### Step 5: 運用観点のセルフレビュー

差分マージ案を出力する前に、運用観点で精査する。

#### 5-1. 各新規項目の精査

新規項目に対して以下を自問する。Yes が出たら削除候補としてマークする。

- これは smarthr-ui の自動挙動の説明か？（props を渡すと自動で〜になる、等）
- これは props 規約のフォーマット指定のみか？（実装者の判断材料を含まないか）
- description で同等内容が既に言及されているか？

#### 5-2. severity 横串確認

新規項目および severity 提案を含む項目について、特徴的な表現（「モーダルに表示します」「を使わない」等）を、既存の checklist.yaml で検索する。コンポーネントとデザインパターンの両方を対象にする。

```bash
grep -r "<特徴的な表現>" src/content/articles/products/components/**/checklist.yaml src/content/articles/products/design-patterns/**/checklist.yaml
```

同じ表現に異なる severity が当たっていれば整合性を取る（例: 「モーダルに表示します」は FilterDropdown も SortDropdown も must）。

#### 5-3. 文体パターンの検知

新規項目・更新項目に対して以下を確認する。

- 「適していません」「不適切」等の否定的事実記述に must が当たっていないか → avoid に変更検討
- 「〜を推奨します」「〜が望ましい」を text にそのまま入れていないか → 「検討してよい」表現に変更
- text にパターン名（「パターン A」等）が含まれていないか → source_section と重複するため除去
- 同見出し下の avoid + 代替ペアが分離していないか → 1 項に統合
- sub-mdx 由来の項目に `via xxx.mdx` 表記があるか
- WIP モバイルルールに `note: "smarthr-ui未実装（モバイル対応時に有効化）"` が付いているか

### Step 6: 変更内容をレポート

人間レビューに渡す前に、以下を明示する。対象ごとの「報告に加えるもの」も合わせて報告する。

- 追加項目（severity 提案理由を併記）
- 削除項目（削除理由として該当 mdx 記述の削除箇所を併記）
- 更新項目（変更前 → 変更後の diff、変更理由）
- 無変更で維持した項目数

### Step 7: バリデーション

```sh
pnpm --filter ./scripts/generate-skills validate
```

`error` がないことを確認。`warn` は内容に応じて対応。

### Step 8: 対象ごとの確認

対象ごとの節にある「確認」を行う。

## コンポーネントの場合

対象が `src/content/articles/products/components/<dir>/checklist.yaml` の場合。パス・参考例・抽出時の追加ルール・スキップ判定・項目数の目安は、`generate-checklist` SKILL の「コンポーネントの場合」節と同じ。更新フローでは加えて以下を行う。

- **入力に加えるもの（Step 2）**: eslint ルール名一覧 `.github/data/eslint-rule-names.txt`
- **差分マージ（Step 4）**: Layer 2 でカバー済みの項目は除外する。eslint ルール名と意味的に一致するものは出力に含めない
- **確認（Step 8）**: Layer 1 重複チェック。Layer 3 に入れようとしている項目が Layer 1（mdx 冒頭の説明文）と重複していないか確認し、重複する項目は削除する。短い「冒頭説明 + props」構造のコンポーネントで起きやすい。反映結果を手元で確認したい場合のみ `pnpm --filter ./scripts/generate-skills generate` を実行し、生成された `plugins/smarthr-design-system/skills/component-guidelines/components/<PascalCase>.md` の Layer 1 部分と突き合わせる（生成物はコミットしない）
- **報告に加えるもの（Step 6）**: Layer 2 でカバー済みのため除外した項目（該当 eslint ルール名を併記）
- **CI**: `checklist-sync` の対象。index.mdx を変更した PR では、この SKILL の結果（差分がなかった場合はその理由）を PR に含める（対応は CONTRIBUTING.md の「CIでの自動チェック」を参照）

## デザインパターンの場合

対象が `src/content/articles/products/design-patterns/<slug>/checklist.yaml` の場合。パス・参考例・抽出時の追加ルール・スキップ判定・項目数の目安は、`generate-checklist` SKILL の「デザインパターンの場合」節と同じ。更新フローでは加えて以下を行う。

- **入力に加えるもの（Step 2）**: なし（eslint ルール名一覧は読まない）
- **差分マージ（Step 4）**: Layer 2 に当たる情報はないため、eslint ルールによる除外は行わない
- **確認（Step 8）**: Layer 1 に当たる情報はないため、Layer 1 重複チェックは行わない
- **報告に加えるもの（Step 6）**: 「本文にない基準の候補」と「実装例の修正候補」（中身は `.github/prompts/generate-checklist.md` の同名ルールを参照）。対象は今回変更された節の実装例に限る。扱いは `generate-checklist` SKILL と同じ
- **CI**: `checklist-sync` の対象外。パターンの index.mdx を変更した PR では、自主的にこの SKILL を実行する

## 成果物とコミット

この SKILL の成果物は更新後の `checklist.yaml` のみ。**コミット対象は `checklist.yaml` だけ**で、コンポーネントガイド・パターンのチェックリスト（`plugins/...`）への反映はマージ後に CI（`generate-skills.yml`）が自動実行する。ローカルで `pnpm generate` を実行して生成物をコミットする必要はない。

## やってはいけないこと

- 既存項目を「より良い表現」に書き換える（人間レビュー済みの確定値）
- mdx 差分外の既存項目に手を入れる
- 元資料にないルールを創作する
- リンク先（外部 URL や別 mdx）を辿って情報を取り込む
- フィールド順を変える（`severity → text → source_section → sub_items → note` を維持）
- Layer 2 でカバーされる項目を `note` 付きで出力に残す（generate-checklist と方針統一）
- mdx 差分と無関係に `note` の内容だけを理由に既存項目を削除・変更する（`note` 付き項目の扱いに疑問があれば、削除せず人間に報告して確認を取る）

## よくある判断パターン

| パターン | 判断 |
|---------|------|
| Every Layout 委譲（Stack/Cluster/Center/Reel） | スキップ |
| 索引のみの親ページ（Combobox/Dropdown） | スキップ |
| 自動挙動・props 規約のみ（AppHeader 等） | スキップ |
| deprecated 指定のコンポーネント（AppLauncher 等） | スキップ |
| description と内容が重複する記述しかない | スキップ |
| mdx 冒頭の見出しなし説明文に規定が含まれる（Layer 1 でカバー） | スキップ |
| 子への使い分けガイドがある親ページ（Dialog/ErrorScreen） | 更新する |
| a11y 必須ルール / レイアウト判断ルール | 1 項目でも残す |
| eslint ルールでカバーされる項目 | 除外（コミットメッセージに記録） |
| WIP モバイルルール | note 付きで残す |
| 同見出し下の avoid + 代替 | 1 項に統合 |
| sub-mdx import がある | 読み込んで source_section に via 表記 |
| `## 使い方チェックリスト` 節 / `<Checklist ... />` | 抽出対象外（自己参照・循環防止） |
| text にパターン名が含まれる | source_section と重複するため除去 |
| 「適していません」「不適切」等の否定的事実 | severity avoid 推奨 |
| 同じ表現の severity | 他コンポーネントと整合性を取る |
