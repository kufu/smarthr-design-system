// ia-output-review: FigJam の図（概念モデル・オブジェクトモデル）の構造を読み取る。
// use_figma の code にこのファイルの内容を渡す。読み取りだけで、ファイルには何も書き込まない。
// 使う前に TARGET_ID を、レビューする SECTION（または FRAME）のノード ID に置き換える（例: '123:456'）。
const TARGET_ID = '__TARGET_ID__';

const NOTE_GAP = 60; // 図形の下か右、この距離（px）以内のテキストを図形への注記とみなす
const LEGEND_GAP = 80; // 凡例の候補をまとめる距離（px）
const VIEW_TEXT = /^(コレクション|シングル)/; // ビューの図形は凡例とみなさない
const LEGEND_SECTION = /凡例|legend|このボードについて/i;

const root = await figma.getNodeByIdAsync(TARGET_ID);
if (!root) throw new Error('ノードが見つからない: ' + TARGET_ID);

// use_figma は呼び出しのたびに最初のページから始まるので、対象のあるページに切り替える
let rootPage = root;
while (rootPage && rootPage.type !== 'PAGE') rootPage = rootPage.parent;
if (rootPage && rootPage !== figma.currentPage) await figma.setCurrentPageAsync(rootPage);

const hex = (fills) => {
  if (!fills || fills === figma.mixed || !fills.length) return null;
  const f = fills.find((p) => p.type === 'SOLID' && p.visible !== false);
  if (!f) return null;
  const c = (v) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, '0');
  return '#' + c(f.color.r) + c(f.color.g) + c(f.color.b);
};
const box = (n) => {
  const b = n.absoluteBoundingBox;
  return b ? [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] : null;
};
const dashed = (n) => ('dashPattern' in n && n.dashPattern && n.dashPattern.length ? 1 : 0);

const sections = [];
const shapes = []; // { id, text, fill, dash, sec, box, parentIsTarget }
const frames = []; // { id, name, fill, sec, box, texts }
const connectors = [];
const texts = [];
const unclassified = [];
const dropped = {};

function walk(n, si) {
  const t = n.type;
  if (t === 'SECTION') {
    sections.push([n.id, n.name, si]);
    const i = sections.length - 1;
    for (const c of n.children) walk(c, i);
    return;
  }
  if (t === 'GROUP') {
    for (const c of n.children) walk(c, si);
    return;
  }
  if (t === 'SHAPE_WITH_TEXT') {
    shapes.push({
      id: n.id,
      text: n.text.characters,
      fill: hex(n.fills),
      dash: dashed(n),
      sec: si,
      box: box(n),
      parentIsTarget: n.parent === root,
    });
    return;
  }
  if (t === 'CONNECTOR') {
    connectors.push({
      id: n.id,
      from: n.connectorStart.endpointNodeId || null,
      to: n.connectorEnd.endpointNodeId || null,
      label: n.text ? n.text.characters : '',
      dash: dashed(n),
      caps: [n.connectorStartStrokeCap, n.connectorEndStrokeCap],
    });
    return;
  }
  if (t === 'TEXT') {
    texts.push({ id: n.id, text: n.characters, sec: si, box: box(n) });
    return;
  }
  if (t === 'FRAME' || t === 'INSTANCE' || t === 'COMPONENT') {
    const kids = n
      .findAll((c) => c.type === 'TEXT' || c.type === 'SHAPE_WITH_TEXT')
      .map((c) => ({ b: box(c), s: c.type === 'TEXT' ? c.characters : c.text.characters }))
      .filter((k) => k.s.trim())
      .sort((a, b) => (a.b && b.b ? a.b[1] - b.b[1] || a.b[0] - b.b[0] : 0))
      .map((k) => k.s);
    frames.push({ id: n.id, name: n.name, fill: hex(n.fills), sec: si, box: box(n), texts: kids });
    return;
  }
  if (t === 'STICKY') {
    // 付箋は議論のメモなので読まない（数だけ数える）
    dropped[t] = (dropped[t] || 0) + 1;
    return;
  }
  unclassified.push([n.id, t, n.name, box(n)]);
}
if (root.type === 'SECTION' || root.type === 'GROUP' || root.type === 'FRAME') {
  for (const c of root.children) walk(c, -1);
} else {
  walk(root, -1);
}

// コネクタの端が図形の子孫についているときは、読み取った要素まで親をたどる
const known = new Set([...shapes.map((s) => s.id), ...frames.map((f) => f.id), ...sections.map((s) => s[0])]);
async function resolve(id) {
  let n = id ? await figma.getNodeByIdAsync(id) : null;
  while (n && !known.has(n.id)) n = n.parent;
  return n ? n.id : id;
}
for (const c of connectors) {
  c.from = await resolve(c.from);
  c.to = await resolve(c.to);
}

