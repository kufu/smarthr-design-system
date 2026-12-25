<!-- このファイルは scripts/generate-skills が smarthr-ui の Tailwind CSS の preset と src/content/articles/products/design-tokens/ のトークンページから生成しています。直接編集しないでください。 -->

# Tailwind CSS のクラス名とトークン

smarthr-ui（v104.0.0）の Tailwind CSS の preset にあるクラス名と、トークンページのトークン名の対応表。クラス名には `shr-` の接頭辞が付く。

- コードの中のクラス名から、どのトークンにあたるかを調べるときに使う。トークンの用途や使い分けは、対応するトークンページ（`tokens/<token>.mdx`）で確認すること。
- 「トークンページにない」ものも、smarthr-ui の preset に定義されたクラスであり、デザインシステムの外の値ではない。マウスオーバー時の色（`-darken`）などがこれにあたる。トークンにないことだけを理由に指摘しない。
- preset にない値（`shr-bg-[#f00]` のような任意の値や、Tailwind 標準のクラス）は、この表には載っていない。

## 背景色（`tokens/color.mdx`）

`shr-bg-*` のクラス。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-bg-black` | #23221e | `BLACK` | トークンページの値は #030302 |
| `shr-bg-white` | #fff | `WHITE` |  |
| `shr-bg-white-darken` | #f2f2f2 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `WHITE`） |
| `shr-bg-background` | #f8f7f6 | `BACKGROUND` |  |
| `shr-bg-border` | #d6d3d0 | `BORDER` |  |
| `shr-bg-brand` | #00c4cc | — | トークンページにない名前。値が同じトークン：`CHART_COLOR_1`・`SINGLE_CHART_COLOR_2`・`SMARTHR_BLUE` |
| `shr-bg-column` | #f8f7f6 | `COLUMN` |  |
| `shr-bg-column-darken` | #edeae8 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `COLUMN`） |
| `shr-bg-base-grey` | #f5f4f3 | — | トークンページにない名前。値が同じトークン：`GREY_6` |
| `shr-bg-over-background` | #f2f1f0 | `OVER_BACKGROUND` |  |
| `shr-bg-head` | #edebe8 | `HEAD` |  |
| `shr-bg-head-darken` | #e2dfda | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `HEAD`） |
| `shr-bg-action-background` | #d6d3d0 | `ACTION_BACKGROUND` |  |
| `shr-bg-main` | #0077c7 | `MAIN` |  |
| `shr-bg-main-darken` | #0068ae | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `MAIN`） |
| `shr-bg-danger` | #e01e5a | `DANGER` |  |
| `shr-bg-danger-darken` | #ca1b51 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `DANGER`） |
| `shr-bg-warning-yellow` | #ffcc17 | `WARNING_YELLOW` |  |
| `shr-bg-warning-yellow-darken` | #fcc500 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `WARNING_YELLOW`） |
| `shr-bg-overlay` | rgba(3,3,2,0.15) | `OVERLAY` |  |
| `shr-bg-scrim` | rgba(3,3,2,0.5) | `SCRIM` |  |
| `shr-bg-green` | #0f7f85 | — | トークンページにない名前。値が同じトークン：`GREEN_100` |
| `shr-bg-grey-9` | #edebe8 | `GREY_9` |  |
| `shr-bg-grey-9-darken` | #e2dfda | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `GREY_9`） |
| `shr-bg-transparent` | transparent | `TRANSPARENT` | トークンページの値は rgba(255,255,255,0) |

## 文字色（`tokens/color.mdx`）

`shr-text-*` のクラス。`shr-text-left` などの文字揃えや、文字の大きさのクラスは含まない。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-text-main` | #0077c7 | `MAIN` |  |
| `shr-text-black` | #23221e | `TEXT_BLACK` |  |
| `shr-text-white` | #fff | `TEXT_WHITE` |  |
| `shr-text-white-darken` | #f2f2f2 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `TEXT_WHITE`） |
| `shr-text-disabled` | #c1bdb7 | `TEXT_DISABLED` |  |
| `shr-text-link` | #0071c1 | `TEXT_LINK` |  |
| `shr-text-link-darken` | #005ea1 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `TEXT_LINK`） |
| `shr-text-grey` | #706d65 | `TEXT_GREY` |  |
| `shr-text-danger` | #e01e5a | `DANGER` |  |
| `shr-text-green` | #0f7f85 | — | トークンページにない名前。値が同じトークン：`GREEN_100` |
| `shr-text-transparent` | transparent | `TRANSPARENT` | トークンページの値は rgba(255,255,255,0) |

