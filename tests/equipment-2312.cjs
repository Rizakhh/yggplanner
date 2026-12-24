const a=require('node:assert/strict'), fs=require('node:fs'), p=require('node:path'), vm=require('node:vm');
const root=p.resolve(__dirname,'..'), d=process.argv[2]||root, entry=process.argv[3]||'index.html', x={};x.window=x;vm.createContext(x);
for(const [,s] of fs.readFileSync(p.join(d,entry),'utf8').matchAll(/<script[^>]*src="([^"?]+)/g))if(!/app2?\.js$/.test(s))vm.runInContext(fs.readFileSync(p.join(process.argv[2]&&['js/engine.js','data/patch.js'].includes(s)?root:d,s),'utf8'),x);
const Y=x.YGG,E=Y.E;
a.equal(Y.itemById[1231].sl||0,0);a.equal(Y.itemById[1654].sl,1);
for(const id of [1280818,1280819]) a.equal(Y.itemById[id].sl,2);
for(const id of [1231,1280819,13074,580005])a.equal(Y.itemById[id].affixPool,'caster');
for(let id=29148;id<=29153;id++){
 a.equal(E.cardFits('shoes',id),true);
 a.equal(E.cardFits('shoes',id,undefined,22101),true);
 a.equal(E.cardFits('shoes',id,undefined,22141),false);
}
const e=E.newBuild(); e.eq.weapon={id:1280819,lines:[{t:'atk',v:12}]}; let R=E.compute(e);a.equal(R.B.atk >= 12,true);
const snapshot=JSON.stringify(e.eq);E.compute(e);a.equal(JSON.stringify(e.eq),snapshot);
console.log('OK: IDs, slots, effective restrictions, retained ATQ lines');
