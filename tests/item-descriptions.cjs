const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const home = path.resolve(__dirname, '..');
const context = vm.createContext({});
context.window = context;
const run = file => vm.runInContext(fs.readFileSync(path.join(home, file), 'utf8'), context, { filename: file });
const entry = fs.readFileSync(path.join(home, 'index.html'), 'utf8');
for (const [, file] of entry.matchAll(/<script src="(data\/[^"?]+)(?:\?[^"]*)?"/g)) run(file);
if (!context.YGG.citemsF) run('data/citems_f.js');
const Y = context.YGG;
const items = new Map(Y.items.map(it => [it.id, it]));
const repaired = Object.entries(Y.itemDescriptions);
const desc = it => Y.itemDescriptions[it.id] || it.f || Y.citemsF?.[it.id] || Y.gdesc?.[it.id];
assert.equal(repaired.length, 76);
assert.equal(repaired.filter(([id]) => items.get(+id)?.c === 'k').length, 69);
assert.equal(repaired.filter(([, text]) => text.includes('Referência do cliente legado.')).length, 59);
for (const [id, text] of repaired) {
  assert.ok(items.has(+id), 'description attached to unknown ID: ' + id);
  assert.ok(text.trim().length > 20 && !/\^[0-9a-f]{6}|\ufffd/i.test(text), id);
}
for (const it of items.values()) assert.ok(desc(it)?.trim(), it.id + ': ' + it.n);
assert.match(desc(items.get(400000)), /Pingente do Redemoinho/);
assert.match(desc(items.get(4457)), /Fantasma \+30%/);
assert.match(desc(items.get(4370)), /Efeito atual no YggIdle não confirmado[\s\S]*VIT -5/);
assert.match(desc(items.get(27313)), /Katar/);
console.log('Descrições: ' + items.size + ' itens verificáveis, 76 preenchidos, 69 cartas.');