## 線の色（`tokens/color.mdx`）

`shr-border-*` の色のクラスのうち、線の色の専用のもの。`shr-border`（`default`）が `BORDER` にあたる。「そのほかの色」の色も `shr-border-*` で使える。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-border-default` | #d6d3d0 | `BORDER` |  |
| `shr-border-darken` | #cac6c2 | — | トークンページにない |
| `shr-border-high-contrast` | #23221e | — | トークンページにない名前。値が同じトークン：`TEXT_BLACK`・`GREY_100` |
| `shr-border-link` | #0071c1 | — | トークンページにない名前。値が同じトークン：`TEXT_LINK`・`BLUE_101` |
| `shr-border-orange` | #f56121 | — | トークンページにない名前。値が同じトークン：`ORANGE_100` |
| `shr-border-green` | #0f7f85 | — | トークンページにない名前。値が同じトークン：`GREEN_100` |

## そのほかの色（`tokens/color.mdx`）

`shr-border-*`・`shr-fill-*`・`shr-stroke-*` などで使う色（`*` の部分にクラスの種類が入る）。プリミティブトークン（`GREY_5` など）にあたるものが多い。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-*-black` | #23221e | `BLACK` | トークンページの値は #030302 |
| `shr-*-white` | #fff | `WHITE` |  |
| `shr-*-white-darken` | #f2f2f2 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `WHITE`） |
| `shr-*-main` | #0077c7 | `MAIN` |  |
| `shr-*-main-darken` | #0068ae | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `MAIN`） |
| `shr-*-link` | #0071c1 | `TEXT_LINK` |  |
| `shr-*-brand` | #00c4cc | — | トークンページにない名前。値が同じトークン：`CHART_COLOR_1`・`SINGLE_CHART_COLOR_2`・`SMARTHR_BLUE` |
| `shr-*-outline` | #0077c7 | — | トークンページにない名前。値が同じトークン：`MAIN`・`BLUE_100` |
| `shr-*-danger` | #e01e5a | `DANGER` |  |
| `shr-*-danger-darken` | #ca1b51 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `DANGER`） |
| `shr-*-warning-yellow` | #ffcc17 | `WARNING_YELLOW` |  |
| `shr-*-warning-yellow-darken` | #fcc500 | — | マウスオーバー時などに使う濃い色。トークンページにはない（元の色は `WARNING_YELLOW`） |
| `shr-*-green` | #0f7f85 | — | トークンページにない名前。値が同じトークン：`GREEN_100` |
| `shr-*-orange` | #f56121 | — | トークンページにない名前。値が同じトークン：`ORANGE_100` |
| `shr-*-grey-5` | #f8f7f6 | `GREY_5` |  |
| `shr-*-grey-6` | #f5f4f3 | `GREY_6` |  |
| `shr-*-grey-7` | #f2f1f0 | `GREY_7` |  |
| `shr-*-grey-9` | #edebe8 | `GREY_9` |  |
| `shr-*-grey-20` | #d6d3d0 | `GREY_20` |  |
| `shr-*-grey-30` | #c1bdb7 | `GREY_30` |  |
| `shr-*-grey-65` | #706d65 | `GREY_65` |  |
| `shr-*-grey-100` | #23221e | `GREY_100` |  |
| `shr-*-grey` | #706d65 | `TEXT_GREY` |  |
| `shr-*-transparency-15` | rgba(3,3,2,0.15) | `TRANSPARENCY_15` |  |
| `shr-*-transparency-30` | rgba(3,3,2,0.3) | `TRANSPARENCY_30` |  |
| `shr-*-transparency-50` | rgba(3,3,2,0.5) | `TRANSPARENCY_50` |  |
| `shr-*-transparent` | transparent | `TRANSPARENT` | トークンページの値は rgba(255,255,255,0) |

## 余白（`tokens/spacing.mdx`）

