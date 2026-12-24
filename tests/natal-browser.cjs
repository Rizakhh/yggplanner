const http=require('node:http'), fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {chromium}=require(require.resolve('playwright',{paths:[process.env.YGG_PLAYWRIGHT_DIR || process.cwd()]}));
const root=path.resolve(process.argv[2]||'planner'), entry=process.argv[3]||'next.html';
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'), f=path.join(root,u.pathname==='/'?entry:u.pathname);
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'content-type':{'.html':'text/html','.js':'text/javascript','.css':'text/css'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(res);
});
(async()=>{let b;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));b=await chromium.launch();const p=await b.newPage(process.argv.includes('--mobile')?{viewport:{width:414,height:932},isMobile:true,hasTouch:true}:{});const errors=[];
 p.setDefaultTimeout(4500); p.on('pageerror',e=>{errors.push(e.message); console.error(e.message);});
 p.on('dialog', d=> d.type()==='prompt'?d.accept('Draft Test'):d.accept());
 await p.route('**/*',r=>['127.0.0.1','rizakhh.github.io'].includes(new URL(r.request().url()).hostname)?r.continue():r.abort());
 await p.addInitScript(()=>{
   localStorage.setItem('yggplanner.tour','1');
   localStorage.setItem('yggplanner.v1',JSON.stringify({cls:'hpr',name:'Teste de Natal',lv:175}));
 });
 const live=process.env.YGG_PUBLIC_URL;
 await p.goto(live || 'http://127.0.0.1:'+server.address().port,{waitUntil:'load'});
 assert.equal(await p.evaluate(()=>window.YGG.dataVer.jogo),'120');
 await p.locator('[data-tab=equip]').click();
 const rewards=p.locator('.natal-rewards');
 await rewards.locator('summary').click();
 await rewards.getByRole('link',{name:'Ascensão de Marabô',exact:true}).waitFor();
 assert.equal(await rewards.getByRole('link').count(),15);
 assert.match(await rewards.innerText(),/Épico \(2%\).*Raro \(18%\).*Comum \(80%\)/s);
 assert.match(await rewards.innerText(),/10 milhões de zeny.*5 milhões de Caos.*2,5 milhões de zeny.*1 milhão de Caos/s);
 assert.match(await rewards.innerText(),/Ovo de Antônio.*500 de Cash.*Brasão do Guardião das Almas/s);
 assert.equal(await rewards.getByRole('button').count(),0);
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 const showDescription=async(id,re)=>{
   await p.getByRole('button',{name:/^(Trocar|Escolher) item$/}).first().click();
   const q=p.locator('#modalBody input[type=text],#modalBody input:not([type])').first();
   await q.fill(String(id));
   await p.locator('#modalBody .it').filter({hasText:String(id)}).getByRole('button',{name:'Descrição',exact:true}).click();
   assert.match(await p.locator('#modalBody .idesc').textContent(),re);
   await p.getByRole('button',{name:'Voltar à lista',exact:true}).click();
   assert.equal(await q.inputValue(),String(id));
   await p.getByRole('button',{name:'Cancelar',exact:true}).click();
 };
 await p.locator('button.eqs').filter({hasText:/Elmo superior|Visual: topo/i}).first().click();
 await showDescription(400758,/15 ATQ.*5% do dano/);
 await showDescription(400759,/15 ATQM.*0,3 s/);
 await p.getByRole('button',{name:'Visual',exact:true}).click();
 await p.locator('button.eqs').filter({hasText:/Elmo superior|Visual: topo/i}).first().click();
 await showDescription(1282130,/EXP do Caos.*Morango.*não concede bônus/);
 await p.getByRole('button',{name:'Pets',exact:true}).click();
 await p.locator('.petq').fill('Ovo de Antonio');
 const card=p.locator('.petl .petc');
 assert.equal(await card.count(),1);
 assert.match(await card.innerText(),/Rifle do Inverno Eterno/);
 await card.getByRole('button',{name:'Equipar',exact:true}).click();
 assert.match(await p.locator('.petcur').innerText(),/Antonio/);
 const r=await p.evaluate(()=>{
   const {E,itemById,visualView}=window.YGG, at=Date.now;
   function values({head,ref=0,pet=0,date='2026-12-22T15:00:00Z'}={}){
     Date.now=()=>Date.parse(date);
     const b=E.newBuild();b.cls='hpr';b.pet=pet;b.lv=175;
     if(head){const sl=head===1282130?'vT':'headT';b.eq[sl]=E.newEq(head);b.eq[sl].ref=ref;}
     const r=E.compute(b), result={};for(const k of ['dmgBoth','expPct','expCaos','afterCast','castFixSec','castVar','hpPct','spPct','dmgRace:*:Phys','dmgRace:*:Magic']) result[k]=r.B[k]||0;
     result.combo=r.notes.some(n=>n.on && /converter 5%/.test(n.t));
     return result;
   }
   try{return {base:values(),hat:values({head:1282130}),last:values({head:1282130,date:'2027-01-06T23:59:00-03:00'}),expired:values({head:1282130,date:'2027-01-07T00:00:00-03:00'}),magic:values({head:400759,ref:15,pet:1282129}),physical:values({head:400758,ref:15,pet:1282129}),noPet:values({head:400758,ref:15}),onlyPet:values({pet:1282129}), slots:[itemById[400758].sl,itemById[400759].sl],view:visualView[1282130]};}
   finally{Date.now=at;}
 });
 assert.deepEqual(r.slots,[1,1]);assert.equal(r.view,20);
 assert.equal(r.hat.dmgBoth-r.base.dmgBoth,5);
 assert.equal(r.hat.expPct-r.base.expPct,5);assert.equal(r.hat.expCaos-r.base.expCaos,5);
 assert.deepEqual(r.hat,r.last);assert.deepEqual(r.expired,r.base);
 assert.equal(r.magic.expPct-r.base.expPct,15);
 assert.equal(r.physical.expPct-r.base.expPct,15);
 for(const gear of [r.magic,r.physical]) {
   assert.equal(gear.afterCast-r.base.afterCast,-10);
   assert.equal(gear.castFixSec-r.base.castFixSec,-.5);
   assert.equal(gear.combo,true);
 }
 assert.equal(r.noPet.combo,false);assert.equal(r.onlyPet.combo,false);
 assert.equal(r.onlyPet.hpPct-r.base.hpPct,10);assert.equal(r.onlyPet.spPct-r.base.spPct,10);
 assert.equal(r.onlyPet['dmgRace:*:Phys']-r.base['dmgRace:*:Phys'],5);
 assert.equal(r.onlyPet['dmgRace:*:Magic']-r.base['dmgRace:*:Magic'],5);
 console.log('OK: equipar Antonio, combos, refinos, slots, efeitos sazonais, expiracao e visual.');
 assert.deepEqual(errors,[]);
}finally{await b?.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});