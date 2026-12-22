const assert = require('node:assert/strict');
const fs = require('node:fs'), p = require('node:path'), vm = require('node:vm');
const patched = p.resolve(__dirname, '..');
const root = process.argv[2] || patched;
const page = process.argv[3] || 'index.html';
const x = { console }; x.window = x; vm.createContext(x);
for (const [, src] of fs.readFileSync(p.join(root,page),'utf8').matchAll(/<script[^>]*src="([^"?]+)/g)) {
  if (/app2?\.js$/.test(src)) continue;
  const overlay = process.argv[4] === '--overlay' && ['data/patch.js','js/engine.js'].includes(src);
  vm.runInContext(fs.readFileSync(p.join(overlay ? patched : root,src),'utf8'),x,{filename:src});
}
const Y=x.YGG, E=Y.E;
function eq(opt) { const b=E.newBuild(); b.cls='hpr'; b.eq=opt; return E.compute(b); }
assert.equal(Y.itemById[400000].s,'headB');
assert.equal(Y.itemById[400000].lv,120);
function compareCombo(slug,key,v) {
 const plain=eq({accL:{id:slug}}).B;
 const withHat=eq({headB:{id:400000},accL:{id:slug}}).B;
 assert.equal((withHat[key]||0)-(plain[key]||0),v);
 assert.equal((withHat.dmgBoth||0)-(plain.dmgBoth||0),1);
}
compareCombo(2990,'castVar',-10);
compareCombo(2991,'critDmg',10);
assert.equal(Y.itemById[4457].s,'body');
assert.equal(E.gemId(4457),1281725);
const field='dmgAtkEle:Fantasma:Magic';
for(const [cards,gem] of [[[4457],[]],[[],[0,1281725]],[[4457],[0,1281725]]]){
 assert.equal(eq({body:{id:15100,cards,gem}}).B[field],30);
}
assert.equal(Y.itemById[1181].a,250);
assert.equal(Y.itemById[1185].a,275);
assert.equal(Y.itemById[1181].wl,4);
assert.equal(Y.itemById[1185].wl,4);
assert.equal(Y.itemById[480683].fx.filter(f=>f.c?.rx==='Arma' && f.c.r===10 && f.c.proc).length,3);
console.log('OK: Canção, dois conjuntos ativos, carta/gema sem acumular, espadas e Foice.');
