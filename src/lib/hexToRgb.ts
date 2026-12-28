/**
 * `#rrggbb`（または `#rgb`）を `rgb(r,g,b)` に変換する
 * `rgba(...)` など16進数表記でない値は変換できないため null を返す
 */
export const hexToRgb = (value: string): string | null => {
  if (!value.startsWith('#')) return null;

  let hex = value.slice(1);
  if (hex.length === 3) {
    hex = `${hex[0]}${hex[0]}${hex[1]}${hex[1]}${hex[2]}${hex[2]}`;
  }

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  return `rgb(${r},${g},${b})`;
};
