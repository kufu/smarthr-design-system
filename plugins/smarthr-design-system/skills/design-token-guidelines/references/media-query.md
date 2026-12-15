<!-- このファイルは scripts/generate-skills が src/content/articles/products/design-tokens/media-query/index.mdx のトークンをもとに、ほかのページから集めて生成しています。直接編集しないでください。 -->

# メディアクエリ：ほかのページにある基準

> ℹ️ ここにあるのは、このトークンにかかわる基準のうち、コンポーネントやデザインパターンのページに書かれているものです。各ページから `scripts/generate-skills` が自動で集めています。どれも SmartHR Design System の基準であり、守らなければならない規則ではありません。`[must]` は基本的に合わせる基準、`[should]` は状況に応じて判断する推奨、`[avoid]` は避けることを推奨する使い方です。合わせない場合は、理由を明示してください。

## モバイルレイアウト

出典：https://smarthr.design/products/design-patterns/mobile-friendly-layout/

### モバイルレイアウトの定義

[メディアクエリのセマンティックトークン](https://smarthr.design/products/design-tokens/media-query/#h2-0)のうち `SCREEN_SMALL` に一致する環境である場合、その環境はモバイルと判定しモバイルレイアウトの適用対象とします。

## UpwardLink

出典：https://smarthr.design/products/components/text-link/upward-link/

### レイアウト > インデント > 例外2. モバイルでの表示

モバイルなど画面幅が狭い場合は、`indent`を無効にします。
（参考：[メディアクエリ](https://smarthr.design/products/design-tokens/media-query/)）
