// ia-output-review: FigJam の図（概念モデル・オブジェクトモデル）を 1 回で読み取る。
// use_figma の code にこのファイルの内容を渡す。読み取りだけで、ファイルには何も書き込まない。
// 使う前に TARGET_IDS を、レビューする図の SECTION（または FRAME）のノード ID に置き換える（例: ['12:34', '56:78']）。
// 結果の読み方は references/mermaid-format.md の「スクリプトの結果」。
const TARGET_IDS = ['__TARGET_ID__'];

const NOTE_GAP = 60; // 図形の下か右、この距離（px）以内のテキストを図形への注記とみなす
const LEGEND_GAP = 80; // 凡例の候補をまとめる距離（px）
const VIEW_TEXT = /^(コレクション|シングル)/; // ビューの図形は凡例とみなさない
const LEGEND_SECTION = /凡例|legend|このボードについて/i;
const PREMISE_SECTION = /業務の説明|前提|概要/;
const PREMISE_MAX = 4000; // 前提のセクション 1 つから返す文字数の上限
// 改行（Figma の Shift+Enter の改行 U+2028 を含む）。use_figma に渡すときにエスケープが文字に変わらないよう、文字コードから作る
const LS = String.fromCharCode(0x2028);
const LINE_BREAK = new RegExp('[\\n' + LS + ']');
const LINE_BREAK_ALL = new RegExp('[\\n' + LS + ']', 'g');
const LINE_BREAK_SPACED = new RegExp('\\s*[\\n' + LS + ']\\s*', 'g');

const pageOf = (n) => {
  while (n && n.type !== 'PAGE') n = n.parent;
  return n;
};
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

async function extract(root) {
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
    legend.filter((l) => l[3]).forEach((l) => L.push('  %% 凡例 点線 = ' + one(l[1])));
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
      L.push('  %% 矢印 ' + c.id + ' ' + nameOf(f) + '→' + nameOf(t));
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
      L.push('  %% 矢印 ' + c.id + ' ' + nameOf(c.from) + '→' + nameOf(c.to));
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
  // 事実の一覧を作るための、図の種類によらない形。端の分からない矢印は入れない
  function buildModel() {
    // 改行は除く。英数字どうしの間だけ、語がつながらないように空白を残す
    const flat = (t) =>
      t.trim().replace(LINE_BREAK_SPACED, (m, i, all) => (/\w/.test(all[i - 1]) && /\w/.test(all[i + m.length]) ? ' ' : ''));
    const nodes = {};
    sections.forEach((x) => (nodes[x[0]] = { id: x[0], name: x[1], section: true, parent: x[2] < 0 ? null : sections[x[2]][0] }));
    shapeList.forEach(
      (x) => (nodes[x.id] = { id: x.id, name: flat(x.text), box: x.box, parent: x.sec < 0 ? null : sections[x.sec][0] }),
    );
    frames.forEach((x) => {
      const [head, props, acts] = x.parts;
      const own = (l) => (l || []).filter((v) => !v.startsWith('※'));
      nodes[x.id] = {
        id: x.id,
        name: head && head.length ? head.join(' ') : x.name,
        props: own(props),
        acts: own(acts),
        card: true,
      };
    });
    const edges = [];
    for (const c of connectors) {
      if (!nodes[c.from] || !nodes[c.to]) continue;
      const [s, e] = c.caps.map((x) => x && x !== 'NONE');
      const [from, to] = s && !e ? [c.to, c.from] : [c.from, c.to];
      edges.push({
        id: c.id,
        from,
        to,
        label: one(c.label).trim(),
        dash: !!c.dash,
        head: s && e ? '両側' : s || e ? '片側' : '無し',
      });
    }
    return { nodes, edges, notes: Object.values(notes).flat() };
  }
  const tail = [...freeTexts.map((t) => '  %% 説明: ' + one(t[1])), ...checks.map((c) => '  %% 確認: ' + c)];
  // 図の種類ごとに 1 つの Mermaid。説明と確認の項目は最初の図の末尾に付ける。
  // 図形もカードも無い対象（文字だけの業務の説明のセクション など）は、説明と確認の項目だけを返す
  const mermaid = [conceptual, object].filter(Boolean);
  if (mermaid.length && tail.length) mermaid[0] += '\n' + tail.join('\n');
  else if (tail.length) mermaid.push(['%% 図形や矢印は無い', ...tail.map((l) => l.trim())].join('\n'));

  return {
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
    model: buildModel(),
  };
}

