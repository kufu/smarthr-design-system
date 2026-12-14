// ia-output-review: レビューする図を選ぶために、ページかセクションの中のセクションを一覧にする。
// use_figma の code にこのファイルの内容を渡す。読み取りだけで、ファイルには何も書き込まない。
// TARGET_ID を、PAGE か SECTION のノード ID に置き換える（例: '0:1'）。
// 空文字（''）のままにすると、ファイルのページの一覧を返す。
const TARGET_ID = '__TARGET_ID__';

if (!TARGET_ID) {
  return { pages: figma.root.children.map((p) => [p.id, p.name]) };
}

const node = await figma.getNodeByIdAsync(TARGET_ID);
if (!node) throw new Error('ノードが見つからない: ' + TARGET_ID);
// use_figma は呼び出しのたびに最初のページから始まるので、対象のあるページに切り替える
let page = node;
while (page && page.type !== 'PAGE') page = page.parent;
if (page && page !== figma.currentPage) await figma.setCurrentPageAsync(page);

const count = (n) => {
  const c = { shapes: 0, connectors: 0, frames: 0, texts: 0, stickies: 0 };
  n.findAll((d) => {
    if (d.type === 'SHAPE_WITH_TEXT') c.shapes++;
    else if (d.type === 'CONNECTOR') c.connectors++;
    // フレームの中のフレームは数えない（オブジェクトモデルのカードの数に近づける）
    else if ((d.type === 'FRAME' || d.type === 'INSTANCE') && !['FRAME', 'INSTANCE', 'COMPONENT'].includes(d.parent.type))
      c.frames++;
    else if (d.type === 'TEXT') c.texts++;
    else if (d.type === 'STICKY') c.stickies++;
    return false;
  });
  return c;
};

// 2 階層まで（セクションの中のセクションまで）を返す
const sections = [];
for (const c of node.children) {
  if (c.type !== 'SECTION') continue;
  sections.push({ id: c.id, name: c.name, depth: 0, ...count(c) });
  for (const d of c.children) {
    if (d.type === 'SECTION') sections.push({ id: d.id, name: d.name, depth: 1, parent: c.id, ...count(d) });
  }
}
// page: 対象のあるページ。前提のセクション（業務の説明など）は、このページの ID で実行し直して探す
return { target: [node.id, node.type, node.name], page: page ? [page.id, page.name] : null, sections };
