import { themes } from 'prism-react-renderer';
// eslint-disable-next-line no-restricted-imports
import React, { useContext, useEffect, useId, useLayoutEffect, useRef } from 'react';
import Frame, { FrameContextConsumer } from 'react-frame-component';
import { LiveContext, LiveEditor, LiveError, LivePreview, LiveProvider } from 'react-live';
import { CssBaseLine } from 'smarthr-normalize-css';
import styled, { StyleSheetManager, ThemeProvider, css } from 'styled-components';
import * as ui from 'virtual:smarthr-ui-scope';

import { CSS_COLOR } from '@/constants/style';

import ComponentPreview from '../ComponentPreview/ComponentPreview';

import CopyButton from './CopyButton';
import styles from './LiveContainer.module.scss';
import previewUtilitiesUrl from './previewUtilities.css?url';
import sharedStyles from './shared.module.scss';

import type { LiveContainerInternalProps } from './types';

type Props = LiveContainerInternalProps;

const smarthrTheme = ui.createTheme();

const transformCode = (snippet: string) =>
  // Storybookでも利用するため、コード内に`import`・`export`が記述されているが、ここではエラーになるので削除する。
  snippet.replace(/^import\s.*\sfrom\s.*$/gm, '').replace(/^export\s/gm, '');

// smarthr-ui の AppHeader は、画面幅に関係なくモバイル用のメニューを描画しており、そのメニューはマウント時に
// `setTimeout(() => window.scrollTo(0, scrollPosition), 0)` を実行する（scrollPosition の初期値は 0）。
// コード例は iframe 内に描画しているが、スクリプトは親ページで実行されるため、この `window` は親ページを指す。
// そのままだと、見出しへのリンク（`#h3-6` など）で開いたページが、コード例の描画時に先頭までスクロールしてしまう。
// そこで、プレビューを描画してから、描画時に予約された処理が実行されるまでの間だけ、親ページの window.scrollTo を無効にする。
let scrollSuppressionCount = 0;
let originalScrollTo: typeof window.scrollTo | null = null;

const suppressParentScroll = () => {
  if (scrollSuppressionCount === 0) {
    originalScrollTo = window.scrollTo;
    window.scrollTo = () => {};
  }
  scrollSuppressionCount += 1;

  let released = false;
  return () => {
    if (released) {
      return;
    }
    released = true;
    scrollSuppressionCount -= 1;
    if (scrollSuppressionCount === 0 && originalScrollTo) {
      window.scrollTo = originalScrollTo;
      originalScrollTo = null;
    }
  };
};

/**
 * プレビューの描画に伴って親ページがスクロールしないようにする。
 * LivePreview の後に置くことで、プレビュー内のコンポーネントの effect（setTimeout の予約）が先に実行され、
 * ここで予約する解除処理はその後に実行される。
 */
const PreserveParentScroll = () => {
  const { element } = useContext(LiveContext);
  const releaseRef = useRef<(() => void) | null>(null);

  // コンポーネントの effect より前に無効にするため、layout effect で差し替える
  useLayoutEffect(() => {
    const release = suppressParentScroll();
    releaseRef.current = release;
    return () => {
      setTimeout(release, 0);
    };
  }, [element]);

  // コンポーネントの effect で予約された setTimeout の後に元に戻す
  useEffect(() => {
    const release = releaseRef.current;
    if (release) {
      setTimeout(release, 0);
    }
  }, [element]);

  return null;
};