`shr-p-1`・`shr-mt-1.5`・`shr-gap-0.5`・`shr-top-1`・`shr-min-h-1` など、余白や位置・大きさを指定するクラスの数字（`*` の部分にクラスの種類が入る）。負の値（`shr-mt--1` など）も同じ数字の分だけある。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-*-0` | 0 | `0` |  |
| `shr-*-1` | 16px | `1` |  |
| `shr-*-2` | 32px | `2` |  |
| `shr-*-3` | 48px | `3` |  |
| `shr-*-4` | 64px | `4` |  |
| `shr-*-8` | 128px | — | トークンページにない |
| `shr-*-0.25` | 4px | `0.25` |  |
| `shr-*-0.5` | 8px | `0.5` |  |
| `shr-*-0.75` | 12px | `0.75` |  |
| `shr-*-1.25` | 20px | `1.25` |  |
| `shr-*-1.5` | 24px | `1.5` |  |
| `shr-*-2.5` | 40px | `2.5` |  |
| `shr-*-3.5` | 56px | — | トークンページにない |

## 影（`tokens/shadow.mdx`）

`shr-shadow-*` のクラス。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-shadow-layer-0` | none | `LAYER0` |  |
| `shr-shadow-layer-1` | 0 1px 2px 0 rgba(3,3,2,0.3) | `LAYER1` |  |
| `shr-shadow-layer-2` | 0 2px 4px 1px rgba(3,3,2,0.3) | `LAYER2` |  |
| `shr-shadow-layer-3` | 0 4px 8px 2px rgba(3,3,2,0.3) | `LAYER3` |  |
| `shr-shadow-layer-4` | 0 8px 16px 4px rgba(3,3,2,0.3) | `LAYER4` |  |
| `shr-shadow-outline` | 0 0 0 2px white, 0 0 0 4px #0077c7 | — | トークンページにない |
| `shr-shadow-underline` | 0 1px 0 0 | — | トークンページにない |
| `shr-shadow-input-hover` | 0 0 0 2px rgba(0,119,199,0.22) | — | トークンページにない |

## 角丸（`tokens/radius.mdx`）

`shr-rounded-*` のクラス。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-rounded-s` | 4px | `s` |  |
| `shr-rounded-m` | 6px | `m` |  |
| `shr-rounded-l` | 8px | `l` |  |
| `shr-rounded-full` | 9999px | `full` | トークンページの値は 10000px |

## レイヤー順序（z-index）（`tokens/z-index.mdx`）

`shr-z-*` のクラス。`shr-z-1` などの扱いは SKILL.md の「レイヤー順序（z-index）のトークンが対象にする範囲」を参照。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-z-0` | 0 | — | トークンページにない名前。値が同じトークン：`DEFAULT` |
| `shr-z-1` | 1 | — | トークンページにない |
| `shr-z-auto` | auto | `AUTO` |  |
| `shr-z-fixed-menu` | 100 | `FIXED_MENU` |  |
| `shr-z-overlap-base` | 10000 | `OVERLAP_BASE` |  |
| `shr-z-overlap` | 10500 | `OVERLAP` |  |

## 文字の大きさ（`tokens/typography.mdx`）

`shr-text-*` の大きさのクラス。Tailwind の名前（`sm`・`base` など）とトークン名（`S`・`M` など）が違う。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-text-2xs` | 0.667rem | `XXS` |  |
| `shr-text-xs` | 0.75rem | `XS` |  |
| `shr-text-sm` | 0.857rem | `S` |  |
| `shr-text-base` | 1rem | `M` |  |
| `shr-text-lg` | 1.2rem | `L` |  |
| `shr-text-xl` | 1.5rem | `XL` |  |
| `shr-text-2xl` | 2rem | `XXL` |  |

## 行送り（`tokens/leading.mdx`）

`shr-leading-*` のクラス。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-leading-none` | 1 | `NONE` |  |
| `shr-leading-tight` | 1.25 | `TIGHT` |  |
| `shr-leading-normal` | 1.5 | `NORMAL` |  |
| `shr-leading-loose` | 1.75 | `LOOSE` |  |

## 幅（`tokens/width.mdx`）

`shr-w-col*` のクラス。`shr-basis-col*` も同じ値を持つ。Tailwind 標準の `shr-w-full` などは含まない。

| クラス名 | 値 | トークン | 備考 |
| --- | --- | --- | --- |
| `shr-w-col1` | 120px | `col1` |  |
| `shr-w-col2` | 272px | `col2` |  |
| `shr-w-col3` | 424px | `col3` |  |
| `shr-w-col4` | 576px | `col4` |  |
| `shr-w-col5` | 728px | `col5` |  |
| `shr-w-col6` | 880px | `col6` |  |
| `shr-w-col7` | 1032px | `col7` |  |
| `shr-w-col8` | 1184px | `col8` |  |
| `shr-w-col9` | 1336px | `col9` |  |
| `shr-w-col10` | 1488px | `col10` |  |
| `shr-w-col11` | 1640px | `col11` |  |
| `shr-w-col12` | 1792px | `col12` |  |
