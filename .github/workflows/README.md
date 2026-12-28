# GitHub Actionsで実行できるワークフロー

## PR作成時に実行するワークフロー

- `lint.yml`

mainブランチに対するPRの作成時に、`pnpm lint`を実行します。ESLint、コードブロックの型チェック（tsc）、astro check、textlintです。

- `validate-skills.yml`

PRの作成・更新時に、`checklist.yaml`の形式検証、カバー率のチェック、`index.mdx`の変更が`checklist.yaml`に反映されているかのチェックを実行します。

## 毎週のコンテンツチェック

毎週月曜日に以下を実行します。

- `link-check.yml`
- `storybook-check.yml`

リンク切れやsmarthr-uiのコンポーネントに関するデータが取得できているかをチェックします。

## mainへのマージ時に実行するワークフロー

- `generate-skills.yml`

コンポーネントやデザインパターンの`index.mdx`・`checklist.yaml`などが変更されたときに、`plugins/smarthr-design-system/skills/`以下のコンポーネントガイドとデザインパターンのチェックリストを再生成し、差分があればmainへ直接コミットします。

## PRのマージ時に実行するワークフロー

- `pr-digest.yml`

mainにマージされたPRのうち、ガイドラインや基準に関わるもの（`src/content/articles/`の変更を含み、Renovateなどのシステム更新ではないもの）を、Notionの「DS更新ログ」に追加します。共有するかどうかはNotion側で判断します。判定を直したいときは、PRに`digest`（対象にする）か`no-digest`（対象から外す）のラベルを付けます。手動実行では、PR番号を指定して過去のPRで判定を試せます。

## デプロイ関連

Netlifyのビルドを手動でトリガーするワークフローです。

### deploy-to-netlify.yml

ビルド後の`dist`ディレクトリをNetlifyにデプロイします。

### netlify-clear-cache-deploy.yml

Netlify上でのビルドをトリガーします。その際、キャッシュクリア（キャッシュを使わないビルド）を指定します。mainブランチでもPRブランチでもキャッシュクリアできるようになっています。ローカルではビルドできているものが、Netlify上のPRプレビューや本番環境でビルドエラーになる場合などを想定しています。