// 凡例: コネクタにつながっておらず、色があり、対象の直下にあり、近くに集まり、色が互いに異なる図形の集まり
const degree = {};
for (const c of connectors) {
  if (c.from) degree[c.from] = (degree[c.from] || 0) + 1;
  if (c.to) degree[c.to] = (degree[c.to] || 0) + 1;
}
const near = (a, b) =>
  a.box &&
  b.box &&
  a.box[0] - LEGEND_GAP <= b.box[0] + b.box[2] &&
  b.box[0] - LEGEND_GAP <= a.box[0] + a.box[2] &&
  a.box[1] - LEGEND_GAP <= b.box[1] + b.box[3] &&
  b.box[1] - LEGEND_GAP <= a.box[1] + a.box[3];
const isolated = shapes.filter((s) => !degree[s.id] && s.fill && s.parentIsTarget && !VIEW_TEXT.test(s.text));
const clusters = [];
const seen = new Set();
for (const s of isolated) {
  if (seen.has(s.id)) continue;
  const cl = [s];
  seen.add(s.id);
  for (let i = 0; i < cl.length; i++) {
    for (const o of isolated) {
      if (!seen.has(o.id) && near(cl[i], o)) {
        seen.add(o.id);
        cl.push(o);
      }
    }
  }
  clusters.push(cl);
}
let legend = clusters
  .filter((cl) => cl.length >= 2 && new Set(cl.map((s) => s.fill)).size === cl.length)
  .flat()
  .map((s) => [s.id, s.text, s.fill, s.dash]);
let legendSource = legend.length ? 'target' : null;

// 対象の中に凡例が無いときは、同じページにある凡例らしいセクションを探す
if (!legend.length) {
  let page = root.parent;
  while (page && page.type !== 'PAGE') page = page.parent;
  const cand = page ? page.findAll((n) => n.type === 'SECTION' && LEGEND_SECTION.test(n.name) && n.id !== root.id) : [];
  for (const sec of cand) {
    const items = sec.findAll((n) => n.type === 'SHAPE_WITH_TEXT' && hex(n.fills));
    if (items.length >= 2) {
      legend = items.map((n) => [n.id, n.text.characters, hex(n.fills), dashed(n)]);
      legendSource = 'section:' + sec.id + ' ' + sec.name;
      break;
    }
  }
}
const legendIds = new Set(legend.map((l) => l[0]));

// 注記: 図形の下か右、NOTE_GAP 以内にあるテキストは、いちばん近い図形への注記とみなす
const targets = [...shapes.filter((s) => !legendIds.has(s.id)), ...frames];
const notes = {};
const freeTexts = [];
for (const t of texts) {
  if (!t.box) {
    freeTexts.push([t.id, t.text, t.sec]);
    continue;
  }
  let best = null;
  let bestD = Infinity;
  for (const s of targets) {
    if (!s.box) continue;
    const [sx, sy, sw, sh] = s.box;
    const [tx, ty] = t.box;
    const below = ty >= sy + sh && ty - (sy + sh) <= NOTE_GAP && tx >= sx - NOTE_GAP && tx <= sx + sw;
    const right = tx >= sx + sw && tx - (sx + sw) <= NOTE_GAP && ty >= sy - NOTE_GAP && ty <= sy + sh;
    if (!below && !right) continue;
    const d = Math.hypot(tx - sx, ty - sy);
    if (d < bestD) {
      bestD = d;
      best = s.id;
    }
  }
  if (best) (notes[best] = notes[best] || []).push(t.text);
  else freeTexts.push([t.id, t.text, t.sec]);
}

const fillCount = {};
for (const s of shapes) if (!legendIds.has(s.id)) fillCount[s.fill || 'none'] = (fillCount[s.fill || 'none'] || 0) + 1;

const out = {
  target: [root.id, root.type, root.name],
  schema: {
    sections: '[id, name, 親セクションの index（-1 は対象直下）]',
    legend: '[id, text, fill, 点線なら1]',
    shapes: '[id, text（改行は図形の中の改行）, fill, 点線なら1, セクションの index, [x,y,w,h], 注記]',
    frames: '[id, name, fill, セクションの index, [x,y,w,h], 中のテキスト（上から順）, 注記]',
    connectors: '[id, from, to, ラベル, 点線なら1, [始点の端, 終点の端]]',
    freeTexts: '[id, text, セクションの index]（どの図形にも付かないテキスト）',
    unclassified: '[id, type, name, [x,y,w,h]]（読み取れない要素）',
  },
  legendSource,
  legend,
  sections,
  shapes: shapes.filter((s) => !legendIds.has(s.id)).map((s) => [s.id, s.text, s.fill, s.dash, s.sec, s.box, notes[s.id] || []]),
  frames: frames.map((f) => [f.id, f.name, f.fill, f.sec, f.box, f.texts, notes[f.id] || []]),
  connectors: connectors.map((c) => [c.id, c.from, c.to, c.label, c.dash, c.caps]),
  freeTexts,
  unclassified,
  summary: {
    shapes: shapes.filter((s) => !legendIds.has(s.id)).length,
    frames: frames.length,
    connectors: connectors.length,
    dashedConnectors: connectors.filter((c) => c.dash).length,
    danglingConnectors: connectors.filter((c) => !c.from || !c.to).length,
    fills: fillCount,
    notesAttached: Object.values(notes).reduce((a, v) => a + v.length, 0),
    freeTexts: freeTexts.length,
    unclassified: unclassified.length,
    skipped: dropped,
  },
};
return out;