export default function LiveContainer({ code, language, scope, noIframe, withStyled, background, canvas, hideCode }: Props) {
  const id = useId();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);

  // iframe内のResizeObserverを設定
  useEffect(() => {
    const iframe = iframeRef.current;

    if (!iframe) {
      return;
    }

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    // iframe の内容が完全にロードされるまで待つ
    const setupResizeObserver = () => {
      const innerWindow = iframe.contentWindow;

      if (!innerWindow?.document?.body) {
        // body がまだ存在しない場合は、少し待ってから再試行
        timeoutId = setTimeout(setupResizeObserver, 50);
        return;
      }

      // ResizeObserverでbody要素のサイズ変化を監視
      resizeObserverRef.current = new ResizeObserver(() => {
        const height = innerWindow.document.body.scrollHeight;
        if (height <= 0) {
          return;
        }

        // state を使わず、直接 iframe の高さを更新（再レンダリングを避ける）
        if (iframe && iframe.style) {
          iframe.style.height = `${height + 8}px`;
        }
      });

      // body要素を監視対象に追加
      resizeObserverRef.current.observe(innerWindow.document.body);

      // 初期高さの計算
      const initialHeight = innerWindow.document.body.scrollHeight;
      if (initialHeight > 0) {
        if (iframe && iframe.style) {
          iframe.style.height = `${initialHeight + 8}px`;
        }
      }
    };

    // iframe の内容がレンダリングされるのを待つ
    timeoutId = setTimeout(setupResizeObserver, 50);

    // クリーンアップ
    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
      resizeObserverRef.current?.disconnect();
      resizeObserverRef.current = null;
    };
  }, []); // 一度だけ設定（ResizeObserverは自動的にサイズ変化を検知し続ける）

  return (
    <ThemeProvider theme={smarthrTheme}>
      {/* smarthr-ui のコンポーネントは Provider の存在を前提にしているものがあり、外側では例外になる。
          - EnvironmentProvider: Container・UpwardLink などが内部で useEnvironment を使う。
            environment を渡さない場合はメディアクエリから mobile を自動判定する。
          - IntlProvider: SegmentedControl などが内部でローカライズを使う。
          いずれもコード例側で同じ Provider を使っている場合は、入れ子の内側が優先される。 */}
      <ui.IntlProvider locale="ja">
        <ui.EnvironmentProvider>
          <LiveProvider
            code={code}
            language={language}
            scope={{ ...React, ...ui, ...scope, styled, css }}
            theme={{
              ...themes.vsDark,
              plain: {
                color: CSS_COLOR.LIGHT_GREY_3,
                backgroundColor: CSS_COLOR.TEXT_BLACK,
              },
            }}
            noInline={withStyled}
            transformCode={transformCode}
            enableTypeScript
          >
            {/* smarthr-ui側が対応したらnoIframeの条件分岐は削除し、iframeのdocument.bodyをLiveEditorに渡してportalにする予定です。 */}
            {!noIframe ? (
              <Frame
                ref={iframeRef}
                width="100%"
                height="600px"
                style={{ border: 'none', overflow: 'hidden', display: 'block' }}
                referrerPolicy="same-origin"
                head={
                  <>
                    <link href={previewUtilitiesUrl} rel="stylesheet" />
                    {/* smarthr-ui のクラスの並び順を優先するため、smarthr-ui.css を後に読み込む */}
                    <link href="/smarthr-ui.css" rel="stylesheet" />
                  </>
                }
              >
                <FrameContextConsumer>
                  {({ document }) => (
                    <StyleSheetManager target={document?.head}>
                      <ComponentPreview background={background} canvas={canvas}>
                        <CssBaseLine />
                        <LivePreview Component={React.Fragment} />
                        <PreserveParentScroll />
                      </ComponentPreview>
                    </StyleSheetManager>
                  )}
                </FrameContextConsumer>
              </Frame>
            ) : (
              <ComponentPreview background={background} canvas={canvas}>
                <LivePreview Component={React.Fragment} />
              </ComponentPreview>
            )}
            <div
              style={{
                backgroundColor: '#f8f7f6',
                display: hideCode ? 'flex' : 'none',
                justifyContent: 'flex-end',
                width: '100%',
              }}
            >
              <ui.DisclosureTrigger targetId={id}>
                {({ expanded }) => (
                  <ui.Button variant="tertiary" size="S">
                    {expanded ? 'コードを折りたたむ' : 'コードを表示'}
                  </ui.Button>
                )}
              </ui.DisclosureTrigger>
            </div>
            <ui.DisclosureContent id={id} isOpen={hideCode === true ? undefined : true}>
              <div className={styles.codeWrapper}>
                <div className={styles.liveEditorContainer}>
                  <div>
                    <div className={sharedStyles.preContainer}>
                      <CopyButton text={code || ''} />
                      {/* @ts-expect-error -- LiveEditorの型定義が正しくないようなので、エラーを無視。 https://github.com/FormidableLabs/react-live/pull/234 */}
                      <LiveEditor padding={0} tabMode="focus" />
                    </div>
                  </div>
                </div>
              </div>
              <LiveError />
            </ui.DisclosureContent>
          </LiveProvider>
        </ui.EnvironmentProvider>
      </ui.IntlProvider>
    </ThemeProvider>
  );
}
