// ia-output-review: FigJam の図（概念モデル・オブジェクトモデル）の構造を読み取る。
// use_figma の code にこのファイルの内容を渡す。読み取りだけで、ファイルには何も書き込まない。
// 結果の mermaid が書き写し（references/mermaid-format.md の決まり）、checks が確認の項目。
// 使う前に TARGET_ID を、レビューする SECTION（または FRAME）のノード ID に置き換える（例: '123:456'）。
const TARGET_ID = '__TARGET_ID__';

const NOTE_GAP = 60; // 図形の下か右、この距離（px）以内のテキストを図形への注記とみなす
const LEGEND_GAP = 80; // 凡例の候補をまとめる距離（px）
const VIEW_TEXT = /^(コレクション|シングル)/; // ビューの図形は凡例とみなさない
const LEGEND_SECTION = /凡例|legend|このボードについて/i;
// 改行（Figma の Shift+Enter の改行 U+2028 を含む）。use_figma に渡すときにエスケープが文字に変わらないよう、文字コードから作る
const LS = String.fromCharCode(0x2028);
const LINE_BREAK = new RegExp('[\\n' + LS + ']');
const LINE_BREAK_ALL = new RegExp('[\\n' + LS + ']', 'g');
const LINE_BREAK_SPACED = new RegExp('\\s*[\\n' + LS + ']\\s*', 'g');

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
const frames = []; // { id, name, fill, sec, box, parts（枠ごとの行） }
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
    // 両端が対象そのものにつながった線は、描きかけの残りで図の関係ではないので読まない
    if (n.connectorStart.endpointNodeId === root.id && n.connectorEnd.endpointNodeId === root.id) {
      dropped[t] = (dropped[t] || 0) + 1;
      return;
    }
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
    const textsOf = (x) =>
      (x.type === 'TEXT' || x.type === 'SHAPE_WITH_TEXT'
        ? [x]
        : 'findAll' in x
          ? x.findAll((c) => c.type === 'TEXT' || c.type === 'SHAPE_WITH_TEXT')
          : []
      )
        .map((c) => ({ b: box(c), s: c.type === 'TEXT' ? c.characters : c.text.characters }))
        .filter((k) => k.s.trim())
        .sort((a, b) => (a.b && b.b ? a.b[1] - b.b[1] || a.b[0] - b.b[0] : 0))
        .map((k) => k.s);
    // 枠: カードの直下の子。ふつうは「オブジェクト名」「プロパティ」「アクション」の 3 つで、
    // 中身が空の枠（全角スペースだけ など）も枠として数える。各枠の文字は行に分け、空行は落とす
    const parts = ('children' in n ? n.children : [])
      .map((c) => ({
        b: box(c),
        lines: textsOf(c)
          .flatMap((s) => s.split(LINE_BREAK))
          .map((l) => l.trim())
          .filter(Boolean),
      }))
      .sort((a, b) => (a.b && b.b ? a.b[1] - b.b[1] : 0))
      .map((c) => c.lines);
    frames.push({ id: n.id, name: n.name, fill: hex(n.fills), sec: si, box: box(n), parts });
    return;
  }
  if (t === 'STICKY' || t === 'STAMP') {
    // 付箋は議論のメモ、スタンプはリアクションなので読まない（数だけ数える）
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

// 書き写し: references/mermaid-format.md の決まりで Mermaid にする。描かれたとおりに書き、補わない。
// 推測しないと書けないところは checks（確認の項目）に入れる
const checks = [];
const mid = (id) => 'n' + String(id).replace(/[^0-9A-Za-z]/g, '_');
const q = (s) => String(s).replace(/"/g, '#quot;');
// classDiagram では、メンバーと矢印のラベルの中の「:」を書けないので、Mermaid の文字コード #58; にする
const cq = (s) => String(s).replace(/:/g, '#58;');
const one = (s) => String(s).replace(LINE_BREAK_SPACED, ' ');
const shapeList = shapes.filter((s) => !legendIds.has(s.id));
const shapeIds = new Set(shapeList.map((s) => s.id));
const frameIds = new Set(frames.map((f) => f.id));
const secIds = new Set(sections.map((s) => s[0]));
const nameOf = (id) => {
  const s = shapeList.find((x) => x.id === id);
  if (s) return '「' + one(s.text) + '」';
  const f = frames.find((x) => x.id === id);
  if (f) return '「' + one((f.parts[0] && f.parts[0][0]) || f.name) + '」';
  const sec = sections.find((x) => x[0] === id);
  return sec ? 'セクション「' + sec[1] + '」' : id;
};
const legendClass = {};
legend.forEach((l, i) => {
  if (l[2] && !legendClass[l[2]]) legendClass[l[2]] = 'L' + (i + 1);
});
const unknownFills = {};
for (const s of shapeList) {
  if (s.fill && !legendClass[s.fill]) unknownFills[s.fill] = (unknownFills[s.fill] || 0) + 1;
}
if (shapeList.length && !legend.length) checks.push('凡例が見つからない。色の意味を確かめる');
for (const [fill, n] of Object.entries(unknownFills)) {
  if (legend.length) checks.push('凡例に無い色 ' + fill + '（図形 ' + n + ' 個）の意味');
}
// 点線の図形があるのに、凡例に点線の項目が無いときは、点線の意味が分からない
const dashedShapes = shapeList.filter((s) => s.dash).length;
if (dashedShapes && !legend.some((l) => l[3])) checks.push('凡例に無い点線の図形（図形 ' + dashedShapes + ' 個）の意味');
for (const c of connectors) {
  if (!c.from || !c.to) checks.push('端がつながっていない矢印（' + c.id + '）: ' + nameOf(c.from || c.to) + ' から / へ');
}
for (const u of unclassified) checks.push('読み取れない要素（' + u[0] + '）: ' + u[1] + ' ' + u[2]);

const arrow = (c, dotted, solidHead, dottedHead) => {
  const [s, e] = c.caps.map((x) => x && x !== 'NONE');
  const h = dotted ? dottedHead : solidHead;
  return s && e ? h.both : e ? h.end : s ? h.start : h.none;
};
const comments = (ids) => {
  const out = [];
  for (const id of ids) for (const t of notes[id] || []) out.push('  %% 注記 ' + mid(id) + ': ' + one(t));
  return out;
};

let conceptual = null;
if (shapeList.length) {
  const L = ['flowchart LR'];
  legend.forEach((l) => {
    if (legendClass[l[2]] && !L.some((x) => x.includes('classDef ' + legendClass[l[2]] + ' '))) {
      L.push('  %% 凡例 ' + legendClass[l[2]] + ' = ' + one(l[1]) + '（' + l[2] + '）');
      L.push('  classDef ' + legendClass[l[2]] + ' fill:' + l[2]);
    }
  });
  Object.keys(unknownFills).forEach((fill, i) => {
    legendClass[fill] = 'X' + (i + 1);
    L.push('  %% 凡例に無い色 X' + (i + 1) + '（' + fill + '）');
    L.push('  classDef X' + (i + 1) + ' fill:' + fill);
  });
  const node = (s, ind) => {
    // 文字の無い図形は Mermaid に空の文字列で書けないので、空白 1 つにしてコメントを添える
    const label = s.text.trim() ? q(s.text).replace(LINE_BREAK_ALL, '<br>') : ' ';
    if (!s.text.trim()) L.push(ind + '%% 文字の無い図形 ' + mid(s.id));
    L.push(ind + mid(s.id) + '["' + label + '"]' + (s.fill ? ':::' + legendClass[s.fill] : ''));
    if (s.dash) L.push(ind + 'style ' + mid(s.id) + ' stroke-dasharray: 4 4');
  };
  const usedSecs = new Set();
  const markSec = (i) => {
    while (i >= 0 && !usedSecs.has(i)) {
      usedSecs.add(i);
      i = sections[i][2];
    }
  };
  shapeList.forEach((s) => markSec(s.sec));
  connectors.forEach((c) => [c.from, c.to].forEach((id) => secIds.has(id) && markSec(sections.findIndex((x) => x[0] === id))));
  const emit = (parent, ind) => {
    shapeList.filter((s) => s.sec === parent).forEach((s) => node(s, ind));
    sections.forEach((sec, i) => {
      if (sec[2] !== parent || !usedSecs.has(i)) return;
      L.push(ind + 'subgraph ' + mid(sec[0]) + '["' + q(sec[1]) + '"]');
      emit(i, ind + '  ');
      L.push(ind + 'end');
    });
  };
  emit(-1, '  ');
  for (const c of connectors) {
    const ok = (id) => shapeIds.has(id) || secIds.has(id);
    if (!c.from || !c.to || !ok(c.from) || !ok(c.to)) continue;
    const a = arrow(
      c,
      c.dash,
      { both: '<-->', end: '-->', start: '<--', none: '---' },
      { both: '<-.->', end: '-.->', start: '<-.-', none: '-.-' },
    );
    const [f, t] = a === '<--' || a === '<-.-' ? [c.to, c.from] : [c.from, c.to];
    const a2 = a === '<--' ? '-->' : a === '<-.-' ? '-.->' : a;
    L.push('  %% 矢印 ' + c.id);
    L.push('  ' + mid(f) + ' ' + a2 + (c.label ? '|"' + q(one(c.label)) + '"|' : '') + ' ' + mid(t));
  }
  L.push(...comments(shapeList.map((s) => s.id)));
  conceptual = L.join('\n');
}

let object = null;
if (frames.length) {
  const L = ['classDiagram'];
  for (const f of frames) {
    const [head, props, acts, ...rest] = f.parts;
    const name = head && head.length ? head.join(' ') : f.name;
    L.push('  class ' + mid(f.id) + '["' + q(name) + '"]');
    // 「※」で始まる行は枠の中の注記として、プロパティやアクションにしない
    const foot = [...(props || []), ...(acts || [])].filter((l) => l.startsWith('※'));
    for (const p of props || []) if (!p.startsWith('※')) L.push('  ' + mid(f.id) + ' : ' + cq(p));
    for (const a of acts || []) if (!a.startsWith('※')) L.push('  ' + mid(f.id) + ' : ' + cq(a) + '()');
    for (const t of foot) L.push('  %% 注記 ' + mid(f.id) + ': ' + t);
    if (f.parts.length !== 3) {
      checks.push('枠の分け方が分からないカード ' + nameOf(f.id) + '（' + f.id + '）: 枠が ' + f.parts.length + ' つ');
      if (rest.length) L.push('  %% 4 つめ以降の枠 ' + mid(f.id) + ': ' + rest.map((r) => r.join(' / ')).join(' | '));
    }
  }
  for (const c of connectors) {
    if (!c.from || !c.to || !frameIds.has(c.from) || !frameIds.has(c.to)) continue;
    const a = arrow(
      c,
      c.dash,
      { both: '<-->', end: '-->', start: '<--', none: '--' },
      { both: '<..>', end: '..>', start: '<..', none: '..' },
    );
    L.push('  %% 矢印 ' + c.id);
    L.push('  ' + mid(c.from) + ' ' + a + ' ' + mid(c.to) + (c.label ? ' : ' + cq(one(c.label)) : ''));
  }
  L.push(...comments(frames.map((f) => f.id)));
  object = L.join('\n');
}
for (const c of connectors) {
  const inS = (id) => shapeIds.has(id) || secIds.has(id);
  if (c.from && c.to && !(inS(c.from) && inS(c.to)) && !(frameIds.has(c.from) && frameIds.has(c.to))) {
    checks.push('書き写せない矢印（' + c.id + '）: ' + nameOf(c.from) + ' → ' + nameOf(c.to));
  }
}
const tail = [...freeTexts.map((t) => '  %% 説明: ' + one(t[1])), ...checks.map((c) => '  %% 確認: ' + c)];
// 図の種類ごとに 1 つの Mermaid。説明と確認の項目は最初の図の末尾に付ける。
// 図形もカードも無い対象（文字だけの業務の説明のセクション など）は、説明と確認の項目だけを返す
const mermaid = [conceptual, object].filter(Boolean);
if (mermaid.length && tail.length) mermaid[0] += '\n' + tail.join('\n');
else if (tail.length) mermaid.push(['%% 図形や矢印は無い', ...tail.map((l) => l.trim())].join('\n'));

const out = {
  target: [root.id, root.type, root.name],
  mermaid,
  checks,
  legendSource,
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
