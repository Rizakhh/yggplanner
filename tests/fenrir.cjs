'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const entry = process.argv[3] || (fs.existsSync(path.join(root, 'next.html')) ? 'next.html' : 'index.html');
const ctx = { console, setTimeout };
ctx.window = ctx;
vm.createContext(ctx);
for (const [, src] of fs.readFileSync(path.join(root, entry), 'utf8').matchAll(/<script[^>]*src="([^"?]+)/g)) {
  if (/app2?\.js$/.test(src) || /^https?:/.test(src)) continue;
  vm.runInContext(fs.readFileSync(path.join(root, src), 'utf8'), ctx, {filename:src});
}
const Y = ctx.YGG, {E,D} = Y;
const helm = Y.items.find(i => i.c !== 'g' && (i.c !== 'k') && i.s === 'headM' && i.sl > 0 && E.itemFits('headM', i));
assert.ok(helm, 'slotted middle headgear');
const skill = {id:'fenrir-test', n:'Fenrir test', fc:0.5, c:[1,0], d:0.3, cd:0.7};
function build(cards=[], gem=[]) {
  const b=E.newBuild(); b.eq.headM={id:helm.id, ref:4, cards, gem};
  return E.compute(b);
}
const base = build();
const start = D.timing(base, skill, 1);
assert.ok(Math.abs(start.cast-D.timing(base,{...skill,fc:0},1).cast-0.5) < 1e-9);
for (const id of [4556, 1281471]) {
  const item = Y.itemById[id];
  assert.ok(item.f.includes('-1 segundo') && !/-70\s*%/.test(item.f), item.n + ': description');
  const R = id === 4556 ? build([id]) : build([], [0,id]);
  assert.equal(R.B.castFixSec, -1, item.n + ': flat fixed cast');
  assert.equal(R.B.castFix || 0,base.B.castFix || 0,item.n + ': no old percentage');
  assert.equal(R.B.matk - (base.B.matk || 0),70,item.n + ': base and refinement magic attack');
  const end = D.timing(R,skill,1);
  assert.ok(Math.abs(start.cast - end.cast - 0.5) < 1e-9, item.n + ': fixed cast removed');
  assert.equal(end.acd,start.acd);
  assert.equal(end.cd,start.cd);
}
assert.equal(E.gemId(4556),1281471);
assert.equal(Y.itemById[1281471].card,4556);
assert.equal(build([], [0,4556]).B.castFixSec,-1,'legacy gem import');
console.log('Fenrir: card, gem, legacy gem ID and cast timing passed.');

