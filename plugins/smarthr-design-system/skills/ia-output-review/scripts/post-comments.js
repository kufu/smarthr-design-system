// ia-output-review: 問いを FigJam のコメントとして、図の要素に付ける。
// use_figma の code にこのファイルの内容を渡す。ファイルにコメントを書き込む。
// ユーザーが、どの問いをどのファイルに付けるかを了承してから使う。
// 付けたコメントは、このスクリプトからは消せない（消すのはユーザーが FigJam で行う）。
//
// COMMENTS を、付ける問いの配列に置き換える。
//   nodeId:  コメントを付ける要素（図形・コネクタ・フレーム・セクション）のノード ID
//   message: コメントの本文（先頭に PREFIX が付く）
const COMMENTS = [
  // { nodeId: '123:456', message: '観点：…\n図の位置：…\n問い：…\n前提：…' },
];

const PREFIX = '[AI による問い（ia-output-review）]\n';

if (!figma.comments || typeof figma.comments.create !== 'function') {
  throw new Error('このファイルでは figma.comments.create を使えない（FigJam のファイルか確かめる）');
}

const created = [];
const failed = [];
for (const c of COMMENTS) {
  const node = await figma.getNodeByIdAsync(c.nodeId);
  if (!node) {
    failed.push({ nodeId: c.nodeId, error: 'ノードが見つからない' });
    continue;
  }
  try {
    // anchor を付けないと、コメントはページの原点に付いてしまう
    const r = await figma.comments.create({ message: PREFIX + c.message, anchor: { type: 'NODE', nodeId: c.nodeId } });
    created.push({ nodeId: c.nodeId, comment: r && (r.uuid || r.id) ? r.uuid || r.id : null });
  } catch (e) {
    failed.push({ nodeId: c.nodeId, error: String(e && e.message ? e.message : e) });
  }
}
return { created, failed };
