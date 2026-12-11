import { type ReactNode, useEffect, useRef, useState } from 'react';
import { Cluster, Text } from 'smarthr-ui';

export type ComponentPreviewProps = {
  background?: keyof typeof backgroundColors;
  canvas?: number;
  children: ReactNode;
};

const backgroundColors = {
  WHITE: {
    color: '#fff',
    image: undefined,
  },
  BACKGROUND: {
    color: '#f8f7f6',
    image: undefined,
  },
  DOT: {
    color: 'rgba(3,3,2,0.5)',
    image: 'radial-gradient(#23221e 1px, transparent 0)',
  },
} as const;

export default function ComponentPreview({ background = 'WHITE', canvas, children }: ComponentPreviewProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!canvas) {
      return;
    }
    const element = ref.current;
    if (!element) {
      return;
    }
    const updateScale = () => {
      const { width } = element.getBoundingClientRect();
      // 閉じた details の中などで幅が 0 のときは、表示されてから計算する
      if (width > 0) {
        setScale(width / canvas);
      }
    };
    updateScale();
    // 幅が変わったとき（details を開いたとき、ウィンドウの幅を変えたときなど）に計算し直す
    const resizeObserver = new ResizeObserver(updateScale);
    resizeObserver.observe(element);
    return () => resizeObserver.disconnect();
  }, [canvas]);

  return (
    <div
      style={{
        padding: '1.5rem',
        marginBlockStart: '0.5em',
        border: background === 'WHITE' ? '1px solid #d6d3d0' : undefined,
        backgroundColor: backgroundColors[background].color ?? undefined,
        backgroundImage: backgroundColors[background].image,
        backgroundSize: '16px 16px',
        fontFamily: 'system-ui, sans-serif',
        // @ts-expect-error CSSObjectの型定義にCSS Variablesがないため
        '--scale': scale,
      }}
    >
      <div style={{ width: '100%', height: 'fit-content' }} ref={ref}>
        <div
          style={{
            width: canvas && `${canvas}px`,
            zoom: canvas && 'var(--scale)',
            transformOrigin: 'top left',
          }}
        >
          <Text size="M" leading="NORMAL" as="div">
            <Cluster gap={1} align="center">
              {children}
            </Cluster>
          </Text>
        </div>
      </div>
    </div>
  );
}