// 事実の一覧: 書き写しから機械的に分かることだけを、当たりうる記事の箇所ごとに並べる。問いにするかは決めない。
// 番号は conceptual-model.mdx と object-model.mdx の観点の番号。記事の番号が変わったら、ここも直す
const facts = [];
const fact = (point, text) => facts.push('F' + (facts.length + 1) + ' | ' + point + ' | ' + text);
const at = (n) => '「' + n.name + '」（' + n.id + '）';
const join = (list) => list.map(at).join('、');
const uniq = (list) => [...new Set(list)];
// 名前の比べ方: 別名（a.k.a）と注記（※）を分け、括弧だけの名前は括弧を外す
const bare = (s) => {
  const t = s.replace(/[\s　]/g, '');
  return /^（[^（）]*）$/.test(t) ? t.slice(1, -1) : t.replace(/（[^（）]*）|\([^()]*\)/g, '') || t;
};
const aliases = (s) =>
  s
    .replace(/※.*$/, '')
    .split(/a\.?k\.?a\.?|\//i)
    .map(bare)
    .filter(Boolean);
const words = (s) => uniq(s.match(/[ァ-ヶー]{2,}|[一-龠々]{2,}/g) || []);
const ONE_TO_ONE = /^1[:：]1$/;
const MULTIPLICITY = /^(\d+|n)(\.\.(\d+|n))?[:：](\d+|n)(\.\.(\d+|n))?$/;

function diagramFacts(m, isObject) {
  const doc = isObject ? 'オブジェクトモデル' : '概念モデル';
  const all = Object.values(m.nodes).filter((n) => isObject === !!n.card || (!isObject && n.section));
  const named = all.filter((n) => n.name.trim());
  const edges = m.edges.filter((e) => all.includes(m.nodes[e.from]) && all.includes(m.nodes[e.to]));
  const N = (id) => m.nodes[id];
  const arrow = (e) =>
    '「' + (N(e.from).name || '（名前無し）') + '」→「' + (N(e.to).name || '（名前無し）') + '」（' + e.id + '）';
  const solid = edges.filter((e) => !e.dash);

  const nameless = all.filter((n) => !n.name.trim());
  if (nameless.length)
    fact('構成: 名前の書き方', doc + 'に、名前の無い図形かセクションがある: ' + nameless.map((n) => n.id).join('、'));

  // 名前
  const same = {};
  for (const n of named) (same[bare(n.name)] = same[bare(n.name)] || []).push(n);
  for (const list of Object.values(same)) {
    const exact = uniq(list.map((n) => n.name)).length === 1;
    if (list.length > 1)
      fact(
        '概念モデル #8',
        doc + 'に、' + (exact ? '' : '括弧の中を除くと') + '同じ名前が ' + list.length + ' つある: ' + join(list),
      );
  }
  const shared = {};
  for (const w of uniq(named.flatMap((n) => words(n.name)))) {
    const list = named.filter((n) => words(n.name).includes(w));
    if (uniq(list.map((n) => bare(n.name))).length < 2) continue;
    const key = list.map((n) => n.id).join();
    // 同じ顔ぶれに出る語は、いちばん長い語だけを残す
    if (!shared[key] || shared[key].w.length < w.length) shared[key] = { w, list };
  }
  const loose = [];
  for (const { w, list } of Object.values(shared)) {
    const tail = list.filter((n) => aliases(n.name).some((a) => a.endsWith(w)));
    if (uniq(tail.map((n) => bare(n.name))).length < 2) {
      loose.push('「' + w + '」は ' + join(list));
      continue;
    }
    const others = list.filter((n) => !tail.includes(n));
    fact(
      '概念モデル #8 / #3',
      doc +
        'で、名前か別名の末尾に「' +
        w +
        '」が付く: ' +
        join(tail) +
        (others.length ? '。末尾以外に付く: ' + join(others) : ''),
    );
  }
  if (loose.length) fact('概念モデル #3', doc + 'で、複数の名前に出てくる言葉: ' + loose.join('。'));
  const aka = named.filter((n) => /a\.?k\.?a/i.test(n.name));
  if (aka.length) fact('概念モデル #3', doc + 'に別名（a.k.a）が付いている: ' + join(aka));
  const generic = named.filter((n) => aliases(n.name).some((a) => /(情報|グループ|セット|コレクション|群)$/.test(a)));
  if (generic.length) fact('概念モデル #4', doc + 'に、末尾が汎用の言葉の名前がある: ' + join(generic));
  const no = named.filter((n) => !n.section && aliases(n.name).some((a) => /.の./.test(a)));
  if (no.length) fact('概念モデル #5', doc + 'に「〇〇の▢▢」の形の名前がある: ' + join(no));

  // 構造
  const parents = {};
  for (const e of solid) (parents[e.to] = parents[e.to] || []).push(e.from);
  const many = Object.keys(parents).filter((id) => uniq(parents[id]).length > 1);
  if (many.length)
    fact(
      '概念モデル #11',
      doc +
        'で、実線の矢印を複数から受けている: ' +
        many
          .map(
            (id) =>
              at(N(id)) +
              ' ← ' +
              uniq(parents[id])
                .map((p) => '「' + N(p).name + '」')
                .join(''),
          )
          .join('、'),
    );
  const back = edges.filter((e) => N(e.from).box && N(e.to).box && N(e.to).box[0] + N(e.to).box[2] <= N(e.from).box[0]);
  if (back.length) fact('概念モデル #11', doc + 'で、右から左へ向かう矢印: ' + back.map(arrow).join('、'));
  // いちばん深い階層。根から順に、同じ図形を 2 度通らずにたどる（組み合わせが増えすぎないよう回数を限る）
  let deepest = [];
  let steps = 0;
  const dig = (id, path) => {
    if (path.includes(id) || steps++ > 20000) return;
    const next = [...path, id];
    if (next.length > deepest.length) deepest = next;
    for (const e of solid) if (e.from === id) dig(e.to, next);
  };
  for (const n of all) if (!parents[n.id]) dig(n.id, []);
  if (deepest.length > 1)
    fact(
      '概念モデル #9',
      doc +
        'の実線の矢印をたどった、いちばん深い階層は ' +
        deepest.length +
        ': ' +
        deepest.map((id) => N(id).name || id).join(' → '),
    );
  fact('概念モデル #10', doc + 'の要素は ' + all.filter((n) => !n.section).length + '、矢印は ' + edges.length);
  for (const a of edges.filter((e) => ONE_TO_ONE.test(e.label)))
    for (const b of edges.filter((e) => e.from === a.to && ONE_TO_ONE.test(e.label)))
      fact('概念モデル #12', doc + 'で 1:1 が続く: ' + arrow(a) + '、' + arrow(b));

  // 矢印の書き方。同じ描き方をまとめ、代表の 3 本だけを並べる
  const some = (list) => list.slice(0, 3).map(arrow).join('、') + (list.length > 3 ? ' ほか ' + (list.length - 3) + ' 本' : '');
  const style = (what, list, note) => {
    if (list.length)
      fact(
        '構成: 矢印の書き方',
        doc + 'の矢印 ' + edges.length + ' 本のうち ' + list.length + ' 本: ' + what + (note || '') + ': ' + some(list),
      );
  };
  style(
    'ラベルが無い',
    edges.filter((e) => !e.label),
  );
  const worded = edges.filter((e) => e.label && !MULTIPLICITY.test(e.label));
  style('ラベルが多重度の形式ではない', worded, '（' + uniq(worded.map((e) => '「' + e.label + '」')).join('') + '）');
  style(
    '矢じりが無い',
    edges.filter((e) => e.head === '無し'),
  );
  style(
    '矢じりが両側にある',
    edges.filter((e) => e.head === '両側'),
  );

  if (!isObject) return;
  // カードの中身
  const cards = named;
  const few = cards.filter((n) => n.props.length < 2 || n.acts.length < 2);
  if (few.length)
    fact(
      'オブジェクトモデル #1',
      'プロパティかアクションが 1 つ以下: ' +
        few.map((n) => at(n) + 'はプロパティ ' + n.props.length + '・アクション ' + n.acts.length).join('、'),
    );
  const layout = cards.filter((n) =>
    aliases(n.name).some((a) => /(一覧|画面|ビュー|リスト|ホーム|ダッシュボード|図|表)$/.test(a)),
  );
  if (layout.length) fact('オブジェクトモデル #2', '名前か別名の末尾が、画面やレイアウトを示す言葉: ' + join(layout));
  const scalar = cards.filter((n) => aliases(n.name).some((a) => /(年度|期間|日時|日付|年月|件数|金額|番号|文)$/.test(a)));
  if (scalar.length) fact('オブジェクトモデル #3', '名前の末尾が、文字列や数値や日付を示す言葉: ' + join(scalar));
  const pick = (key, test) => cards.map((n) => [n, n[key].filter(test)]).filter((x) => x[1].length);
  const list = (rows) => rows.map(([n, v]) => at(n) + 'の' + v.map((x) => '「' + x + '」').join('')).join('、');
  const seeing = pick('acts', (x) => /表示|閲覧|確認|見る|参照/.test(x));
  if (seeing.length) fact('構成: アクション', '見る行為に読めるアクション: ' + list(seeing));
  const propNo = pick('props', (x) => /.の./.test(bare(x)));
  if (propNo.length) fact('オブジェクトモデル #8', '「○○の□□」の形のプロパティ: ' + list(propNo));
  const basic = { 作成: /作成|追加|登録/, 編集: /編集|変更|更新/, 複製: /複製/, 削除: /削除/ };
  const lacking = cards
    .map((n) => [n, Object.keys(basic).filter((k) => !n.acts.some((a) => basic[k].test(a)))])
    .filter((x) => x[1].length);
  if (lacking.length)
    fact(
      'オブジェクトモデル #7',
      '基本的なアクションのうち、書かれていないもの: ' + lacking.map(([n, v]) => at(n) + 'は' + v.join('・')).join('、'),
    );
}

// 2 つの図の突き合わせ（オブジェクトモデル #5）
function compareFacts(c, o) {
  const cs = Object.values(c.nodes).filter((n) => !n.card && n.name.trim());
  const os = Object.values(o.nodes).filter((n) => n.card);
  // 別名より、もとの名前が同じものを先に対応させる
  const match = (n, list) => {
    const [first, ...rest] = aliases(n.name);
    const main = list.filter((x) => aliases(x.name)[0] === first);
    return main.length ? main : list.filter((x) => aliases(x.name).some((a) => a === first || rest.includes(a)));
  };
  const props = os
    .flatMap((n) => n.props)
    .join('\n')
    .replace(/[\s　]/g, '');
  const onlyC = cs.filter((n) => !match(n, os).length && !aliases(n.name).some((a) => props.includes(a)));
  if (onlyC.length)
    fact('オブジェクトモデル #5', '概念モデルにあり、オブジェクトモデルのオブジェクト名にもプロパティにも無い: ' + join(onlyC));
  const onlyO = os.filter((n) => !match(n, cs).length);
  if (onlyO.length) fact('オブジェクトモデル #5', 'オブジェクトモデルにあり、同じ名前が概念モデルに無い: ' + join(onlyO));
  for (const n of cs.filter((x) => /自動/.test(x.name)))
    for (const m of match(n, os))
      if (m.acts.length)
        fact(
          'オブジェクトモデル #6',
          '概念モデルの名前に「自動」とある: ' +
            at(n) +
            '。オブジェクトモデルの' +
            at(m) +
            'のアクション: ' +
            m.acts.map((a) => '「' + a + '」').join(''),
        );
  const kind = (e) => (e.dash ? '点線' : '実線') + '・矢じり' + e.head;
  const pairs = [];
  for (const e of o.edges) {
    const [a, b] = [match(o.nodes[e.from], cs), match(o.nodes[e.to], cs)];
    if (!a.length || !b.length) continue;
    const has = (x, y) => c.edges.find((k) => x.some((n) => n.id === k.from) && y.some((n) => n.id === k.to));
    const k = has(a, b) || has(b, a);
    const label = '「' + o.nodes[e.from].name + '」と「' + o.nodes[e.to].name + '」';
    const here = 'オブジェクトモデルは' + kind(e) + '（' + e.id + '）';
    if (k) pairs.push(k.id);
    if (!k) fact('オブジェクトモデル #5', label + ': ' + here + '、概念モデルには直接の矢印が無い');
    else if (e.head !== '無し' && k.head !== '無し' && !a.some((n) => n.id === k.from))
      fact('オブジェクトモデル #5', label + ': 矢印の向きが 2 つの図で逆（' + e.id + '、' + k.id + '）');
    else if (e.dash !== k.dash || e.head !== k.head)
      fact('オブジェクトモデル #5', label + ': ' + here + '、概念モデルは' + kind(k) + '（' + k.id + '）');
    // 多重度は、両方が決まった形式のときだけ比べる（言葉のラベルは読み替えない）
    if (k && MULTIPLICITY.test(e.label) && MULTIPLICITY.test(k.label) && e.label !== k.label)
      fact(
        'オブジェクトモデル #5',
        label + ': 多重度がオブジェクトモデルは ' + e.label + '（' + e.id + '）、概念モデルは ' + k.label + '（' + k.id + '）',
      );
  }
  for (const k of c.edges) {
    if (pairs.includes(k.id)) continue;
    const [a, b] = [match(c.nodes[k.from], os), match(c.nodes[k.to], os)];
    if (!a.length || !b.length || a[0] === b[0]) continue;
    const linked = o.edges.some((e) => [e.from, e.to].includes(a[0].id) && [e.from, e.to].includes(b[0].id));
    if (!linked)
      fact(
        'オブジェクトモデル #5',
        '「' + a[0].name + '」と「' + b[0].name + '」: 概念モデルには矢印がある（' + k.id + '）、オブジェクトモデルには無い',
      );
  }
}

const roots = [];
for (const id of TARGET_IDS) {
  const root = await figma.getNodeByIdAsync(id);
  if (!root) throw new Error('ノードが見つからない: ' + id);
  roots.push(root);
}
// use_figma は呼び出しのたびに最初のページから始まるので、対象のあるページに切り替える
const page = pageOf(roots[0]);
if (roots.some((r) => pageOf(r) !== page)) throw new Error('TARGET_IDS が別々のページにある。ページごとに分けて実行する');
if (page !== figma.currentPage) await figma.setCurrentPageAsync(page);

const diagrams = [];
for (const root of roots) diagrams.push(await extract(root));
const cards = (d) => Object.values(d.model.nodes).some((n) => n.card);
const conceptual = diagrams.find((d) => !cards(d));
const object = diagrams.find(cards);
if (conceptual) diagramFacts(conceptual.model, false);
if (object) diagramFacts(object.model, true);
if (conceptual && object) compareFacts(conceptual.model, object.model);

// 前提: 同じページの、業務の説明らしいセクションの文字とリンク。ほかのセクションは名前だけを返す
const premises = [];
const otherSections = [];
for (const s of page.findAllWithCriteria({ types: ['SECTION'] })) {
  if (roots.some((r) => r === s || r.findOne((n) => n === s))) continue;
  if (!PREMISE_SECTION.test(s.name)) {
    if (s.parent === page) otherSections.push([s.id, s.name]);
    continue;
  }
  const texts = s.findAll((n) => n.type === 'TEXT' || n.type === 'SHAPE_WITH_TEXT').map((n) => (n.type === 'TEXT' ? n : n.text));
  const links = texts.flatMap((t) =>
    t.getStyledTextSegments(['hyperlink']).map((g) => g.hyperlink && g.hyperlink.type === 'URL' && g.hyperlink.value),
  );
  const embeds = s
    .findAll((n) => n.type === 'LINK_UNFURL' || n.type === 'EMBED')
    .map((n) => (n.linkUnfurlData ? n.linkUnfurlData.url : n.embedData.srcUrl));
  const text = texts
    .map((t) => t.characters.trim())
    .filter(Boolean)
    .join('\n');
  premises.push({
    id: s.id,
    name: s.name,
    text: text.slice(0, PREMISE_MAX),
    cut: Math.max(0, text.length - PREMISE_MAX),
    links: uniq([...links, ...embeds].filter(Boolean)),
  });
}
// 人の役割の呼び名を、図と前提で比べる
const ROLE = /[ァ-ヶー一-龠々]*(?:者|担当|マネージャー)(?![ァ-ヶー一-龠々])/g;
const inDiagrams = diagrams
  .flatMap((d) => [
    ...Object.values(d.model.nodes).flatMap((n) => [n.name, ...(n.props || []), ...(n.acts || [])]),
    ...d.model.notes,
  ])
  .join('\n');
const roles = uniq(inDiagrams.match(ROLE) || []);
for (const p of premises) {
  const own = uniq(p.text.match(ROLE) || []);
  const missing = roles.filter((r) => !p.text.includes(r));
  // 役割が書かれていないセクションは比べない
  if (own.length && missing.length)
    fact(
      '前提と図の食い違い',
      '図に出てくる役割の呼び名のうち、「' +
        p.name +
        '」に無いもの: ' +
        missing.join('、') +
        '。「' +
        p.name +
        '」の役割の呼び名: ' +
        own.join('、'),
    );
}

return { diagrams: diagrams.map(({ model, ...d }) => d), facts, premises, otherSections };
