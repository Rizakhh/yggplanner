/* GERADO por tools/build_app.py a partir de src/app/*.js: edite os pedaços lá e rode o script. */
/* Interface do YggIdle Build Planner */
(function () {
  'use strict';
  var Y = window.YGG, E = Y.E, D = Y.D;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var LS = 'yggplanner.v1';
  var b, R, RC = null, tab = 'guide', selSlot = 'weapon', simRes = null;
  var STN = { str: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', dex: 'DES', luk: 'SOR' };
  var TRN = { pow: 'POD', sta: 'STA', wis: 'SAB', spl: 'FEI', con: 'CON', crt: 'CRV' };
  var TRD = { pow: 'P.ATQ', sta: 'RES', wis: 'MRES', spl: 'S.ATQM', con: 'HIT/FLEE', crt: 'C.RATE / H.PLUS' };

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (k === 'on') Object.keys(v).forEach(function (ev) { e.addEventListener(ev, v[ev]); });
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'class') e.className = v;
      else if (k === 'value') e.value = v;
      else if (v === true) e.setAttribute(k, '');
      else if (v !== false && v != null) e.setAttribute(k, v);
    });
    (kids || []).forEach(function (c) { if (c == null) return; e.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(c) : c); });
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t) { var el = $('#toast'); el.textContent = t; el.classList.remove('hidden'); clearTimeout(toast.t); toast.t = setTimeout(function () { el.classList.add('hidden'); }, 2200); }
  function fmt(n, d) { if (n == null || isNaN(n)) return '-'; return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: d == null ? 0 : d }); }

  // ---------- arte (wiki do YggIdle, com reserva na Divine Pride) ----------
  var ART = 'https://yggidle.com.br/wiki-arte/v2/', DP = 'https://static.divine-pride.net/images/';
  var SPR = { sup: 23, swo: 1, mag: 2, arc: 3, aco: 4, mer: 5, thi: 6, kni: 4008, lor: 4008, pri: 4009, hpr: 4009, wiz: 4010, hwz: 4010, bla: 4011, whi: 4011, hun: 4012, sni: 4012,
    ass: 4013, asx: 4013, cru: 4015, pal: 4015, mon: 4016, cha: 4016, sag: 4017, pro: 4017, rog: 4018, sta: 4018, alc: 4019, cre: 4019, bar: 4020, min: 4020, dan: 4021, gyp: 4021,
    gun: 24, nin: 25, tae: 4046, sg: 4047, sl: 4049 };
  function sprite(cls, sex) {
    var j = SPR[cls]; if (j == null) return null;
    var s = sex || (b && b.sex) || 'm'; if (j === 4020) s = 'm'; if (j === 4021) s = 'f';
    return ART + 'classes/' + j + '-' + s + '.png';
  }
  // sprite da classe; se faltar o gênero tenta o outro, se faltar tudo usa o retrato desenhado
  function spriteEl(cls, extra, sex) {
    var u = sprite(cls, sex);
    if (!u) return h('span', { class: 'spr svgp ' + (extra || ''), html: Y.portrait(cls) });
    var im = h('img', { src: u, class: 'spr ' + (extra || ''), alt: '', draggable: 'false' }), tried = 0;
    im.onerror = function () {
      if (!tried++) { im.src = u.replace(/-(m|f)\.png$/, function (x, g) { return '-' + (g === 'm' ? 'f' : 'm') + '.png'; }); return; }
      var sp = h('span', { class: 'spr svgp ' + (extra || ''), html: Y.portrait(cls) }); if (im.parentNode) im.parentNode.replaceChild(sp, im);
    };
    return im;
  }
  function iconImg(src, fb, cls) {
    var im = h('img', { src: src, class: cls || 'ico', loading: 'lazy', alt: '', draggable: 'false' });
    im.onerror = function () { if (fb) { im.src = fb; fb = null; } else im.classList.add('miss'); };
    return im;
  }
  function itemIcon(id, cls) { return iconImg(ART + 'itens/' + id + '.png', DP + 'items/item/' + id + '.png', cls || 'ico'); }
  function skillIcon(ae, cls) { var s = Y.sk2 && Y.sk2[ae]; return iconImg(ART + 'skills/' + ae + '.png', s ? DP + 'skill/' + s.i + '.png' : null, cls || 'sico'); }
  function mobImg(id, cls) { return iconImg(ART + 'monstros/' + id + '.webp', null, cls || 'mimg'); }
  function mapImg(code, cls) { return iconImg(ART + 'mapas/' + code + '.png', null, cls || 'mmap'); }

  // ligação entre as habilidades do simulador (ids curtos) e a árvore (AEGIS)
  var SKA = {}, AKS = {};
  (function () {
    if (!Y.sk2) return;
    var byPt = {}, byEn = {};
    Object.keys(Y.sk2).forEach(function (a) { var s = Y.sk2[a]; byPt[s.n.toLowerCase()] = byPt[s.n.toLowerCase()] || a; if (s.en) byEn[s.en.toLowerCase()] = byEn[s.en.toLowerCase()] || a; });
    Object.keys(Y.skills).forEach(function (id) { var x = Y.skills[id].ae; if (x) { SKA[id] = x; AKS[x] = id; } });
    Object.keys(Y.skills).forEach(function (id) {
      if (SKA[id]) return;
      var n = Y.skills[id].n, m = n.match(/^(.*?)\s*\((.*)\)\s*$/), pt = (m ? m[1] : n).toLowerCase(), en = m ? m[2].toLowerCase() : '';
      var a = byEn[en] || byPt[pt] || byEn[pt]; if (a) { SKA[id] = a; if (!AKS[a]) AKS[a] = id; }
    });
  })();
  function skLabel(x) { if (Y.sk2 && Y.sk2[x]) return Y.sk2[x].n; var s = Y.skills[x]; return s ? s.n.replace(/ \(.*\)$/, '') : (Y.skn && Y.skn[x]) || x; }

  // tooltip flutuante
  var tipEl = null;
  function showTip(ev, node) {
    if (!tipEl) { tipEl = h('div', { class: 'ftip' }); document.body.appendChild(tipEl); }
    tipEl.innerHTML = ''; tipEl.appendChild(node); tipEl.style.display = 'block'; moveTip(ev);
  }
  function moveTip(ev) {
    if (!tipEl || tipEl.style.display !== 'block') return;
    var w = tipEl.offsetWidth, hh = tipEl.offsetHeight, x = ev.clientX + 16, y = ev.clientY + 14;
    if (x + w > innerWidth - 8) x = ev.clientX - w - 12; if (y + hh > innerHeight - 8) y = Math.max(8, innerHeight - hh - 8);
    tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px';
  }
  function hideTip() { if (tipEl) tipEl.style.display = 'none'; }
  function tipOn(el, make) { el.addEventListener('mouseenter', function (e) { showTip(e, make()); }); el.addEventListener('mousemove', moveTip); el.addEventListener('mouseleave', hideTip); return el; }
  var LBL = {
    atk: 'ATQ extra', matk: 'ATQM extra', def: 'DEF', mdef: 'MDEF', hit: 'HIT', flee: 'FLEE', crit: 'CRIT', hp: 'HP', sp: 'SP', aspd: 'ASPD', atkPct: 'ATQ %', matkPct: 'ATQM %',
    defPct: 'DEF %', mdefPct: 'MDEF %', hpPct: 'HP %', spPct: 'SP %', aspdPct: 'Vel. ataque %', critPct: 'Chance crítico %', critDmg: 'Dano crítico %', dmgPhys: 'Dano físico %',
    dmgMagic: 'Dano mágico %', dmgBoth: 'Dano total %', dmgMelee: 'Corpo a corpo %', dmgRanged: 'À distância %', castVar: 'Conj. variável %', castFix: 'Conj. fixa %',
    afterCast: 'Pós-conjuração %', patk: 'P.ATQ', smatk: 'S.ATQM', res: 'RES', mres: 'MRES', hplus: 'H.PLUS', crate: 'C.RATE', perfHit: 'Precisão perfeita %', allStats: 'Todos os atributos',
    allTraits: 'Todos os traços', spCost: 'Custo de SP %', healPct: 'Cura recebida %', pflee: 'FLEE perfeito', critDef: 'Def. crítico',
    castFixPct: 'Conj. fixa %', expPct: 'EXP %', expCaos: 'EXP do Caos %', dropPct: 'Drop %', moveSpd: 'Vel. movimento %', regenHp: 'Regen. HP %', regenSp: 'Regen. SP %'
  };
  function lblKey(k) {
    if (LBL[k]) return LBL[k];
    if (STN[k]) return STN[k]; if (TRN[k]) return TRN[k];
    var p = k.split(':');
    var tp = { Phys: 'físico', Magic: 'mágico', Both: 'total' };
    if (p[0] === 'dmgRace') return 'Dano ' + (tp[p[2]] || '') + ' vs ' + (p[1] === '*' ? 'todas as raças' : p[1]) + ' %';
    if (p[0] === 'dmgEle') return 'Dano ' + (tp[p[2]] || '') + ' vs ' + p[1] + ' %';
    if (p[0] === 'dmgAtkEle') return 'Dano ' + p[1] + ' ' + (tp[p[2]] || '') + ' %';
    if (p[0] === 'dmgSize') return 'Dano ' + (tp[p[2]] || '') + ' vs ' + (p[1] === 'all' ? 'todos os tamanhos' : 'tam. ' + p[1]) + ' %';
    if (p[0] === 'dmgBoss') return 'Dano ' + (tp[p[1]] || '') + ' vs Chefe %';
    if (p[0] === 'dmgNormal') return 'Dano ' + (tp[p[1]] || '') + ' vs Normal %';
    if (p[0] === 'resEle') return 'Resist. ' + p[1] + ' %';
    if (p[0] === 'resRace') return 'Resist. ' + p[1] + ' %';
    if (p[0] === 'resSize') return 'Resist. tam. ' + p[1] + ' %';
    if (p[0] === 'ignDef') return 'Ignora DEF ' + (p[1] === 'race' ? 'da raça ' + p[2] : '(' + p[1] + ')') + ' %';
    if (p[0] === 'ignMdef') return 'Ignora MDEF ' + (p[1] === 'race' ? 'da raça ' + p[2] : '(' + p[1] + ')') + ' %';
    if (p[0] === 'skill') return 'Habilidade ' + p[1];
    return k;
  }

  // ---------- classes disponíveis no YggIdle ----------
  // Aprendiz e as 2ª classes comuns não existem no jogo: builds antigas migram para a transcendental
  var UPG = { nov: 'swo', kni: 'lor', cru: 'pal', wiz: 'hwz', sag: 'pro', hun: 'sni', bar: 'min', dan: 'gyp', pri: 'hpr', mon: 'cha', bla: 'whi', alc: 'cre', ass: 'asx', rog: 'sta' };
  var CGROUPS = [['Primeiras classes', ['swo', 'mag', 'aco', 'arc', 'mer', 'thi']],
    ['Transcendentais', ['lor', 'pal', 'hwz', 'pro', 'hpr', 'cha', 'sni', 'min', 'gyp', 'whi', 'cre', 'asx', 'sta']],
    ['Expandidas', ['tae', 'sg', 'sl', 'sup', 'nin', 'gun']]];

  // ---------- persistência ----------
  function ensure(x) {
    var d = E.newBuild();
    var o = Object.assign({}, d, x || {});
    o.stats = Object.assign({}, d.stats, o.stats); o.traits = Object.assign({}, d.traits, o.traits);
    o.opt = Object.assign({}, d.opt, o.opt); o.buffs = o.buffs || {}; o.skills = o.skills || {}; o.eq = o.eq || {}; o.extra = o.extra || [];
    o.sim = Object.assign({ mon: null, n: 1, farm: false, maxT: 120, mobDelay: 1.5, mobEle: 'Neutro', healPs: 0, spRegen: 1, rot: [], runs: 100 }, o.sim || {});
    o.tree = o.tree || {}; o.guides = o.guides || {}; o.sex = o.sex === 'f' ? 'f' : 'm';
    o.caos = Object.assign({ n: {}, side: 'yang', fury: 0 }, o.caos || {}); o.caos.n = o.caos.n || {}; o.caos.jw = o.caos.jw || [];
    o.cons = o.cons || []; o.xsk = o.xsk || {}; o.pet = +o.pet || 0;
    o.steps = Array.isArray(o.steps) ? o.steps.filter(function (s) { return s && s.st && s.tr; }) : [];
    o.goals = Array.isArray(o.goals) ? o.goals.filter(function (g) { return g && g.t && E.BT[g.t]; }) : [];
    o.freya = Array.isArray(o.freya) ? o.freya : []; o.marabo = Array.isArray(o.marabo) ? o.marabo : [];
    if ('stages' in o || 'stage' in o) migrateStages(o);
    o.stp = o.stp != null && o.steps[o.stp] ? +o.stp : null;
    if (o.steps.length && o.stp == null) { o.stp = o.steps.length - 1; stepApply(o, o.steps[o.stp]); }
    if (!o.opt.zone2) o.opt.zone2 = o.opt.traits ? 'sombrio' : 'normal';
    o.opt.traits = o.opt.zone2 === 'sombrio' || o.opt.zone2 === 'inferno'; o.opt.zone = o.opt.traits;
    if (UPG[o.cls]) o.cls = UPG[o.cls];
    if (!Y.classById[o.cls]) o.cls = 'lor';
    o.lv = Math.max(1, Math.min(175, +o.lv || 1));
    // descarta cartas/gemas fora do slot de origem (builds antigas ou importadas)
    Object.keys(o.eq).forEach(function (sl) {
      var e = o.eq[sl]; if (!e) return;
      var it0 = Y.itemById[e.id];
      if (it0 && !E.itemFits(sl, it0)) { delete o.eq[sl]; if (!o.eq[it0.only]) { o.eq[it0.only] = e; sl = it0.only; } else return; } // lado errado: passa para o lado certo se estiver livre
      var cs = E.cardSlot(sl, e);
      if (e.cards) e.cards = e.cards.map(function (cid) { return cid && E.cardFits(cs, cid) ? cid : 0; });
      if (e.gem) e.gem = e.gem.map(function (cid, gi) { return cid && E.cardFits(cs, cid, gi) ? cid : 0; });
    });
    // remove da árvore o que não pertence mais à classe (ex.: Adoramus, que só vem por item) e limita ao nível máximo
    var mx = {}; (Y.trees[o.cls] || []).forEach(function (tb) { tb.sk.forEach(function (s) { mx[s[0]] = s[1]; }); });
    Object.keys(o.tree).forEach(function (k) { if (!mx[k]) delete o.tree[k]; else if (o.tree[k] > mx[k]) o.tree[k] = mx[k]; });
    // bônus aleatórios: T5 não existe no YggIdle e as faixas foram corrigidas (0.2.3): traz cada linha para dentro da faixa do jogo
    Object.keys(o.eq).forEach(function (k) { var e = o.eq[k]; if (!e || typeof e !== 'object') return; if (e.tier > 4) e.tier = 4; clampLines(e); });
    return o;
  }
  function save() { if (TM) { if (TM.kind === 'caos') { ACC.caos.cur = b.caos; acctSave(); } return; } stepSync(); undoPush(); var ok = true; try { localStorage.setItem(LS, JSON.stringify(b)); } catch (e) { ok = false; } updateState(); return ok; }

  // ---------- desfazer / refazer (Ctrl+Z, Ctrl+Y) ----------
  // cada salvamento guarda a build anterior; mudanças em menos de 0,6 s viram um passo só
  var UH = [], UR = [], uCur = null, uT = 0, uBusy = false;
  function undoPush() {
    if (uBusy) return; var s = JSON.stringify(b); if (s === uCur) return;
    var now = Date.now();
    if (uCur != null && (now - uT >= 600 || !UH.length)) { UH.push(uCur); if (UH.length > 80) UH.shift(); }
    UR = []; uCur = s; uT = now; undoBtns();
  }
  function undoGo(d) {
    var from = d < 0 ? UH : UR, to = d < 0 ? UR : UH; if (!from.length) { toast(d < 0 ? 'Nada para desfazer' : 'Nada para refazer'); return; }
    to.push(uCur); uCur = from.pop(); uBusy = true;
    try { b = ensure(JSON.parse(uCur)); simRes = null; simCmp = null; gLv = b.lv; syncHeader(); refresh(true); uCur = JSON.stringify(b); } finally { uBusy = false; }
    uT = 0; undoBtns(); toast(d < 0 ? 'Desfeito' : 'Refeito');
  }
  function undoBtns() { var u = $('#btnUndo'), r = $('#btnRedo'); if (u) u.disabled = !UH.length; if (r) r.disabled = !UR.length; }
  function undoInit() {
    var nb = $('#btnNew'); if (nb && !$('#btnUndo')) {
      var u = h('button', { id: 'btnUndo', class: 'ghost', title: 'Desfazer (Ctrl+Z)', on: { click: function () { undoGo(-1); } } }, ['↶']);
      var r = h('button', { id: 'btnRedo', class: 'ghost', title: 'Refazer (Ctrl+Y ou Ctrl+Shift+Z)', on: { click: function () { undoGo(1); } } }, ['↷']);
      nb.parentNode.insertBefore(u, nb); nb.parentNode.insertBefore(r, nb);
    }
    uCur = JSON.stringify(b); undoBtns();
    document.addEventListener('keydown', function (e) {
      if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
      var tg = e.target, ed = tg && (tg.tagName === 'INPUT' || tg.tagName === 'TEXTAREA' || tg.tagName === 'SELECT' || tg.isContentEditable);
      var k = (e.key || '').toLowerCase();
      if (ed || TM) return;
      if (k === 'z' && !e.shiftKey) { e.preventDefault(); undoGo(-1); }
      else if (k === 'y' || (k === 'z' && e.shiftKey)) { e.preventDefault(); undoGo(1); }
    });
  }
  // ---------- biblioteca de builds ----------
  var LIB = 'yggplanner.lib', CUR = 'yggplanner.cur', curId = null, savedSnap = null;
  // Rascunhos locais, fora da build e de qualquer Link/Exportar.
  var DRAFT_WORK = 'yggplanner.drafts.working';
  var draftWorking = draftGet(DRAFT_WORK) || draftToken();
  draftSet(DRAFT_WORK, draftWorking);
  function draftGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function draftSet(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { } }
  function draftToken() { return 'w-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2); }
  function draftNewBuild() { draftWorking = draftToken(); draftSet(DRAFT_WORK, draftWorking); }
  function draftScope() { return 'yggplanner.drafts.v1.' + (curId || draftWorking); }
  function draftRead(k) { try { return JSON.parse(draftGet(k)) || {}; } catch (e) { return {}; } }
  function draftWrite(k, o) { draftSet(k, Object.keys(o).length ? JSON.stringify(o) : null); }
  function draftClear(k, id) { var o = draftRead(k); delete o[id]; draftWrite(k, o); }
  function draftField(el, id, original, onInput) {
    var k = draftScope(), saved = draftRead(k)[id];
    original = String(original || '');
    if (saved && saved.base === original && typeof saved.text === 'string') el.value = saved.text;
    el.addEventListener('input', function () {
      var o = draftRead(k);
      if (el.value === original) delete o[id]; else o[id] = { base: original, text: el.value };
      draftWrite(k, o); if (onInput) onInput();
    });
    return function () { draftClear(k, id); };
  }
  function stepDraftRemap(i, j) {
    var k = draftScope(), o = draftRead(k), n = {};
    Object.keys(o).forEach(function (id) {
      var m = /^step:(\d+):(.*)$/.exec(id);
      if (!m) { n[id] = o[id]; return; }
      var x = +m[1];
      if (j == null) { if (x === i) return; if (x > i) x--; }
      else if (x === i) x = j;
      else if (x >= Math.min(i,j) && x <= Math.max(i,j)) x += i < j ? -1 : 1;
      n['step:' + x + ':' + m[2]] = o[id];
    });
    draftWrite(k, n);
  }

  function libGet() { try { return JSON.parse(localStorage.getItem(LIB) || '{}'); } catch (e) { return {}; } }
  function libSet(o) { try { localStorage.setItem(LIB, JSON.stringify(o)); return true; } catch (e) { toast('Não foi possível salvar (armazenamento cheio ou bloqueado)'); return false; } }
  function snap() { var c = Object.assign({}, b); return JSON.stringify(c); }
  function updateState() {
    var el = $('#saveState'); if (!el) return;
    var lib = libGet(), inLib = curId && lib[curId];
    var dirty = !inLib || savedSnap !== snap();
    el.textContent = !inLib ? '● não salva' : dirty ? '● alterações não salvas' : '✓ salva';
    el.className = 'state ' + (!inLib || dirty ? 'warn' : 'ok');
  }
  function saveToLib(asNew) {
    var lib = libGet(), id = (!asNew && curId && lib[curId]) ? curId : 'b' + Date.now().toString(36);
    if (asNew || !b.name || b.name === 'Nova build') {
      var n = prompt('Nome da build:', asNew && b.name ? b.name + ' (cópia)' : (b.name === 'Nova build' ? '' : b.name));
      if (n === null) return; b.name = n.trim() || 'Sem nome'; $('#bName').value = b.name;
    }
    lib[id] = { name: b.name, ts: Date.now(), cls: b.cls, lv: b.lv, b: JSON.parse(JSON.stringify(b)) };
    if (!libSet(lib)) return;
    if (!curId) {
      var oldDrafts = draftScope(), d = draftGet(oldDrafts);
      if (d) { draftSet('yggplanner.drafts.v1.' + id, d); draftSet(oldDrafts, null); }
    }
    curId = id; try { localStorage.setItem(CUR, id); } catch (e) { }
    savedSnap = snap(); updateState(); toast('Build salva: ' + b.name);
  }
  function loadFromLib(id) {
    var e = libGet()[id]; if (!e) return;
    b = ensure(e.b); curId = id; try { localStorage.setItem(CUR, id); } catch (x) { }
    savedSnap = snap(); simRes = null; syncHeader(); refresh(true); closeModal(); toast('Carregada: ' + b.name);
  }
  function openLib() {
    var lib = libGet(), ids = Object.keys(lib).sort(function (a, c) { return lib[c].ts - lib[a].ts; });
    var box = h('div', { class: 'list', style: 'max-height:55vh' });
    if (!ids.length) box.appendChild(h('div', { class: 'it mut' }, ['Nenhuma build salva ainda. Use “Salvar”.']));
    ids.forEach(function (id) {
      var e = lib[id], cl = Y.classById[e.cls], d = new Date(e.ts);
      box.appendChild(h('div', { class: 'it', style: 'align-items:center;flex-wrap:wrap' }, [
        h('span', null, [h('b', null, [(id === curId ? '▶ ' : '') + e.name]), h('div', { class: 'tip' }, [(cl ? cl.n : '?') + ' · Nv ' + e.lv + ' · ' + d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })])]),
        h('span', { class: 'row', style: 'margin:0' }, [
          h('button', { class: 'pri', on: { click: function () { loadFromLib(id); } } }, ['Carregar']),
          h('button', { on: { click: function () { var n = prompt('Novo nome:', e.name); if (n === null) return; var l = libGet(); l[id].name = n.trim() || e.name; l[id].b.name = l[id].name; libSet(l); if (id === curId) { b.name = l[id].name; $('#bName').value = b.name; savedSnap = snap(); updateState(); } openLib(); } } }, ['Renomear']),
          h('button', { on: { click: function () { var l = libGet(), nid = 'b' + Date.now().toString(36); var c = JSON.parse(JSON.stringify(l[id])); c.name += ' (cópia)'; c.b.name = c.name; c.ts = Date.now(); l[nid] = c; libSet(l); openLib(); } } }, ['Duplicar']),
          h('button', { on: { click: function () { navigator.clipboard.writeText(JSON.stringify(e.b)).then(function () { toast('JSON copiado'); }); } } }, ['Copiar JSON']),
          h('button', { on: { click: function () { if (!confirm('Excluir “' + e.name + '”? Não dá para desfazer.')) return; var l = libGet(); delete l[id]; libSet(l); draftSet('yggplanner.drafts.v1.' + id, null); if (id === curId) { curId = null; savedSnap = null; draftNewBuild(); try { localStorage.removeItem(CUR); } catch (e) { } updateState(); } openLib(); } } }, ['Excluir'])])]));
    });
    openModal(h('div', null, [h('h3', null, ['Minhas builds (' + ids.length + ')']), box,
      h('div', { class: 'tip', style: 'margin-top:8px' }, ['Salvas apenas neste navegador. Para levar para outro computador, use Exportar ou Link.']),
      h('div', { class: 'row' }, [h('button', { class: 'pri', on: { click: function () { closeModal(); saveToLib(true); } } }, ['Salvar atual como nova']), h('button', { on: { click: closeModal } }, ['Fechar'])])]));
  }
  function load() { try { var s = localStorage.getItem(LS); if (s) return ensure(JSON.parse(s)); } catch (e) { } return ensure(); }
  // ---------- steps = etapas da build ----------
  // cada step é uma build completa numa faixa de nível (nível, atributos, equipamentos, habilidades, buffs e pet), com mapa e instrução.
  // O step ativo fica nos campos normais da build (b) e volta para b.steps[b.stp] a cada salvamento. Sem steps, a build é livre.
  var STK = ['lv', 'stats', 'traits', 'bonusPts', 'bonusTraitPts', 'eq', 'tree', 'skills', 'buffs', 'pet'], SKF = { lv: 'ate', stats: 'st', tree: 'tr' };
  function skf(k) { return SKF[k] || k; }
  function cl(x) { return x === undefined ? x : JSON.parse(JSON.stringify(x)); }
  function trClean(t) { var r = {}; Object.keys(t || {}).forEach(function (a) { if (t[a]) r[a] = t[a]; }); return r; }
  // step a partir de uma build (o); meta: de, ate, map, nota, caos
  function stepFrom(o, meta) {
    var s = Object.assign({ de: 1, map: '', nota: '', caos: true }, meta || {});
    STK.forEach(function (k) { if (k !== 'lv') s[skf(k)] = cl(o[k]); });
    s.tr = trClean(o.tree); if (s.ate == null) s.ate = o.lv; s.ate = Math.max(s.de, s.ate); return s;
  }
  // carrega os campos do step numa build
  function stepApply(o, s) { STK.forEach(function (k) { var v = k === 'lv' ? s.ate : s[skf(k)]; if (v !== undefined) o[k] = cl(v); }); return o; }
  // guarda a build ativa no step ativo
  function stepSync() {
    if (b.stp == null) return; var s = b.steps[b.stp]; if (!s) { b.stp = null; return; }
    STK.forEach(function (k) { if (k !== 'lv') s[skf(k)] = cl(b[k]); }); s.tr = trClean(b.tree);
    s.ate = b.lv; if (s.de > s.ate) s.de = s.ate;
    var had = s.jc != null && s.jl, j0 = jobOf(s), jb = jobFit(s.tr, j0);
    if (!had || jb.jc !== j0.jc || jb.jl !== j0.jl) { s.jc = jb.jc; s.jl = jb.jl; if (had) toast('Nível de classe subiu: ' + jobName(jb)); }
  }
  // builds antigas: as etapas Início / Meio / Fim do Jogo e os steps antigos (só atributos e habilidades) viram steps completos
  function migrateStages(o) {
    var N = ['Início', 'Meio do Jogo', 'Fim do Jogo'], cur = o.stage === 0 || o.stage === 1 ? o.stage : 2, st = isObj(o.stages) ? o.stages : {};
    o.steps.forEach(function (s) { STK.forEach(function (k) { var f = skf(k); if (k !== 'lv' && s[f] === undefined) s[f] = cl(o[k]); }); if (s.caos === undefined) s.caos = cur === 2; });
    var same = o.steps.filter(function (s) { return s.ate === o.lv && JSON.stringify(s.st) === JSON.stringify(o.stats) && JSON.stringify(s.tr) === JSON.stringify(trClean(o.tree)); })[0];
    var add = [];
    [0, 1, 2].forEach(function (i) {
      var x = i === cur ? null : st[i]; if (!isObj(x)) return;
      var s = stepFrom(Object.assign({}, o, x), { caos: i === 2, nota: 'Etapa ' + N[i] + ' (convertida)' }); s._c = 1; add.push(s);
    });
    var curS = null;
    if (!same && (add.length || o.steps.length)) { curS = stepFrom(o, { caos: cur === 2, nota: 'Etapa ' + N[cur] + ' (convertida)' }); curS._c = 1; add.splice(add.filter(function (s, k) { return k < cur; }).length, 0, curS); }
    if (add.length) {
      var all = o.steps.concat(add).sort(function (x, y) { return x.ate - y.ate; });
      all.forEach(function (s, i) { if (s._c) { s.de = i ? Math.min(s.ate, all[i - 1].ate + 1) : 1; delete s._c; } });
      o.steps = all;
    }
    var act = same || curS; o.stp = act ? o.steps.indexOf(act) : null;
    delete o.stages; delete o.stage;
  }
  function setStep(i, quiet) {
    if (i === b.stp || !b.steps[i]) return; stepSync();
    stepApply(b, b.steps[i]); b.stp = i; b = ensure(b);
    simRes = null; simCmp = null; gLv = b.lv; syncHeader(); refresh(true);
    if (wzResume && wzResume.i !== i) wzResume = null;
    if (!quiet) toast(stepName(i));
  }
  // build completa de um step (o ativo é a própria b) e o cálculo dela, com cache
  var stgCache = {};
  function stepBuild(i) {
    if (i == null || i === b.stp) return b; var s = b.steps[i]; if (!s) return null;
    var o = cl(b); stepApply(o, s); o.stp = i; return ensure(o);
  }
  function stepR(i) {
    if (i == null || i === b.stp) return R; var o = stepBuild(i); if (!o) return null;
    var key = JSON.stringify(o); if (stgCache[i] && stgCache[i].k === key) return stgCache[i].r;
    var r = E.compute(o); stgCache[i] = { k: key, r: r }; return r;
  }
  function stTitle(i) { var s = b.steps[i]; return 'Step ' + (i + 1) + (s && s.nome ? ' · ' + s.nome : ''); }
  function stepName(i) { var s = b.steps[i]; return s ? stTitle(i) + ' (Nv ' + s.de + '–' + s.ate + ')' : 'build livre'; }
  // renomear direto na barra/lista (duplo clique): campo no lugar do nome; Enter ou sair do campo salva, Esc desiste
  function renameInline(el, i) {
    var s = b.steps[i]; if (!s) return;
    var inp = h('input', { type: 'text', class: 'stren', maxlength: 40, value: s.nome || '', placeholder: 'Step ' + (i + 1) });
    var done = false;
    function fin(ok) { if (done) return; done = true; if (ok) { var v = inp.value.trim(); if (v) s.nome = v; else delete s.nome; stepsToGuide(); save(); } refresh(true); }
    inp.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') fin(true); else if (e.key === 'Escape') fin(false); });
    inp.addEventListener('blur', function () { fin(true); });
    inp.addEventListener('click', function (e) { e.stopPropagation(); });
    el.innerHTML = ''; el.appendChild(inp); setTimeout(function () { inp.focus(); inp.select(); }, 0);
  }
  var CPG = [['atr', 'Nível e atributos', ['lv', 'stats', 'traits', 'bonusPts', 'bonusTraitPts']], ['eq', 'Equipamentos', ['eq']], ['hab', 'Habilidades e buffs', ['tree', 'skills', 'buffs']]];
  function openStageCopy() {
    stepSync();
    var alvo = h('select', null, b.steps.map(function (s, i) { return i === b.stp ? null : h('option', { value: i }, [stepName(i)]); }));
    var cks = CPG.map(function (g) { return h('input', { type: 'checkbox', checked: g[0] !== 'atr' }); });
    openModal(h('div', null, [h('h3', null, ['Copiar do ' + stepName(b.stp) + ' para outro step']),
      h('div', { class: 'row' }, [h('label', { class: 'inl' }, ['Step de destino ', alvo])]),
      h('div', { class: 'cpgrid' }, CPG.map(function (g, i) { return h('label', { class: 'inl' }, [cks[i], ' ' + g[1]]); })),
      h('div', { class: 'tip' }, ['O que for marcado substitui o que o step de destino tinha. O resto dele fica como estava.']),
      h('div', { class: 'row' }, [h('button', { class: 'pri', on: { click: function () {
        var i = +alvo.value, st = b.steps[i], n = 0; if (!st) return;
        CPG.forEach(function (g, gi) { if (cks[gi].checked) { n++; g[2].forEach(function (k) { if (k === 'lv') return; st[skf(k)] = k === 'tree' ? trClean(b.tree) : cl(b[k]); }); } });
        if (!n) { toast('Marque pelo menos uma parte'); return; }
        save(); closeModal(); drawStats(); drawTab(); toast('Copiado para o ' + stepName(i));
      } } }, ['Copiar']), h('button', { on: { click: closeModal } }, ['Cancelar'])])]));
  }
  // barra de steps nas abas Status, Equipamentos, Habilidades e Simulação: troca o step ativo
  function stageBar() {
    var S = b.steps;
    return h('div', { class: 'stgbar' }, [h('span', { class: 'mut' }, ['Step']),
      S.length ? h('span', { class: 'seg2 stpseg' }, S.map(function (s, i) {
        var bt = h('button', { class: i === b.stp ? 'on' : '', title: stTitle(i) + (s.nota ? ': ' + s.nota : '') + ' · ' + jobName(jobOf(s)) + (s.map ? ' · mapa ' + ((Y.maps[s.map] || [s.map])[0]) : '') + (s.caos === false ? ' · sem Árvore do Caos' : '') + '\nDuplo clique: renomear', on: { click: function () { setStep(i); }, dblclick: function (e) { e.preventDefault(); renameInline(bt, i); } } },
          [s.nome ? h('span', { class: 'stnm' }, [(i + 1) + '. ' + s.nome]) : 'Step ' + (i + 1), h('small', null, ['Nv ' + s.de + '–' + s.ate])]);
        return bt;
      })) : h('span', { class: 'mut' }, ['build livre']),
      b.stp != null ? h('button', { class: 'sm ghost', title: 'Nome, faixa de nível, mapa, atributos, habilidades, equipamentos e instrução deste step', on: { click: function () { stepModal(b.stp); } } }, ['✎']) : null,
      wzResume ? h('button', { class: 'sm pri', title: 'Volta para a janela do step, na etapa em que você parou', on: { click: function () { var w = wzResume; if (w.i !== b.stp) setStep(w.i, true); w.open(); } } }, ['↩ Continuar o Step ' + (wzResume.i + 1)]) : null,
      S.length > 1 ? h('button', { class: 'ghost sm', title: 'Copia atributos, equipamentos e/ou habilidades deste step para outro', on: { click: openStageCopy } }, ['Copiar para…']) : null,
      h('button', { class: 'ghost sm', title: 'Compara dois steps (ou builds salvas) lado a lado: status, dano e EXP/h', on: { click: openCompare } }, ['⇄ Comparar']),
      h('button', { class: 'sm', title: S.length ? 'Novo step no fim da jornada, começando como cópia deste' : 'Transforma a build atual no Step 1', on: { click: function () { stepNew(); } } }, ['＋ Step']),
      h('small', { class: 'mut' }, [S.length ? 'O que você muda nas abas vale para o step ativo.' : 'Crie steps para montar a jornada: cada um guarda nível, atributos, equipamentos e habilidades.'])]);
  }

  // ---------- steps de evolução: o jogador monta a jornada em passos (faixa de nível, mapa, atributos e habilidades) ----------
  // cada step guarda uma foto da build no nível final da faixa; vai junto no Exportar e no Link
  var STN3 = { str: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', dex: 'DES', luk: 'SOR' };
  // menor nível cujos pontos de atributo pagam os atributos st (null se nem o Nv 175 paga)
  function lvForStats(st, from) { var need = E.statSpent(st), bp = b.bonusPts || 0, lv = Math.max(1, from || 1); while (lv <= 175 && E.statPointsTotal(lv, b.cls, b.opt) + bp < need) lv++; return lv > 175 ? null : lv; }
  // a aba Status nunca fica com pontos negativos: pedir mais pontos sobe o nível; se nem o Nv 175 paga, o atributo volta
  function fitStatLv(k) {
    var lv = lvForStats(b.stats, b.lv);
    if (lv == null) { while (b.stats[k] > 1 && lvForStats(b.stats, b.lv) == null) b.stats[k]--; lv = lvForStats(b.stats, b.lv) || b.lv; toast('Nem o Nv 175 tem pontos para mais ' + STN3[k] + ': ficou em ' + b.stats[k]); }
    if (lv > b.lv) { b.lv = lv; syncHeader(); toast('Nível subiu para ' + lv + ' para pagar os atributos'); }
  }
  function stepPts(lv, st, bonus) { var tot = E.statPointsTotal(lv, b.cls, b.opt) + (bonus == null ? (b.bonusPts || 0) : (+bonus || 0)), used = E.statSpent(st); return { tot: tot, used: used, free: tot - used }; }
  // pontos de habilidade: cada aba libera os pontos ao longo da faixa de níveis dela no guia (editável no Guia > Editar)
  function stepSkPtsLv(tr, L) {
    var T = tabsOf(), RG = skRanges(T, guide());
    return T.map(function (tb, i) {
      var u = 0; tb.sk.forEach(function (s) { if (!s[5]) u += tr[s[0]] || 0; });
      var r = RG[i], p = tb.pts, got = 0;
      for (var k = 1; k <= p; k++) if (Math.round(r[0] + (r[1] - r[0]) * (k - 1) / Math.max(1, p - 1)) <= (L || 175)) got++;
      return { n: tb.n, u: u, p: p, av: got, r: r };
    });
  }
  // menor nível de base que paga os atributos (os pontos de habilidade vêm do nível de classe)
  function stepMinLv(st, tr, from) { return lvForStats(st, from); }
  // ---------- nível de classe do step ----------
  // jc = aba da árvore (classe) em que o personagem está no step; jl = nível de classe nela. Cada nível de classe dá 1 ponto de
  // habilidade; os pontos de uma classe sobem as abas dela e das anteriores (como no jogo).
  function jobMax(T, c) { return (T[c] ? T[c].pts : 0) + 1; }
  function jobDefault(L) { var sk = stepSkPtsLv({}, L), c = 0; sk.forEach(function (x, i) { if (x.av > 0) c = i; }); return { jc: c, jl: (sk[c] ? sk[c].av : 0) + 1 }; }
  function jobOf(s) { return s && s.jc != null && s.jl ? { jc: s.jc, jl: s.jl } : jobDefault(s ? s.ate : b.lv); }
  function jobPts(T, jb) { return T.map(function (tb, k) { return k < jb.jc ? tb.pts : k === jb.jc ? Math.max(0, Math.min(tb.pts, jb.jl - 1)) : 0; }); }
  function jobTot(T, jb) { return jobPts(T, jb).reduce(function (a, c) { return a + c; }, 0); }
  function skBudget(tr, jb) {
    var T = tabsOf(), P = jobPts(T, jb), used = T.map(function (tb) { var u = 0; tb.sk.forEach(function (x) { if (!x[5]) u += tr[x[0]] || 0; }); return u; });
    var ok = true, su = 0, sp = 0; for (var k = T.length - 1; k >= 0; k--) { su += used[k]; sp += P[k]; if (su > sp) ok = false; }
    return { T: T, P: P, used: used, u: su, av: sp, ok: ok };
  }
  // menor nível de classe, a partir do atual (subindo de classe se preciso), em que as habilidades cabem
  function jobFit(tr, jb) {
    var T = tabsOf(); if (!T.length) return jb;
    var c = Math.min(jb.jc, T.length - 1), j = Math.max(1, Math.min(jb.jl, jobMax(T, c)));
    for (;;) { if (skBudget(tr, { jc: c, jl: j }).ok) return { jc: c, jl: j }; if (j < jobMax(T, c)) j++; else if (c < T.length - 1) { c++; j = 1; } else return { jc: c, jl: j, full: 1 }; }
  }
  function jobName(jb) { var T = tabsOf(); return (T[jb.jc] ? T[jb.jc].n : '?') + ' · Nv de classe ' + jb.jl; }
  // o que impede salvar o step: pontos sobrando ou a mais, mapa e instrução
  function stepProblems(L, st, tr, map, nota, warn, jb) {
    warn = warn || [];  // pontos sobrando só avisam (o jogador pode querer guardar pontos); o resto trava o salvar
    var out = [], p = stepPts(L, st), minC = Infinity;
    E.ST.forEach(function (k) { if (st[k] < E.STAT_MAX) minC = Math.min(minC, E.statCost(st[k])); });
    if (p.free < 0) out.push('Atributos: ' + fmt(-p.free) + ' ponto(s) a mais do que o Nv ' + L + ' dá. Tire pontos na aba Status.');
    else if (p.free >= minC) warn.push('Atributos: sobram ' + fmt(p.free) + ' ponto(s) no Nv ' + L + ' (dá para salvar assim, guardando pontos).');
    jb = jb || jobDefault(L); var bd = skBudget(tr, jb);
    if (!bd.ok) out.push('Habilidades: mais pontos do que ' + jobName(jb) + ' dá. Suba o nível de classe ou tire pontos.');
    else if (bd.u < bd.av) warn.push('Habilidades: sobram ' + (bd.av - bd.u) + ' ponto(s) em ' + jobName(jb) + ' (dá para salvar assim, guardando pontos).');
    if (!map) out.push('Escolha o mapa onde o personagem upa neste step.');
    if (!nota || nota.trim().length < 5) out.push('Escreva uma instrução para o step (o que fazer, o que priorizar).');
    return out;
  }
  // a rota de mapas do guia acompanha os steps: cada step com mapa vira um mapa da rota na faixa de nível dele
  function huntTargets(code, ids) {
    if (!Array.isArray(ids) || !code) return [];
    var allowed = ((Y.mapInfo[code] || {}).mob || []).map(function (r) { return +r[0]; });
    return Array.from(new Set(ids.map(Number))).filter(function (id) { return allowed.indexOf(id) !== -1; });
  }
  function stepsToGuide() {
    var w = gw(); w.maps = (w.maps || []).filter(function (e) { return !e.st; });
    (b.steps || []).forEach(function (s, i) { if (s.map) w.maps.push({ m: s.map, de: s.de, ate: s.ate, nota: stTitle(i) + (s.nota ? ': ' + s.nota : ''), st: 1, hunt: huntTargets(s.map, s.hunt) }); });
  }
  function stepSnap(de, ate, map, nota) {
    var tr = {}; Object.keys(b.tree || {}).forEach(function (a) { if (b.tree[a]) tr[a] = b.tree[a]; });
    return { de: de, ate: ate, map: map || '', st: cl(b.stats), tr: tr, nota: nota || '' };
  }
  // com reset no step, a comparação parte do zero (atributos em 1, árvore vazia) em vez do step anterior
  function stepDiff(prev, s) {
    var out = []; if (s.rsa) prev = null;
    E.ST.forEach(function (k) { var d = s.st[k] - (prev ? prev.st[k] : 1); if (d) out.push((d > 0 ? '+' : '') + d + ' ' + STN3[k]); });
    return out;
  }
  function stepSkDiff(prev, s) {
    var out = []; if (s.rsh) prev = null;
    Object.keys(s.tr).forEach(function (a) { var p = prev ? prev.tr[a] || 0 : 0; if (s.tr[a] > p) out.push({ ae: a, de: p, lv: s.tr[a] }); });
    if (prev) Object.keys(prev.tr).forEach(function (a) { var x = s.tr[a] || 0; if (x < prev.tr[a]) out.push({ ae: a, de: prev.tr[a], lv: x, down: 1 }); });
    return out;
  }
  // atributos / habilidades que baixaram em relação ao step anterior sem reset marcado (no jogo só dá com reset)
  function stDrop(prev, s) { return !prev || s.rsa ? [] : E.ST.filter(function (k) { return (s.st[k] || 1) < (prev.st[k] || 1); }); }
  function skDrop(prev, s) { return !prev || s.rsh ? [] : Object.keys(prev.tr).filter(function (a) { return (s.tr[a] || 0) < prev.tr[a]; }); }
  // marcos do step: troca de classe e resets (aparecem na lista, no guia e no gráfico)
  function stepEvents(prev, s, jb) {
    var T = tabsOf(), out = [], j1 = jb || jobOf(s), j0 = prev ? jobOf(prev) : null;
    if (j0 && j1.jc > j0.jc) out.push({ k: 'job', t: '▲ Troca de classe: ' + (T[j0.jc] || {}).n + ' → ' + (T[j1.jc] || {}).n, tt: 'Neste step o personagem muda para ' + (T[j1.jc] || {}).n + ' (Nv ' + s.de + ')' });
    if (s.rsa) out.push({ k: 'rsa', t: '↺ Reset de atributos', tt: 'No início do step (Nv ' + s.de + ') os atributos são resetados e redistribuídos do zero' });
    if (s.rsh) out.push({ k: 'rsh', t: '↺ Reset de habilidades', tt: 'No início do step (Nv ' + s.de + ') as habilidades são resetadas e redistribuídas do zero' });
    return out;
  }
  function evChips(ev) { return ev.map(function (e) { return h('span', { class: 'evchip ' + e.k, title: e.tt }, [e.t]); }); }
  // linha de diferenças: atributos (+ verde, − vermelho) e habilidades com ícone
  function diffLine(dd, sd, lead) {
    var w = h('div', { class: 'dline' }, lead ? [h('small', null, [lead])] : []);
    dd.forEach(function (x) { w.appendChild(h('span', { class: 'dv ' + (x.charAt(0) === '-' ? 'neg' : 'pos') }, [x])); });
    sd.forEach(function (x) { var c = h('span', { class: 'dk ' + (x.down ? 'neg' : x.de ? 'pos' : 'new') }, [skillIcon(x.ae), skLabel(x.ae) + ' ', h('b', null, [x.de + '→' + x.lv])]); skTip(c, x.ae, x.lv || x.de, null); w.appendChild(c); });
    return w;
  }
  // novo step: no fim da jornada, começando como cópia do step ativo (ou da build livre, que vira o Step 1)
  function stepNew() {
    stepSync(); var S = b.steps, back = b.stp, last = S[S.length - 1];
    var de = last ? Math.min(175, last.ate + 1) : 1, j0 = back != null ? jobOf(S[back]) : jobDefault(b.lv), s = stepFrom(b, { de: de, ate: Math.max(de, b.lv), caos: back != null ? S[back].caos !== false : true, jc: j0.jc, jl: j0.jl });
    S.push(s);
    if (back == null) b.stp = S.length - 1; else setStep(S.length - 1, true);
    b.lv = s.ate; syncHeader();
    stepModal(S.length - 1, { back: back });
  }
  function stepRemove(i) {
    var S = b.steps, act = b.stp; stepSync();
    stepDraftRemap(i, null); S.splice(i, 1);
    if (i === act) { b.stp = null; if (S.length) { var j = Math.min(i, S.length - 1); stepApply(b, S[j]); b.stp = j; b = ensure(b); syncHeader(); } }
    else if (act != null && act > i) b.stp = act - 1;
  }
  function stepMove(i, d) { var S = b.steps; stepSync(); var a = S[b.stp]; var moved = S[i]; moveIt(S, i, d); if (moved && S.indexOf(moved) !== i) stepDraftRemap(i, S.indexOf(moved)); if (a) b.stp = S.indexOf(a); }
  // janela do step em etapas: nome, nível e classe, mapa, atributos, habilidades, equipamentos e revisão.
  // As etapas podem ser abertas em qualquer ordem; “Equipamentos” leva à aba e o botão “Continuar” traz de volta.
  var WZ = ['Nome', 'Nível e classe', 'Mapa', 'Atributos', 'Habilidades', 'Equipamentos', 'Instrução e revisão'];
  var wzResume = null; // { i, open } enquanto a janela do step está minimizada (editando equipamentos na aba)
  function stepModal(idx, nw, stage0) {
    if (idx !== b.stp) setStep(idx, true);
    wzResume = null;
    var S = b.steps, cur0 = S[idx], prev = S[idx - 1], map = cur0.map || '', stage = stage0 || 0;
    var targets = Object.create(null);
    if (map) targets[map] = huntTargets(map, cur0.hunt);
    function huntEditor() {
      var mob = ((Y.mapInfo[map] || {}).mob || []);
      if (!mob.length) return null;
      var picks = targets[map] || (targets[map] = []), count = h('small', { class:'mut', 'aria-live':'polite' });
      function updateCount() { count.textContent = picks.length ? picks.length + (picks.length === 1 ? ' alvo prioritário' : ' alvos prioritários') : 'Nenhum alvo prioritário'; }
      updateCount();
      return h('section', { class:'hunt-editor' }, [
        h('div', { class:'row' }, [h('b', null, ['Prioridade de caça']), h('span', {class:'grow'}), count]),
        h('div', { class:'tip' }, ['Clique nos monstros que este step deve priorizar. As marcações são salvas com o step e não alteram a simulação.']),
        h('div', { class:'hunt-list' }, [mobTable(mob, true, 0, { ids:picks, change:function (id) {
          var i = picks.indexOf(id); if (i === -1) picks.push(id); else picks.splice(i, 1);
          updateCount(); return i === -1;
        } })])
      ]);
    }
    var box = h('div', { class: 'wzbody' });
    var iNome = h('input', { type: 'text', class: 'wzname', maxlength: 40, value: cur0.nome || '', placeholder: 'ex.: Começo em Prontera, Troca para Lorde, Farm de Orc…' });
    var iDe = h('input', { type: 'number', class: 'num', min: 1, max: 175, value: cur0.de, style: 'width:64px' });
    var iAte = h('input', { type: 'number', class: 'num', min: 1, max: 175, value: cur0.ate, style: 'width:64px' });
    var iNota = h('textarea', { class: 'stnota', placeholder: 'Instrução do step (obrigatória): ex. “upar no mapa até o Nv 32, priorizando FOR e Golpe Fulminante; fazer a missão de liberação do T2”' }, [cur0.nota || '']);
    var draftPendingStep = !!nw;
    function keepNewStep() { if (draftPendingStep) { draftPendingStep = false; save(); drawTab(); } }
    var clearNome = draftField(iNome, 'step:' + idx + ':nome', cur0.nome, keepNewStep);
    var clearNota = draftField(iNota, 'step:' + idx + ':nota', cur0.nota, keepNewStep);
    var iCaos = h('input', { type: 'checkbox', checked: cur0.caos !== false });
    var rs = { a: !!cur0.rsa, h: !!cur0.rsh };
    var iRa = h('input', { type: 'checkbox', checked: rs.a, on: { change: function () { rs.a = iRa.checked; draw(); } } });
    var iRh = h('input', { type: 'checkbox', checked: rs.h, on: { change: function () { rs.h = iRh.checked; draw(); } } });
    function zeroSt() { E.ST.forEach(function (k) { b.stats[k] = 1; }); rs.a = iRa.checked = true; refresh(false); draw(); toast('Atributos zerados: redistribua para este step'); }
    function zeroSk() { var q = {}; tabsOf().forEach(function (tb) { tb.sk.forEach(function (x) { if (x[5] && b.tree[x[0]]) q[x[0]] = b.tree[x[0]]; }); }); b.tree = q; rs.h = iRh.checked = true; refresh(false); draw(); toast('Habilidades zeradas (as de missão ficam): redistribua para este step'); }
    var JT = tabsOf(), job = jobOf(cur0);
    var iJc = h('select', { on: { change: function () { job.jc = +iJc.value; job.jl = Math.min(job.jl, jobMax(JT, job.jc)); iJl.value = job.jl; draw(); } } }, JT.map(function (tb, i) { return h('option', { value: i, selected: i === job.jc }, [tb.n]); }));
    var iJl = h('input', { type: 'number', class: 'num', min: 1, max: 70, value: job.jl, style: 'width:56px', on: { change: function () { job.jl = Math.max(1, Math.min(jobMax(JT, job.jc), +iJl.value || 1)); draw(); } } });
    var msg = h('div', { class: 'stprob' }), saveBt = h('button', { class: 'pri', on: { click: function () { save1(); } } });
    var pills = h('div', { class: 'wzsteps' }), head = h('h3');
    var backBt = h('button', { on: { click: function () { go(stage - 1); } } }, ['← Voltar']);
    var nextBt = h('button', { class: 'pri', on: { click: function () { go(stage + 1); } } });
    var mapBt = h('button', { class: 'sm', on: { click: function () { pickMap(function (m) { map = m; setTimeout(open, 0); }, [+iDe.value || 1, +iAte.value || 1], +iAte.value || 1); } } });
    function title() { var n = iNome.value.trim(); return (nw ? 'Novo step ' : 'Step ') + (idx + 1) + (n ? ' · ' + n : '') + (nw && prev ? ' (cópia do Step ' + ((nw.back != null ? nw.back : idx - 1) + 1) + ')' : ''); }
    function go(i) { stage = Math.max(0, Math.min(WZ.length - 1, i)); draw(); var f = box.querySelector('input:not([type=checkbox]),textarea'); if (f && stage !== 3) setTimeout(function () { try { f.focus(); } catch (e) { } }, 0); }
    function cancel() {
      closeModal(); wzResume = null;
      if (nw) { var back = nw.back; stepRemove(idx); if (back != null && b.steps[back]) setStep(back, true); else { b.stp = back != null ? b.stp : null; } save(); refresh(true); }
      else refresh(true);
    }
    // equipamentos: a janela fica minimizada; a barra de steps mostra “Continuar o Step N”
    function toEquip() {
      wzResume = { i: idx, open: function () { openModal(shell, 'wide'); draw(); } };
      closeModal(); tab = 'equip'; refresh(true); toast('Monte os equipamentos do step e use “↩ Continuar o Step ' + (idx + 1) + '” para voltar');
    }
    var discardDraftBt = h('button', { class: 'ghost', on: { click: function () {
      if (!confirm('Descartar o nome e a instrução ainda não salvos deste step?')) return;
      iNome.value = cur0.nome || ''; iNota.value = cur0.nota || '';
      clearNome(); clearNota(); draw();
    } } }, ['Descartar rascunho']);
    function draftButtons() {
      discardDraftBt.hidden = iNome.value === (cur0.nome || '') && iNota.value === (cur0.nota || '');
    }
    iNota.addEventListener('input', draftButtons);
    iNome.addEventListener('input', function () { head.textContent = title(); draftButtons(); });
    iNome.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); go(stage + 1); } });
    var shell = h('div', { class: 'wz' }, [head, pills, box, msg,
      h('div', { class: 'row wzfoot' }, [h('button', { class: 'ghost', on: { click: cancel } }, [nw ? 'Cancelar (descarta o step)' : 'Fechar']), nw ? h('button', { class: 'ghost', on: { click: function () { keepNewStep(); closeModal(); } } }, ['Fechar (guarda rascunho)']) : null, discardDraftBt, h('span', { class: 'grow' }), backBt, nextBt, saveBt])]);
    function open() { openModal(shell, 'wide'); draw(); }
    function eqList() {
      var rows = E.SLOTS.filter(function (sl) { return !E.EXTRA_SLOT[sl]; }).map(function (sl) {
        var e = b.eq[sl], it = e && Y.itemById[e.id];
        return h('div', { class: 'wzeq' + (it ? '' : ' none') }, [h('small', null, [E.SLOT_NAMES[sl]]), it ? itemIcon(it.id) : null, it ? (e.ref ? '+' + e.ref + ' ' : '') + it.n : '—']);
      });
      return h('div', { class: 'wzeqs' }, rows);
    }
    function draw() {
      head.textContent = title(); draftButtons();
      pills.innerHTML = '';
      WZ.forEach(function (n, i) { pills.appendChild(h('button', { class: 'sm' + (i === stage ? ' on' : i < stage ? ' done' : ''), on: { click: function () { go(i); } } }, [h('b', null, [String(i + 1)]), ' ' + n])); });
      box.innerHTML = '';
      var L = Math.max(1, Math.min(175, +iAte.value || 1)), up = '';
      // pediu mais pontos do que o nível dá: o “Nv até” sobe até caber (atributos e pontos de habilidade de cada aba)
      var need = stepMinLv(b.stats, b.tree || {}, Math.max(1, +iDe.value || 1));
      if (need && need > L) { up = 'O “Nv até” subiu de ' + L + ' para ' + need + ' para caber os pontos de atributo e de habilidade usados.'; L = need; iAte.value = L; }
      if (L < (+iDe.value || 1)) iDe.value = L;
      // habilidades a mais do que o nível de classe dá: o nível de classe sobe (e a classe, se preciso)
      var jf = jobFit(b.tree || {}, job);
      if (jf.jc !== job.jc || jf.jl !== job.jl) { up = (up ? up + ' ' : '') + 'O nível de classe subiu para ' + jobName(jf) + ' para caber as habilidades.'; job.jc = jf.jc; job.jl = jf.jl; iJc.value = job.jc; iJl.value = job.jl; }
      iJl.max = jobMax(JT, job.jc);
      var p = stepPts(L, b.stats), bd = skBudget(b.tree || {}, job);
      var cur = stepSnap(+iDe.value, L, map, ''); cur.rsa = rs.a; cur.rsh = rs.h;
      var dd = stepDiff(prev, cur), sd = stepSkDiff(prev, cur), ev = stepEvents(prev, cur, job);
      var stLine = h('span', { class: p.free < 0 ? 'bad' : p.free ? 'warn' : 'ok' }, ['Atributos no Nv ' + L + ': ', h('b', null, [fmt(p.used) + ' / ' + fmt(p.tot)]), p.free < 0 ? ' · faltam ' + fmt(-p.free) + ' pontos nesse nível' : p.free ? ' · sobram ' + fmt(p.free) : ' · tudo distribuído']);
      var skLine = h('span', { class: !bd.ok ? 'bad' : bd.u < bd.av ? 'warn' : 'ok' }, ['Habilidades em ' + jobName(job) + ': ', h('b', null, [bd.u + ' / ' + bd.av]), bd.u < bd.av ? ' · sobram ' + (bd.av - bd.u) : bd.ok ? ' · tudo distribuído' : ''].concat(bd.T.map(function (tb, i) { return h('span', { class: 'stsk', title: tb.n + ': ' + bd.used[i] + ' ponto(s) usados; a classe dá ' + bd.P[i] + ' neste nível de classe' }, [tb.n + ' ' + bd.used[i] + '/' + bd.P[i]]); })));
      function tip(t) { box.appendChild(h('div', { class: 'tip' }, [t])); }
      if (up) box.appendChild(h('div', { class: 'note ok' }, [h('i', null, ['▲']), up]));
      if (stage === 0) {
        tip((nw ? 'O step começou como cópia' + (prev ? ' do anterior' : ' da build atual') + ': ajuste só o que muda. ' : '') + 'Dê um nome para achar o step fácil na barra e no guia (opcional; sem nome, aparece como “Step ' + (idx + 1) + '”).');
        box.appendChild(h('label', { class: 'wzlbl' }, ['Nome do step', iNome]));
      } else if (stage === 1) {
        box.appendChild(h('div', { class: 'row' }, ['Do Nv ', iDe, ' ao Nv ', iAte]));
        box.appendChild(h('div', { class: 'row' }, [h('label', { class: 'inl', title: 'Em que classe o personagem está neste step e o nível de classe: cada nível dá 1 ponto de habilidade' }, ['Classe ', iJc, ' Nv de classe ', iJl])]));
        box.appendChild(h('div', { class: 'row' }, [h('label', { class: 'inl', title: 'Os bônus da Árvore do Caos entram nos status e na simulação deste step' }, [iCaos, ' Árvore do Caos ativa neste step'])]));
        if (ev.length) box.appendChild(h('div', { class: 'evrow' }, evChips(ev)));
        box.appendChild(h('div', { class: 'stpts' }, [stLine, skLine]));
        tip('O “Nv até” é o nível no fim do step: os pontos de atributo vêm dele. O nível de classe define os pontos de habilidade.');
      } else if (stage === 2) {
        mapBt.textContent = map ? (Y.maps[map] || [map])[0] + ' · ' + map : 'Escolher mapa…';
        box.appendChild(h('div', { class: 'row' }, ['Mapa onde upar ', mapBt, map ? h('button', { class: 'sm ghost', title: 'Sem mapa', on: { click: function () { map = ''; draw(); } } }, ['✕']) : null]));
        if (map) { var hunt = huntEditor(); if (hunt) box.appendChild(hunt); var me = mapEval(map, L, +iDe.value || 1); if (me) box.appendChild(me); }
        else tip('Escolha o mapa onde o personagem upa neste step (obrigatório). Com ele, o guia mostra o tempo estimado para subir do Nv ' + (+iDe.value || 1) + ' ao ' + L + ' com a build do step.');
      } else if (stage === 3) {
        if (prev) box.appendChild(h('div', { class: 'row strst' }, [h('b', null, ['Reset no início do step:']),
          h('label', { class: 'inl', title: 'Os atributos são resetados no Nv ' + (+iDe.value || 1) + ' e redistribuídos do zero' }, [iRa, ' Reset de atributos']),
          h('button', { class: 'sm ghost', title: 'Põe todos os atributos em 1 para redistribuir', on: { click: zeroSt } }, ['zerar atributos'])]));
        box.appendChild(h('div', { class: 'stpts' }, [stLine]));
        box.appendChild(h('div', { class: 'stattr sted' }, E.ST.map(function (k) {
          return h('span', null, [h('small', null, [STN3[k]]),
            h('button', { class: 'sm ghost', title: 'Tirar 1 de ' + STN3[k] + ' (Shift: 10)', on: { click: function (e) { var n = e.shiftKey ? 10 : 1; b.stats[k] = Math.max(1, b.stats[k] - n); refresh(false); draw(); } } }, ['−']),
            h('b', null, [String(b.stats[k])]),
            h('button', { class: 'sm ghost', title: 'Pôr 1 em ' + STN3[k] + ' (Shift: 10; o “Nv até” sobe se faltar ponto)', on: { click: function (e) { var n = e.shiftKey ? 10 : 1; b.stats[k] = Math.min(E.STAT_MAX, b.stats[k] + n); fitStatLv(k); refresh(false); draw(); } } }, ['+'])]); })));
        if (prev && dd.length) box.appendChild(diffLine(dd, [], rs.a ? 'Nova distribuição (reset):' : 'Desde o step anterior:'));
        tip('Shift + clique muda 10 pontos. Também dá para usar a aba Status: ela mostra este step enquanto ele estiver ativo.');
      } else if (stage === 4) {
        if (prev) box.appendChild(h('div', { class: 'row strst' }, [h('b', null, ['Reset no início do step:']),
          h('label', { class: 'inl', title: 'As habilidades são resetadas e redistribuídas do zero (as de missão ficam)' }, [iRh, ' Reset de habilidades']),
          h('button', { class: 'sm ghost', title: 'Tira todos os pontos de habilidade (menos os de missão) para redistribuir', on: { click: zeroSk } }, ['zerar habilidades'])]));
        box.appendChild(h('div', { class: 'stpts' }, [skLine]));
        box.appendChild(miniTree(function () { draw(); }));
        if (prev && sd.length) box.appendChild(diffLine([], sd, rs.h ? 'Nova distribuição (reset):' : 'Desde o step anterior:'));
      } else if (stage === 5) {
        tip('Os equipamentos do step são os da aba Equipamentos enquanto ele estiver ativo' + (nw && prev ? ' (começaram iguais aos do step anterior)' : '') + '.');
        box.appendChild(eqList());
        box.appendChild(h('div', { class: 'row' }, [h('button', { on: { click: toEquip } }, ['⚔ Montar na aba Equipamentos']), h('small', { class: 'mut' }, ['a janela fica guardada: volte pelo botão “↩ Continuar o Step ' + (idx + 1) + '”'])]));
      } else {
        box.appendChild(h('label', { class: 'wzlbl' }, ['Instrução para o jogador', iNota]));
        box.appendChild(h('div', { class: 'row' }, [h('b', null, [iNome.value.trim() || 'Step ' + (idx + 1)]), h('span', { class: 'mut' }, [' · Nv ' + (+iDe.value || 1) + '–' + L + ' · ' + jobName(job) + (map ? ' · ' + (Y.maps[map] || [map])[0] : ' · sem mapa') + (iCaos.checked ? '' : ' · sem Árvore do Caos')])]));
        if (ev.length) box.appendChild(h('div', { class: 'evrow' }, evChips(ev)));
        box.appendChild(h('div', { class: 'stpts' }, [stLine, skLine]));
        if (prev) box.appendChild(dd.length || sd.length ? diffLine(dd, sd, rs.a || rs.h ? 'Nova distribuição (reset)' + (rs.a && rs.h ? '' : rs.a ? ' de atributos; habilidades desde o step anterior' : ' de habilidades; atributos desde o step anterior') + ':' : 'Desde o step anterior:') : h('div', { class: 'tip' }, ['Desde o step anterior: nada mudou']));
      }
      var wn = [], pr = stepProblems(L, b.stats, b.tree || {}, map, iNota.value, wn, job);
      var sdr = stDrop(prev, cur), kdr = skDrop(prev, cur);
      if (sdr.length) wn.push('Atributos abaixo do step anterior (' + sdr.map(function (k) { return STN3[k] + ' ' + prev.st[k] + '→' + cur.st[k]; }).join(', ') + '): no jogo isso só dá com reset. Marque o reset na etapa Atributos.');
      if (kdr.length) wn.push('Habilidades abaixo do step anterior (' + kdr.map(function (a) { return skLabel(a) + ' ' + prev.tr[a] + '→' + (cur.tr[a] || 0); }).join(', ') + '): no jogo isso só dá com reset. Marque o reset na etapa Habilidades.');
      msg.innerHTML = '';
      // pendências aparecem sempre na revisão; nas outras etapas, só as que são da própria etapa ficam de fora do caminho
      if (stage === WZ.length - 1 || !nw) pr.forEach(function (x) { msg.appendChild(h('div', { class: 'reqw' }, ['⚠ ' + x])); });
      wn.forEach(function (x) { msg.appendChild(h('div', { class: 'reqi' }, ['ℹ ' + x])); });
      var last = stage === WZ.length - 1;
      backBt.style.display = stage ? '' : 'none';
      nextBt.style.display = last ? 'none' : '';
      nextBt.textContent = last ? '' : 'Próximo: ' + WZ[stage + 1] + ' →';
      // step novo: salva na última etapa; step existente: salva de qualquer etapa
      saveBt.style.display = nw && !last ? 'none' : '';
      saveBt.disabled = !!pr.length; saveBt.textContent = pr.length ? 'Falta ' + pr.length + ' item(ns) para salvar' : nw ? '＋ Adicionar como step ' + (idx + 1) : 'Salvar step ' + (idx + 1);
    }
    iDe.addEventListener('change', draw); iAte.addEventListener('change', draw);
    // digitando a instrução: só atualiza pendências e o botão (sem redesenhar, para não perder o foco)
    iNota.addEventListener('input', function () {
      var L = Math.max(1, Math.min(175, +iAte.value || 1)), pr = stepProblems(L, b.stats, b.tree || {}, map, iNota.value, [], job);
      [].slice.call(msg.querySelectorAll('.reqw')).forEach(function (x) { x.remove(); });
      pr.forEach(function (x) { msg.insertBefore(h('div', { class: 'reqw' }, ['⚠ ' + x]), msg.firstChild); });
      saveBt.disabled = !!pr.length; saveBt.textContent = pr.length ? 'Falta ' + pr.length + ' item(ns) para salvar' : nw ? '＋ Adicionar como step ' + (idx + 1) : 'Salvar step ' + (idx + 1);
    });
    function save1() {
      var a = Math.max(1, Math.min(175, +iDe.value || 1)), z = Math.max(a, Math.min(175, +iAte.value || a));
      if (stepProblems(z, b.stats, b.tree || {}, map, iNota.value.trim(), null, job).length) { go(WZ.length - 1); return; }
      var s = S[idx]; s.de = a; s.ate = z; s.map = map; s.nota = iNota.value.trim(); s.caos = iCaos.checked; s.jc = job.jc; s.jl = job.jl;
      var hunt = huntTargets(map, targets[map]); if (hunt.length) s.hunt = hunt; else delete s.hunt;
      var nm = iNome.value.trim(); if (nm) s.nome = nm; else delete s.nome;
      if (rs.a) s.rsa = 1; else delete s.rsa; if (rs.h) s.rsh = 1; else delete s.rsh;
      b.lv = z; stepSync(); stepsToGuide(); gLv = z; syncHeader(); wzResume = null;
      closeModal(); var persisted = save(); if (persisted) { clearNome(); clearNota(); } refresh(persisted); toast(persisted ? (nw ? 'Adicionado: ' : 'Atualizado: ') + stTitle(idx) : 'O navegador não conseguiu salvar este step. O rascunho não foi apagado.');
    }
    open();
    if (stage === 0) setTimeout(function () { try { iNome.focus(); iNome.select(); } catch (e) { } }, 0);
  }
  // árvore de habilidades compacta (janela do step): clique sobe (levando os pré-requisitos), botão direito desce, Shift = tudo
  var mtTab = 0, mtDown = false;
  function miniTree(onCh) {
    var T = tabsOf(), w = h('div', { class: 'mtree' }); if (!T.length) return w;
    if (mtTab >= T.length) mtTab = 0;
    w.appendChild(h('div', { class: 'mttabs' }, T.map(function (tb, i) { return h('button', { class: 'sm' + (i === mtTab ? ' on' : ''), on: { click: function () { mtTab = i; onCh(); } } }, [tb.n + ' ' + tabUsed(tb) + '/' + tb.pts]); }).concat([h('button', { class: 'sm down' + (mtDown ? ' on' : ''), title: 'Liga o modo de tirar pontos: cada clique desce um nível (útil no celular, sem botão direito)', on: { click: function () { mtDown = !mtDown; onCh(); } } }, [mtDown ? '− tirando pontos' : '− tirar pontos']),
      h('small', { class: 'mut' }, [mtDown ? 'clique desce · Shift = zera' : 'clique sobe · botão direito desce · Shift = máximo'])])));
    var tb = T[mtTab], rows = 1; tb.sk.forEach(function (x) { rows = Math.max(rows, x[4] + 1); });
    var g = h('div', { class: 'mtgrid', style: 'grid-template-rows:repeat(' + rows + ',auto)' });
    tb.sk.forEach(function (x) {
      var lv = tLv(x[0]);
      var c = h('div', { class: 'mtc' + (lv ? ' got' : '') + (lv >= x[1] ? ' max' : '') + (x[5] ? ' free' : ''), style: 'grid-column:' + (x[3] + 1) + ';grid-row:' + (x[4] + 1),
        on: { click: function (e) { if (mtDown) { if (tLv(x[0])) skDown(x, e.shiftKey ? 99 : 1); } else skUp(x, mtTab, e.shiftKey ? 99 : 1, true); onCh(); }, contextmenu: function (e) { e.preventDefault(); if (tLv(x[0])) { skDown(x, e.shiftKey ? 99 : 1); onCh(); } } } },
        [skillIcon(x[0]), h('b', null, [lv + '/' + x[1]])]);
      skTip(c, x[0], function () { return tLv(x[0]) || 1; }, x[1]);
      g.appendChild(c);
    });
    w.appendChild(g); return w;
  }
  // avaliação do mapa com a build do step: cada monstro simulado (tempo para matar, dano recebido) e EXP por hora estimada
  function withB(bb, fn) { var o = b; b = bb; try { return fn(); } finally { b = o; } }
  var meCache = {};
  function evalMap(code, bb) {
    bb = bb || b;
    var mob = ((Y.mapInfo[code] || {}).mob || []).slice().sort(function (a, c) { return (c[1] || 0) - (a[1] || 0); }).slice(0, 6);
    if (!mob.length) return null;
    var S = b.sim, isCur = bb === b, key = code + '|' + JSON.stringify([bb.cls, bb.lv, bb.stats, bb.eq, bb.tree, bb.skills, bb.buffs, bb.pet, S.rot, S.mobDelay, S.healPs, S.spRegen, caosOn(bb)]);
    if (meCache[key]) return meCache[key];
    var rr = isCur ? R : E.compute(bb);
    return meCache[key] = withB(bb, function () {
      var rot = rotAvail(), rows = [];
      mob.forEach(function (r) {
        var m = Y.monById[r[0]]; if (!m) return;
        var cfg = { mon: m, n: 1, rot: rot, farm: false, maxT: 60, mobDelay: S.mobDelay, mobEle: 'auto', weaponEle: S.weaponEle || 'Neutro', healPs: S.healPs, spRegen: S.spRegen, seed: 777 };
        var o = D.simulate(rr, bb, cfg, false), mh = D.mobHit(rr, bb, m, { mobEle: 'auto' });
        rows.push({ r: r, m: m, o: o, mh: mh, tk: o.win ? o.t : null, fall: Math.ceil(rr.hp / Math.max(1, mh.dmg)) });
      });
      return { rows: rows };
    });
  }
  // EXP base por hora no nível L (média ponderada pela quantidade de cada monstro que a build mata), já com o multiplicador de EXP
  function expMult() { return Math.max(0.1, +(b.opt && b.opt.expMult) || 1); }
  function evXph(ev, L) {
    var xs = 0, ts = 0, S = b.sim;
    ev.rows.forEach(function (x) { if (!x.tk || x.o.dead) return; var q = x.r[1] || 1; xs += q * (x.m.exp || x.r[2] || 0) * (x.m.lv > 0 ? expPct(L, x.m.lv) : 100) / 100; ts += q * (x.tk + (S.mobDelay || 1.5)); });
    return ts ? xs / ts * 3600 * expMult() : 0;
  }
  // horas para ir do Nv de ao Nv ate no mapa (tabela de EXP do rAthena Renewal; null se a build não mata nada lá)
  function evHours(ev, de, ate) {
    var T = Y.expTable || [], h2 = 0;
    for (var l = de; l < ate; l++) { var x = evXph(ev, l); if (!x) return null; h2 += (T[l - 1] || 0) / x; }
    return h2;
  }
  function fmtHours(x) {
    if (x == null) return '—'; if (x < 1 / 60) return '< 1 min';
    if (x < 1) return Math.round(x * 60) + ' min'; if (x < 48) { var hh = Math.floor(x), mm = Math.round((x - hh) * 60); return hh + ' h' + (mm ? ' ' + mm + ' min' : ''); }
    return fmt(x / 24, 1) + ' dias';
  }
  function stepHours(i) { var s = b.steps[i]; if (!s || !s.map || s.ate <= s.de) return s && s.map ? 0 : null; var ev = evalMap(s.map, stepBuild(i)); return ev ? evHours(ev, s.de, s.ate) : null; }
  function mapEval(code, L, de) {
    var ev = evalMap(code); if (!ev) return null;
    ev.rows.forEach(function (x) { x.pct = x.m.lv > 0 ? expPct(L, x.m.lv) : 100; });
    var xph = evXph(ev, L), hrs = de != null && de < L ? evHours(ev, de, L) : null;
    var bad = ev.rows.filter(function (x) { return !x.tk || x.o.dead; }).length, low = ev.rows.length && ev.rows.every(function (x) { return x.pct <= 60; });
    var verdict = bad >= Math.ceil(ev.rows.length / 2) ? ['bad', 'Forte demais para esta build: ' + bad + ' de ' + ev.rows.length + ' monstros não morrem em 60 s ou derrubam o personagem.']
      : low ? ['warn', 'Fraco demais para o Nv ' + L + ': os monstros rendem pouca EXP.'] : bad ? ['warn', 'Dá para upar, mas ' + bad + ' monstro(s) são difíceis para esta build.'] : ['ok', 'Bom para este step: a build mata todos os monstros principais.'];
    var tb = h('table', { class: 'mobt meval' }, [h('tr', null, ['Monstro', 'Tempo p/ matar', 'Dano recebido', 'Golpes p/ cair', 'EXP no Nv ' + L].map(function (x) { return h('th', null, [x]); }))]);
    ev.rows.forEach(function (x) {
      tb.appendChild(h('tr', { class: !x.tk || x.o.dead ? 'hard' : '' }, [
        h('td', null, [h('span', { class: 'mcell' }, [h('span', { class: 'mbox' }, [mobImg(x.r[0])]), h('span', null, [h('b', null, [x.m.n]), h('small', null, ['Nv ' + x.m.lv + ' · ×' + fmt(x.r[1] || 0)])])])]),
        h('td', { class: 'n' }, [x.o.dead ? 'morre antes' : x.tk ? fmt(x.tk, 1) + ' s' : '+60 s']),
        h('td', { class: 'n', title: 'Dano por golpe do monstro e chance de acertar você' }, [fmt(x.mh.dmg) + ' · ' + Math.round(x.mh.rate * 100) + '%']),
        h('td', { class: 'n' }, [fmt(x.fall)]),
        h('td', { class: 'n' }, [expBadge(x.pct)])]));
    });
    return h('div', { class: 'card meval-card' }, [h('div', { class: 'ch' }, [h('h4', null, ['Avaliação do mapa com a build do step']), h('span', { class: 'grow' }),
      xph ? h('span', { class: 'chip', title: 'Média ponderada pela quantidade de cada monstro: EXP base × % pelo nível ÷ (tempo para matar + busca), × multiplicador de EXP (' + expMult() + '). Sem viagem, cura ou morte.' }, ['≈ ' + fmt(Math.round(xph)) + ' EXP base/h']) : null,
      de != null && de < L ? h('span', { class: 'chip ' + (hrs == null ? 'bad' : 'ok'), title: 'Soma, nível a nível, da EXP para subir (tabela do rAthena Renewal) ÷ EXP/h no nível' }, ['⏱ Nv ' + de + '→' + L + ': ' + (hrs == null ? 'não sobe aqui' : '≈ ' + fmtHours(hrs))]) : null]),
      h('div', { class: 'note ' + verdict[0] }, [h('i', null, [verdict[0] === 'ok' ? '✓' : '⚠']), verdict[1]]), tb,
      h('small', { class: 'mut' }, ['Simulação contra 1 monstro por vez com a rotação da aba Simulação (ou ataque básico), cura e regeneração de SP de lá.'])]);
  }
  // ---------- comparar builds e steps lado a lado ----------
  // fontes: os steps desta build e as builds da biblioteca (cada step delas); status, dano e EXP/h contra o alvo da aba Simulação
  var cmpSel = { a: null, b: null };
  function cmpSources() {
    var out = [];
    if (b.steps.length) b.steps.forEach(function (s2, i) { out.push({ k: 'c:' + i, n: 'Esta build · ' + stepName(i) }); }); else out.push({ k: 'c:', n: 'Esta build (Nv ' + b.lv + ')' });
    var lib = libGet();
    Object.keys(lib).sort(function (x, y) { return (lib[y].ts || 0) - (lib[x].ts || 0); }).forEach(function (id) {
      var e = lib[id], o; try { o = ensure(cl(e.b)); } catch (x) { return; }
      var nm = (e.name || o.name || 'Sem nome') + ' · ' + ((Y.classById[o.cls] || {}).n || o.cls);
      if (o.steps.length) o.steps.forEach(function (s2, i) { out.push({ k: 'l:' + id + ':' + i, n: nm + ' · Step ' + (i + 1) + ' (Nv ' + s2.de + '–' + s2.ate + ')' }); });
      else out.push({ k: 'l:' + id + ':', n: nm + ' (Nv ' + o.lv + ')' });
    });
    return out;
  }
  function cmpBuild(k) {
    var p = String(k).split(':');
    if (p[0] === 'c') { var i = p[1] === '' ? null : +p[1]; var o = stepBuild(i); return o ? { o: o, r: stepR(i), rot: rotAvail() } : null; }
    var e = libGet()[p[1]]; if (!e) return null;
    var o2 = ensure(cl(e.b)), j = p[2] === '' ? null : +p[2];
    if (j != null && o2.steps[j]) { stepApply(o2, o2.steps[j]); o2.stp = j; o2 = ensure(o2); }
    return { o: o2, r: E.compute(o2), rot: (o2.sim && o2.sim.rot) || [] };
  }
  function cmpSim(x, xpMult) {
    var S = b.sim, mon = Y.monById[S.mon]; if (!mon || !x) return null;
    var cfg = { mon: mon, n: S.n, rot: x.rot, farm: S.farm, maxT: S.maxT, mobDelay: S.mobDelay, mobEle: S.mobEle, weaponEle: S.weaponEle || 'Neutro', tcCombo: !!S.tcCombo, healPs: S.healPs, spRegen: S.spRegen, seed: 12345 };
    var o = D.simulate(x.r, x.o, cfg, false), ex = (mon.exp || 0) * (mon.lv > 0 ? expPct(x.o.lv, mon.lv) : 100) / 100;
    return { dps: o.dps, t: o.win ? o.t : null, dead: o.dead, xph: o.win ? ex * (S.n || 1) / (o.t + (S.mobDelay || 1.5)) * 3600 * xpMult : 0, mon: mon };
  }
  function openCompare() {
    stepSync();
    var src = cmpSources(), keys = src.map(function (x) { return x.k; });
    if (keys.indexOf(cmpSel.a) < 0) cmpSel.a = b.stp != null ? 'c:' + b.stp : keys[0];
    if (keys.indexOf(cmpSel.b) < 0) cmpSel.b = keys.filter(function (k) { return k !== cmpSel.a; })[0] || keys[0];
    function sel(w) { return h('select', { on: { change: function (e) { cmpSel[w] = e.target.value; draw(); } } }, src.map(function (x) { return h('option', { value: x.k, selected: x.k === cmpSel[w] }, [x.n]); })); }
    var out = h('div');
    function draw() {
      out.innerHTML = '';
      var A = cmpBuild(cmpSel.a), B = cmpBuild(cmpSel.b); if (!A || !B) return;
      var xpMult = expMult(), sa = cmpSim(A, xpMult), sb = cmpSim(B, xpMult);
      function atq(r) { return r.batk * 2 + r.wAtkBase + r.refAtk + r.equipAtk; }
      var M = [['Nível', function (x) { return x.o.lv; }], ['Classe', function (x) { return (Y.classById[x.o.cls] || {}).n; }, 't'],
        ['FOR / AGI / VIT', function (x) { return x.o.stats.str + ' / ' + x.o.stats.agi + ' / ' + x.o.stats.vit; }, 't'], ['INT / DES / SOR', function (x) { return x.o.stats.int + ' / ' + x.o.stats.dex + ' / ' + x.o.stats.luk; }, 't'],
        ['HP', function (x) { return x.r.hp; }], ['SP', function (x) { return x.r.sp; }], ['ATQ', function (x) { return atq(x.r); }], ['ATQ Mágico', function (x) { return x.r.matk; }],
        ['DEF', function (x) { return x.r.def + x.r.def2; }], ['DEF Mágica', function (x) { return x.r.mdef + x.r.mdef2; }], ['Precisão', function (x) { return x.r.hit; }], ['Esquiva', function (x) { return x.r.flee; }],
        ['Crítico', function (x) { return x.r.critChance; }, 1], ['Vel. de Ataque', function (x) { return x.r.aspdEff; }, 1]];
      var tb = h('table', { class: 'tbl cmpt cmp2' }, [h('tr', null, [h('th', null, ['']), h('th', null, ['A']), h('th', null, ['B']), h('th', null, ['B − A'])])]);
      function row(n, a, c, dg, txt, inv) {
        var d = typeof a === 'number' && typeof c === 'number' ? c - a : null, good = d == null ? 0 : inv ? -d : d;
        tb.appendChild(h('tr', null, [h('td', null, [n]), h('td', null, [txt || typeof a !== 'number' ? String(a == null ? '—' : a) : fmt(a, dg || 0)]), h('td', null, [txt || typeof c !== 'number' ? String(c == null ? '—' : c) : fmt(c, dg || 0)]),
          h('td', { class: d == null || Math.abs(d) < 1e-9 ? 'mut' : good > 0 ? 'pos' : 'neg' }, [d == null ? (String(a) === String(c) ? '=' : '≠') : Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '') + fmt(d, dg || 0)])]));
      }
      M.forEach(function (m) { row(m[0], m[1](A), m[1](B), m[2] === 't' ? 0 : m[2], m[2] === 't'); });
      if (sa && sb) {
        tb.appendChild(h('tr', null, [h('th', { colspan: 4 }, ['Contra ' + (sa.mon.n || '') + ' (alvo da aba Simulação)'])]));
        row('DPS médio', sa.dps, sb.dps);
        row('Tempo p/ matar (s)', sa.t, sb.t, 1, false, true);
        row('EXP base/h (estimativa)', Math.round(sa.xph), Math.round(sb.xph));
      }
      out.appendChild(tb);
      if (!sa) out.appendChild(h('div', { class: 'tip' }, ['Escolha um alvo na aba Simulação para comparar também dano, tempo para matar e EXP por hora.']));
      out.appendChild(h('div', { class: 'tip' }, ['As builds da biblioteca usam a rotação delas; os steps desta build usam a rotação atual da aba Simulação. EXP/h: EXP base do alvo × % pelo nível ÷ (tempo para matar + busca), com o mesmo multiplicador dos Steps (×' + fmt(xpMult, 2) + ') nos dois lados.']));
    }
    draw();
    openModal(h('div', null, [h('h3', null, ['Comparar builds e steps']),
      h('div', { class: 'row' }, [h('label', { class: 'inl' }, ['A ', sel('a')]), h('button', { class: 'sm ghost', title: 'Trocar A e B', on: { click: function () { var t2 = cmpSel.a; cmpSel.a = cmpSel.b; cmpSel.b = t2; openCompare(); } } }, ['⇄']), h('label', { class: 'inl' }, ['B ', sel('b')])]),
      out, h('div', { class: 'row' }, [h('span', { class: 'grow' }), h('button', { on: { click: closeModal } }, ['Fechar'])])]), 'wide');
  }
  function stepsCard() {
    var S = b.steps;
    var c = h('div', { class: 'card stcard' }, [h('div', { class: 'ch' }, [h('h3', null, ['Meus steps de evolução']), h('span', { class: 'grow' }),
      h('span', { class: 'tip' }, ['Monte a jornada em passos: faixa de nível, mapa, atributos e habilidades.']),
      h('label', { class: 'inl', title: 'Multiplicador de EXP do servidor/eventos/VIP para o tempo estimado (1 = tabela pura)' }, ['EXP ×', h('input', { type: 'number', class: 'num', min: 0.1, step: 0.5, value: expMult(), style: 'width:56px', on: { change: function (e) { b.opt.expMult = Math.max(0.1, +e.target.value || 1); save(); drawTab(); } } })]),
      h('button', { class: 'sm', title: 'Compara dois steps (ou builds salvas) lado a lado: status, dano e EXP/h', on: { click: openCompare } }, ['⇄ Comparar']),
      h('button', { class: 'sm pri', on: { click: function () { stepNew(); } } }, ['＋ Adicionar step'])])]);
    if (S.length) { var tot = 0, miss = 0; S.forEach(function (s2, i2) { var hr = stepHours(i2); if (hr == null) miss++; else tot += hr; });
      c.appendChild(h('div', { class: 'note ' + (miss ? 'warn' : 'ok') }, [h('i', null, ['⏱']), 'Jornada estimada: ≈ ' + fmtHours(tot) + (miss ? ' (sem contar ' + miss + ' step(s) sem mapa ou em que a build não mata os monstros)' : '') + '. Estimativa: a tabela de EXP do YggIdle não é pública, então uso a do rAthena Renewal; ajuste o “EXP ×” para as taxas do servidor.'])); }
    if (!S.length) { c.appendChild(h('div', { class: 'gbempty' }, ['Nenhum step ainda. Distribua atributos (aba Status) e habilidades (aba Habilidades) para o nível desejado e clique em “＋ Adicionar step”: fica salvo como Step 1, Step 2…']));
      return c; }
    var ol = h('ol', { class: 'stlist' });
    S.forEach(function (s, i) {
      var prev = S[i - 1], p = stepPts(s.ate, s.st, s.bonusPts), dd = stepDiff(prev, s), sd = stepSkDiff(prev, s), mp = s.map && Y.maps[s.map];
      var ev = stepEvents(prev, s), drp = stDrop(prev, s).length || skDrop(prev, s).length;
      var sk = h('div', { class: 'stsks' }, sd.map(function (x) { var ch = h('span', { class: 'skchip' + (x.down ? ' down' : '') }, [skillIcon(x.ae), h('b', null, [(x.de ? x.de + '→' : '') + x.lv])]); skTip(ch, x.ae, x.lv || x.de, null); return ch; }));
      ol.appendChild(h('li', { class: 'stit' }, [
        h('div', { class: 'sth' }, [(function () { var nb = h('b', { class: 'stn', title: 'Duplo clique: renomear', on: { dblclick: function () { renameInline(nb, i); } } }, [stTitle(i)]); return nb; })(), h('span', { class: 'stlv' }, ['Nv ' + s.de + ' → ' + s.ate]), h('span', { class: 'chip', title: 'Classe e nível de classe no fim do step (pontos de habilidade)' }, [jobName(jobOf(s))]),
          (function () { var hr = stepHours(i); return s.map ? h('span', { class: 'chip ' + (hr == null ? 'bad' : ''), title: 'Tempo estimado para ir do Nv ' + s.de + ' ao ' + s.ate + ' neste mapa com a build do step (simulação + tabela de EXP do rAthena Renewal × multiplicador de EXP)' }, ['⏱ ' + (hr == null ? 'não sobe no mapa' : '≈ ' + fmtHours(hr))]) : null; })(),
          mp ? h('span', { class: 'stmap', title: 'Ampliar mapa', on: { click: function () { openMapModal(s.map, s.ate, s.hunt); } } }, [mapImg(s.map, 'mthumb'), h('span', null, [mp[0], h('small', null, [s.map])])]) : h('span', { class: 'mut' }, ['sem mapa']),
          h('span', { class: 'grow' }),
          h('span', { class: p.free < 0 ? 'bad' : p.free ? 'warn' : 'ok', title: 'Pontos de atributo usados / disponíveis no Nv ' + s.ate }, [fmt(p.used) + ' / ' + fmt(p.tot) + ' pts']),
          h('span', { class: 'stbt' }, [i === b.stp ? h('span', { class: 'chip ok', title: 'As abas Status, Equipamentos e Habilidades mostram este step' }, ['● ativo']) : h('button', { class: 'sm', title: 'Torna este step o ativo: as abas passam a mostrar o nível, atributos, equipamentos e habilidades dele', on: { click: function () { setStep(i); } } }, ['Abrir']),
          h('button', { class: 'sm ghost', title: 'Faixa de nível, mapa, instrução e Árvore do Caos', on: { click: function () { stepModal(i); } } }, ['✎']),
          h('button', { class: 'sm ghost', on: { click: function () { stepMove(i, -1); stepsToGuide(); save(); refresh(true); } } }, ['↑']),
          h('button', { class: 'sm ghost', on: { click: function () { stepMove(i, 1); stepsToGuide(); save(); refresh(true); } } }, ['↓']),
          h('button', { class: 'sm ghost', title: 'Remover step', on: { click: function () { if (confirm('Remover o Step ' + (i + 1) + '? Os equipamentos, atributos e habilidades dele vão junto.')) { stepRemove(i); stepsToGuide(); save(); refresh(true); } } } }, ['✕'])])]),
        h('div', { class: 'stattr' }, E.ST.map(function (k) { return h('span', null, [h('small', null, [STN3[k]]), h('b', null, [String(s.st[k])])]); })),
        ev.length || drp ? h('div', { class: 'evrow' }, evChips(ev).concat(drp ? [h('span', { class: 'evchip bad', title: 'Este step tem menos pontos que o anterior num atributo ou habilidade, mas não marca reset. Abra o ✎ e marque o reset.' }, ['⚠ baixa pontos sem reset'])] : [])) : null,
        dd.length ? diffLine(dd, [], !prev ? 'Distribuição:' : s.rsa ? 'Nova distribuição (reset):' : 'Desde o step anterior:') : null,
        sd.length ? sk : null,
        huntSummary(s.map, s.hunt),
        s.nota ? h('div', { class: 'note ok' }, [h('i', null, ['✦']), s.nota]) : null]));
    });
    c.appendChild(ol);
    c.appendChild(h('div', { class: 'tip' }, ['“Abrir” torna o step ativo: as abas Status, Equipamentos e Habilidades passam a mostrar ele. Os pontos de atributo vêm do nível final do step e os de habilidade, do nível de classe. Os steps vão junto no Exportar e no Link.']));
    return c;
  }

  // ---------- link curto ----------
  // só vai no link o que difere do padrão; depois deflate + base64url. Prefixo "z" distingue do formato antigo (base64 do JSON).
  var EQD = { ref: 0, rar: 0, tier: 1, lines: [], cards: [], gem: [0, 0], jlines: [], ench: [], grade: 0 };
  function isObj(v) { return v && typeof v === 'object' && !Array.isArray(v); }
  function nada(v) { return v === 0 || v === false || v === null || v === '' || v === undefined || (Array.isArray(v) && !v.length) || (isObj(v) && !Object.keys(v).length); }
  function baseFor(o) {
    var d = ensure(); delete d.name;
    function eqb(eq) { var r = {}; Object.keys(eq || {}).forEach(function (sl) { if (isObj(eq[sl])) r[sl] = cl(EQD); }); return r; }
    d.eq = eqb(o.eq);
    return d;
  }
  function diff(v, d) {
    if (d !== undefined && JSON.stringify(v) === JSON.stringify(d)) return undefined;
    if (isObj(v)) { var r = {}, n = 0; Object.keys(v).forEach(function (k) { var x = diff(v[k], isObj(d) ? d[k] : undefined); if (x !== undefined) { r[k] = x; n++; } }); return n ? r : (d === undefined ? undefined : {}); }
    if (d === undefined && nada(v)) return undefined;
    return v;
  }
  function merge(d, p) { if (isObj(d) && isObj(p)) { Object.keys(p).forEach(function (k) { d[k] = merge(d[k], p[k]); }); return d; } return p; }
  function b64u(u8) { var s = ''; for (var i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(s) {
    s = s.replace(/-/g, '+').replace(/_/g, '/').replace(/[^A-Za-z0-9+/]/g, '');
    if (s.length % 4 === 1) throw new Error('link incompleto (cortado ao copiar ou colar)');
    var t = atob(s), u = new Uint8Array(t.length); for (var i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u;
  }
  // deflate-raw do navegador; sem suporte (Safari < 16.4, Chrome < 103, Firefox < 113) usa o pako, carregado só quando precisa
  var pakoP = null;
  function pako() {
    if (window.pako) return Promise.resolve(window.pako);
    return pakoP || (pakoP = new Promise(function (ok, no) {
      var sc = document.createElement('script'); sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pako/2.1.0/pako.min.js';
      sc.onload = function () { window.pako ? ok(window.pako) : no(new Error('pako')); };
      sc.onerror = function () { pakoP = null; no(new Error('sem suporte a compressão neste navegador')); };
      document.head.appendChild(sc);
    }));
  }
  // dir: 'in' descomprime, 'out' comprime
  function zpipe(u8, dir) {
    var inflate = dir === 'in', K = inflate ? window.DecompressionStream : window.CompressionStream, native = !!K;
    return Promise.resolve().then(function () {
      return new Response(new Blob([u8]).stream().pipeThrough(new K('deflate-raw'))).arrayBuffer().then(function (a) { return new Uint8Array(a); });
    }).catch(function (e) {
      if (native && inflate && !/deflate-raw|not supported|unsupported|invalid.*format/i.test((e && e.message) || '')) throw new Error('link incompleto ou corrompido');
      return pako().then(function (P) { try { return inflate ? P.inflateRaw(u8) : P.deflateRaw(u8); } catch (x) { throw new Error('link incompleto ou corrompido'); } });
    });
  }
  function packB(o) { o = cl(o); return diff(o, baseFor(o)) || {}; }
  function unpackB(p) { return merge(baseFor(p), p); }
  // formato "y": como o "z", mas com nomes de campo curtos e as linhas de bônus como listas [t,p,v,d]
  var KT = { v: 'V', name: 'n', cls: 'c', lv: 'l', stats: 's', traits: 't', bonusPts: 'bp', bonusTraitPts: 'bt', eq: 'e', buffs: 'b', skills: 'k', extra: 'x', opt: 'o', sim: 'm', tree: 'r', guides: 'g', sex: 'S', caos: 'C', cons: 'N', xsk: 'X', stage: 'G', stages: 'H', pet: 'P' };
  var KQ = { id: 'i', ref: 'r', rar: 'a', tier: 't', lines: 'l', cards: 'c', gem: 'g', jlines: 'j', ench: 'e', grade: 'd' };
  function inv(m) { var r = {}; Object.keys(m).forEach(function (k) { r[m[k]] = k; }); return r; }
  var KT2 = inv(KT), KQ2 = inv(KQ);
  function ren(o, m) { if (!isObj(o)) return o; var r = {}; Object.keys(o).forEach(function (k) { r[m[k] || k] = o[k]; }); return r; }
  function shrinkB(p, top) {
    p = ren(p, KT);
    if (isObj(p.e)) Object.keys(p.e).forEach(function (sl) {
      var q = ren(p.e[sl], KQ);
      if (Array.isArray(q.l)) q.l = q.l.filter(function (L) { return L && L.t; }).map(function (L) { var a = [L.t, L.p || '', L.v || 0, L.d || 0]; while (a.length > 1 && !a[a.length - 1]) a.pop(); return a; });
      p.e[sl] = q;
    });
    if (top && isObj(p.H)) Object.keys(p.H).forEach(function (i) { if (isObj(p.H[i])) p.H[i] = shrinkB(p.H[i], false); });
    if (top && Array.isArray(p.steps)) p.steps = p.steps.map(function (x) { return shrinkB(x, false); });
    return p;
  }
  function growB(p, top) {
    p = ren(p, KT2);
    if (isObj(p.eq)) Object.keys(p.eq).forEach(function (sl) {
      var q = ren(p.eq[sl], KQ2);
      if (Array.isArray(q.lines)) q.lines = q.lines.map(function (a) { return Array.isArray(a) ? { t: a[0] || '', p: a[1] || '', v: a[2] || 0, d: a[3] || 0 } : a; });
      p.eq[sl] = q;
    });
    if (top && isObj(p.stages)) Object.keys(p.stages).forEach(function (i) { if (isObj(p.stages[i])) p.stages[i] = growB(p.stages[i], false); });
    if (top && Array.isArray(p.steps)) p.steps = p.steps.map(function (x) { return isObj(x) ? growB(x, false) : x; });
    return p;
  }
  function shortCode(o) {
    var js = JSON.stringify(shrinkB(packB(o), true));
    var raw = new TextEncoder().encode(js);
    return zpipe(raw, 'out').then(function (u) { return 'y' + b64u(u); }, function () { return 'x' + b64u(raw); });
  }
  function readCode(s) { return Promise.resolve().then(function () { return readCode0(s); }).catch(function (e) { if (e instanceof SyntaxError) throw new Error('link incompleto ou corrompido'); throw e; }); } // qualquer erro vira rejeição, nunca derruba a página
  function readCode0(s) {
    s = (s || '').trim(); var m = s.match(/#b=([^&\s]+)/); if (m) s = decodeURIComponent(m[1]);
    if (/^(https?:\/\/)?(da\.gd|spoo\.me)\//i.test(s)) throw new Error('link curto: abra-o no navegador para carregar a build');
    if (s[0] === 'z') return zpipe(unb64u(s.slice(1)), 'in').then(function (u) { return unpackB(JSON.parse(new TextDecoder().decode(u))); });
    if (s[0] === 'j') return Promise.resolve(unpackB(JSON.parse(new TextDecoder().decode(unb64u(s.slice(1))))));
    if (s[0] === 'y') return zpipe(unb64u(s.slice(1)), 'in').then(function (u) { return unpackB(growB(JSON.parse(new TextDecoder().decode(u)), true)); });
    if (s[0] === 'x') return Promise.resolve(unpackB(growB(JSON.parse(new TextDecoder().decode(unb64u(s.slice(1)))), true)));
    return Promise.resolve().then(function () { return fromCode(s); });
  }
  function baseUrl() { return location.href.split('#')[0]; }
  // ---------- encurtador ----------
  // da.gd e spoo.me aceitam chamada direta do navegador (CORS liberado) e guardam o link inteiro, com o #b=.
  // Se os dois falharem, fica o link longo. Links já encurtados ficam em cache neste navegador.
  var SHK = 'yggplanner.short';
  function withTimeout(p, ms) { return Promise.race([p, new Promise(function (ok, no) { setTimeout(function () { no(new Error('tempo esgotado')); }, ms); })]); }
  var SHORTENERS = [
    function (u) { return fetch('https://da.gd/s?url=' + encodeURIComponent(u)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (t) { t = t.trim(); if (!/^https:\/\/da\.gd\/[\w-]+$/.test(t)) throw new Error('resposta'); return t; }); },
    function (u) { return fetch('https://spoo.me/', { method: 'POST', headers: { 'Accept': 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'url=' + encodeURIComponent(u) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (j) { var t = String(j.short_url || '').replace(/^http:/, 'https:'); if (!/^https:\/\/spoo\.me\/[\w-]+$/.test(t)) throw new Error('resposta'); return t; }); }
  ];
  function shortUrl(u) {
    var cache = {}; try { cache = JSON.parse(localStorage.getItem(SHK) || '{}') || {}; } catch (e) { }
    if (cache[u]) return Promise.resolve(cache[u]);
    var i = 0;
    function next() {
      if (i >= SHORTENERS.length) return Promise.reject(new Error('encurtadores indisponíveis'));
      return withTimeout(SHORTENERS[i++](u), 7000).catch(next);
    }
    return next().then(function (t) {
      try { var ks = Object.keys(cache); if (ks.length >= 40) ks.slice(0, ks.length - 39).forEach(function (k) { delete cache[k]; }); cache[u] = t; localStorage.setItem(SHK, JSON.stringify(cache)); } catch (e) { }
      return t;
    });
  }
  function copyText(t, inp) {
    function fb() { if (inp) { inp.focus(); inp.select(); try { if (document.execCommand('copy')) { toast('Link copiado'); return; } } catch (e) { } } toast('Selecione e copie o link'); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast('Link copiado (' + t.length + ' caracteres)'); }, fb); else fb();
  }
  // gera o link, mostra na hora o longo e troca pelo curto quando o encurtador responder
  function copyLink(o) {
    var inp = h('input', { readonly: true, value: 'Gerando…', style: 'width:100%' });
    inp.addEventListener('focus', function () { inp.select(); });
    var st = h('div', { class: 'tip' }, ['Encurtando o link…']), cur = '';
    var bt = h('button', { class: 'pri' }, ['Copiar']); bt.disabled = true;
    bt.addEventListener('click', function () { copyText(cur, inp); });
    var cl = h('button', null, ['Fechar']); cl.addEventListener('click', function () { closeModal(); });
    openModal(h('div', { class: 'linkbox' }, [h('h3', null, ['Link da build']), inp, st, h('div', { class: 'row' }, [bt, cl])]));
    return shortCode(o).then(function (c) {
      var long = baseUrl() + '#b=' + c;
      cur = long; inp.value = long; bt.disabled = false;
      shortUrl(long).then(function (sh) {
        cur = sh; inp.value = sh; st.textContent = 'Link curto (' + sh.replace(/^https:\/\//, '').split('/')[0] + '): abre a build completa em qualquer navegador.';
        copyText(sh, inp);
      }, function () {
        st.textContent = 'Encurtador indisponível agora: use o link longo (' + long.length + ' caracteres) e copie inteiro, sem cortar o final.';
        copyText(long, inp);
      });
      return c;
    }, function (e) { st.textContent = 'Não foi possível gerar o link: ' + e.message; throw e; });
  }
  function toCode(o) { return btoa(unescape(encodeURIComponent(JSON.stringify(o)))); }
  function fromCode(s) { s = s.trim(); var m = s.match(/#b=([^&\s]+)/); if (m) s = decodeURIComponent(m[1]); if (s[0] === '{') return JSON.parse(s); return JSON.parse(decodeURIComponent(escape(atob(s)))); }

  // a Árvore do Caos (nós, Ascensão e joias) só vale nos steps com ela ligada (ou na build livre); nas outras, RC guarda o cálculo com ela para mostrar a diferença
  function caosAny(bb) { return !!(bb.caos && (Object.keys(bb.caos.n || {}).length || (bb.caos.jw || []).some(Boolean) || bb.caos.yy)); }
  // Árvore do Caos: soma na build livre e nos steps marcados (✎ do step)
  function caosOn(bb) { if (bb._caosForce) return true; var s = bb.stp != null && bb.steps && bb.steps[bb.stp]; return s ? s.caos !== false : true; }
  function recompute() { R = E.compute(b); RC = null; if (!caosOn(b) && caosAny(b)) { var o = cl(b); o._caosForce = 1; RC = E.compute(o); } }
  var COFF = 'Bônus da Árvore do Caos que não está sendo somado: a árvore está desligada neste step (ligue no ✎ do step).';
  // diferença (em vermelho, entre parênteses) entre o valor com a Árvore do Caos e o valor atual
  function cOff(get, dg, suf) {
    if (!RC) return null; var a = +get(R) || 0, c = +get(RC) || 0, d = c - a; if (Math.abs(d) < 1e-9) return null;
    return h('span', { class: 'coff', title: COFF }, [' (' + (d > 0 ? '+' : '') + fmt(d, dg || 0) + (suf || '') + ')']);
  }
  function refresh(full) { recompute(); save(); if (TM) { drawTreesPage(); return; } drawStats(); if (full) drawTab(); }
  // pontos gastos: acima de 120 o custo é uma faixa (32 a 36 por ponto), então o texto mostra "mín a máx de total · estimativa"
  function ptsUsedTxt() { return R.ptsUsedMax > R.ptsUsed ? fmt(R.ptsUsed) + ' a ' + fmt(R.ptsUsedMax) + ' de ' + fmt(R.ptsTotal) + ' pontos · estimativa' : R.ptsUsed + ' de ' + R.ptsTotal; }

  // ---------- cabeçalho ----------
  var TIERN = ['Inicial', '1ª classe', '2ª classe', 'Transcendental'];
  function tierName(c) { return c.tier === 1 && E.isHigh(c.id) ? '1ª classe T' : E.EXPANDED[c.id] ? 'Expandida' : TIERN[c.tier]; }
  function setClass(id) { if (id === b.cls) return; b.cls = id; b.sim.rot = []; simRes = null; syncHeader(); refresh(true); }
  function classPath(id) { var p = [], c = Y.classById[id]; while (c) { if (!UPG[c.id]) p.unshift(c); c = c.parent ? Y.classById[c.parent] : null; } return p; }
  function openClassPicker() {
    var lines = {}, order = [];
    CGROUPS.forEach(function (g) { lines[g[0]] = g[1].map(function (id) { return Y.classById[id]; }).filter(Boolean); order.push(g[0]); });
    var q = h('input', { placeholder: 'Buscar classe…', class: 'search' });
    var lineF = null, hov = b.cls;
    var wrap = h('div', { class: 'cpick' }), prev = h('aside', { class: 'cprev' }), chips = h('div', { class: 'cfil' });
    var sexB = h('div', { class: 'sexsw' }, [['m', '♂ Masculino'], ['f', '♀ Feminino']].map(function (x) {
      return h('button', { class: b.sex === x[0] ? 'on' : '', on: { click: function () { b.sex = x[0]; save(); sexB.querySelectorAll('button').forEach(function (bt, i) { bt.classList.toggle('on', i === (x[0] === 'm' ? 0 : 1)); }); fill(); preview(hov); syncHeader(); drawStats(); } } }, [x[1]]);
    }));
    function preview(id) {
      hov = id; var c = Y.classById[id], g = Y.guideFor(id); prev.innerHTML = ''; prev.style.setProperty('--lc', Y.lineColor(id));
      var dots = h('span', { class: 'diff' }); for (var i = 1; i <= 3; i++) dots.appendChild(h('i', { class: i <= (g.diff || 1) ? 'on' : '' }));
      prev.appendChild(h('div', { class: 'stage' }, [h('span', { class: 'rune' }), h('span', { class: 'rune r2' }), h('span', { class: 'motes' }), h('span', { class: 'ped' }), spriteEl(id, 'big')]));
      prev.appendChild(h('div', { class: 'hline' }, [c.line + ' · ' + tierName(c)]));
      prev.appendChild(h('h2', null, [c.n]));
      prev.appendChild(h('div', { class: 'hchips' }, [g.role ? h('span', { class: 'chip lc' }, [g.role]) : null, h('span', { class: 'chip' }, ['Dificuldade ', dots])]));
      var path = classPath(id);
      prev.appendChild(h('div', { class: 'cpath' }, path.map(function (p, i) {
        return h('span', { class: 'cp' + (p.id === id ? ' on' : '') }, [h('span', { class: 'cpi' }, [spriteEl(p.id, 'mini')]), h('small', null, [p.n])]);
      })));
      if (g.resumo) prev.appendChild(h('p', null, [g.resumo]));
      prev.appendChild(h('div', { class: 'tip' }, ['Armas: ' + c.wp.filter(function (w) { return w !== 'Fist'; }).map(function (w) { return Y.weaponNames[w] || w; }).join(', ')]));
      prev.appendChild(h('button', { class: 'pri big', on: { click: function () { setClass(id); closeModal(); } } }, [id === b.cls ? 'Classe atual' : 'Jogar de ' + c.n + ' ▸']));
    }
    function fill() {
      wrap.innerHTML = ''; var s = q.value.trim().toLowerCase(), k = 0;
      order.forEach(function (l) {
        if (lineF && lineF !== l) return;
        var cs = lines[l].filter(function (c) { return !s || c.n.toLowerCase().indexOf(s) >= 0 || l.toLowerCase().indexOf(s) >= 0; });
        if (!cs.length) return;
        var grid = h('div', { class: 'cgrid' });
        cs.forEach(function (c) {
          var g = Y.guideFor(c.id);
          var card = h('button', { class: 'ccard t' + c.tier + (c.id === b.cls ? ' sel' : ''), style: '--lc:' + Y.lineColor(c.id) + ';animation-delay:' + (k++ * 18) + 'ms',
            on: { click: function () { setClass(c.id); closeModal(); }, mouseenter: function () { preview(c.id); } } }, [
            h('span', { class: 'aura' }), h('span', { class: 'pf' }, [spriteEl(c.id)]), h('b', null, [c.n]), h('small', null, [tierName(c) + (g.role ? ' · ' + g.role : '')]),
            c.tier === 3 ? h('span', { class: 'trans', title: 'Transcendental' }, ['✦']) : null]);
          card.addEventListener('mousemove', function (e) { var r = card.getBoundingClientRect(); card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
          grid.appendChild(card);
        });
        wrap.appendChild(h('div', { class: 'cline' }, [h('div', { class: 'clh', style: '--lc:' + Y.lineColor(cs[0].id) }, [l]), grid]));
      });
      if (!wrap.children.length) wrap.appendChild(h('div', { class: 'mut' }, ['Nenhuma classe encontrada.']));
    }
    function drawChips() {
      chips.innerHTML = '';
      [null].concat(order).forEach(function (l) {
        chips.appendChild(h('button', { class: lineF === l ? 'on' : '', style: l ? '--lc:' + Y.lineColor(lines[l][0].id) : '', on: { click: function () { lineF = l; drawChips(); fill(); } } }, [l || 'Todas']));
      });
    }
    q.addEventListener('input', fill); drawChips(); fill(); preview(b.cls);
    openModal(h('div', { class: 'cpk' }, [h('div', { class: 'mhead' }, [h('h3', null, ['Escolha sua classe']), sexB, q]), chips, h('div', { class: 'cbody' }, [wrap, prev])]), 'wide xl');
    setTimeout(function () { q.focus(); }, 30);
  }
  function initHeader() {
    $('#bCls').onclick = openClassPicker;
    $('#bName').addEventListener('change', function (e) { b.name = e.target.value; save(); drawStats(); });
    $('#bLv').addEventListener('change', function (e) {
      var v = Math.max(1, Math.min(175, +e.target.value || 1)), m = lvForStats(b.stats, 1);
      if (m && v < m) { v = m; toast('Os atributos distribuídos pedem no mínimo o Nv ' + m + ' (tire pontos na aba Status para descer)'); }
      b.lv = v; e.target.value = b.lv; refresh(true); });
    $('#btnNew').onclick = function () { var lib = libGet(); if (curId && lib[curId] && savedSnap === snap() || confirm('Há alterações não salvas. Começar uma build nova mesmo assim?')) { b = ensure(); curId = null; savedSnap = null; draftNewBuild(); try { localStorage.removeItem(CUR); } catch (e) { } simRes = null; syncHeader(); refresh(true); } };
    $('#btnSave').onclick = function () { saveToLib(false); };
    $('#btnLib').onclick = openLib;
    $('#btnTrees').onclick = function () { if ($('#treesPage')) closeTrees(); else openTrees(); };
    $('#bName').insertAdjacentElement('afterend', h('span', { id: 'saveState', class: 'state' }));
    document.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveToLib(false); } });
    $('#btnExport').onclick = openExport; $('#btnImport').onclick = openImport;
    $('#btnShare').onclick = function () {
      copyLink(b).catch(function () { });
    };
    document.querySelectorAll('#tabs button').forEach(function (bt) {
      bt.onclick = function () { tab = bt.dataset.tab; document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x === bt); }); drawTab(); };
    });
    $('#modal').addEventListener('click', function (e) { if (e.target.id === 'modal') closeModal(); });
  }
  function syncHeader() {
    var c = Y.classById[b.cls];
    $('#bName').value = b.name; $('#bLv').value = b.lv;
    var bt = $('#bCls'); bt.innerHTML = ''; bt.style.setProperty('--lc', Y.lineColor(b.cls));
    bt.appendChild(h('span', { class: 'av' }, [spriteEl(b.cls, 'head')]));
    bt.appendChild(h('span', { class: 'cn' }, [h('b', null, [c.n]), h('small', null, [tierName(c) + ' · trocar ▾'])]));
  }
  function openModal(node, size) { var m = $('#modalBody'); m.innerHTML = ''; m.appendChild(node); $('#modal').className = 'modal' + (size ? ' ' + size : ''); }
  function closeModal() { $('#modal').className = 'modal hidden'; }
  function openExport() {
    var json = JSON.stringify(b, null, 1), code = toCode(b);
    var ta = h('textarea', { readonly: true }); ta.value = json;
    var codeTa = h('textarea', { readonly: true, style: 'height:70px' }); codeTa.value = code;
    openModal(h('div', null, [
      h('h3', null, ['Exportar build']),
      h('div', { class: 'tip' }, ['JSON completo (ideal para arquivo):']), ta,
      h('div', { class: 'row' }, [
        h('button', { class: 'pri', on: { click: function () { navigator.clipboard.writeText(json); toast('JSON copiado'); } } }, ['Copiar JSON']),
        h('button', { on: { click: function () { var a = h('a', { href: URL.createObjectURL(new Blob([json], { type: 'application/json' })), download: (b.name || 'build').replace(/[^\w\-]+/g, '_') + '.json' }); a.click(); } } }, ['Baixar .json']),
        h('button', { on: { click: closeModal } }, ['Fechar'])
      ]),
      h('div', { class: 'tip' }, ['Código compacto (para colar em chats):']), codeTa,
      h('button', { on: { click: function () { navigator.clipboard.writeText(code); toast('Código copiado'); } } }, ['Copiar código'])
    ]));
  }
  function openImport() {
    var ta = h('textarea', { placeholder: 'Cole aqui o JSON, o código ou o link da build' });
    var file = h('input', { type: 'file', accept: '.json,application/json' });
    file.addEventListener('change', function () { var f = file.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { ta.value = r.result; }; r.readAsText(f); });
    var err = h('div', { class: 'bad' });
    openModal(h('div', null, [
      h('h3', null, ['Importar build']), ta, file, err,
      h('div', { class: 'row' }, [
        h('button', { class: 'pri', on: { click: function () { readCode(ta.value).then(function (o) { b = ensure(o); curId = null; savedSnap = null; draftNewBuild(); try { localStorage.removeItem(CUR); } catch (x) { } simRes = null; syncHeader(); refresh(true); closeModal(); toast('Build importada'); }).catch(function (e) { err.textContent = 'Não foi possível ler a build: ' + e.message; }); } } }, ['Importar']),
        h('button', { on: { click: closeModal } }, ['Cancelar'])
      ])
    ]));
  }

  // ---------- painel de estatísticas (no formato do ALT+A do jogo) ----------
  var UIK = 'yggplanner.ui', UI = (function () { try { return JSON.parse(localStorage.getItem(UIK) || '{}'); } catch (e) { return {}; } })();
  UI.col = UI.col || {};
  function uiSave() { try { localStorage.setItem(UIK, JSON.stringify(UI)); } catch (e) { } }
  var TPN = { Phys: 'físico', Magic: 'mágico', Both: 'físico e mágico' };
  function tgtName(x) {
    x = String(x || '').trim();
    if (x === 'all') return 'todos os tamanhos';
    x = x.replace(/^(oponentes|inimigos)\s+(de|da|das|do|dos)\s+/i, '').replace(/^(a|as|o|os)\s+(?=raça|raças|propriedade|propriedades|tamanho|tamanhos)/i, '')
      .replace(/^raças?\s+/i, '').replace(/^(de|da)\s+propriedade/i, 'propriedade').replace(/^do tipo\s+/i, '').replace(/\s+,/g, ',');
    return x;
  }
  var RES_ROW = { resNormal: 'Redução de dano de monstros comuns', resBoss: 'Redução de dano de chefes', resMonster: 'Redução de dano de monstros', resPhys: 'Redução de dano físico',
    resMagic: 'Redução de dano mágico', resRanged: 'Redução de dano a distância', resCaos: 'Redução de dano no Caos', resPack: 'Redução de dano em matilha', ignResCaos: 'Ignora resistência do Caos' };
  // descreve uma chave de bônus: [seção, rótulo, valor exibido, ordem]
  function statRow(k, v) {
    var p = k.split(':'), pct = function (x, neg) { x = neg ? -x : x; return (x > 0 ? '+' : '') + fmt(x, 1) + '%'; }, fl = function (x) { return (x > 0 ? '+' : '') + fmt(x, 1); };
    var F = {
      atkPct: ['dmg', 'ATQ percentual', pct(v), 1], matkPct: ['dmg', 'ATQM percentual', pct(v), 2], atk: ['dmg', 'ATQ fixo adicional', fl(v), 3], matk: ['dmg', 'ATQM fixo adicional', fl(v), 4],
      dmgPhys: ['dmg', 'Dano físico', pct(v), 5], dmgMagic: ['dmg', 'Dano mágico', pct(v), 6], dmgBoth: ['dmg', 'Dano físico e mágico', pct(v), 7], dmgMelee: ['dmg', 'Dano corpo a corpo', pct(v), 8],
      dmgRanged: ['dmg', 'Dano a distância', pct(v), 9], critDmg: ['dmg', 'Dano crítico', pct(v), 10], basicPct: ['dmg', 'Dano do ataque básico', pct(v), 11], dmgExec: ['dmg', 'Dano em alvo com 25% de HP ou menos', pct(v), 12],
      dmgCaos: ['dmg', 'Dano no Caos', pct(v), 13],
      defPct: ['def', 'DEF percentual', pct(v), 1], mdefPct: ['def', 'DEF Mágica percentual', pct(v), 2], hpPct: ['def', 'HP máximo', pct(v), 3], spPct: ['def', 'SP máximo', pct(v), 4],
      castVar: ['def', 'Redução de conjuração', pct(v, true), 40], castFix: ['def', 'Conjuração fixa', pct(v), 41], castFixPct: ['def', 'Conjuração fixa', pct(v), 41], castFixSec: ['def', 'Conjuração fixa', (v > 0 ? '+' : '') + fmt(v, 2) + ' s', 42],
      afterCast: ['def', 'Redução de pós-conjuração', pct(v, true), 43], spCost: ['def', 'Custo de SP das habilidades', pct(v), 44], aspdPct: ['def', 'Velocidade de ataque', pct(v), 45], aspd: ['def', 'Velocidade de ataque (fixa)', fl(v), 46],
      critPct: ['def', 'Chance de crítico', pct(v), 47], hitPct: ['def', 'Precisão percentual', pct(v), 48], fleePct: ['def', 'Esquiva percentual', pct(v), 49], perfHit: ['def', 'Precisão perfeita', pct(v), 50],
      healPct: ['def', 'Cura recebida', pct(v), 51], potHeal: ['def', 'Cura das poções', pct(v), 52], regenHp: ['def', 'Regeneração de HP', pct(v), 53], regenSp: ['def', 'Regeneração de SP', pct(v), 54],
      moveSpd: ['def', 'Velocidade de movimento', pct(v), 55], uninterrupt: ['def', 'Conjuração ininterrupta', '✓', 56], noSizePen: ['def', 'Sem penalidade de tamanho da arma', '✓', 56], basicArea: ['dmg', 'Ataque básico em área 5x5', 'até ' + fmt(v, 0) + ' alvos', 90], basicChain: ['dmg', 'Reação em cadeia do ataque básico', fmt(v, 0) + '% por inimigo', 91], critDouble: ['def', 'Crítico duplo', '✓', 57],
      expPct: ['exp', 'EXP de abate', pct(v), 1], expBoss: ['exp', 'EXP de chefe', pct(v), 2], expCaos: ['exp', 'Experiência do Caos', pct(v), 3], expCaosParty: ['exp', 'Experiência do Caos em grupo', pct(v), 4],
      dropPct: ['exp', 'Chance de drop', pct(v), 5], zenyBag: ['exp', 'Sacola de Zeny', '+' + fmt(v, 1) + '‰', 8], zenyKill: ['exp', 'Zeny por monstro abatido', fl(v), 9],
      zenyBagSomb: ['exp', 'Sacola de Zeny no Sombrio (pontos)', fl(v), 10], zenyBagInf: ['exp', 'Sacola de Zeny no Inferno e Abismo (pontos)', fl(v), 11],
      allStats: ['atr', 'Todos os atributos', fl(v), 0], allTraits: ['atr', 'Todos os traços', fl(v), 7]
    };
    if (F[k]) return F[k];
    if (STN[k]) return ['atr', STN[k], fl(v), ['str', 'agi', 'vit', 'int', 'dex', 'luk'].indexOf(k) + 1];
    if (TRN[k]) return ['atr', TRN[k], fl(v), 8];
    if (RES_ROW[k]) return ['def', RES_ROW[k], pct(v), 30];
    var t = TPN[p[p.length - 1]] || '';
    if (p[0] === 'dmgBoss') return ['dmg', 'Dano ' + TPN[p[1]] + ' vs Chefes', pct(v), 20];
    if (p[0] === 'dmgNormal') return ['dmg', 'Dano ' + TPN[p[1]] + ' vs Normais', pct(v), 20];
    if (p[0] === 'dmgRace') return ['dmg', 'Dano ' + t + ' vs ' + tgtName(p[1]), pct(v), 21];
    if (p[0] === 'dmgEle') return ['dmg', 'Dano ' + t + ' vs propriedade ' + p[1], pct(v), 22];
    if (p[0] === 'dmgSize') return ['dmg', 'Dano ' + t + ' vs ' + (p[1] === 'all' ? 'todos os tamanhos' : 'alvos ' + p[1].toLowerCase().replace(/o$/, 'os').replace(/e$/, 'es')), pct(v), 23];
    if (p[0] === 'dmgAtkEle') return ['dmg', 'Dano ' + t + ' de propriedade ' + p[1], pct(v), 24];
    if (p[0] === 'skill') return ['dmg', 'Dano de ' + p[1], pct(v), 30];
    if (p[0] === 'resEle') return ['def', 'Resistência a ' + (p[1] === 'all' ? 'todos os elementos' : p[1]), pct(v), 10];
    if (p[0] === 'resRace') return ['def', 'Resistência à raça ' + p[1], pct(v), 11];
    if (p[0] === 'resSize') return ['def', 'Resistência a alvos ' + p[1].toLowerCase(), pct(v), 12];
    if (p[0] === 'resSt') return ['def', 'Resistência a ' + p[1], pct(v), 13];
    if (p[0] === 'drop') return ['exp', 'Drop de ' + (p[1] === 'Boss' ? 'chefes' : 'monstros comuns'), pct(v), 6];
    return null;
  }
  // seções que fecham e abrem, lembrando o estado entre as visitas
  function fold(id, title, kids, opt) {
    opt = opt || {};
    var d = h('details', { class: 'sfold' + (opt.cls ? ' ' + opt.cls : '') });
    if (!UI.col[id]) d.open = true;
    d.addEventListener('toggle', function () { if (d.open) delete UI.col[id]; else UI.col[id] = 1; uiSave(); });
    d.appendChild(h('summary', null, [h('span', null, [title])].concat(opt.right ? [opt.right] : [])));
    d.appendChild(h('div', { class: 'sbody' }, kids));
    return d;
  }
  function srow(k, v, cls, tip, ex) { var r = h('div', { class: 'srow' }, [h('span', null, [k]), h('b', { class: cls || '' }, [v, ex || null])]); if (tip) r.title = tip; return r; }
  // tetos: valor acima do máximo aparece entre ( ), com explicação no hover
  function capX(ex, max, unit, dec) {
    if (!(ex > 1e-9)) return null; unit = unit || ''; dec = dec == null ? 1 : dec;
    var mx = fmt(max, dec) + unit, sx = '+' + fmt(ex, dec) + unit;
    return h('span', { class: 'capx', title: 'O valor máximo é ' + mx + '. Os ' + sx + ' dentro de ( ) estão sobrando na build.' }, [' (' + sx + ')']);
  }
  function both(a, c) { return a && c ? h('span', null, [a, c]) : (a || c); }
  // teto por chave de bônus: max = valor máximo exibido; neg = a linha mostra o valor com sinal invertido (reduções)
  var CAPK = { afterCast: { max: 100, neg: true }, castVar: { max: 100, neg: true }, castFix: { max: 100, neg: true }, castFixPct: { max: 100, neg: true },
    spCost: { max: 100, neg: true }, aspdPct: { max: 100 }, critPct: { max: 100 }, perfHit: { max: 100 } };
  function capOf(k) { if (CAPK[k]) return CAPK[k]; if (/^resEle:/.test(k)) return { max: 90, ele: true }; if (/^res(Race|Size):/.test(k)) return { max: 100 }; return null; }
  function statPanel(el, wA) {
    var B = R.B, z = D.zoneOf ? D.zoneOf(b) : {};
    var atkStatus = R.batk * 2, atkEq = wA + R.refAtk + R.equipAtk;
    function atq(r) { return r.batk * 2 + r.wAtkBase + r.refAtk + r.equipAtk; }
    var main = [
      srow('ATQ', fmt(atkStatus + atkEq), '', 'Status ×2 (' + fmt(atkStatus) + ') + arma, refino e equipamentos (' + fmt(atkEq) + ')', cOff(atq)),
      srow('ATQ Mágico', fmt(R.matk), '', '', cOff(function (r) { return r.matk; })), srow('P.ATQ', fmt(R.patk), '', '', cOff(function (r) { return r.patk; })), srow('S.ATQM', fmt(R.smatk), '', '', cOff(function (r) { return r.smatk; })),
      srow('DEF', fmt(R.def + R.def2), '', 'Equipamentos ' + fmt(R.def) + ' + status ' + fmt(R.def2), cOff(function (r) { return r.def + r.def2; })),
      srow('DEF Mágica', fmt(R.mdef + R.mdef2), '', 'Equipamentos ' + fmt(R.mdef) + ' + status ' + fmt(R.mdef2), cOff(function (r) { return r.mdef + r.mdef2; })),
      srow('RES', fmt(R.res), '', '', cOff(function (r) { return r.res; })), srow('MRES', fmt(R.mres), '', '', cOff(function (r) { return r.mres; })),
      srow('Precisão', fmt(R.hit), '', '', cOff(function (r) { return r.hit; })), srow('Esquiva', fmt(R.flee), '', '', cOff(function (r) { return r.flee; })),
      srow('Esquiva Perfeita', fmt(R.flee2 / 10, 1), '', '', cOff(function (r) { return r.flee2 / 10; }, 1)),
      srow('Crítico', fmt(Math.min(100, R.critChance), 1), '', '', both(capX(R.critChance - 100, 100, '', 1), cOff(function (r) { return r.critChance; }, 1))), srow('Vel. de Ataque', fmt(R.aspdEff), '', fmt(R.aps, 2) + ' ataques por segundo', both(capX((R.aspdRaw || 0) - R.aspdCap, R.aspdCap, '', 0), cOff(function (r) { return r.aspdEff; }))),
      srow('C.RATE', fmt(R.crate), '', '', cOff(function (r) { return r.crate; })), srow('H.PLUS', fmt(R.hplus), '', '', cOff(function (r) { return r.hplus; })),
      srow('Conjuração variável', fmt(R.castScale * Math.max(0, 1 + (B.castVar || 0) / 100) * 100, 0) + '%', '', 'Percentual do tempo de conjuração variável que sobra (DES, INT e bônus)', cOff(function (r) { return r.castScale * Math.max(0, 1 + (r.B.castVar || 0) / 100) * 100; }, 0, '%')),
      srow('Peso', fmt(R.weight) + ' / ' + fmt(R.maxWeight), R.weight > R.maxWeight ? 'bad' : '')];
    if (RC) main.unshift(h('div', { class: 'coffnote', title: COFF }, ['Árvore do Caos desligada neste step: os valores ', h('span', { class: 'coff' }, ['(em vermelho)']), ' não estão sendo somados. Ela só vale em Fim do Jogo.']));
    // Ignora defesa
    var cap = function (x) { return [fmt(Math.min(100, x), 1) + '%', capX(x - 100, 100, '%')]; };
    var iD = B['ignDef:all'] || 0, iM = B['ignMdef:all'] || 0;
    var crow = function (k, x) { var c = cap(x); return srow(k, c[0], '', '', c[1]); };
    var ign = [crow('Ignora DEF', iD), crow('Ignora MDEF', iM),
      crow('Ignora DEF de Normais', iD + (B['ignDef:Normal'] || 0)), crow('Ignora DEF de Chefes', iD + (B['ignDef:Boss'] || 0)),
      crow('Ignora DEF Mágica de Normais', iM + (B['ignMdef:Normal'] || 0)), crow('Ignora DEF Mágica de Chefes', iM + (B['ignMdef:Boss'] || 0)),
      // por raça (itens como Matadora de Dragão, Rugido Sangrento)
    ].concat(Object.keys(B).filter(function (k) { return /^ign(M)?def:race:/i.test(k) && B[k]; }).sort().map(function (k) {
      var q = k.split(':'); return crow('Ignora ' + (q[0] === 'ignDef' ? 'DEF' : 'DEF Mágica') + ' da raça ' + q[2], (q[0] === 'ignDef' ? iD : iM) + B[k]);
    })).concat([
      srow('Penetração de Redução', fmt(D.penetration ? D.penetration(R) : 0, 1) + '%', '', 'Árvore do Caos (até 25%) + Ascensão + joias (até 20%); máximo 50%',
        both(capX((B.penTree || 0) + (B.penAsc || 0) + (B.penJewel || 0) + (B.pen || 0) - Math.min(50, Math.min(25, B.penTree || 0) + (B.penAsc || 0) + Math.min(20, B.penJewel || 0) + (B.pen || 0)), 50, '%'),
          cOff(function (r) { return D.penetration ? D.penetration(r) : 0; }, 1, '%')))]);
    // bônus agrupados por seção
    var S = { dmg: [], def: [], exp: [], atr: [], out: [] }, seen = {};
    var BK = Object.keys(B); if (RC) Object.keys(RC.B).forEach(function (k) { if (!(k in B)) BK.push(k); });
    BK.forEach(function (k) {
      var v = B[k] || 0, dv = RC ? (RC.B[k] || 0) - v : 0; if ((!v && !dv) || k.charAt(0) === '_' || /^(ignDef|ignMdef|pen|res$|mres$|def$|mdef$|hit$|flee$|pflee$|crit$|hp$|sp$|patk$|smatk$|crate$|hplus$)/.test(k)) return;
      var r = statRow(k, v);
      if (!r) { S.out.push([lblKey(k), fmt(v, 1), 99, k, v, dv]); return; }
      var key = r[0] + '|' + r[1].toLowerCase();
      if (seen[key] && r[2].slice(-1) === '%') { var o = seen[key]; o[4] += v; o[5] += dv; var nv = (k === 'castVar' || k === 'afterCast') ? -o[4] : o[4]; o[1] = (nv > 0 ? '+' : '') + fmt(nv, 1) + '%'; return; }
      var row = [r[1], r[2], r[3], k, v, dv]; seen[key] = row; S[r[0]].push(row);
    });
    var flat = { hit: 'Precisão (bônus)', flee: 'Esquiva (bônus)', crit: 'Crítico (bônus)', hp: 'HP (bônus)', sp: 'SP (bônus)', def: 'DEF (bônus)', mdef: 'DEF Mágica (bônus)', pflee: 'Esquiva Perfeita (bônus)' };
    Object.keys(flat).forEach(function (k, i) { var dv = RC ? (RC.B[k] || 0) - (B[k] || 0) : 0; if (B[k] || dv) S.def.push([flat[k], (B[k] > 0 ? '+' : '') + fmt(B[k] || 0, 1), 60 + i, k, B[k] || 0, dv]); });
    function dvEl(r) {
      var d = r[5]; if (!d || Math.abs(d) < 1e-9) return null; if (r[3] === 'castVar' || r[3] === 'afterCast') d = -d;
      return h('span', { class: 'coff', title: COFF }, [' (' + (d > 0 ? '+' : '') + fmt(d, 1) + (String(r[1]).slice(-1) === '%' ? '%' : '') + ')']);
    }
    function capRow(r) { // aplica o teto: [texto exibido, span do excedente, dica]
      var cp = capOf(r[3]); if (!cp || String(r[1]).slice(-1) !== '%') return [r[1], null, ''];
      var v = cp.neg ? -r[4] : r[4], tip = '';
      if (cp.ele && r[3] !== 'resEle:all' && B['resEle:all']) { v += B['resEle:all']; tip = 'Inclui +' + fmt(B['resEle:all'], 1) + '% de resistência a todos os elementos'; }
      if (v <= cp.max) return [tip ? (v > 0 ? '+' : '') + fmt(v, 1) + '%' : r[1], null, tip];
      return ['+' + fmt(cp.max, 1) + '%', capX(v - cp.max, cp.max, '%'), tip];
    }
    function rows(list) { return list.sort(function (a, c) { return a[2] - c[2] || a[0].localeCompare(c[0]); }).map(function (r) { var c = capRow(r); return srow(r[0], c[0], r[4] ? (String(c[0]).charAt(0) === '-' ? 'neg' : 'pos') : 'mut', c[2], both(c[1], dvEl(r))); }); }
    function sub(id, t, list, empty) { return fold('st.' + id, t, list.length ? rows(list) : [h('div', { class: 'mut sm' }, [empty || 'Nenhum bônus.'])], { cls: 'sub' }); }
    var card = h('div', { class: 'card stcard' }, [fold('st.main', 'Estatísticas', main.concat([
      fold('st.ign', 'Ignora defesa', ign, { cls: 'sub' }),
      sub('dmg', 'Dano', S.dmg), sub('def', 'Defesa e utilidade', S.def),
      sub('exp', 'Experiência e drop', S.exp, 'Sem bônus de EXP ou drop.'),
      sub('atr', 'Atributos de bônus', S.atr),
      S.out.length ? sub('out', 'Outros', S.out) : null]), { cls: 'main' })]);
    el.appendChild(card);
    // Traços de 4ª classe e Sombrio/Inferno/Abismo
    var on = !!b.opt.traits;
    var tog = h('button', { class: 'tog' + (on ? ' on' : ''), title: 'Liga se você joga no Sombrio, no Inferno ou no Abismo', on: { click: function (e) {
      e.preventDefault(); e.stopPropagation(); var nz = on ? 'normal' : (b.opt.zone2 === 'inferno' ? 'inferno' : 'sombrio');
      b.opt.zone2 = nz; b.opt.traits = nz === 'sombrio' || nz === 'inferno'; b.opt.zone = b.opt.traits; refresh(true); } } }, [on ? 'ON' : 'OFF']);
    var tr = [srow('Local', (D.ZONES[b.opt.zone2] || {}).n || 'Mapa comum')];
    ['pow', 'sta', 'wis', 'spl', 'con', 'crt'].forEach(function (k) { tr.push(srow(TRN[k] + ' → ' + TRD[k], (R[k] > 0 ? '+' : '') + fmt(R[k]), R[k] ? 'pos' : '')); });
    tr.push(srow('P.ATQ', fmt(R.patk) + '%'), srow('S.ATQM', fmt(R.smatk) + '%'), srow('RES / MRES', fmt(R.res) + ' / ' + fmt(R.mres)), srow('C.RATE (dano crít. extra)', fmt(R.crate) + '%'), srow('H.PLUS', fmt(R.hplus)));
    if (!on) tr.unshift(h('div', { class: 'tip' }, ['Desligado: os traços só valem no Sombrio, no Inferno e no Abismo.']));
    el.appendChild(h('div', { class: 'card stcard' }, [fold('st.traits', 'Traços de 4ª classe · Sombrio, Inferno e Abismo', tr, { cls: 'main', right: tog })]));
  }
  // ---------- painel de estatísticas ----------
  function kv(k, v, cls) { return h('div', { class: 'kv' }, [h('span', null, [k]), h('span', { class: cls || '' }, [v])]); }
  function drawStats() {
    var el = $('#stats'); el.innerHTML = '';
    var wA = R.wAtkBase, cl = Y.classById[b.cls], gd = Y.guideFor(b.cls);
    var left = R.ptsTotal - R.ptsUsed;
    el.appendChild(h('div', { class: 'hero', style: '--lc:' + Y.lineColor(b.cls) }, [
      h('div', { class: 'hpf' }, [h('span', { class: 'motes' }), spriteEl(b.cls, 'mid')]),
      h('div', { class: 'hinfo' }, [
        h('div', { class: 'hline' }, [cl.line + ' · ' + tierName(cl)]),
        h('div', { class: 'hname' }, [cl.n]),
        h('div', { class: 'hbuild' }, [b.name || 'Sem nome']),
        h('div', { class: 'hchips' }, [h('span', { class: 'chip' }, ['Nv ' + b.lv]), gd.role ? h('span', { class: 'chip' }, [gd.role]) : null,
          left || R.ptsUsedMax > R.ptsUsed ? h('span', { class: 'chip ' + (left < 0 ? 'bad' : 'warn'), title: R.ptsUsedMax > R.ptsUsed ? ptsUsedTxt() : '' }, [left < 0 ? -left + ' pts a mais' : R.ptsUsedMax > R.ptsUsed ? 'até ' + left + ' pts livres (estim.)' : left + ' pts livres']) : null]),
        h('div', { class: 'hbars' }, [bar('HP', R.hp, 'hp'), bar('SP', R.sp, 'sp')])])]));
    function bar(l, v, k) { return h('div', { class: 'hb ' + k }, [h('span', null, [l]), h('b', null, [fmt(v), cOff(function (r) { return r[k]; })])]); }
    statPanel(el, wA);
    stageCmp(el);
    var off = R.notes;
    if (off.length) {
      var c4 = h('details', { class: 'card' }, [h('summary', null, ['Efeitos especiais (' + off.length + ')'])]);
      c4.appendChild(h('div', { class: 'tip' }, ['Efeitos que o planner não converte em número. Verde = condição atendida.']));
      off.forEach(function (n) { c4.appendChild(h('div', { class: 'fx' + (n.on ? ' on' : '') }, [n.src + ': ' + n.t])); });
      el.appendChild(c4);
    }
  }

  // comparação com outra etapa: valores desta etapa e a diferença para a etapa escolhida
  var cmpStage = null;
  function stageCmp(el) {
    var outras = b.steps.map(function (s, i) { return i; }).filter(function (i) { return i !== b.stp; });
    if (!outras.length) return;
    if (outras.indexOf(cmpStage) < 0) cmpStage = outras.indexOf(b.stp - 1) >= 0 ? b.stp - 1 : outras[outras.length - 1];
    var Q = stepR(cmpStage), qb = stepBuild(cmpStage); if (!Q) return;
    function atq(r) { return r.batk * 2 + r.wAtkBase + r.refAtk + r.equipAtk; }
    var M = [['Nível', function (r, x) { return x.lv; }], ['HP', function (r) { return r.hp; }], ['SP', function (r) { return r.sp; }], ['ATQ', atq], ['ATQ Mágico', function (r) { return r.matk; }],
      ['P.ATQ', function (r) { return r.patk; }], ['S.ATQM', function (r) { return r.smatk; }], ['DEF', function (r) { return r.def + r.def2; }], ['DEF Mágica', function (r) { return r.mdef + r.mdef2; }],
      ['Precisão', function (r) { return r.hit; }], ['Esquiva', function (r) { return r.flee; }], ['Crítico', function (r) { return r.critChance; }, 1], ['Vel. de Ataque', function (r) { return r.aspdEff; }]];
    var sel = h('select', { class: 'sm', on: { change: function (e) { cmpStage = +e.target.value; drawStats(); } } }, outras.map(function (i) { return h('option', { value: i, selected: i === cmpStage }, [stepName(i)]); }));
    var tb = h('table', { class: 'tbl cmpt' }, [h('tr', null, [h('th', null, ['']), h('th', null, ['Step ' + (b.stp + 1)]), h('th', null, ['vs Step ' + (cmpStage + 1)])])]);
    M.forEach(function (m) {
      var a = +m[1](R, b) || 0, c = +m[1](Q, qb) || 0, d = a - c, dg = m[2] || 0;
      tb.appendChild(h('tr', null, [h('td', null, [m[0]]), h('td', null, [fmt(a, dg)]), h('td', { class: Math.abs(d) < 1e-9 ? 'mut' : d > 0 ? 'pos' : 'neg' }, [Math.abs(d) < 1e-9 ? '=' : (d > 0 ? '+' : '') + fmt(d, dg)])]));
    });
    el.appendChild(h('div', { class: 'card' }, [fold('st.cmp', 'Comparar steps', [h('div', { class: 'row', style: 'margin:0 0 6px' }, [h('span', { class: 'mut sm' }, ['Comparar com ']), sel]), tb], { cls: 'main' })]));
  }

  // ---------- aba Status ----------
  function drawTab() {
    var t = $('#tab'); t.innerHTML = ''; hideTip();
    var F = { guide: tabGuide, tut: tabTut, status: tabStatus, equip: tabEquip, skills: tabSkills, cons: tabCons, caos: tabCaos, sim: tabSim, form: tabForm }; if (!F[tab]) tab = 'guide';
    F[tab](t);
  }
  function goTab(name) { tab = name; document.querySelectorAll('#tabs button').forEach(function (x) { x.classList.toggle('on', x.dataset.tab === name); }); drawTab(); window.scrollTo({ top: 0, behavior: 'smooth' }); }

  // ---------- aba Guia ----------
  var NOTES = 'yggplanner.notes', guideBand = 'me', MI = null;
  var BANDS = [['me', 'Seu nível'], [20, 'Nv 1–40'], [60, 'Nv 40–80'], [95, 'Nv 80–110'], [125, 'Nv 110–140'], [158, 'Nv 140–175']];
  function mapIndex() {
    if (MI) return MI; MI = {};
    Y.monsters.forEach(function (m) { (m.sp || []).forEach(function (id) { (MI[id] = MI[id] || []).push(m); }); });
    return MI;
  }
  function eleMult(m, eles) {
    var best = 0, used = '';
    eles.forEach(function (e) { var k = e === 'arma' ? 'Neutro' : e; var v = (m.tbl && m.tbl[k] != null ? m.tbl[k] : 100) / 100; if (v > best) { best = v; used = k; } });
    return [best, used];
  }
  function rankMaps(L, g) {
    var mi = mapIndex(), eles = g.ele || ['arma'], out = [];
    Object.keys(Y.maps).forEach(function (id) {
      if (mapLocked(id)) return;
      var mobs = (mi[id] || []).filter(function (m) { return m.cls === 0 && m.hp > 0 && m.exp > 0 && m.lv >= L - 14 && m.lv <= L + 8; });
      if (!mobs.length) return;
      var tot = 0, best = null;
      mobs.forEach(function (m) {
        var em = eleMult(m, eles), lvf = 1 - Math.min(.5, Math.abs(m.lv - L) / 30);
        var v = m.exp / Math.pow(m.hp, .85) * Math.max(.1, em[0]) * lvf;
        m._v = v; m._em = em; tot += v; if (!best || v > best._v) best = m;
      });
      var info = Y.maps[id], dens = Math.sqrt(Math.max(30, info[3] || 100) / 150);
      out.push({ id: id, n: info[0], tier: info[1], range: info[2], cnt: info[3], mobs: mobs.sort(function (a, c) { return c._v - a._v; }), best: best, score: tot / mobs.length * (g.aoe ? dens : 1) * Math.min(1.25, .8 + mobs.length * .1) });
    });
    return out.sort(function (a, c) { return c.score - a.score; }).slice(0, 6);
  }
  function applyStats(g) {
    E.ST.forEach(function (k) { b.stats[k] = 1; }); recompute();
    var budget = R.ptsTotal;
    (g.stats || []).forEach(function (st) {
      var k = st[0], tgt = Math.min(E.STAT_MAX, st[1]);
      while (b.stats[k] < tgt) { var c = E.statCost(b.stats[k]); if (c > budget) break; budget -= c; b.stats[k]++; }
    });
    // sobra: continua subindo os atributos do guia na mesma ordem, até 120
    var seen = {}; (g.stats || []).forEach(function (st) {
      var k = st[0]; if (seen[k]) return; seen[k] = 1;
      while (b.stats[k] < 120) { var c = E.statCost(b.stats[k]); if (c > budget) break; budget -= c; b.stats[k]++; }
    });
    if (g.traits && b.opt.traits) {
      E.TR.forEach(function (k) { b.traits[k] = 0; }); recompute();
      var tb = R.traitTotal;
      g.traits.forEach(function (st) { var add = Math.max(0, Math.min(st[1] - b.traits[st[0]], tb)); b.traits[st[0]] += add; tb -= add; });
    }
    refresh(true); toast('Atributos do guia aplicados (' + budget + ' pts sobraram)');
  }
  function applyRot(g) {
    var sk = Y.skillsFor(b.cls).map(function (s) { return s.id; });
    b.sim.rot = (g.rot || []).filter(function (id) { return sk.indexOf(id) >= 0 && Y.skills[id]; }).map(function (id) { var s = Y.skills[id]; return { id: id, lv: b.skills[id] != null ? b.skills[id] : s.max }; });
    refresh(true); toast(b.sim.rot.length ? 'Rotação do guia aplicada na Simulação' : 'Nenhuma habilidade do guia disponível para esta classe');
  }
  function skName(x) { return skLabel(x); }
  // ----- guia: dados (padrão do planner ou personalizado pelo usuário, salvo na build) -----
  var gEdit = false, gLv = null, gLvB = null, gNote = null, GC = {};
  // etapas da rota pelas missões de liberação de tier (Nv 32, 65 e 99); só agrupam, não limitam o nível do mapa
  var GBANDS = [[1, 31, 'Mapas T1'], [32, 64, 'Nv 32: missão libera o T2'], [65, 98, 'Nv 65: missão libera o T3'], [99, 175, 'Nv 99: missão libera o T4']];
  // a rota do guia começa vazia: quem monta o guia escolhe os mapas de cada faixa
  function defMaps() { return []; }
  function defGuide(cls) {
    var g = Y.guideFor(cls);
    return {
      resumo: g.resumo || '', plan: (g.stats || []).map(function (x) { return [x[0], x[1]]; }), traits: (g.traits || []).map(function (x) { return [x[0], x[1]]; }),
      ordem: (g.ordem || []).map(function (o) { return [SKA[o[0]] || o[0], o[1], o[2] || '']; }), maps: defMaps(g),
      dicas: (g.dicas || []).slice(), evitar: (g.evitar || []).slice(), equip: (g.equip || []).slice()
    };
  }
  function guide() { return b.guides[b.cls] || GC[b.cls] || (GC[b.cls] = defGuide(b.cls)); }
  function gw() { if (!b.guides[b.cls]) b.guides[b.cls] = JSON.parse(JSON.stringify(guide())); return b.guides[b.cls]; }
  function gSave(redraw) { var ok = save(); if (redraw !== false) drawTab(); return ok; }
  function guideDraftText(field, cls, placeholder, value, commit) {
    var el = h('textarea', {class:cls, placeholder:placeholder}, [value || '']);
    var clear = draftField(el, 'guide:' + b.cls + ':' + field, value);
    el.addEventListener('change', function () { if (commit(el.value)) clear(); });
    return el;
  }

  // distribuição exata no nível L: segue os passos em ordem; se um passo não fecha, guarda os pontos
  function distAt(plan, L) {
    var st = {}; E.ST.forEach(function (k) { st[k] = 1; });
    var tot = E.statPointsTotal(L, b.cls, b.opt) + (b.bonusPts || 0), bud = tot, cur = -1;
    for (var i = 0; i < plan.length; i++) {
      var k = plan[i][0], t = Math.min(E.STAT_MAX, plan[i][1] || 1);
      while (st[k] < t) { var c = E.statCost(st[k]); if (c > bud) break; bud -= c; st[k]++; }
      if (st[k] < t) { cur = i; break; }
    }
    return { st: st, free: bud, tot: tot, cur: cur };
  }
  function stepLevels(plan) {
    var st = {}, need = 0, out = []; E.ST.forEach(function (k) { st[k] = 1; });
    plan.forEach(function (p) {
      var k = p[0], t = Math.min(E.STAT_MAX, p[1] || 1); while (st[k] < t) { need += E.statCost(st[k]); st[k]++; }
      var L = 1; while (L <= 175 && E.statPointsTotal(L, b.cls, b.opt) + (b.bonusPts || 0) < need) L++;
      out.push(L > 175 ? null : L);
    });
    return out;
  }
  function moveIt(arr, i, d) { var j = i + d; if (j < 0 || j >= arr.length) return; var x = arr[i]; arr[i] = arr[j]; arr[j] = x; }
  // progressão de habilidades: expande a ordem do guia ponto a ponto (com pré-requisitos) e dá o nível de cada ponto
  var gPP = true;
  var gCmp = 'step';  // comparador do nível do guia: 'prev' (nível anterior), 'step' (início do step), 'pstep' (fim do step anterior) ou um nível fixo
  function skRanges(T, G) {
    var D0 = [[10, 55], [55, 120], [120, 175]];
    return T.map(function (tb, i) { var r = (G.skLv || [])[i]; return r && r.length === 2 ? r : (T.length === 1 ? [10, Math.min(175, 10 + tb.pts)] : D0[Math.min(i, 2)]); });
  }
  function expandOrder(ord, T) {
    var tl = {}, used = T.map(function () { return 0; }), steps = [];
    function find(ae) { for (var i = 0; i < T.length; i++) { var s = T[i].sk.filter(function (x) { return x[0] === ae; })[0]; if (s) return { s: s, ti: i }; } return null; }
    function up(ae, lv, note, seen) {
      seen = seen || {}; if (seen[ae]) return; seen[ae] = 1; var f = find(ae); if (!f) return; var s = f.s, ti = f.ti;
      s[2].forEach(function (r) { if (find(r[0]) && (tl[r[0]] || 0) < r[1]) up(r[0], r[1], 'pré-requisito de ' + skLabel(ae), seen); });
      while ((tl[ae] || 0) < Math.min(lv, s[1]) && (s[5] || used[ti] < T[ti].pts)) { tl[ae] = (tl[ae] || 0) + 1; if (!s[5]) used[ti]++; steps.push({ ae: ae, lv: tl[ae], ti: ti, k: used[ti], free: !!s[5], note: note }); note = ''; }
    }
    (ord || []).forEach(function (o) { up(o[0], o[1], o[2] || ''); });
    return { steps: steps, used: used };
  }
  function stepLv(st, T, RG) { var r = RG[st.ti], p = T[st.ti].pts; return Math.round(r[0] + (r[1] - r[0]) * Math.max(0, st.k - 1) / Math.max(1, p - 1)); }
  function treeAt(ex, T, RG, L) { var tl = {}; ex.steps.forEach(function (st) { if (stepLv(st, T, RG) <= L) tl[st.ae] = st.lv; }); return tl; }
  function applyTreeAt(tl, L) {
    b.tree = {}; Object.keys(tl).forEach(function (ae) { b.tree[ae] = tl[ae]; });
    tabsOf().forEach(function (tb) { tb.sk.forEach(function (s) { syncSim(s[0]); }); });
    refresh(true); toast(L ? 'Árvore montada como no nível ' + L : 'Árvore montada a partir do guia'); goTab('skills');
  }
  function orderFromTree() {
    var ord = []; tabsOf().forEach(function (tb) { tb.sk.slice().sort(function (a, c) { return (a[4] - c[4]) || (a[3] - c[3]); }).forEach(function (s) { if (tLv(s[0])) ord.push([s[0], tLv(s[0]), '']); }); });
    return ord;
  }
  function treeSkills(cls) { var out = []; (Y.trees[cls] || []).forEach(function (tb) { tb.sk.forEach(function (s) { out.push({ ae: s[0], max: s[1], tab: tb.n }); }); }); return out; }
  // custo para entrar no mapa (a partir do T3): valor VIP; sem VIP paga o dobro
  var MAPCOST = { 3: 125000, 4: 250000 };
  function mapCost(code) { var mp = Y.maps[code], v = mp && MAPCOST[mp[1]]; return v ? { vip: v, free: v * 2 } : null; }
  // T5 ainda não existe no YggIdle: mapas bloqueados
  // missões de liberação: no Nv 32 abre a do T2, no 65 a do T3 e no 99 a do T4
  var TIERLV = { 1: 1, 2: 32, 3: 65, 4: 99 }, MILES = [[32, 'T2'], [65, 'T3'], [99, 'T4']];
  function mapLocked(code) { var mp = Y.maps[code]; return !!(mp && mp[1] >= 5); }
  // EXP por diferença de nível (notícia oficial do YggIdle de 2026-10-07: "EXP por diferença de nível").
  // Acima: até +2 → 100%; +3 a +9 → 102% a 120% (+3 por nível); +10 a +14 → 40%; +15 → 20%; +16 ou mais → 5%.
  // Abaixo: até −5 → 100%; depois a tabela base do servidor, que a notícia diz que não mudou:
  // −6 a −10 → 95%; −11 a −15 → 90%; −16 a −20 → 85%; −21 a −25 → 60%; −26 a −30 → 35%; −31 ou menos → 10%.
  function expPct(pl, ml) {
    var d = ml - pl;
    if (d >= 16) return 5; if (d === 15) return 20; if (d >= 10) return 40; if (d >= 3) return 102 + (d - 3) * 3;
    if (d >= -5) return 100; if (d >= -10) return 95; if (d >= -15) return 90; if (d >= -20) return 85;
    if (d >= -25) return 60; if (d >= -30) return 35; return 10;
  }
  function expChip(pl, ml) {
    var p = expPct(pl, ml), d = ml - pl;
    return h('span', { class: 'xpp ' + (p > 100 ? 'up' : p === 100 ? 'eq' : p >= 85 ? 'lo' : 'bad'),
      title: 'Monstro ' + (d > 0 ? d + ' níveis acima' : d < 0 ? (-d) + ' níveis abaixo' : 'no mesmo nível') + ' do personagem Nv ' + pl + ': rende ' + p + '% da EXP' }, [p + '%']);
  }
  function expBadge(p) { return h('span', { class: 'xpp ' + (p > 100 ? 'up' : p === 100 ? 'eq' : p >= 85 ? 'lo' : 'bad') }, [p + '%']); }
  function kz(v) { return v >= 1e6 ? fmt(v / 1e6, 1) + 'kk' : fmt(v / 1e3) + 'k'; }
  function costTag(code, long) {
    var c = mapCost(code); if (!c) return null;
    return h('span', { class: 'mcost', title: 'Custo para entrar no mapa: ' + fmt(c.vip) + ' zeny com VIP, ' + fmt(c.free) + ' zeny sem VIP' },
      [long ? 'Entrada ' : '', h('b', null, [kz(c.vip)]), ' VIP · ', h('b', null, [kz(c.free)]), ' sem VIP']);
  }
  function openMapModal(code, pl, hunt) {
    var info = Y.mapInfo[code] || {}, mp = Y.maps[code] || [code];
    openModal(h('div', { class: 'mapbig' }, [h('div', { class: 'mhead' }, [h('h3', null, [mp[0] + ' · ' + code]), mapLocked(code) ? h('span', { class: 'lockt' }, ['Bloqueado']) : costTag(code, true), h('button', { on: { click: closeModal } }, ['Fechar'])]),
      h('div', { class: 'mbwrap' }, [h('div', { class: 'mbimg' }, [mapImg(code, 'mmapbig')]), mobTable(info.mob || [], true, pl, {ids:huntTargets(code, hunt)})])]), 'wide');
  }
  // EXP média do mapa no nível pl (ponderada pela quantidade de cada monstro)
  function mapExpPct(mob, pl) {
    var w = 0, s = 0;
    mob.forEach(function (r) { var m = Y.monById[r[0]]; if (!m || !(m.lv > 0)) return; var q = r[1] || 1; w += q; s += q * expPct(pl, m.lv); });
    return w ? Math.round(s / w) : null;
  }
  // tabela de drops do monstro (wiki do YggIdle, data/drops.js)
  function lootTable(id) {
    var L = (Y.drops || {})[id];
    if (!L || !L.length) return h('div', { class: 'tip' }, [Y.drops ? 'Sem drops na wiki.' : '']);
    var tb = h('table', { class: 'loot' }, [h('tr', null, [h('th', null, ['Drop']), h('th', null, ['Chance'])])]);
    L.slice().sort(function (a, c) { return c[1] - a[1]; }).forEach(function (d) {
      var it = Y.itemById[d[0]], n = (Y.dropNames || {})[d[0]] || (it && it.n) || '#' + d[0];
      tb.appendChild(h('tr', { class: d[1] <= 0.1 ? 'rare' : '' }, [h('td', null, [n]), h('td', { class: 'n' }, [fmt(d[1], d[1] < 1 ? 2 : 1) + '%'])]));
    });
    return tb;
  }
  function huntSummary(code, ids) {
    var names = huntTargets(code, ids).map(function (id) { return (Y.monById[id] || {n:'#' + id}).n; });
    return names.length ? h('div', { class:'hunt-summary' }, [h('b', null, ['Prioridade de caça: ']), names.join(', ')]) : null;
  }
  function mobTable(mob, full, pl, hunt) {
    var hasPl = pl > 0;
    var tb = h('table', { class: 'mobt' }, [h('tr', null, [h('th', null, ['Monstro']), h('th', null, ['Qtd.']), h('th', null, ['EXP base']), h('th', null, ['EXP classe']),
      hasPl ? h('th', { title: 'Quanto da EXP do monstro o personagem recebe no Nv ' + pl + ', pela diferença de nível' }, ['EXP no Nv ' + pl]) : null])]);
    // ordem: quantidade > EXP base > EXP no nível do guia
    mob = mob.slice().sort(function (a, c) {
      var ma = Y.monById[a[0]] || {}, mc = Y.monById[c[0]] || {};
      return ((c[1] || 0) - (a[1] || 0)) || ((c[2] || 0) - (a[2] || 0)) || (hasPl ? ((mc.lv > 0 ? expPct(pl, mc.lv) : 0) - (ma.lv > 0 ? expPct(pl, ma.lv) : 0)) : 0);
    });
    mob.slice(0, full ? 99 : 5).forEach(function (r) {
      var m = Y.monById[r[0]] || { n: '#' + r[0], lv: '?', ele: '' };
      var tr = h('tr', null, [h('td', null, [h('span', { class: 'mcell' }, [h('span', { class: 'mbox' }, [mobImg(r[0])]), h('span', null, [h('b', null, [m.n]), h('small', null, ['Nv ' + m.lv + (m.ele ? ' · ' + m.ele + ' ' + (m.el || '') : '') + (m.race ? ' · ' + m.race : '')])])])]),
        h('td', { class: 'n' }, [fmt(r[1])]), h('td', { class: 'n xb' }, [fmt(r[2])]), h('td', { class: 'n xj' }, [fmt(r[3])]),
        hasPl ? h('td', { class: 'n' }, [m.lv > 0 ? expChip(pl, m.lv) : '—']) : null]);
      if (hunt) {
        var id = +r[0], on = hunt.ids.indexOf(id) !== -1, cell = tr.firstChild;
        var badge = h('span', {class:'hunt-badge', hidden:!on}, ['Prioridade']);
        cell.appendChild(badge);
        tr.classList.toggle('hunt-selected', on);
        if (hunt.change) {
          var label = cell.firstChild;
          var btn = h('button', {type:'button', class:'hunt-toggle', 'aria-label':'Prioridade: ' + m.n, 'aria-pressed':String(on)});
          cell.insertBefore(btn, label); btn.appendChild(label);
          tr.classList.add('hunt-pickable');
          tr.addEventListener('click', function () {
            var selected = hunt.change(id);
            tr.classList.toggle('hunt-selected', selected); badge.hidden = !selected;
            btn.setAttribute('aria-pressed', String(selected));
          });
        }
      }
      tipOn(tr, function () { return h('div', { class: 'stip' }, [h('b', null, [m.n]), h('div', { class: 'tip' }, ['HP ' + fmt(m.hp) + ' · DEF ' + (m.def || 0) + ' · MDEF ' + (m.mdef || 0) + ' · ' + (m.size || '')]), lootTable(r[0])]); });
      tb.appendChild(tr);
    });
    if (!mob.length) tb.appendChild(h('tr', null, [h('td', { colspan: hasPl ? 5 : 4, class: 'mut' }, ['Sem dados de monstros na wiki.'])]));
    return tb;
  }
  function pickMap(onPick, band, pl) {
    var q = h('input', { placeholder: 'Buscar mapa por nome, código ou monstro (ex.: Poring)…', style: 'width:100%' }), box = h('div', { class: 'list maplist' });
    var ids = Object.keys(Y.maps);
    // monstros que aparecem em cada mapa, para buscar o mapa pelo nome do monstro
    function nrm(x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
    function mobsOf(id) { return ((Y.mapInfo[id] || {}).mob || []).map(function (r) { var m = Y.monById[r[0]]; return m ? { n: m.n, k: nrm(m.n), q: r[1] || 0, lv: m.lv } : null; }).filter(Boolean); }
    function fill() {
      box.innerHTML = ''; var s = nrm(q.value.trim()), n = 0, shown = 0, lastSec = null;
      var hit = {};
      if (s) ids.forEach(function (id) { var mm = mobsOf(id).filter(function (m) { return m.k.indexOf(s) >= 0; }); if (mm.length) hit[id] = mm; });
      var order = s && Object.keys(hit).length ? ids.slice().sort(function (a, c) {
        function qq(id) { return (hit[id] || []).reduce(function (t, m) { return t + m.q * (m.k === s ? 1e4 : 1); }, 0); }
        var na = nrm(Y.maps[a][0] + ' ' + a).indexOf(s) >= 0, nc = nrm(Y.maps[c][0] + ' ' + c).indexOf(s) >= 0;
        return (nc - na) || (qq(c) - qq(a));
      }) : ids;
      order.forEach(function (id) {
        var mp = Y.maps[id], byName = !s || nrm(mp[0] + ' ' + id).indexOf(s) >= 0;
        if (!byName && !hit[id]) return; n++;
        var lk = mapLocked(id), sug = band && isSug(id), sec = band ? (sug ? 'sug' : 'out') : 'all';
        if (!s && !sug && shown >= 80) return;
        if (band && sec !== lastSec) { lastSec = sec; box.appendChild(h('div', { class: 'msec' }, [sug ? 'Sugeridos para Nv ' + band[0] + '–' + band[1] : 'Outros mapas (pode adicionar qualquer um)'])); }
        shown++;
        var un = TIERLV[mp[1]], req = band && un > 1 && band[0] < un, low = isLow(id), xp = low ? lowPct(id) : null;
        box.appendChild(h('div', { class: 'it' + (lk ? ' lock' : '') + (sug ? ' near' : '') + (low && !lk ? ' low' : ''), title: lk ? 'Mapas T5 ainda não estão liberados no YggIdle' : low ? 'Os monstros deste mapa estão 9 ou mais níveis abaixo do Nv ' + pl + ' do guia: rende ' + xp + '% da EXP. Ainda pode ser adicionado.' : '', on: { click: function () { if (lk) { toast('Mapa T5 bloqueado: ainda não existe no YggIdle'); return; } onPick(id); closeModal(); } } },
          [h('span', { class: 'mapit' }, [mapImg(id, 'mthumb'), h('span', null, [h('b', null, [mp[0]]), h('small', null, [id + ' · monstros Nv ' + mp[2] + (un > 1 ? ' · libera na missão do Nv ' + un : '')]),
            hit[id] ? h('small', { class: 'mobhit' }, ['🐾 ' + hit[id].slice(0, 4).map(function (m) { return m.n + ' Nv ' + m.lv + ' ×' + m.q; }).join(' · ')]) : null])]),
            h('span', { class: 'mapr' }, [low && !lk ? h('span', { class: 'lowt' }, ['Não recomendado · EXP ' + xp + '%']) : null, lk ? h('span', { class: 'lockt' }, ['Bloqueado']) : costTag(id), req && !lk ? h('span', { class: 'reqt' }, ['Missão Nv ' + un]) : null, h('span', { class: 'tier t' + mp[1] }, ['T' + mp[1]])])]));
      });
      if (!n) box.appendChild(h('div', { class: 'it mut' }, ['Nenhum mapa']));
      else if (shown < n) box.appendChild(h('div', { class: 'it mut' }, ['… e mais ' + (n - shown) + ' mapas. Digite para buscar.']));
    }
    function rng(id) { var r = String(Y.maps[id][2] || '').split('-'), lo = +r[0] || 0; return [lo, +r[1] || lo]; }
    // sugerido = monstros que rendem EXP cheia ou bônus em algum nível da faixa (−5 a +9) e tier já liberado nela
    // mapa 9 ou mais níveis abaixo do nível do guia: fica cinza com aviso, mas pode ser adicionado
    function isLow(id) { var r = rng(id); return pl > 0 && r[1] > 0 && r[1] <= pl - 9; }
    function lowPct(id) { var p = mapExpPct((Y.mapInfo[id] || {}).mob || [], pl); return p != null ? p : expPct(pl, rng(id)[1]); }
    function isSug(id) { var r = rng(id), mp = Y.maps[id]; return !mapLocked(id) && !isLow(id) && r[0] && r[1] >= band[0] - 5 && r[0] <= band[1] + 9 && (TIERLV[mp[1]] || 1) <= band[1]; }
    ids.sort(function (a, c) {
      function k(id) { var r = rng(id); return (mapLocked(id) ? 2e5 : 0) + (isLow(id) ? 1.5e5 : 0) + (band && !isSug(id) ? 1e5 : 0) + (Y.maps[id][1] || 0) * 1000 + r[0]; }
      return k(a) - k(c);
    });
    q.addEventListener('input', fill); fill();
    openModal(h('div', null, [h('h3', null, [band ? 'Adicionar mapa · Nv ' + band[0] + '–' + band[1] : 'Adicionar mapa ao guia']), q, box, h('div', { class: 'row' }, [h('button', { on: { click: closeModal } }, ['Cancelar'])])]));
    setTimeout(function () { q.focus(); }, 30);
  }
  function editList(arr, ph) {
    var w = h('div', { class: 'elist' });
    arr.forEach(function (x, i) {
      w.appendChild(h('div', { class: 'erow' }, [h('input', { value: x, placeholder: ph, on: { change: function (e) { arr[i] = e.target.value; gSave(false); } } }),
        h('button', { class: 'sm ghost', title: 'Subir', on: { click: function () { moveIt(arr, i, -1); gSave(); } } }, ['↑']),
        h('button', { class: 'sm ghost', title: 'Remover', on: { click: function () { arr.splice(i, 1); gSave(); } } }, ['×'])]));
    });
    w.appendChild(h('button', { class: 'sm', on: { click: function () { arr.push(''); gSave(); } } }, ['+ Adicionar']));
    return w;
  }
  function tabGuide(t) {
    var cl = Y.classById[b.cls], g0 = Y.guideFor(b.cls), G = guide(), col = Y.lineColor(b.cls), custom = !!b.guides[b.cls];
    if (gLv == null || gLvB !== b.lv) { if (gLvB !== b.lv || gLv == null) gLv = b.lv; gLvB = b.lv; }
    var L = gLv;
    var dots = h('span', { class: 'diff', title: 'Dificuldade' }); for (var i = 1; i <= 3; i++) dots.appendChild(h('i', { class: i <= (g0.diff || 1) ? 'on' : '' }));
    var nTut = tutCount(b.cls);
    if (nTut) t.appendChild(h('button', { class: 'tutcall', style: '--lc:' + col, on: { click: function () { tutF.cls = 'cur'; goTab('tut'); } } },
      ['★ ' + nTut + ' build' + (nTut === 1 ? '' : 's') + ' de tutor para ' + cl.n, h('span', null, ['ver ▸'])]));
    // banner
    t.appendChild(h('div', { class: 'banner', style: '--lc:' + col }, [
      h('div', { class: 'bpf' }, [h('span', { class: 'rune' }), h('span', { class: 'motes' }), h('span', { class: 'ped' }), spriteEl(b.cls, 'big')]),
      h('div', { class: 'btxt' }, [
        h('div', { class: 'hline' }, ['Guia da classe · ' + cl.line + ' · ' + tierName(cl)]),
        h('h2', null, [cl.n]),
        h('div', { class: 'hchips' }, [g0.role ? h('span', { class: 'chip lc' }, [g0.role]) : null, h('span', { class: 'chip' }, ['Dificuldade ', dots]),
          h('span', { class: 'chip ' + (custom ? 'ok' : '') }, [custom ? '✎ Guia personalizado' : 'Guia padrão do planner']),
          h('span', { class: 'chip' }, ['Armas: ' + cl.wp.filter(function (w) { return w !== 'Fist'; }).map(function (w) { return Y.weaponNames[w] || w; }).slice(0, 4).join(', ')])]),
        gEdit ? guideDraftText('resumo', 'gres', 'Resumo da build…', G.resumo, function (v) { gw().resumo = v; return gSave(false); }) : h('p', null, [G.resumo || '']),
        h('div', { class: 'row' }, [
          h('button', { class: gEdit ? 'pri glow' : 'pri', on: { click: function () { gEdit = !gEdit; drawTab(); } } }, [gEdit ? '✓ Concluir edição' : '✎ Editar guia']),
          custom ? h('button', { class: 'ghost', on: { click: function () { if (confirm('Descartar suas edições do guia de ' + cl.n + '?')) { delete b.guides[b.cls]; gSave(); } } } }, ['↺ Restaurar padrão']) : null,
          h('button', { on: { click: function () { applyRot(g0); } } }, ['Usar rotação na simulação']),
          h('button', { class: 'ghost', on: { click: openClassPicker } }, ['Trocar classe'])])])]));
    if (gEdit) t.appendChild(h('div', { class: 'editbar' }, ['✎ Modo de edição: altere mapas, faixas de nível, comentários, atributos e habilidades. Tudo é salvo na build e vai junto no Exportar e no Link.']));

    // régua de nível compartilhada
    var lvBox = h('div', { class: 'card lvcard' });
    var distBox = h('div'), mapBox = h('div', { class: 'gmaps' }), rulerBox = h('div', { class: 'ruler' });
    var lvNum = h('b', { class: 'lvnum' }, [String(L)]);
    var slider = h('input', { type: 'range', min: 1, max: 175, value: L, class: 'lvslide' });
    slider.addEventListener('input', function () { gLv = L = +slider.value; lvNum.textContent = L; paintSlide(); drawDist(); drawRuler(); drawMaps(); });
    function paintSlide() { slider.style.setProperty('--p', ((L - 1) / 174 * 100) + '%'); }
    paintSlide();
    // estado da build num nível: pelos steps (dentro de um step, os pontos de cada nível vão para o alvo do step) ou pela ordem do guia
    function cp(o) { return JSON.parse(JSON.stringify(o || {})); }
    function lvState(Lv) {
      var S = b.steps || [], st0 = {}; E.ST.forEach(function (k) { st0[k] = 1; });
      var T = tabsOf();
      if (!S.length) return { st: distAt(G.plan || [], Lv).st, tr: treeAt(expandOrder(G.ordem, T), T, skRanges(T, G), Lv), src: 'ordem sugerida do guia' };
      var cov = null, pi = -1, last = null;
      S.forEach(function (s, i) { if (!cov && s.de <= Lv && Lv <= s.ate) { cov = s; pi = i; } if (s.ate < Lv && (!last || s.ate >= last.s.ate)) last = { s: s, i: i }; });
      if (!cov) return last ? { st: last.s.st, tr: last.s.tr, src: 'Step ' + (last.i + 1) + ' concluído' } : { st: st0, tr: {}, src: 'antes do Step 1' };
      if (Lv >= cov.ate) return { st: cov.st, tr: cov.tr, src: 'Step ' + (pi + 1) + ' (Nv ' + cov.de + '–' + cov.ate + ')' };
      var pv = S[pi - 1], st = cp(pv && !cov.rsa ? pv.st : st0), tr = cp(pv && !cov.rsh ? pv.tr : {});
      // atributos: com os pontos do nível, sobe um ponto por vez o atributo mais longe do alvo do step
      var bud = E.statPointsTotal(Lv, b.cls, b.opt) + (b.bonusPts || 0) - E.statSpent(st);
      for (;;) {
        var bk = null, gap = 0;
        E.ST.forEach(function (k) { var g = (cov.st[k] || 1) - st[k]; if (g > gap && E.statCost(st[k]) <= bud) { gap = g; bk = k; } });
        if (!bk) break; bud -= E.statCost(st[bk]); st[bk]++;
      }
      // habilidades: os pontos que cada aba libera até o nível, na ordem da árvore (de cima para baixo)
      var J0 = pv ? jobTot(T, jobOf(pv)) : 0, J1 = jobTot(T, jobOf(cov)), J = Math.round(J0 + (J1 - J0) * (Lv - cov.de + 1) / Math.max(1, cov.ate - cov.de + 1));
      var used0 = 0; T.forEach(function (tb) { tb.sk.forEach(function (x) { if (!x[5]) used0 += tr[x[0]] || 0; }); });
      var bud2 = J - used0;
      T.forEach(function (tb, ti) {
        tb.sk.slice().sort(function (x, y) { return x[4] - y[4] || x[3] - y[3]; }).forEach(function (x) {
          var want = cov.tr[x[0]] || 0;
          while ((tr[x[0]] || 0) < want && (x[5] || bud2 > 0)) { tr[x[0]] = (tr[x[0]] || 0) + 1; if (!x[5]) bud2--; }
        });
      });
      return { st: st, tr: tr, src: 'Step ' + (pi + 1) + ' (Nv ' + cov.de + '–' + cov.ate + ')' };
    }
    // diferenças entre dois estados (atributos e habilidades)
    function stDelta(A, B) { return E.ST.map(function (k) { var x = A.st[k] || 1, y = B.st[k] || 1; return { k: k, a: x, b: y, d: y - x }; }); }
    function skDelta(A, B) {
      var all = {}, out = []; Object.keys(A.tr || {}).concat(Object.keys(B.tr || {})).forEach(function (ae) { all[ae] = 1; });
      tabsOf().forEach(function (tb) { tb.sk.forEach(function (x) { if (all[x[0]]) { var a = A.tr[x[0]] || 0, c = B.tr[x[0]] || 0; if (a !== c) out.push({ ae: x[0], a: a, b: c }); delete all[x[0]]; } }); });
      Object.keys(all).forEach(function (ae) { var a = A.tr[ae] || 0, c = B.tr[ae] || 0; if (a !== c) out.push({ ae: ae, a: a, b: c }); });
      return out;
    }
    // marcos (troca de classe e resets) dos steps que começam entre os níveis A (exclusive) e B (inclusive)
    function evBetween(A, B) {
      var S = b.steps || [], out = [];
      S.forEach(function (s, i) { if (s.de > A && s.de <= B) stepEvents(S[i - 1], s).forEach(function (e) { e.t = e.t + ' (Nv ' + s.de + ', Step ' + (i + 1) + ')'; out.push(e); }); });
      return out;
    }
    function lvTip(Lv) {
      var a = lvState(Lv), p = Lv > 1 ? lvState(Lv - 1) : null, ds = stDelta(p || { st: {} }, a).filter(function (x) { return x.d; }), dk = skDelta(p || { tr: {} }, a), ev = Lv > 1 ? evBetween(Lv - 1, Lv) : [];
      var gain = E.statPointsTotal(Lv, b.cls, b.opt) - (Lv > 1 ? E.statPointsTotal(Lv - 1, b.cls, b.opt) : 0);
      return h('div', { class: 'lvtip' }, [h('b', { class: 'h' }, ['Nv ' + Lv + ' · ' + a.src]),
        ev.length ? h('div', { class: 'evrow' }, evChips(ev)) : null,
        h('small', null, [(Lv > 1 ? '+' + gain + ' pontos de atributo neste nível' : 'pontos iniciais: ' + gain) + ' · diferenças para o Nv ' + (Lv - 1 || 1)]),
        h('div', { class: 'lvd' }, ds.length ? ds.map(function (x) { return h('span', { class: x.d < 0 ? 'neg' : '' }, [STN3[x.k] + ' ' + x.a + '→' + x.b + ' (' + (x.d > 0 ? '+' : '') + x.d + ')']); }) : [h('small', null, ['Atributos: nada distribuído neste nível'])]),
        h('div', { class: 'lvd' }, dk.length ? dk.map(function (x) { return h('span', { class: 'sk' + (x.b < x.a ? ' neg' : '') }, [skillIcon(x.ae), skLabel(x.ae) + ' ' + x.a + '→' + x.b]); }) : [h('small', null, ['Habilidades: nenhum ponto neste nível'])]),
        h('small', null, ['Total: ' + E.ST.map(function (k) { return STN3[k] + ' ' + (a.st[k] || 1); }).join(' · ')])]);
    }
    // comparador: estado no nível do guia contra um nível de referência (nível anterior, início do step ou step anterior)
    var cmpBox = h('div', { class: 'gcmp' });
    function cmpRef() {
      var S = b.steps || [], cov = -1; S.forEach(function (s, i) { if (cov < 0 && s.de <= L && L <= s.ate) cov = i; });
      if (typeof gCmp === 'number') return { lv: Math.max(1, Math.min(175, gCmp)), n: 'Nv fixo' };
      if (gCmp === 'prev' || !S.length) return { lv: Math.max(1, L - 1), n: 'nível anterior' };
      if (gCmp === 'pstep') { var pi = cov >= 0 ? cov - 1 : S.filter(function (s) { return s.ate < L; }).length - 1; return pi >= 0 ? { lv: S[pi].ate, n: 'fim do Step ' + (pi + 1) } : { lv: 1, n: 'início (Nv 1)' }; }
      return cov >= 0 ? { lv: Math.max(1, S[cov].de - 1), n: 'antes do Step ' + (cov + 1) } : { lv: Math.max(1, L - 1), n: 'nível anterior' };
    }
    function drawCmp() {
      cmpBox.innerHTML = '';
      var r = cmpRef(), A = r.lv, sa = lvState(A), sb = lvState(L), S = b.steps || [];
      var dst = stDelta(sa, sb), dsk = skDelta(sa, sb), ev = evBetween(Math.min(A, L), Math.max(A, L));
      var inA = h('input', { type: 'number', class: 'num', min: 1, max: 175, value: A, style: 'width:58px', title: 'Nível de referência', on: { change: function (e) { gCmp = Math.max(1, Math.min(175, +e.target.value || 1)); drawCmp(); } } });
      function mb(k, t, tt) { return h('button', { class: gCmp === k ? 'on' : '', title: tt, on: { click: function () { gCmp = k; drawCmp(); } } }, [t]); }
      cmpBox.appendChild(h('div', { class: 'gch' }, [h('b', null, ['Diferenças: Nv ', inA, ' → Nv ' + L]), h('small', { class: 'mut' }, [' (' + r.n + ')']), h('span', { class: 'grow' }),
        h('span', { class: 'seg2' }, [mb('prev', 'Nível anterior', 'Compara com o nível logo antes'), S.length ? mb('step', 'Início do step', 'Compara com o nível antes do step que cobre este nível: mostra tudo o que o step já mudou') : null, S.length ? mb('pstep', 'Step anterior', 'Compara com o fim do step anterior') : null])]));
      if (ev.length) cmpBox.appendChild(h('div', { class: 'evrow' }, evChips(ev)));
      var pa = E.statPointsTotal(A, b.cls, b.opt) + (b.bonusPts || 0), pb = E.statPointsTotal(L, b.cls, b.opt) + (b.bonusPts || 0);
      cmpBox.appendChild(h('div', { class: 'cgrid' }, dst.map(function (x) {
        return h('div', { class: 'cst' + (x.d > 0 ? ' pos' : x.d < 0 ? ' neg' : '') }, [h('small', null, [STN3[x.k]]), h('span', null, [String(x.a), h('i', null, ['→']), h('b', null, [String(x.b)])]), h('em', null, [x.d ? (x.d > 0 ? '+' : '') + x.d : '='])]);
      }).concat([h('div', { class: 'cst pts' }, [h('small', null, ['Pontos']), h('span', null, [fmt(E.statSpent(sa.st)), h('i', null, ['→']), h('b', null, [fmt(E.statSpent(sb.st))])]), h('em', null, ['de ' + fmt(pa) + ' → ' + fmt(pb)])])])));
      var up = dsk.filter(function (x) { return x.b > x.a; }), dn = dsk.filter(function (x) { return x.b < x.a; });
      function chip(x) { var c = h('span', { class: 'ck ' + (x.b < x.a ? 'neg' : x.a ? 'pos' : 'new') }, [skillIcon(x.ae), h('span', null, [skLabel(x.ae)]), h('b', null, [x.a + '→' + x.b])]); skTip(c, x.ae, x.b || x.a, null); return c; }
      cmpBox.appendChild(h('div', { class: 'cks' }, up.length || dn.length ? [up.length ? h('div', null, [h('small', null, ['Habilidades que sobem (' + up.length + ')'])].concat(up.map(chip))) : null,
        dn.length ? h('div', null, [h('small', null, ['Habilidades que descem (' + dn.length + ')'])].concat(dn.map(chip))) : null] : [h('small', { class: 'mut' }, ['Habilidades: nenhuma mudança entre os dois níveis.'])]));
    }
    var tipLv = 0;
    function lvAtX(e) { var r = slider.getBoundingClientRect(), f = (e.clientX - r.left - 8) / Math.max(1, r.width - 16); return Math.round(1 + Math.max(0, Math.min(1, f)) * 174); }
    slider.addEventListener('mousemove', function (e) { var v = lvAtX(e); if (v !== tipLv) { tipLv = v; showTip(e, lvTip(v)); } else moveTip(e); });
    slider.addEventListener('mouseleave', function () { tipLv = 0; hideTip(); });
    // no celular não há “passar o mouse”: arrastar o dedo na régua mostra as diferenças do nível
    slider.addEventListener('touchmove', function (e) { var t0 = e.touches[0]; if (!t0) return; var v = lvAtX(t0); if (v !== tipLv) { tipLv = v; showTip(t0, lvTip(v)); } else moveTip(t0); }, { passive: true });
    slider.addEventListener('touchend', function () { tipLv = 0; setTimeout(hideTip, 1500); });
    lvBox.appendChild(h('div', { class: 'lvhead' }, [h('h3', null, ['Nível do guia']), lvNum,
      h('span', { class: 'grow' }),
      h('button', { class: 'sm ghost', on: { click: function () { gLv = L = b.lv; slider.value = L; lvNum.textContent = L; paintSlide(); drawDist(); drawRuler(); drawMaps(); } } }, ['Ir para o nível da build (' + b.lv + ')'])]));
    lvBox.appendChild(slider);
    lvBox.appendChild(h('div', { class: 'lvticks' }, [1, 25, 50, 75, 100, 125, 150, 175].filter(function (x) { return !MILES.some(function (m) { return Math.abs(m[0] - x) < 10; }); }).map(function (x) { return h('span', { style: 'left:' + ((x - 1) / 174 * 100) + '%' }, [String(x)]); })
      .concat(MILES.map(function (m) { return h('span', { class: 'mtick', style: 'left:' + ((m[0] - 1) / 174 * 100) + '%', title: 'Nv ' + m[0] + ': abre a missão que libera os mapas ' + m[1] }, [m[0] + ' · ' + m[1]]); }))));
    lvBox.appendChild(rulerBox);
    lvBox.appendChild(cmpBox);
    t.appendChild(lvBox);
    function drawRuler() {
      rulerBox.innerHTML = '';
      var lanes = [], srt = G.maps.slice().sort(function (a, c) { return a.de - c.de; });
      srt.forEach(function (e) {
        var de = Math.max(1, e.de || 1), ate = Math.min(175, e.ate || 175), lane = 0;
        while (lanes[lane] != null && lanes[lane] >= de) lane++; lanes[lane] = ate;
        var on = L >= de && L <= ate;
        var seg = h('span', { class: 'seg' + (on ? ' on' : ''), style: 'left:' + ((de - 1) / 174 * 100) + '%;width:' + Math.max(1.2, (ate - de) / 174 * 100) + '%;top:' + (lane * 11) + 'px', title: ((Y.maps[e.m] || [e.m])[0]) + ' · Nv ' + de + '–' + ate,
          on: { click: function () { gLv = L = de; slider.value = L; lvNum.textContent = L; paintSlide(); drawDist(); drawRuler(); drawMaps(); } } });
        rulerBox.appendChild(seg);
      });
      rulerBox.style.height = Math.max(34, lanes.length * 11 + 8) + 'px';
      MILES.forEach(function (m) { rulerBox.appendChild(h('i', { class: 'mile', style: 'left:' + ((m[0] - 1) / 174 * 100) + '%', title: 'Nv ' + m[0] + ': missão libera os mapas ' + m[1] })); });
      rulerBox.appendChild(h('i', { class: 'mark', style: 'left:' + ((L - 1) / 174 * 100) + '%' }));
    }
    drawRuler();

    t.appendChild(stepsCard());
    // gráfico da jornada: atributos nível a nível (pelos steps ou pela ordem do guia), limites dos steps, trocas de classe e mapas
    function journeyCard() {
      var W = 720, H = 230, X0 = 34, X1 = W - 10, Y0 = 14, Y1 = H - 46, S = b.steps || [], step = 2, pts = [];
      for (var Lv = 1; Lv <= 175; Lv += step) pts.push([Lv, lvState(Lv).st]);
      if (pts[pts.length - 1][0] !== 175) pts.push([175, lvState(175).st]);
      var mx = 10; pts.forEach(function (q) { E.ST.forEach(function (k) { mx = Math.max(mx, q[1][k] || 1); }); }); mx = Math.ceil(mx / 10) * 10;
      function xx(L) { return X0 + (L - 1) / 174 * (X1 - X0); } function yy(v) { return Y1 - (v / mx) * (Y1 - Y0); }
      var COL = { str: '#e57373', agi: '#81c784', vit: '#ffb74d', int: '#64b5f6', dex: '#ba68c8', luk: '#f0e06a' }, NS = 'http://www.w3.org/2000/svg';
      function el(tag, at, txt) { var e = document.createElementNS(NS, tag); Object.keys(at).forEach(function (k) { e.setAttribute(k, at[k]); }); if (txt != null) e.textContent = txt; return e; }
      var svg = el('svg', { viewBox: '0 0 ' + W + ' ' + H, class: 'jchart' });
      [0, 0.25, 0.5, 0.75, 1].forEach(function (f) { var v = Math.round(mx * f); svg.appendChild(el('line', { x1: X0, x2: X1, y1: yy(v), y2: yy(v), class: 'jg' })); svg.appendChild(el('text', { x: X0 - 4, y: yy(v) + 3, class: 'jt', 'text-anchor': 'end' }, String(v))); });
      [1, 25, 50, 75, 100, 125, 150, 175].forEach(function (L) { svg.appendChild(el('text', { x: xx(L), y: Y1 + 12, class: 'jt', 'text-anchor': 'middle' }, String(L))); });
      // mapas: faixa embaixo, um bloco por step com mapa
      S.forEach(function (s2, i) {
        if (s2.map) { var r = el('rect', { x: xx(s2.de), y: Y1 + 18, width: Math.max(2, xx(s2.ate) - xx(s2.de)), height: 9, rx: 2, class: 'jmap', fill: 'hsl(' + (i * 67 % 360) + ',45%,45%)' }); r.appendChild(el('title', {}, 'Step ' + (i + 1) + ': ' + ((Y.maps[s2.map] || [s2.map])[0]) + ' (Nv ' + s2.de + '–' + s2.ate + ')')); svg.appendChild(r); }
        svg.appendChild(el('line', { x1: xx(s2.de), x2: xx(s2.de), y1: Y0, y2: Y1 + 28, class: 'jstep' }));
        svg.appendChild(el('text', { x: xx(s2.de) + 3, y: Y0 + 8, class: 'jt js' }, 'S' + (i + 1)));
        var pj = i ? jobOf(S[i - 1]).jc : jobOf(s2).jc;
        if (i && jobOf(s2).jc > pj) { var cx = xx(s2.de); svg.appendChild(el('text', { x: cx + 3, y: Y0 + 20, class: 'jt jc' }, '▲ ' + (tabsOf()[jobOf(s2).jc] || {}).n)); }
        if (i && (s2.rsa || s2.rsh)) { var rt = el('text', { x: xx(s2.de) + 3, y: Y0 + 32, class: 'jt jr' }, '↺ reset' + (s2.rsa && s2.rsh ? '' : s2.rsa ? ' atrib.' : ' habil.')); rt.appendChild(el('title', {}, 'Step ' + (i + 1) + ': reset de ' + (s2.rsa && s2.rsh ? 'atributos e habilidades' : s2.rsa ? 'atributos' : 'habilidades') + ' no Nv ' + s2.de)); svg.appendChild(rt); }
      });
      svg.appendChild(el('text', { x: X0, y: H - 4, class: 'jt' }, S.some(function (q) { return q.map; }) ? 'mapas dos steps' : ''));
      E.ST.forEach(function (k) {
        var d = pts.map(function (q, i) { return (i ? 'L' : 'M') + xx(q[0]).toFixed(1) + ' ' + yy(q[1][k] || 1).toFixed(1); }).join(' ');
        svg.appendChild(el('path', { d: d, class: 'jl', stroke: COL[k] }));
      });
      var cur = el('line', { x1: xx(L), x2: xx(L), y1: Y0, y2: Y1, class: 'jcur' }); svg.appendChild(cur);
      var hov = el('line', { x1: -10, x2: -10, y1: Y0, y2: Y1, class: 'jhov' }); svg.appendChild(hov);
      function lvAt(e) { var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W; return Math.max(1, Math.min(175, Math.round(1 + (x - X0) / (X1 - X0) * 174))); }
      var last = 0;
      svg.addEventListener('mousemove', function (e) { var v = lvAt(e); hov.setAttribute('x1', xx(v)); hov.setAttribute('x2', xx(v)); if (v !== last) { last = v; showTip(e, lvTip(v)); } else moveTip(e); });
      svg.addEventListener('mouseleave', function () { last = 0; hov.setAttribute('x1', -10); hov.setAttribute('x2', -10); hideTip(); });
      svg.addEventListener('click', function (e) { gLv = lvAt(e); hideTip(); drawTab(); });
      var leg = h('div', { class: 'jleg' }, E.ST.map(function (k) { return h('span', null, [h('i', { style: 'background:' + COL[k] }), STN3[k]]); }));
      return h('div', { class: 'card jcard' }, [h('div', { class: 'ch' }, [h('h3', null, ['Gráfico da jornada']), h('span', { class: 'grow' }), leg]),
        svg, h('small', { class: 'mut' }, [S.length ? 'Atributos nível a nível pelos seus steps (S1, S2…), com as trocas de classe (▲), os resets (↺) e os mapas. Clique para levar o nível do guia até ali.' : 'Atributos nível a nível pela ordem sugerida do guia. Crie steps para o gráfico seguir a sua jornada. Clique para levar o nível do guia até ali.'])]);
    }
    var cols = h('div', { class: 'gcols' }); t.appendChild(cols);
    var colL = h('div'), colR = h('div'); cols.appendChild(colL); cols.appendChild(colR);

    // mapas
    var cM = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, ['Rota de mapas']), h('span', { class: 'grow' }),
      h('span', { class: 'tip' }, ['Escolha os mapas de cada faixa de nível. Clique no ', h('b', { class: 'bangi' }, ['!']), ' para ler o comentário.'])])]);
    cM.appendChild(mapBox); colL.appendChild(cM);
    function bandOf(e) { for (var k = 0; k < GBANDS.length; k++) if ((e.de || 1) <= GBANDS[k][1]) return k; return GBANDS.length - 1; }
    function addTo(bd) {
      pickMap(function (id) {
        var mp = Y.maps[id], r = String(mp[2] || '').split('-'), lo = +r[0] || bd[0], hi = +r[1] || lo;
        // só uma sugestão inicial: quem monta o guia ajusta o Nv mínimo e máximo no próprio card
        var de = Math.max(bd[0], Math.min(bd[1], lo - 5)), ate = Math.min(175, Math.max(de, hi + 2));
        gw().maps.push({ m: id, de: de, ate: ate, nota: '' }); gSave();
      }, bd, L);
    }
    function drawMaps() {
      mapBox.innerHTML = '';
      var groups = GBANDS.map(function () { return []; });
      G.maps.forEach(function (e, i) { groups[bandOf(e)].push({ e: e, i: i }); });
      GBANDS.forEach(function (bd, k) {
        var on = L >= bd[0] && L <= bd[1], list = groups[k].sort(function (a, c) { return (a.e.de - c.e.de) || (a.e.ate - c.e.ate) || (a.i - c.i); });
        var sec = h('div', { class: 'gband' + (on ? ' on' : '') }, [h('div', { class: 'gbh' }, [h('b', null, ['Nv ' + bd[0] + '–' + bd[1]]),
          h('span', { class: 'mile' }, [bd[2]]),
          h('small', null, [list.length ? list.length + (list.length > 1 ? ' mapas' : ' mapa') : 'nenhum mapa escolhido']), h('span', { class: 'grow' }),
          h('button', { class: 'sm pri', title: 'Adicionar um mapa que começa nesta etapa', on: { click: function () { addTo(bd); } } }, ['+ Adicionar'])])]);
        list.forEach(function (x) { sec.appendChild(mapCard(x.e, x.i)); });
        if (!list.length) sec.appendChild(h('div', { class: 'gbempty' }, ['Vazio. Use “+ Adicionar” para escolher um mapa; o Nv mínimo e máximo de cada mapa você define no card.']));
        mapBox.appendChild(sec);
      });
    }
    function mapCard(e, i) {
      var info = Y.mapInfo[e.m] || { mob: [] }, mp = Y.maps[e.m] || [e.m, 0, '', 0], on = L >= e.de && L <= e.ate, lk = mapLocked(e.m);
      var bang = e.nota ? h('button', { class: 'bang' + (gNote === e.m ? ' open' : ''), title: 'Ver comentário', on: { click: function (ev) { ev.stopPropagation(); gNote = gNote === e.m ? null : e.m; drawMaps(); } } }, ['!']) : null;
      var thumb = h('div', { class: 'gthumb', title: 'Ampliar mapa', on: { click: function () { openMapModal(e.m, L, e.hunt); } } }, [mapImg(e.m), h('span', { class: 'zoom' }, ['⤢'])]);
      var tot = info.mob.reduce(function (s, r) { return s + r[1]; }, 0), xp = mapExpPct(info.mob, L);
      var un = TIERLV[mp[1]] || 1;
      function setLv(k, v) { var W = gw().maps[i]; v = Math.max(1, Math.min(175, Math.round(+v) || (k === 'de' ? 1 : 175))); W[k] = v; if (W.ate < W.de) { if (k === 'de') W.ate = W.de; else W.de = W.ate; } gSave(); }
      var lvIn = h('span', { class: 'lvr lvin' + (on ? ' on' : ''), title: 'Nível mínimo e máximo do personagem para este mapa (1 a 175)' }, ['Nv ',
        h('input', { type: 'number', min: 1, max: 175, value: e.de, on: { change: function (ev) { setLv('de', ev.target.value); } } }), ' a ',
        h('input', { type: 'number', min: 1, max: 175, value: e.ate, on: { change: function (ev) { setLv('ate', ev.target.value); } } })]);
      var head = h('div', { class: 'gmh' }, [h('div', null, [h('span', { class: 'gmn' }, [h('b', null, [mp[0]]), bang]), h('small', null, [e.m + (mp[2] ? ' · monstros Nv ' + mp[2] : '')])]),
        lvIn, mp[1] ? h('span', { class: 'tier t' + mp[1] }, ['T' + mp[1]]) : null,
        lk ? h('span', { class: 'lockt' }, ['Bloqueado']) : null,
        h('button', { class: 'sm rem', title: 'Remover este mapa da rota', on: { click: function () { gw().maps.splice(i, 1); if (gNote === e.m) gNote = null; gSave(); } } }, ['✕ Remover'])]);
      var warn = !lk && un > 1 && e.de < un ? h('div', { class: 'reqw' }, ['⚠ Mapa T' + mp[1] + ': só libera depois da missão do Nv ' + un + '. A rota começa no Nv ' + e.de + '.']) : null;
      var stats = h('div', { class: 'gms' }, [
        xp != null ? h('span', { title: 'Média ponderada pela quantidade de cada monstro: quanto da EXP o personagem Nv ' + L + ' recebe neste mapa (diferença de nível)' }, [h('small', null, ['EXP no Nv ' + L]), h('b', null, [expBadge(xp)])]) : null,
        h('span', null, [h('small', null, ['XP base/abate']), h('b', { class: 'xb' }, [fmt(info.xb)])]),
        h('span', null, [h('small', null, ['XP classe/abate']), h('b', { class: 'xj' }, [fmt(info.xj)])]),
        h('span', null, [h('small', null, ['Zeny/abate']), h('b', null, [fmt(info.z, 1)])]),
        h('span', null, [h('small', null, ['Monstros']), h('b', null, [fmt(tot)])]),
        info.el ? h('span', null, [h('small', null, ['Elemento ideal']), h('b', { class: 'el' }, [info.el])]) : null,
        mapCost(e.m) ? h('span', null, [h('small', null, ['Entrada (VIP / sem VIP)']), h('b', { class: 'zc' }, [kz(mapCost(e.m).vip) + ' / ' + kz(mapCost(e.m).free)])]) : null]);
      var body = h('div', { class: 'gmb' }, [head, warn, stats, huntSummary(e.m, e.hunt), mobTable(info.mob, false, L, {ids:huntTargets(e.m, e.hunt)})]);
      if (gNote === e.m && e.nota) body.insertBefore(h('div', { class: 'gnote' }, [h('b', null, ['! Comentário']), h('div', null, [e.nota])]), stats);
      if (gEdit) {
        var W = gw().maps[i];
        body.appendChild(h('div', { class: 'gedit' }, [
          h('span', { class: 'grow' }),
          h('button', { class: 'sm ghost', on: { click: function () { moveIt(gw().maps, i, -1); gSave(); } } }, ['↑']),
          h('button', { class: 'sm ghost', on: { click: function () { moveIt(gw().maps, i, 1); gSave(); } } }, ['↓']),
          guideDraftText('mapa:' + e.m + ':' + e.de + ':' + e.ate + ':' + i, 'gnota', 'Comentário do mapa (aparece no “!” para quem abrir o guia)…', e.nota, function (v) { W.nota = v; return gSave(); })]));
      }
      return h('div', { class: 'gmap' + (on ? ' on' : '') }, [thumb, body]);
    }
    drawMaps();

    // habilidades na ordem
    var TT = tabsOf(), RG = skRanges(TT, G), EX = expandOrder(G.ordem, TT);
    var c1 = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, ['Habilidades por nível']), h('span', { class: 'grow' }),
      h('span', { class: 'seg2' }, [h('button', { class: gPP ? 'on' : '', on: { click: function () { gPP = true; drawTab(); } } }, ['Ponto a ponto']), h('button', { class: gPP ? '' : 'on', on: { click: function () { gPP = false; drawTab(); } } }, ['Ordem resumida'])])])]);
    var skBox = h('div'); c1.appendChild(skBox);
    function drawSk() {
      skBox.innerHTML = '';
      var tl = treeAt(EX, TT, RG, L);
      skBox.appendChild(h('div', { class: 'row', style: 'margin-bottom:6px' }, [
        h('button', { class: 'sm pri', title: 'Monta a árvore com os pontos que o guia prevê até este nível', on: { click: function () { applyTreeAt(treeAt(EX, TT, RG, L), L); } } }, ['Aplicar na árvore (Nv ' + L + ')']),
        h('button', { class: 'sm', on: { click: function () { applyTreeAt(treeAt(EX, TT, RG, 999), 0); } } }, ['Aplicar tudo']),
        h('button', { class: 'sm ghost', title: 'Substitui a ordem do guia pela sua árvore atual', on: { click: function () { var o = orderFromTree(); if (!o.length) { toast('Sua árvore está vazia'); return; } gw().ordem = o; gSave(); toast('Ordem copiada da árvore'); } } }, ['Copiar da árvore'])]));
      // faixas de nível por aba
      skBox.appendChild(h('div', { class: 'sktabsum' }, TT.map(function (tb, i) {
        var got = 0; EX.steps.forEach(function (st) { if (st.ti === i && !st.free && stepLv(st, TT, RG) <= L) got++; });
        var kids = [h('b', null, [tb.n]), h('span', null, [got + ' / ' + tb.pts + ' pontos no Nv ' + L]), h('small', null, [EX.used[i] < tb.pts ? 'guia usa ' + EX.used[i] + ' de ' + tb.pts : 'completo'])];
        if (gEdit) kids.push(h('span', { class: 'gedit' }, ['Nv ', h('input', { type: 'number', class: 'num', min: 1, max: 175, value: RG[i][0], style: 'width:58px', on: { change: function (ev) { var w = gw(); w.skLv = skRanges(TT, w); w.skLv[i][0] = Math.max(1, Math.min(175, +ev.target.value || 1)); gSave(); } } }), ' a ',
          h('input', { type: 'number', class: 'num', min: 1, max: 175, value: RG[i][1], style: 'width:58px', on: { change: function (ev) { var w = gw(); w.skLv = skRanges(TT, w); w.skLv[i][1] = Math.max(1, Math.min(175, +ev.target.value || 1)); gSave(); } } })]));
        else kids.push(h('small', null, ['pontos do Nv ' + RG[i][0] + ' ao ' + RG[i][1]]));
        return h('div', { class: 'skts' }, kids);
      })));
      // árvore resumida no nível L
      var chips = h('div', { class: 'skat' });
      TT.forEach(function (tb) { tb.sk.forEach(function (s) { if (!tl[s[0]]) return; var ch = h('span', { class: 'skchip' + (tl[s[0]] >= s[1] ? ' max' : '') }, [skillIcon(s[0]), h('b', null, [String(tl[s[0]])])]); skTip(ch, s[0], tl[s[0]], s[1]); chips.appendChild(ch); }); });
      if (!chips.childNodes.length) chips.appendChild(h('span', { class: 'mut' }, ['Nenhum ponto de habilidade até o Nv ' + L + '.']));
      skBox.appendChild(h('div', { class: 'tip' }, ['Árvore no Nv ' + L + ':'])); skBox.appendChild(chips);
      if (gPP && !gEdit) {
        var ol2 = h('ol', { class: 'ppsteps' }), prevTi = -1, nowSet = false;
        EX.steps.forEach(function (st) {
          var lvS = stepLv(st, TT, RG), done = lvS <= L;
          if (st.ti !== prevTi) { ol2.appendChild(h('li', { class: 'pphead' }, [TT[st.ti].n + ' · Nv ' + RG[st.ti][0] + '–' + RG[st.ti][1]])); prevTi = st.ti; }
          var cls = done ? 'done' : !nowSet ? 'now' : ''; if (!done && !nowSet) nowSet = true;
          var li = h('li', { class: cls }, [h('span', { class: 'ppk' }, [st.free ? '·' : String(st.k)]), skillIcon(st.ae), h('span', { class: 'ppn' }, [skLabel(st.ae) + ' ', h('b', null, ['→ ' + st.lv])]),
            st.note ? h('small', null, [st.note]) : null, h('span', { class: 'grow' }), h('span', { class: 'plv' }, ['Nv ' + lvS])]);
          skTip(li, st.ae, st.lv, null); ol2.appendChild(li);
        });
        if (!EX.steps.length) ol2.appendChild(h('li', { class: 'mut' }, ['A ordem do guia está vazia. Use “Copiar da árvore” ou edite o guia.']));
        skBox.appendChild(ol2);
        requestAnimationFrame(function () { var n = ol2.querySelector('li.now'); if (n) ol2.scrollTop = Math.max(0, n.offsetTop - ol2.offsetTop - 80); });
        skBox.appendChild(h('div', { class: 'tip' }, ['Cada linha é um ponto. Os pré-requisitos entram automaticamente antes da habilidade que os pede. Edite o guia para mudar a ordem e as faixas de nível de cada aba.']));
        return;
      }
      skBox.appendChild(ol);
    }
    var ol = h('ol', { class: 'steps' }), all = treeSkills(b.cls);
    G.ordem.forEach(function (o, i) {
      var s2 = Y.sk2 && Y.sk2[o[0]], inTree = all.some(function (x) { return x.ae === o[0]; });
      var li = h('li', null, [h('div', { class: 'sh' }, [s2 ? skillIcon(o[0]) : null, h('b', null, [skLabel(o[0])]), h('span', { class: 'lvb' }, ['Nv ' + o[1]]),
        inTree ? null : h('span', { class: 'tag' }, ['fora da árvore'])]), !gEdit && o[2] ? h('div', { class: 'tip' }, [o[2]]) : null]);
      if (gEdit) {
        var W = gw().ordem[i], sel = h('select', { on: { change: function (ev) { W[0] = ev.target.value; var m = all.filter(function (x) { return x.ae === W[0]; })[0]; if (m) W[1] = Math.min(W[1], m.max) || m.max; gSave(); } } });
        var groups = {}; all.forEach(function (x) { (groups[x.tab] = groups[x.tab] || []).push(x); });
        if (!inTree) sel.appendChild(h('option', { value: o[0], selected: true }, [skLabel(o[0])]));
        Object.keys(groups).forEach(function (gname) { var og = h('optgroup', { label: gname }); groups[gname].forEach(function (x) { og.appendChild(h('option', { value: x.ae, selected: x.ae === o[0] }, [skLabel(x.ae)])); }); sel.appendChild(og); });
        li.appendChild(h('div', { class: 'gedit' }, [sel, h('input', { type: 'number', class: 'num', min: 1, max: 10, value: o[1], on: { change: function (ev) { W[1] = Math.max(1, Math.min(10, +ev.target.value || 1)); gSave(); } } }),
          h('button', { class: 'sm ghost', on: { click: function () { moveIt(gw().ordem, i, -1); gSave(); } } }, ['↑']),
          h('button', { class: 'sm ghost', on: { click: function () { moveIt(gw().ordem, i, 1); gSave(); } } }, ['↓']),
          h('button', { class: 'sm ghost', on: { click: function () { gw().ordem.splice(i, 1); gSave(); } } }, ['×']),
          h('input', { value: o[2] || '', placeholder: 'Nota (opcional)', style: 'flex:1 1 100%', on: { change: function (ev) { W[2] = ev.target.value; gSave(false); } } })]));
      }
      ol.appendChild(li);
    });
    drawSk();
    if (gEdit && all.length) c1.appendChild(h('button', { class: 'sm', on: { click: function () { gw().ordem.push([all[0].ae, 1, '']); gSave(); } } }, ['+ Adicionar habilidade']));
    if ((g0.rot || []).length) c1.appendChild(h('div', { class: 'rotline' }, [h('small', null, ['Rotação de combate: ']), h('span', null, [g0.rot.map(skName).join(' → ')])]));

    // atributos por nível
    var c2 = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, ['Atributos por nível']), h('span', { class: 'grow' }),
      h('button', { class: 'sm pri', title: 'Leva a build para o nível do guia com os atributos mostrados', on: { click: function () { var a = attrAt(L); if (a.i >= 0) { setStep(a.i); return; } b.lv = L; E.ST.forEach(function (k) { b.stats[k] = a.st[k]; }); syncHeader(); refresh(true); toast('Build ajustada para o nível ' + L); } } }, ['Aplicar na build'])])]);
    c2.appendChild(distBox); colR.appendChild(c2); colR.appendChild(c1); // habilidades por nível logo abaixo dos atributos
    // atributos no nível L: pelos seus steps (o step que cobre o nível) ou, sem steps, pelo que está na aba Status
    function attrAt(Lv) {
      var S = b.steps || [], pick = null;
      S.forEach(function (s, i) { if (s.de <= Lv && (!pick || s.de >= pick.s.de)) pick = { s: s, i: i }; });
      if (pick) return { st: pick.s.st, src: 'Step ' + (pick.i + 1) + ' (Nv ' + pick.s.de + '–' + pick.s.ate + ')', lv: pick.s.ate, i: pick.i };
      if (S.length) { var st0 = {}; E.ST.forEach(function (k) { st0[k] = 1; }); return { st: st0, src: 'antes do Step 1 (Nv ' + S[0].de + ')', lv: Lv, i: -1 }; }
      return { st: b.stats, src: 'sua build (aba Status, Nv ' + b.lv + ')', lv: b.lv, i: -1, build: 1 };
    }
    function drawDist() {
      distBox.innerHTML = '';
      var a = attrAt(L), tot = E.statPointsTotal(L, b.cls, b.opt) + (b.bonusPts || 0), used = E.statSpent(a.st), free = tot - used, S = b.steps || [];
      distBox.appendChild(h('div', { class: 'dsum' }, [h('span', null, ['Nível ', h('b', null, [String(L)])]), h('span', null, ['Pontos ', h('b', null, [fmt(used) + ' / ' + fmt(tot)])]),
        h('span', { class: free < 0 ? 'bad' : free ? 'warn' : 'ok' }, [free < 0 ? 'faltam ' + fmt(-free) + ' neste nível' : free ? fmt(free) + ' livres' : 'tudo distribuído'])]));
      distBox.appendChild(h('div', { class: 'tip' }, ['Fonte: ' + a.src + '.']));
      var fin = {}; E.ST.forEach(function (k) { fin[k] = Math.max(b.stats[k] || 1, a.st[k] || 1); S.forEach(function (s) { fin[k] = Math.max(fin[k], s.st[k] || 1); }); });
      E.ST.forEach(function (k) {
        var v = a.st[k] || 1;
        distBox.appendChild(h('div', { class: 'sbar' }, [h('b', null, [STN[k]]), h('div', { class: 'track' }, [h('em', { style: 'width:' + (fin[k] / E.STAT_MAX * 100) + '%' }), h('i', { style: 'width:' + (v / E.STAT_MAX * 100) + '%' }), h('u', { style: 'left:' + ((b.stats[k] || 1) / E.STAT_MAX * 100) + '%' })]), h('span', { class: 'sv' }, [String(v)])]));
      });
      if (S.length) {
        var ol = h('ol', { class: 'plan' });
        S.forEach(function (s, i) {
          var prev = S[i - 1], dd = stepDiff(prev, s), on = a.i === i;
          ol.appendChild(h('li', { class: on ? 'now' : s.ate < L ? 'done' : '', title: 'Clique para ir ao nível ' + s.ate, style: 'cursor:pointer', on: { click: function () { gLv = s.ate; drawTab(); } } },
            [h('span', { class: 'pst' }, [stTitle(i) + ': '].concat(evChips(stepEvents(prev, s)), dd.length ? dd.map(function (x) { return h('span', { class: 'dv ' + (x.charAt(0) === '-' ? 'neg' : 'pos') }, [x]); }) : [h('small', { class: 'mut' }, ['sem mudança'])])), h('span', { class: 'plv' }, ['Nv ' + s.de + '–' + s.ate])]));
        });
        distBox.appendChild(h('div', { class: 'tip', style: 'margin-top:10px' }, ['Seus steps (o que cada um sobe):'])); distBox.appendChild(ol);
      } else {
        distBox.appendChild(h('div', { class: 'tip', style: 'margin-top:10px' }, ['Sem steps: mostra os atributos da aba Status. Para planejar nível a nível, crie steps no card “Meus steps de evolução”.']));
      }
      // ordem sugerida do guia padrão: fica como referência, recolhida, e pode ser editada ou aplicada
      var d = distAt(G.plan, L), lvs = stepLevels(G.plan), ul = h('ol', { class: 'plan' });
      G.plan.forEach(function (p, i) {
        var stt = i < d.cur || d.cur < 0 ? 'done' : i === d.cur ? 'now' : '';
        var li = h('li', { class: stt }, [h('span', { class: 'pst' }, [STN[p[0]] + ' ' + p[1]]), h('span', { class: 'plv' }, [lvs[i] ? 'Nv ' + lvs[i] : 'após 175'])]);
        if (gEdit) {
          var W = gw().plan[i], ss = h('select', { on: { change: function (ev) { W[0] = ev.target.value; gSave(); } } });
          E.ST.forEach(function (k) { ss.appendChild(h('option', { value: k, selected: k === p[0] }, [STN[k]])); });
          li.innerHTML = ''; li.appendChild(h('span', { class: 'gedit' }, [ss, h('input', { type: 'number', class: 'num', min: 2, max: E.STAT_MAX, value: p[1], on: { change: function (ev) { W[1] = Math.max(1, Math.min(E.STAT_MAX, +ev.target.value || 1)); gSave(); } } }),
            h('span', { class: 'plv' }, [lvs[i] ? 'Nv ' + lvs[i] : 'após 175']), h('span', { class: 'grow' }),
            h('button', { class: 'sm ghost', on: { click: function () { moveIt(gw().plan, i, -1); gSave(); } } }, ['↑']),
            h('button', { class: 'sm ghost', on: { click: function () { moveIt(gw().plan, i, 1); gSave(); } } }, ['↓']),
            h('button', { class: 'sm ghost', on: { click: function () { gw().plan.splice(i, 1); gSave(); } } }, ['×'])]));
        }
        ul.appendChild(li);
      });
      var det = h('details', { class: 'gsug', open: gEdit }, [h('summary', null, ['Ordem sugerida (referência editável)']),
        h('div', { class: 'tip' }, ['Cada passo sobe o atributo até o valor indicado; o nível é quando os pontos alcançam. Edite o guia para mudar, ou copie a sua build para cá.']),
        h('div', { class: 'row' }, [h('button', { class: 'sm', title: 'Monta a ordem sugerida a partir dos atributos da aba Status', on: { click: function () { var pl = []; E.ST.forEach(function (k) { if (b.stats[k] > 1) pl.push([k, b.stats[k]]); }); gw().plan = pl; gSave(); toast('Ordem sugerida copiada da aba Status'); } } }, ['Copiar da aba Status']),
          h('button', { class: 'sm ghost', title: 'Aplica na build os atributos da ordem sugerida no nível do guia', on: { click: function () { b.lv = L; E.ST.forEach(function (k) { b.stats[k] = d.st[k]; }); syncHeader(); refresh(true); } } }, ['Aplicar a sugestão (Nv ' + L + ')'])]),
        ul]);
      if (gEdit) det.appendChild(h('button', { class: 'sm', on: { click: function () { var last = G.plan[G.plan.length - 1]; gw().plan.push([last ? last[0] : 'str', Math.min(E.STAT_MAX, (last ? last[1] : 1) + 10)]); gSave(); } } }, ['+ Adicionar passo']));
      distBox.appendChild(det);
      if (G.traits && G.traits.length) distBox.appendChild(h('div', { class: 'tip' }, ['Traços (Nv 100+): ' + G.traits.map(function (s) { return TRN[s[0]] + ' ' + s[1]; }).join(' · ')]));
      distBox.appendChild(h('div', { class: 'tip' }, ['Barra clara: maior valor planejado. Barra cheia: valor nesse nível. Marcador: sua build atual (aba Status).']));
      drawSk(); drawCmp();
    }
    drawDist();

    // equipamentos sugeridos
    var cE = h('div', { class: 'card' }, [h('h3', null, ['Equipamentos sugeridos'])]);
    if (gEdit) cE.appendChild(editList(gw().equip, 'Ex.: Arma: Espada de Lâmina Dupla [3]'));
    else if (G.equip.length) cE.appendChild(h('ul', { class: 'bul' }, G.equip.map(function (x) { return h('li', null, [x]); })));
    else cE.appendChild(h('div', { class: 'mut' }, ['Nenhuma sugestão.']));
    colR.appendChild(cE);

    // comentários
    var c4 = h('div', { class: 'card' }, [h('h3', null, ['Comentários e dicas'])]);
    if (gEdit) {
      c4.appendChild(h('div', { class: 'tip' }, ['Dicas'])); c4.appendChild(editList(gw().dicas, 'Uma dica…'));
      c4.appendChild(h('div', { class: 'tip', style: 'margin-top:8px' }, ['Evite'])); c4.appendChild(editList(gw().evitar, 'Algo a evitar…'));
    } else {
      G.dicas.forEach(function (x) { if (x) c4.appendChild(h('div', { class: 'note ok' }, [h('i', null, ['✦']), x])); });
      G.evitar.forEach(function (x) { if (x) c4.appendChild(h('div', { class: 'note bad' }, [h('i', null, ['✕']), x])); });
    }
    // anotações agora ficam no guia (vão junto no Link e no Exportar); as antigas, só do navegador, migram uma vez
    var notes = {}; try { notes = JSON.parse(localStorage.getItem(NOTES) || '{}'); } catch (e) { }
    if (notes[b.cls] && !G.notas) { gw().notas = notes[b.cls]; G = guide(); save(); }
    if (notes[b.cls]) { delete notes[b.cls]; try { localStorage.setItem(NOTES, JSON.stringify(notes)); } catch (e) { } }
    var ta = h('textarea', { class: 'mynotes', placeholder: 'Anotações sobre ' + cl.n + '. Quem abrir o seu Link ou importar a build também lê.' }); ta.value = G.notas || '';
    ta.addEventListener('input', function () { gw().notas = ta.value; save(); });
    c4.appendChild(h('div', { class: 'tip', style: 'margin-top:10px' }, ['Anotações pessoais · compartilhadas no Link e no Exportar'])); c4.appendChild(ta);
    colR.appendChild(c4);
    t.appendChild(journeyCard()); // gráfico da jornada no fim da página
    t.appendChild(h('div', { class: 'tip', style: 'text-align:center' }, ['O guia padrão é editorial, com base na wiki do YggIdle. Monstros, quantidades e EXP vêm da wiki do YggIdle.']));
  }
  function tabStatus(t) {
    t.appendChild(stageBar());
    var left = R.ptsTotal - R.ptsUsed, SM = E.STAT_MAX;
    var c = h('div', { class: 'card' }, [h('h3', null, ['Atributos base'])]);
    c.appendChild(h('div', { class: 'row' }, [h('b', { class: left < 0 ? 'bad' : 'ok' }, ['Pontos restantes: ' + left]), h('span', { class: 'mut' }, ['(' + ptsUsedTxt() + ')']),
      h('label', { class: 'inl' }, ['Pontos extras ', h('input', { class: 'num', type: 'number', value: b.bonusPts, on: { change: function (e) { b.bonusPts = +e.target.value || 0; refresh(true); } } })]),
      h('button', { on: { click: function () { E.ST.forEach(function (k) { b.stats[k] = 1; }); refresh(true); } } }, ['Zerar'])]));
    if (E.statOriginSelectable(b.cls)) c.appendChild(h('label', { class: 'inl', title: 'O Aprendiz T. começa com 52 pontos a mais. Se o seu personagem veio da origem normal, selecione Aprendiz normal.' }, ['Origem dos atributos ',
      h('select', { on: { change: function (e) { b.opt.statOrigin = e.target.value; refresh(true); } } }, [
        h('option', { value: 't', selected: b.opt.statOrigin !== 'normal' }, ['Aprendiz T. (+52)']),
        h('option', { value: 'normal', selected: b.opt.statOrigin === 'normal' }, ['Aprendiz normal'])
      ])
    ]));
    E.ST.forEach(function (k) {
      var inp = h('input', { type: 'number', min: 1, max: SM, value: b.stats[k], on: { change: function (e) { b.stats[k] = Math.max(1, Math.min(SM, +e.target.value || 1)); fitStatLv(k); refresh(true); } } });
      var bonus = (R[k] - b.stats[k]), nc = E.statCost(b.stats[k]);
      c.appendChild(h('div', { class: 'stat' }, [
        h('b', null, [STN[k]]),
        h('button', { on: { click: function () { if (b.stats[k] > 1) { b.stats[k]--; refresh(true); } } } }, ['−']), inp,
        h('button', { on: { click: function () { if (b.stats[k] < SM) { b.stats[k]++; fitStatLv(k); refresh(true); } } } }, ['+']),
        h('span', { class: 'mut' }, [(b.stats[k] >= SM ? 'máximo (' + SM + ')' : 'próximo: ' + nc + ' pts') + ' · equipamento ' + (bonus >= 0 ? '+' : '') + bonus + ' = ' + R[k]])
      ]));
    });
    t.appendChild(c);
    var tl = R.traitTotal - R.traitUsed;
    var c2 = h('div', { class: 'card' }, [h('h3', null, ['Traços (4ª classe)'])]);
    c2.appendChild(h('div', { class: 'row' }, [h('label', { class: 'inl' }, [h('input', { type: 'checkbox', checked: b.opt.traits, on: { change: function (e) { b.opt.traits = e.target.checked; refresh(true); } } }), 'Ativar traços (Sombrio / Inferno / Abismo)']),
      h('b', { class: tl < 0 ? 'bad' : 'ok' }, ['Restantes: ' + tl]),
      h('label', { class: 'inl' }, ['Pontos extras ', h('input', { class: 'num', type: 'number', value: b.bonusTraitPts, on: { change: function (e) { b.bonusTraitPts = +e.target.value || 0; refresh(true); } } })])]));
    c2.appendChild(h('div', { class: 'tip' }, ['Total padrão estimado: (nível − 100) × 3 + 3. Ajuste com “Pontos extras” se o jogo concede outro valor.']));
    E.TR.forEach(function (k) {
      c2.appendChild(h('div', { class: 'stat' }, [h('b', null, [TRN[k]]),
        h('button', { on: { click: function () { if (b.traits[k] > 0) { b.traits[k]--; refresh(true); } } } }, ['−']),
        h('input', { type: 'number', min: 0, value: b.traits[k], on: { change: function (e) { b.traits[k] = Math.max(0, +e.target.value || 0); refresh(true); } } }),
        h('button', { on: { click: function () { b.traits[k]++; refresh(true); } } }, ['+']),
        h('span', { class: 'mut' }, [TRD[k] + ' · total ' + R[k]])]));
    });
    t.appendChild(c2);
    var c3 = h('div', { class: 'card' }, [h('h3', null, ['Opções'])]);
    c3.appendChild(h('div', { class: 'row' }, [zoneSel(),
      h('label', { class: 'inl' }, ['Limite de ASPD ', h('input', { class: 'num', type: 'number', min: 150, max: 199, value: b.opt.aspdCap, on: { change: function (e) { b.opt.aspdCap = +e.target.value || 193; refresh(true); } } })])]));
    t.appendChild(c3);
  }

  // ---------- aba Equipamentos ----------
  var pickFilter = { q: '', cls: true, kind: 'item', cli: false };
  function cliTag(it) { return !it.cl ? null : h('span', { class: 'clitag' + (it.cf ? ' cf' : ''), title: it.cf ? 'Item próprio do YggIdle, lido do cliente do jogo' : 'Item que está no cliente do jogo mas não aparece na wiki: pode não existir no servidor' }, [it.cf ? 'YggIdle · cliente' : 'só no cliente']); }
  function slotAllowed(sl) { if (sl === 'shield' && b.eq.weapon && (Y.itemById[b.eq.weapon.id] || {}).th) return false; return true; }
  // Escudo vira "Mão esquerda" quando a classe pode usar duas armas
  function slotName(sl) {
    if (sl !== 'shield') return E.SLOT_NAMES[sl];
    var e = b.eq.shield, it = e && Y.itemById[e.id];
    return it && it.c === 'w' ? 'Mão esquerda' : E.dualRule(b) ? 'Escudo / Mão esquerda' : E.SLOT_NAMES[sl];
  }
  // arma na mão esquerda que não vale agora (classe, perícia ou arma da direita)
  function leftBad() { var e = b.eq.shield, it = e && Y.itemById[e.id]; return !!(it && it.c === 'w' && !E.leftOk(b, it)); }
  function leftWhy() {
    var d = E.dualRule(b), rw = b.eq.weapon && Y.itemById[b.eq.weapon.id], it = Y.itemById[b.eq.shield.id];
    if (!d) return b.cls === 'nin' ? 'Aprenda Perícia com a Mão Esquerda para usar a segunda adaga.' : 'Esta classe não usa duas armas.';
    if (d.types.indexOf(it.w) < 0) return 'Esta classe não usa ' + it.w + ' na mão esquerda.';
    if (!rw || d.types.indexOf(rw.w) < 0) return 'Para usar duas armas, a mão direita precisa de ' + (b.cls === 'nin' ? 'uma adaga' : 'adaga, espada de 1 mão ou machado de 1 mão') + '.';
    return '';
  }
  function usable(it) {
    var cl = Y.classById[b.cls];
    if (it.lv && it.lv > b.lv) return false;
    return jobOk(it, cl);
  }
  // classes que usam o item. Os textos vêm em vários formatos: "Bardo / Dançarina", "Espadachins e evoluções",
  // "Apenas Mecânicos", "Todas as classes, exceto Aprendiz"... Nomes de classes que o planner não tem (3ª e 4ª) não liberam nada.
  var JV = {}, JALIAS = { templario: 'Cruzado', odalisca: 'Dançarina', novico: 'Acólito', gatuno: 'Ladrão', mercenario: 'Assassino', arruaceiro: 'Vigarista', superaprendiz: 'Super Aprendiz', bruxo: 'Feiticeiro', justiceiro: 'Pistoleiro' };
  Y.classes.forEach(function (c) { c.items.forEach(function (x) { JV[nrm(x)] = x; }); });
  function jSing(t) { return t.split(' ').map(function (w) { return /ns$/.test(w) ? w.slice(0, -2) + 'm' : /[rz]es$/.test(w) ? w.slice(0, -2) : /s$/.test(w) ? w.slice(0, -1) : w; }).join(' '); }
  function jName(t) {
    t = nrm(t).replace(/^(apenas|somente) /, '').replace(/ e (suas |as respectivas )?evolucoes$/, '').replace(/ evolucoes$/, '').trim();
    if (t === 'feiticeiros') return null; // no plural é a 3ª classe (Sorcerer), não o Bruxo
    var c = [t, jSing(t)];
    for (var i = 0; i < c.length; i++) { if (JV[c[i]]) return JV[c[i]]; if (JALIAS[c[i]]) return JALIAS[c[i]]; }
    return null;
  }
  // { n: nome, evo: "e evoluções" no texto }
  function jTokens(s) {
    var out = [], evo = /evolu/i.test(s);
    String(s).split(/\s*[,\/]\s*/).forEach(function (p) { p.split(/\s+e\s+(?!(?:suas |as respectivas )?evolu)/i).forEach(function (q) { var n = jName(q); if (n) out.push({ n: n, evo: evo }); }); });
    return out;
  }
  function jobOk(it, cl) {
    if (!it.j || !it.j.length) return true;
    var par = cl.parent && Y.classById[cl.parent], own = cl.items.filter(function (x) { return !par || par.items.indexOf(x) < 0; });
    return (Array.isArray(it.j) ? it.j : [it.j]).some(function (j) {
      j = String(j).trim();
      var ex = j.match(/^(?:todas(?: as classes)?|all)\s*(?:,?\s*exceto\s*(.*))?$/i);
      if (ex) return !ex[1] || !jTokens(ex[1]).some(function (t) { return own.indexOf(t.n) >= 0; });
      // toda classe descende do Aprendiz: "Aprendiz" sozinho é só o Aprendiz
      return jTokens(j).some(function (t) { return t.n === 'Aprendiz' && !t.evo ? cl.id === 'nov' : cl.items.indexOf(t.n) >= 0; });
    });
  }
  // o nome de muitos itens já traz o espaço de carta ("Espada [3]"): não repetir
  function hasSlTxt(it) { return /\[\d+\]\s*$/.test(it.n || ''); }
  // efeitos que o item (ou carta) concede agora, já com refino, conjunto e condições
  function fxList(fxs, ctx) {
    var out = [];
    (fxs || []).forEach(function (f) {
      var c = f.c, tag = !c ? '' : c.set ? 'conjunto' : (c.every || c.r != null || c.sum || c.rx) ? 'refino' : c.zone2 || c.zone ? 'zona' : '';
      var m = E.condMult(c, ctx);
      if (f.s) {
        if (!m) return;
        Object.keys(f.s).forEach(function (k) {
          var v = f.s[k], key = k;
          if (k.indexOf('ref2:') === 0) { key = k.slice(5); v = v * ctx.ref * ctx.ref; }
          else if (k.indexOf('ref1:') === 0) { key = k.slice(5); v = v * ctx.ref * m; }
          else v = v * m;
          if (!v) return;
          var r = statRow(key, v);
          out.push({ l: r ? r[1] : lblKey(key), v: r ? r[2] : (v > 0 ? '+' : '') + fmt(v, 1), tag: tag, k: tag === 'conjunto' ? 'set' : tag === 'refino' ? 'ref' : '' });
        });
      } else if (f.t) {
        if (!(c && c.proc) && !m) return;
        out.push({ t: f.t, tag: tag, k: tag === 'conjunto' ? 'set' : tag === 'refino' ? 'ref' : '' });
      }
    });
    return out;
  }
  // cor de cada bônus pela origem: padrão, refino, conjunto, carta, gema, encantamento, destino e aleatório
  var FXK = { base: 'Padrão do item', ref: 'Refino', set: 'Conjunto (combo)', crd: 'Carta', gem: 'Gema', enc: 'Encantamento', dst: 'Bônus do destino', rnd: 'Aleatório (roll)' };
  function fxBlock(title, rows, cls, used) {
    if (!rows.length) return null;
    return h('div', { class: 'ifx' }, [title ? h('div', { class: 'ifxh k-' + cls }, [title]) : null].concat(rows.map(function (r) {
      var k = r.k || cls; if (used) used[k] = 1;
      return r.t ? h('div', { class: 'ifxn k-' + k }, [r.t + (r.tag && r.tag !== 'conjunto' ? ' (' + r.tag + ')' : '')])
        : h('div', { class: 'ifxr k-' + k }, [h('span', null, [r.l + (r.tag ? ' · ' + r.tag : '')]), h('b', null, [r.v])]);
    })));
  }
  // bloco "Efeitos atuais" do item equipado no slot sl
  function itemFxTip(it, e, sl) {
    var ctx = { b: b, ref: e.ref || 0, names: (R.G && R.G.names) || {}, refs: (R.G && R.G.refs) || {}, grade: e.grade || 0, self: E.norm ? E.norm(it.n) : '' }, blocks = [], used = {};
    blocks.push(fxBlock(it.n, fxList(it.fx, ctx), 'base', used));
    var cs = E.cardSlot(sl, e);
    var cards = (e.cards || []).filter(function (cid) { return cid && E.cardFits(cs, cid, undefined, e.id); }),
      gems = (e.gem || []).map(function (cid, gi) { return cid && E.cardFits(cs, cid, gi) ? E.gemId(cid) : 0; }).filter(Boolean),
      ench = E.canEnch(it) ? (e.ench || []).filter(function (cid) { return cid && Y.itemById[cid] && Y.itemById[cid].s === 'ench'; }) : [];
    cards.concat(gems, ench).forEach(function (cid, i) {
      var c = Y.itemById[cid]; if (!c) return;
      var isG = i >= cards.length && i < cards.length + gems.length, rows = fxList(isG ? E.gemFx(c) : c.fx, ctx);
      var ttl = (isG ? 'Gema: ' : i >= cards.length ? 'Encantamento: ' : 'Carta: ') + c.n;
      if (!rows.length && !(c.fx && c.fx.length)) { var ds = itemDescription(c); if (ds) rows = [{ t: descriptionPreview(ds, 160) }]; }
      blocks.push(fxBlock(ttl, rows, isG ? 'gem' : i >= cards.length ? 'enc' : 'crd', used));
    });
    if (it.jl) {
      var jr = E.jlRarity(it, e.ref || 0), jrows = [];
      (e.jlines || []).slice(0, jr).forEach(function (ix) { var J = it.jl[ix]; if (!J) return; J.k.forEach(function (k) { var v = J.v[jr - 1], r = statRow(k, v); jrows.push({ l: r ? r[1] : lblKey(k), v: r ? r[2] : '+' + v }); }); });
      blocks.push(fxBlock('Bônus do destino', jrows, 'dst', used));
    }
    if (!E.EXTRA_SLOT[sl]) {
      var lr = [];
      (e.lines || []).forEach(function (L) {
        var t = L.t ? E.BT[L.t] : null; if (!t || !L.v) return;
        var key = E.resolveKey(t, L.p), v = L.v * (t.neg ? -1 : 1), r = statRow(key, v);
        lr.push({ l: r ? r[1] : t.n, v: r ? r[2] : (v > 0 ? '+' : '') + v });
      });
      blocks.push(fxBlock('Bônus aleatórios', lr, 'rnd', used));
    }
    blocks = blocks.filter(Boolean);
    var leg = Object.keys(FXK).filter(function (k) { return used[k]; }).map(function (k) { return h('span', { class: 'k-' + k }, ['● ' + FXK[k]]); });
    return h('div', { class: 'ifxbox' }, [h('div', { class: 'ifxt' }, ['Efeitos atuais'])].concat(blocks.length ? blocks : [h('div', { class: 'ifxn' }, ['Nenhum efeito ativo.'])], leg.length > 1 ? [h('div', { class: 'ifxleg' }, leg)] : []));
  }
  function itemDescription(it) {
    var curated = String(it.f || '').trim(), client = String((Y.citemsF || {})[it.id] || '').trim();
    var official = String((Y.itemDescriptions || {})[it.id] || '').trim();
    return official || curated || client || String((Y.gdesc || {})[it.id] || '').trim();
  }
  function descriptionPreview(desc, n) {
    return desc.length <= n ? desc : desc.slice(0, n).trimEnd() + '…';
  }
  function itemTip(it, e, sl) {
    var rar = e ? Y.bonus.rarities[e.rar || 0] : null, d = [], desc = itemDescription(it);
    if (it.a) d.push('ATQ ' + it.a); if (it.ma) d.push('ATQM ' + it.ma); if (it.d) d.push('DEF ' + it.d); if (it.md) d.push('MDEF ' + it.md);
    if (it.wl) d.push('Arma nv ' + it.wl); if (it.lv) d.push('Nv ' + it.lv); if (it.wt) d.push('Peso ' + it.wt);
    return h('div', { class: 'itip' }, [h('div', { class: 'ith' }, [itemIcon(it.id, 'ico lg'), h('span', null, [h('b', { style: rar ? 'color:' + rar.color : '' }, [(e && e.ref ? '+' + e.ref + ' ' : '') + it.n + (it.sl && !hasSlTxt(it) ? ' [' + it.sl + ']' : '')]), h('small', null, [(it.w ? (Y.weaponNames[it.w] || it.w) + ' · ' : '') + d.join(' · ')])])]),
      it.cl ? h('div', { class: 'tip' }, [cliTag(it), it.cf ? ' Lido do cliente do jogo.' : ' Está no cliente do jogo, mas não na wiki: confira se existe no YggIdle.']) : null,
      desc ? h('div', { class: 'tip idesc' }, [descriptionPreview(desc, 420)]) : null,
      e && sl ? itemFxTip(it, e, sl) : null,
      it.j ? h('div', { class: 'tip', style: 'opacity:.75' }, ['Classes: ' + (Array.isArray(it.j) ? it.j.join(', ') : it.j)]) : null]);
  }
  // grade em pares (esquerda - direita); no Sombrio e no Visual cada slot fica na posição do equivalente comum
  var EQL = ['headT', 'headB', 'weapon', 'cloak', 'accR'], EQR = ['headM', 'body', 'shield', 'shoes', 'accL'];
  var EQMODES = [['base', 'Comum'], ['shadow', 'Sombrio'], ['visual', 'Visual'], ['pet', 'Pets']];
  var EQMAP = { shadow: { weapon: 'sW', shield: 'sS', body: 'sB', shoes: 'sF', accL: 'sAL', accR: 'sAR' }, visual: { headT: 'vT', headM: 'vM', headB: 'vB', cloak: 'vC' } };
  var eqMode = EQMAP[UI.eqMode] || UI.eqMode === 'pet' ? UI.eqMode : 'base';
  function eqModeOf(sl) { return E.EXTRA_SLOT[sl] || 'base'; }
  function eqPos(sl, side) {
    if (eqMode === 'base') return eqSlot(sl, side);
    var x = EQMAP[eqMode][sl];
    return x ? eqSlot(x, side) : h('div', { class: 'eqs eqnone ' + side, 'aria-hidden': 'true' });
  }
  function eqSlot(sl, side) {
    var e = b.eq[sl], it = e && Y.itemById[e.id], rar = e ? Y.bonus.rarities[e.rar || 0] : null, ok = slotAllowed(sl);
    var ico = h('span', { class: 'eqi' }, [it ? itemIcon(it.id) : h('span', { class: 'eqph eq-' + sl })]);
    var cards = e && (e.cards || []).filter(Boolean).length;
    var txt = h('span', { class: 'eqt' }, [h('small', null, [slotName(sl)]),
      h('b', { style: rar ? 'color:' + rar.color : '' }, it ? [h('span', { class: 'nm' }, [(e.ref ? '+' + e.ref + ' ' : '') + it.n]), idTag(it)] : [ok ? '—' : 'bloqueado (2 mãos)']),
      it ? h('em', null, [E.EXTRA_SLOT[sl] ? (it.jl ? jlRarName(it, e.ref || 0) : E.EXTRA_SLOT[sl] === 'shadow' ? 'Sombrio' : 'Visual') : rar.n + ' · T' + e.tier + (cards ? ' · ' + cards + ' carta(s)' : '') + ((e.gem || []).filter(Boolean).length ? ' · gema' : '') + (E.canEnch(it) && (e.ench || [])[0] && Y.itemById[e.ench[0]] ? ' · ' + Y.itemById[e.ench[0]].n : '')]) : null]);
    var warn = sl === 'weapon' && it && it.w && Y.classById[b.cls].wp.indexOf(it.w) < 0 || sl === 'shield' && leftBad();
    var bt = h('button', { class: 'eqs ' + side + (sl === selSlot ? ' sel' : '') + (it ? ' has' : '') + (ok ? '' : ' off') + (warn ? ' warnb' : ''),
      on: { click: function () { selSlot = sl; drawTab(); setTimeout(function () { var ed = $('#slotEd'); if (ed && ed.scrollIntoView) ed.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, 20); },
        dblclick: function () { if (ok) pickerModal(itemsFor(sl), 'Escolher ' + slotName(sl), function (x) { if (!x) return; b.eq[sl] = E.newEq(x.id); if (sl === 'weapon' && x.th) delete b.eq.shield; refresh(true); }, { icon: true, cli: E.EXTRA_SLOT[sl] ? true : undefined, cmp: sl }); } } },
      side === 'l' ? [txt, ico] : [ico, txt]);
    if (it) tipOn(bt, function () { return itemTip(it, e, sl); });
    return bt;
  }
  // Comum and Visual render the same equipped costume sprites.
  var VIS_SLOTS = ['vT', 'vM', 'vB', 'vC'], visFacing = 0;
  function visualSelection(eq) {
    var views = Y.visualView || {}, by = [], unsupported = [], seen = {};
    VIS_SLOTS.forEach(function (sl, i) {
      var e = eq[sl], it = e && Y.itemById[e.id], v = it && views[it.id];
      if (it && !v) unsupported.push(it.n);
      // A mesma peça em duas entradas não deve ser desenhada duas vezes.
      if (i < 3 && v && seen[v]) v = 0;
      if (i < 3 && v) seen[v] = true;
      by.push(v || 0);
    });
    return {views:by, unsupported:unsupported};
  }
  function visualSpriteUrl(cls, sex, v, facing) {
    var job = cls === 'nov' ? 4001 : SPR[cls];
    if (job == null) return null;
    var g = job === 4020 ? 'male' : job === 4021 || sex === 'f' ? 'female' : 'male';
    var q = new URLSearchParams({job:job, gender:g, head:1, action:facing, frame:0, headdir:'straight',
      canvas:'168x152+84+126', enableShadow:'false'});
    if (v.slice(0, 3).some(Boolean)) q.set('headgear', v.slice(0, 3).join(','));
    if (v[3]) q.set('garment', String(v[3]));
    return 'https://assets.latam-tools.com.br/image?' + q.toString();
  }
  function dressedPreview(cl) {
    var v = visualSelection(b.eq);
    var lab = h('small', { class:'dress-status', role:'status', 'aria-live':'polite' }, ['Montando a prévia…']);
    var rig = h('div', { class:'dress-rig', 'aria-label':'Prévia de equipamento equipado' });
    var img = null;
    var fallback = null;
    var unsupported = v.unsupported.length ? h('small', {class:'dress-warning', title:v.unsupported.join(' · ')},
      ['Sem sprite neste preview: ' + v.unsupported.join(', ')]) : null;
    function update() {
      var url = visualSpriteUrl(b.cls, b.sex, v.views, visFacing);
      if (img) { img.onload = img.onerror = null; img.remove(); img = null; }
      if (fallback) { fallback.remove(); fallback = null; }
      function failed() {
        if (img) img.remove();
        fallback = spriteEl(b.cls, 'big'); rig.appendChild(fallback);
        lab.textContent = 'Prévia indisponível agora · personagem sem visuais';
      }
      if (!url) { failed(); return; }
      lab.textContent = 'Montando a prévia…';
      img = h('img', { class:'dress-sprite', width:168, height:152, draggable:'false', referrerpolicy:'no-referrer',
        alt:'Sprite de ' + cl.n + ' ' + (visFacing === 4 ? 'de costas' : 'de frente') + (v.views.some(Boolean) ? ' com os visuais disponíveis' : ' sem visuais') });
      img.onload = function () {
        lab.textContent = v.views.some(Boolean) ? 'Visuais equipados · sprite do personagem' : 'Personagem sem visuais';
        img.classList.add('ready');
      };
      img.onerror = failed;
      rig.appendChild(img);
      img.src = url;
    }
    var angles = h('div', {class:'seg2 dress-angles', 'aria-label':'Ângulo do personagem'}, [[0,'Frente'],[4,'Costas']].map(function (o) {
      return h('button', {type:'button', class:visFacing===o[0]?'on':'', 'aria-pressed':String(visFacing===o[0]), on:{click:function(){
        if (visFacing === o[0]) return;
        visFacing = o[0]; Array.prototype.forEach.call(angles.children, function(bt,i){ var active = (i===0?0:4)===visFacing; bt.classList.toggle('on',active); bt.setAttribute('aria-pressed',String(active)); }); update();
      }}}, [o[1]]);
    }));
    var stage = h('div',{class:'eqstage dress-stage'},[h('span',{class:'rune'}),h('span',{class:'motes'}),h('span',{class:'ped'}),rig]);
    update();
    return [stage, angles, lab, unsupported];
  }
  // ---------- comando do jogo: @item3 <item> <refino> <raridade 1-6> <tier 1-4> [linha x4] [carta x4] ----------
  // Ex.: @item3 1201 10 6 4 atq:5 critico:8 - - 4001 0 0 0 · linha vazia = "-", carta vazia = 0.
  // Item completo: refino, linhas, cartas, gemas e encantamento de batina (sempre no 2º encaixe de carta).
  // Nomes curtos das linhas: PDF "Criar item com as linhas que você escolher" (Evento de Tutores, nov/2026).
  var OPT_FIX = { atk: 'atq', matk: 'atqm', hit: 'precisao', def: 'def', mdef: 'defm', hp: 'hp', aspd: 'aspdfixa', aspdPct: 'aspd', critPct: 'critico', critDmg: 'danocrit',
    castVar: 'conjuracao', afterCast: 'posconj', dmgMelee: 'perto', dmgRanged: 'distancia', dmgMagic: 'magico', ignDefAll: 'ignoradef', ignMdefAll: 'ignoramdef' };
  var OPT_ATTR = { str: 'for', agi: 'agi', vit: 'vit', int: 'int', dex: 'des', luk: 'sor' };
  var OPT_NB = { pNB: 'classe-', mNB: 'classem-', ignDefNB: 'ignoradef-', ignMdefNB: 'ignoramdef-' };
  var OPT_PRE = { pRace: 'raca-', mRace: 'racam-', pEle: 'ele-', mEle: 'elem-', resEle: 'resist-' };
  // mesma ordem de Y.bonus.races / Y.bonus.eles (o comando chama Maldito de "mortovivo")
  var OPT_RACE = ['amorfo', 'mortovivo', 'bruto', 'planta', 'inseto', 'peixe', 'demonio', 'humanoide', 'anjo', 'dragao'];
  var OPT_ELE = ['neutro', 'agua', 'terra', 'fogo', 'vento', 'veneno', 'sagrado', 'sombrio', 'fantasma', 'mortovivo'];
  function optId(L) {
    if (OPT_FIX[L.t]) return OPT_FIX[L.t];
    if (L.t === 'attr') return OPT_ATTR[L.p || 'str'];
    if (OPT_NB[L.t]) return OPT_NB[L.t] + (L.p === 'Chefe' ? 'chefe' : 'normal');
    if (OPT_PRE[L.t]) {
      var race = /Race$/.test(L.t), x = race ? OPT_RACE[Y.bonus.races.indexOf(L.p)] : OPT_ELE[Y.bonus.eles.indexOf(L.p)];
      return x ? OPT_PRE[L.t] + x : '';
    }
    return '';
  }
  var CMD_SLOTS = ['weapon', 'shield', 'headT', 'headM', 'headB', 'body', 'cloak', 'shoes', 'accL', 'accR'];
  var SHD_SLOTS = ['sW', 'sS', 'sB', 'sF', 'sAL', 'sAR'];
  function cmdSlot(sl) { return CMD_SLOTS.indexOf(sl) >= 0 || SHD_SLOTS.indexOf(sl) >= 0; }
  // {cmd, warn[]} do item no slot (null se o slot não tem item ou não aceita o comando)
  function gameCmd(sl) {
    var e = b.eq[sl], it = e && Y.itemById[e.id];
    if (!it || !cmdSlot(sl) || !slotAllowed(sl)) return null;
    var rar = e.rar || 0, warn = [], parts = [], seen = {};
    (e.lines || []).slice(0, Y.bonus.rarities[rar].max).forEach(function (L) {
      if (!L || !L.t || !L.v) return;
      var t = E.BT[L.t], id = optId(L), nm = t ? t.n.replace(/ %$/, '') + (L.p ? ' (' + (STN[L.p] || L.p) + ')' : '') : L.t;
      if (!inPool(L.t, sl, e.id)) {
        if (it.affixPool === 'caster' && t && t.f === 'p') warn.push(nm + ': não sai em novos sorteios. O valor antigo foi preservado; ATQ transferido não é reajustado ao tier. Aceitação pelo comando não verificada.');
        else warn.push(nm + ': fora da pool deste item no jogo, o comando vai falhar com esta linha');
      }
      if (!id) { warn.push(nm + ': não existe no comando, fica de fora'); return; }
      if (seen[id]) { warn.push(nm + ': linha repetida, o comando aceita uma vez por item (fica de fora)'); return; }
      seen[id] = 1;
      if (L.d) warn.push(nm + ': linha dimensional sai como linha comum');
      parts.push(id + ':' + L.v);
    });
    if (parts.length > 4) { warn.push('o comando aceita 4 linhas: ficam de fora ' + parts.slice(4).join(', ')); parts = parts.slice(0, 4); }
    while (parts.length < 4) parts.push('-');
    if (e.tier > 4) warn.push('tier ' + e.tier + ' sai como T4 (teto do comando)');
    if (it.cl && !it.cf) warn.push('item só encontrado no cliente do jogo, pode não existir no servidor');
    if (it.jl && SHD_SLOTS.indexOf(sl) >= 0) warn.push('não vem pelo comando: linhas do item');
    // encaixes: cartas, depois gemas; encantamento de batina sempre no 2º encaixe
    var cs = (e.cards || []).slice(0, Math.max(it.sl || 0, 0)).map(function (c) {
      if (c && !E.cardFits(E.cardSlot(sl, e), c, undefined, e.id)) {
        warn.push(itemLabel(c) + ': encaixe incompatível, fica de fora do comando.');
        return 0;
      }
      return c || 0;
    });
    while (cs.length && !cs[cs.length - 1]) cs.pop();  // as cartas ficam no encaixe em que estão; gemas vêm logo depois
    cs = cs.concat(E.eqGems(sl, e)); // id da gema do jogo (builds antigas com a carta no encaixe são convertidas)
    var en = E.canEnch(it) ? (e.ench || []).filter(Boolean) : [];
    if (en.length) {
      while (cs.length < 1) cs.push(0);
      if (!cs[1]) cs[1] = en[0]; else cs.splice(1, 0, en[0]);
      if (en.length > 1) warn.push('só 1 encantamento cabe no comando (2º encaixe)');
    }
    if (cs.length > 4) { warn.push('mais de 4 cartas/gemas/encantamentos: ficam de fora ' + cs.slice(4).map(function (c) { return (Y.itemById[c] || { n: c }).n; }).join(', ')); cs = cs.slice(0, 4); }
    while (cs.length < 4) cs.push(0);
    return { sl: sl, it: it, cmd: ['@item3', it.id, e.ref || 0, rar + 1, Math.min(4, Math.max(1, e.tier || 1))].concat(parts, cs).join(' '), warn: warn };
  }
  function copyPlain(t, ok) {
    function fb() { var ta = h('textarea', { style: 'position:fixed;left:-9999px' }); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); ok && ok(); } catch (x) { toast('Não foi possível copiar'); } ta.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { ok && ok(); }, fb); else fb();
  }
  function openGameCmds(slots) {
    var shd = slots === SHD_SLOTS, list = (shd ? SHD_SLOTS : CMD_SLOTS).map(gameCmd).filter(Boolean), pos = 0, rows = [];
    var c = h('div', null, [h('h3', null, ['Comandos do jogo']),
      h('div', { class: 'tip' }, ['Cada comando cria o item completo como no planner: refino, raridade, tier, linhas, cartas, gemas e encantamento de batina. O chat aceita um comando por mensagem: use Copiar próximo, cole no jogo, envie e volte para o próximo. Para conferir as faixas no jogo: @linhas <ID do item>.'])]);
    if (!list.length) { c.appendChild(h('div', { class: 'mut' }, [shd ? 'Nenhum equipamento sombrio equipado.' : 'Nenhum equipamento comum equipado.'])); c.appendChild(h('div', { class: 'row' }, [h('button', { on: { click: closeModal } }, ['Fechar'])])); openModal(c); return; }
    var nx = h('button', { class: 'pri' });
    function mark(i) { rows[i].classList.add('done'); }
    function label() { nx.textContent = pos < list.length ? 'Copiar próximo (' + (pos + 1) + '/' + list.length + ')' : 'Todos copiados · recomeçar'; }
    nx.addEventListener('click', function () {
      if (pos >= list.length) { pos = 0; rows.forEach(function (r) { r.classList.remove('done', 'cur'); }); label(); return; }
      var i = pos; copyPlain(list[i].cmd, function () { toast('Copiado ' + (i + 1) + '/' + list.length + ': ' + list[i].it.n); });
      rows.forEach(function (r) { r.classList.remove('cur'); }); mark(i); pos++; if (rows[pos]) rows[pos].classList.add('cur'); label();
    });
    var box = h('div', { class: 'gcmds' });
    list.forEach(function (o, i) {
      var cp = h('button', { title: 'Copiar este comando' }, ['Copiar']);
      cp.addEventListener('click', function () { copyPlain(o.cmd, function () { toast('Copiado: ' + o.it.n); }); mark(i); });
      var r = h('div', { class: 'gcmd' + (i === 0 ? ' cur' : '') }, [
        h('div', { class: 'gch' }, [h('small', null, [slotName(o.sl)]), h('b', null, [o.it.n]), idTag(o.it)]),
        h('div', { class: 'gcl' }, [h('code', null, [o.cmd]), cp]),
        o.warn.length ? h('div', { class: 'gcw' }, o.warn.map(function (w) { return h('div', null, ['⚠ ' + w]); })) : null]);
      rows.push(r); box.appendChild(r);
    });
    label();
    c.appendChild(box);
    c.appendChild(h('div', { class: 'row' }, [nx, h('button', { on: { click: closeModal } }, ['Fechar'])]));
    openModal(c, 'wide');
  }
  function tabEquip(t) {
    t.appendChild(stageBar());
    var cl = Y.classById[b.cls];
    var win = h('div', { class: 'rowin eqwin', style: '--lc:' + Y.lineColor(b.cls) }, [
      h('div', { class: 'rotitle' }, [h('span', null, ['Equipamentos']), h('small', null, ['ALT+Q']),
        h('span', { class: 'seg2 eqmode' }, EQMODES.map(function (m) { return h('button', { class: eqMode === m[0] ? 'on' : '', title: m[0] === 'base' ? 'Equipamentos comuns' : m[0] === 'shadow' ? 'Equipamentos de Sombra' : m[0] === 'pet' ? 'Mascotes (bônus da Lealdade Alta)' : 'Visuais (trajes)', on: { click: function () {
          if (eqMode === m[0]) return; eqMode = m[0]; UI.eqMode = eqMode; uiSave();
          if (eqMode !== 'pet' && eqModeOf(selSlot) !== eqMode) selSlot = eqMode === 'base' ? 'weapon' : eqMode === 'shadow' ? 'sW' : 'vT';
          drawTab(); } } }, [m[1]]); })),
        h('span', { class: 'grow' }), h('small', null, [eqMode === 'pet' ? 'o pet equipado vale com Lealdade Alta' : 'clique para editar · duplo clique para trocar'])])]);
    if (eqMode === 'pet') { win.appendChild(petPanel()); t.appendChild(win); return; }
    var grid = h('div', { class: 'eqgrid' });
    var colL = h('div', { class: 'eqcol' }), colR = h('div', { class: 'eqcol' });
    if (eqMode === 'visual') {
      ['headT', 'headB'].forEach(function (sl) { colL.appendChild(eqPos(sl, 'l')); });
      ['headM', 'cloak'].forEach(function (sl) { colR.appendChild(eqPos(sl, 'r')); });
    } else {
      EQL.forEach(function (sl) { colL.appendChild(eqPos(sl, 'l')); });
      EQR.forEach(function (sl) { colR.appendChild(eqPos(sl, 'r')); });
    }
    var stage = (eqMode === 'base' || eqMode === 'visual') ? dressedPreview(cl) : [h('div', { class: 'eqstage' }, [h('span', { class: 'rune' }), h('span', { class: 'motes' }), h('span', { class: 'ped' }), spriteEl(b.cls, 'big')])];
    var mid = h('div', { class: 'eqmid' }, stage.concat([h('div', { class: 'eqname' }, [h('b', null, [b.name || 'Sem nome']), h('small', null, [cl.n + ' · Nv ' + b.lv])])]));
    grid.appendChild(colL); grid.appendChild(mid); grid.appendChild(colR);
    win.appendChild(grid);
    if (eqMode === 'base') win.appendChild(h('div', { class: 'eqammo' }, [petSlot(), eqSlot('ammo', 'r')]));
    win.appendChild(h('div', { class: 'eqfoot' }, [
      h('span', null, [h('small', null, ['ATQ']), h('b', null, [fmt(R.batk * 2) + ' + ' + fmt(R.wAtkBase + R.refAtk + R.equipAtk)])]),
      h('span', null, [h('small', null, ['ATQM']), h('b', null, [fmt(R.matk)])]),
      h('span', null, [h('small', null, ['DEF']), h('b', null, [fmt(R.def) + ' + ' + fmt(R.def2)])]),
      h('span', null, [h('small', null, ['MDEF']), h('b', null, [fmt(R.mdef) + ' + ' + fmt(R.mdef2)])]),
      h('span', null, [h('small', null, ['ASPD']), h('b', null, [fmt(R.aspdEff)])]),
      h('span', null, [h('small', null, ['Peso']), h('b', { class: R.weight > R.maxWeight ? 'bad' : '' }, [fmt(R.weight) + ' / ' + fmt(R.maxWeight)])])]));
    t.appendChild(win);
    t.appendChild(eqHelp());
    if (eqMode === 'base') t.appendChild(christmasRewards());
    if (eqMode === 'base' || eqMode === 'shadow') {
      var gb = h('button', { title: 'Gera um comando @item3 por equipamento para criar os itens no jogo' }, ['Comandos do jogo']);
      gb.addEventListener('click', function () { openGameCmds(eqMode === 'shadow' ? SHD_SLOTS : CMD_SLOTS); });
      t.appendChild(h('div', { class: 'row gcbar' }, [gb, h('small', { class: 'mut' }, ['Cria os itens completos no jogo com @item3 (refino, raridade, tier, linhas, cartas, gemas e encantamento).'])]));
    }
    var ed = slotEditor(selSlot); ed.id = 'slotEd'; t.appendChild(ed);
    if (eqMode === 'base') t.appendChild(goalsCard());
    t.appendChild(extraEditor());
  }
  // slot do Pet na janela de equipamento, ao lado dos outros: abre a lista de pets
  function petSlot() {
    var p = petById[b.pet];
    var bt = h('button', { class: 'eqs l petslot' + (p ? ' has' : ''), title: p ? 'Pet equipado (Lealdade Alta). Clique para trocar.' : 'Escolher um pet',
      on: { click: function () { eqMode = 'pet'; UI.eqMode = 'pet'; uiSave(); drawTab(); } } },
      [h('span', { class: 'eqt' }, [h('small', null, ['Pet']), h('b', null, p ? [h('span', { class: 'nm' }, [p.n])] : ['—']), p ? h('em', null, ['Lealdade Alta']) : null]),
        h('span', { class: 'eqi' }, [p ? itemIcon(p.id) : h('span', { class: 'eqph eq-pet' })])]);
    if (p) tipOn(bt, function () { return h('div', { class: 'itip' }, [h('div', { class: 'ith' }, [itemIcon(p.id, 'ico lg'), h('span', null, [h('b', null, [p.n]), h('small', null, ['Lealdade Alta'])])])].concat(p.t.map(function (l) { return h('div', { class: 'tip' }, [l]); }))); });
    return bt;
  }
  // quadro "Como usar": depois de fechado, fica fechado (lembrado no navegador)
  function eqHelp() {
    var d = h('details', { class: 'card eqhelp' }, [h('summary', null, ['Como usar']),
      h('ul', null, [
        h('li', null, ['Clique num slot para editar o item abaixo da janela; duplo clique abre a lista para trocar.']),
        h('li', null, ['Comum, Sombrio e Visual trocam o conjunto de slots. O Pet fica ao lado da munição: clique nele para escolher.']),
        h('li', null, ['Passe o mouse num item para ver os efeitos que estão contando (verde) e os que não estão.']),
        h('li', null, ['Na lista de itens, passe o mouse (ou toque em ⇄) para comparar os atributos com o item equipado.']),
        h('li', null, ['Em cada bônus aleatório, a prioridade marca o que é ideal naquela peça ou o que deve somar em várias peças para uma meta da build.']),
        h('li', null, ['Bônus em vermelho não saem no drop desta peça. Abra o aviso da linha para entender a restrição.'])])]);
    if (UI.eqHelp !== 0) d.open = true;
    d.addEventListener('toggle', function () { if (!d.open) { UI.eqHelp = 0; uiSave(); } });
    return d;
  }
  function christmasRewards() {
    var wiki = 'https://yggidle.online/wiki/itens/';
    var groups = [
      ['Épico (2%)', [[400759,'Gorro Felino Mágico [1]','gorro-felino-magico'],[400758,'Gorro Felino Poderoso [1]','gorro-felino-poderoso'],[1280744,'Ascensão de Marabô','ascensao-de-marabo'],[7086,'Símbolo do Deus-Sol','simbolo-do-deus-sol']]],
      ['Raro (18%)', [[1282130,'[Visual] Gorro de Natal','visual-gorro-de-natal'],[1280661,'Chave Divina ×4','chave-divina'],[1280666,'Chave de Marabô ×4','chave-de-marabo'],[1280414,'Presente do Amdarais','presente-do-amdarais'],[1280447,'Caixa Alfheim','caixa-alfheim'],[1280625,'Caixa de Rockridge','caixa-de-rockridge'],[0,'10 milhões de zeny'],[0,'5 milhões de Caos']]],
      ['Comum (80%)', [[1280433,'Tesouro Escondido da Chefenia T4','tesouro-escondido-da-chefenia-tier-4'],[1280403,'Caixa Midgardian I T4','caixa-midgardian-i-tier-4'],[1280407,'Caixa Midgardian II T4','caixa-midgardian-ii-tier-4'],[0,'2,5 milhões de zeny'],[0,'1 milhão de Caos']]],
      ['Drop do Antonio', [[1282129,'Ovo de Antônio','ovo-de-antonio']]]
    ];
    var d = h('details', {class:'card eqhelp natal-rewards'}, [h('summary', null, ['Natal: recompensas do Guardião das Almas'])]);
    d.appendChild(h('p', {class:'tip'}, ['As chances por raridade valem a partir de 10% da média do canal se o Guardião for derrotado. Com pelo menos 1% da média, mas sem cumprir essas condições, o prêmio é Comum.']));
    groups.forEach(function (g) {
      var list = [];
      g[1].forEach(function (x, i) {
        if (i) list.push(' · ');
        list.push(x[0] ? h('a',{href:wiki+x[0]+'/'+x[2],target:'_blank',rel:'noopener noreferrer'},[x[1]]) : x[1]);
      });
      d.appendChild(h('p', {class:'tip'}, [h('b', null, [g[0]+': '])].concat(list)));
    });
    d.appendChild(h('p',{class:'tip'},['Gorros e mascote podem ser equipados; materiais, caixas e moedas são apenas referências. ',h('a',{href:'https://yggidle.online/natal',target:'_blank',rel:'noopener noreferrer'},['Página oficial do evento'])]));
    d.appendChild(h('p',{class:'tip'},['Também há um ticket para o sorteio de 500 de Cash. O grupo com mais dano recebe o Brasão do Guardião das Almas, apenas visual.']));
    return d;
  }
  // ----- Pets (mascotes): o equipado sempre conta com o bônus da Lealdade Alta -----
  var pets = (Y.pets || []).map(function (p) { return Object.assign({}, p, (Y.petPatch || {})[p.id] || {}); });
  var petById = {}; pets.forEach(function (p) { petById[p.id] = p; });
  var petQ = '';
  function petKey(p) { return (p.n + ' ' + p.id + ' ' + p.egg + ' ' + p.t.join(' ')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function petPanel() {
    var cur = petById[b.pet], box = h('div', { class: 'petl' }), cnt = h('small', { class: 'mut' });
    var q = h('input', { type: 'search', class: 'petq', placeholder: 'Buscar pet, ID ou bônus (ex.: crítico, Vento, HP)…', value: petQ, on: { input: function () { petQ = q.value; draw(); } } });
    function card(p, on) {
      return h('div', { class: 'petc' + (on ? ' on' : '') }, [
        h('div', { class: 'peth' }, [itemIcon(p.id), h('span', { class: 'petn' }, [h('b', null, [p.n, ' ', idTag(p)]), h('small', null, [p.egg + (p.food ? ' · come ' + p.food : '')])]),
          h('button', { class: on ? 'on' : '', title: on ? 'Tirar o pet' : 'Equipar este pet (bônus da Lealdade Alta)', on: { click: function () { b.pet = on ? 0 : p.id; refresh(true); } } }, [on ? 'Remover' : 'Equipar'])]),
        p.origin ? h('div', {class:'tip'}, [p.origin]) : null,
        h('div', { class: 'pett' }, [h('small', null, ['Lealdade Alta'])].concat(p.t.map(function (l) { return h('div', null, [l]); })))]);
    }
    function draw() {
      var qq = petQ.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
      var res = pets.filter(function (p) { return !qq || qq.split(/\s+/).every(function (w) { return petKey(p).indexOf(w) >= 0; }); });
      cnt.textContent = res.length + ' pet' + (res.length === 1 ? '' : 's'); box.innerHTML = '';
      res.forEach(function (p) { box.appendChild(card(p, p.id === b.pet)); });
      if (!res.length) box.appendChild(h('div', { class: 'tip' }, ['Nenhum pet encontrado.']));
    }
    draw();
    return h('div', { class: 'petp' }, [
      h('div', { class: 'petcur' }, cur ? [h('small', null, ['Pet equipado']), card(cur, true)] : [h('small', null, ['Nenhum pet equipado. Escolha um abaixo: o bônus da Lealdade Alta entra nos atributos e na simulação.'])]),
      h('div', { class: 'row petbar' }, [q, cnt]), box]);
  }
  E.hooks.push(function (bb, B, notes, add, names) {
    var p = bb.pet && petById[bb.pet]; if (!p) return;
    (p.fx || []).forEach(function (f) {
      // efeito de conjunto do pet (ex.: Eddga + Carta Eddga): só vale com a peça equipada
      var on = !(f.c && f.c.set) || E.condMult(f.c, { b: bb, names: names || {}, refs: {} }) > 0;
      if (f.s && on) Object.keys(f.s).forEach(function (k) { add(B, k, f.s[k]); });
      else if (f.t) notes.push({ src: 'Pet ' + p.n, t: f.t, on: on });
      else if (f.s) notes.push({ src: 'Pet ' + p.n, t: 'Conjunto sem a peça equipada (não soma): ' + f.c.set.map(function (g) { return g.join(' ou '); }).join(' + '), on: false });
    });
  });
  function itemsFor(sl) {
    var ty = E.SLOT_TYPE[sl], dr = sl === 'shield' ? E.dualRule(b) : null;
    return Y.items.filter(function (it) {
      if (sl === 'weapon') return it.c === 'w';
      if (sl === 'ammo') return it.c === 'm';
      if (sl === 'shield' && it.c === 'w') return !!dr && dr.types.indexOf(it.w) >= 0;
      return it.c === 'a' && it.s === ty && E.itemFits(sl, it);
    });
  }
  function cardsFor(sl, gem, gslot, itemId) {
    return Y.items.filter(function (it) { return E.cardFits(sl, it, gem ? gslot : undefined, itemId); });
  }
  function idTag(it) { return h('span', { class: 'iid', title: 'ID do item' }, ['#' + it.id]); }
  // ----- comparador: atributos da build com o item da lista no lugar do equipado (mesmo refino; sem cartas e bônus aleatórios) -----
  var CMPK = [['FOR', 'str'], ['AGI', 'agi'], ['VIT', 'vit'], ['INT', 'int'], ['DES', 'dex'], ['SOR', 'luk'],
    ['ATQ', function (r) { return r.batk * 2 + r.wAtkBase + r.refAtk + r.equipAtk; }], ['ATQM', 'matk'], ['HP', 'hp'], ['SP', 'sp'],
    ['DEF', function (r) { return r.def + r.def2; }], ['DEFM', function (r) { return r.mdef + r.mdef2; }], ['Precisão', 'hit'], ['Esquiva', 'flee'],
    ['Crítico', 'critChance', 1], ['ASPD', 'aspdEff', 1], ['Pós-conjuração', function (r) { return -(r.afterCast || 0); }, 0, '%'],
    ['Conjuração variável', function (r) { return r.castScale * Math.max(0, 1 + (r.B.castVar || 0) / 100) * 100; }, 0, '%', true],
    ['P.ATQ', 'patk'], ['S.ATQM', 'smatk'], ['RES', 'res'], ['MRES', 'mres']];
  var cmpCache = {};
  function cmpCompute(sl, it) {
    var key = sl + ':' + it.id + ':' + snap().length;
    if (cmpCache.k === key) return cmpCache.r;
    var o = cl(b), cur = b.eq[sl];
    o.eq[sl] = E.newEq(it.id); if (cur && sl !== 'ammo') o.eq[sl].ref = cur.ref || 0;
    if (sl === 'weapon' && it.th) delete o.eq.shield;
    var r = E.compute(o); cmpCache = { k: key, r: r }; return r;
  }
  function cmpShow(box, sl, it) {
    if (!box) return;
    var r2 = cmpCompute(sl, it), cur = b.eq[sl], cit = cur && Y.itemById[cur.id];
    var tb = h('table', { class: 'tbl cmpt' }, [h('tr', null, [h('th', null, ['']), h('th', null, [cit ? 'Atual' : 'Vazio']), h('th', null, ['Com este']), h('th', null, ['Diferença'])])]);
    var nch = 0;
    CMPK.forEach(function (k) {
      var f = typeof k[1] === 'function' ? k[1] : function (r) { return r[k[1]] || 0; };
      var a = f(R), z = f(r2), d = z - a; if (Math.abs(d) < 0.05 && !/^(ATQ|ATQM|HP|SP|DEF|DEFM)$/.test(k[0])) return;
      if (Math.abs(d) >= 0.05) nch++;
      var good = k[4] ? d < 0 : d > 0, u = k[3] || '';
      tb.appendChild(h('tr', null, [h('td', null, [k[0]]), h('td', null, [fmt(a, k[2]) + u]), h('td', null, [fmt(z, k[2]) + u]),
        h('td', { class: Math.abs(d) < 0.05 ? 'mut' : good ? 'ok' : 'bad' }, [Math.abs(d) < 0.05 ? '=' : (d > 0 ? '+' : '') + fmt(d, k[2] || (Math.abs(d) < 1 ? 1 : 0)) + u])]));
    });
    box.innerHTML = '';
    box.appendChild(h('div', { class: 'cmph' }, [itemIcon(it.id, 'ico'), h('b', null, [it.n]), h('small', { class: 'mut' }, [' no lugar de ' + (cit ? (cur.ref ? '+' + cur.ref + ' ' : '') + cit.n : 'nada') + (cur && cur.ref && sl !== 'ammo' ? ' · mesmo refino' : '') + ' · sem cartas e bônus aleatórios'])]));
    box.appendChild(tb);
    if (!nch) box.appendChild(h('small', { class: 'mut' }, ['Nenhum atributo muda.']));
  }
  function pickerModal(list, title, onPick, opts) {
    opts = opts || {};
    var q = h('input', { placeholder: opts.mon ? 'Buscar por nome…' : 'Buscar por nome ou ID…', style: 'width:100%' });
    var chk = h('input', { type: 'checkbox', checked: true });
    var hasCli = list.some(function (it) { return it.cl && !it.cf; });
    var cli = h('input', { type: 'checkbox', checked: opts.cli != null ? opts.cli : pickFilter.cli, on: { change: function () { if (opts.cli == null) pickFilter.cli = cli.checked; } } });
    var box = h('div', { class: 'list' });
    var cmpBox = opts.cmp ? h('div', { class: 'cmpbox' }, [h('small', { class: 'mut' }, ['Passe o mouse num item (ou toque em ⇄) para comparar os atributos com ' + (b.eq[opts.cmp] && Y.itemById[b.eq[opts.cmp].id] ? 'o item equipado' : 'o slot vazio') + '.'])]) : null;
    function fill() {
      box.innerHTML = '';
      var s = q.value.trim().toLowerCase(), n = 0;
      list.forEach(function (it) {
        if (n >= 80) return;
        if (s && it.n.toLowerCase().indexOf(s) < 0 && String(it.id) !== s) return;
        if (chk.checked && opts.usable !== false && !usable(it)) return;
        if (it.cl && !it.cf && !cli.checked) return;
        n++;
        var d = [];
        if (it.a) d.push('ATQ ' + it.a); if (it.ma) d.push('ATQM ' + it.ma); if (it.d) d.push('DEF ' + it.d); if (it.md) d.push('MDEF ' + it.md); if (it.sl && !hasSlTxt(it)) d.push('[' + it.sl + ']'); if (it.lv) d.push('Nv ' + it.lv);
        if (it.w) d.push(Y.weaponNames[it.w] || it.w);
        var cb = opts.cmp ? h('button', { class: 'sm ghost cmpb', title: 'Comparar com o equipado', on: { click: function (ev) { ev.stopPropagation(); cmpShow(cmpBox, opts.cmp, it); } } }, ['⇄']) : null;
        var row = h('div', { class: 'it', on: { click: function () { onPick(it); closeModal(); } } }, [h('span', { class: 'mcell' }, [opts.mon ? h('span', { class: 'mbox' }, [mobImg(it.id)]) : h('span', { class: 'eqi sm' }, [itemIcon(it.id)]), h('span', null, [it.n]), opts.mon ? null : idTag(it), cliTag(it)]), h('span', { class: 'mut' }, [d.join(' · ')]), cb]);
        if (!opts.mon) {
          tipOn(row, function () { return itemTip(it); });
          row.appendChild(h('button', { class:'sm ghost', title:'Descrição completa de ' + it.n,
            on:{click:function(ev) {
              ev.stopPropagation(); hideTip();
              var trigger = ev.currentTarget, desc = itemDescription(it);
              var details = h('div', null, [h('h3', null, [it.n]), idTag(it),
                h('div', {class:'tip idesc'}, [desc || 'Descrição não disponível nas fontes do Planner.']),
                h('div', {class:'row'}, [h('button', {on:{click:function() {
                  openModal(picker); trigger.focus();
                }}}, ['Voltar à lista'])])]);
              openModal(details);
              details.querySelector('button').focus();
            }}}, ['Descrição']));
        }
        if (opts.cmp) row.addEventListener('mouseenter', function () { cmpShow(cmpBox, opts.cmp, it); });
        box.appendChild(row);
      });
      if (!n) box.appendChild(h('div', { class: 'it mut' }, ['Nenhum resultado']));
    }
    q.addEventListener('input', fill); chk.addEventListener('change', fill); cli.addEventListener('change', fill); fill();
    var picker = h('div', null, [h('h3', null, [title]), q, cmpBox,
      opts.usable === false ? null : h('label', { class: 'inl' }, [chk, 'Somente usáveis pela classe e nível atual']),
      hasCli ? h('label', { class: 'inl', title: 'Itens que estão no cliente do jogo (jogo.yggidle.com.br) mas não na wiki. Podem não existir no servidor: cabe a você decidir.' }, [cli, 'Incluir itens que só estão no cliente do jogo (não confirmados na wiki)']) : null,
      box, h('div', { class: 'row' }, [h('button', { on: { click: closeModal } }, ['Cancelar']), opts.clear ? h('button', { on: { click: function () { onPick(null); closeModal(); } } }, ['Remover']) : null])]);
    openModal(picker);
    setTimeout(function () { q.focus(); }, 30);
  }
  var JLR = ['Comum', 'Incomum', 'Rara', 'Épica'];
  function jlRarName(it, ref) { return JLR[E.jlRarity(it, ref)] || 'Comum'; }
  // editor das linhas aleatórias próprias de um item (ex.: Joia do Destino)
  function jlEditor(c, e, it) {
    var jr = E.jlRarity(it, e.ref || 0);
    e.jlines = e.jlines || [];
    c.appendChild(h('div', { class: 'tip' }, ['Raridade pelo refino: ' + JLR[jr] + ' (' + it.jr.map(function (r, i) { return JLR[i + 1] + ' no +' + r; }).join(', ') + '). Cada raridade libera 1 linha, e todas as linhas ficam com o valor da raridade atual.']));
    for (var i = 0; i < it.jr.length; i++) (function (i) {
      var on = i < jr;
      var sel = h('select', { disabled: !on, on: { change: function (ev) { var v = ev.target.value; if (v === '') e.jlines.splice(i, 1); else e.jlines[i] = +v; refresh(true); } } });
      sel.appendChild(h('option', { value: '' }, [on ? '— linha vazia —' : 'liberada no +' + it.jr[i]]));
      var grp = {};
      it.jl.forEach(function (J, ix) {
        var used = e.jlines.indexOf(ix); if (used >= 0 && used !== i) return;
        if (!grp[J.g]) { grp[J.g] = h('optgroup', { label: J.g }); sel.appendChild(grp[J.g]); }
        grp[J.g].appendChild(h('option', { value: ix, selected: e.jlines[i] === ix }, [J.n + ' +' + J.v[Math.max(0, jr - 1)]]));
      });
      c.appendChild(h('div', { class: 'line' }, [h('span', { class: 'mut' }, ['Linha ' + (i + 1)]), sel]));
    })(i);
  }
  function itemLabel(id) { var it = Y.itemById[id]; return it ? it.n : '—'; }
  // condição de um efeito de item em texto, no estilo da descrição do jogo (ex.: “Refino +7 ou mais”, “A cada 18 de FOR base”)
  var STATN = { str: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', dex: 'DES', luk: 'SOR' };
  var ZONEN = { normal: 'Normal', sombrio: 'Sombrio', inferno: 'Inferno', abismo: 'Abismo' };
  function condText(c) {
    if (!c) return '';
    var out = [];
    if (c.proc) out.push(c.proc);
    if (c.petId === 1282129) out.push('Com Antônio na Lealdade Alta');
    if (c.event === 'natal2026') out.push('Durante o evento (previsto até 06/01/2027)');
    if (c.set) out.push('Conjunto com ' + c.set.map(function (g) { return g.join(' ou '); }).join(' + '));
    if (c.sum) out.push((c.sum === 'conjunto' ? 'Refinos do conjunto somando' : 'Refinos ' + (/^(da|do|de|das|dos) /.test(c.sum) ? '' : 'de ') + c.sum.replace(/\s*somando$/, '') + ' somando') + ' +' + c.r + ' ou mais');
    else if (c.rx) out.push(/somando$/.test(c.rx) ? 'Refinos de ' + c.rx + ' +' + c.r + ' ou mais' : 'Refino ' + (/^(da|do|de) /.test(c.rx) ? '' : 'de ') + c.rx + ' +' + c.r + ' ou mais');
    else if (c.every && !c.everySet) out.push((c.every === 1 ? 'A cada refino' : 'A cada ' + c.every + ' refinos') + (c.cap ? ' (até o +' + c.cap + ')' : ''));
    else if (c.r != null) out.push('Refino +' + c.r + ' ou mais');
    if (c.sset != null) out.push('Refinos do conjunto somando +' + c.sset + ' ou mais');
    if (c.everySet) out.push('A cada refino de cada peça do conjunto' + (c.cap ? ' (soma até ' + c.cap + ')' : '') + (c.pcap ? ' (até o +' + c.pcap + ' por peça)' : ''));
    if (c.everySum) out.push('A cada ' + c.everySum + ' na soma dos refinos do conjunto');
    if (c.grade) out.push('Grau ' + 'DCBA'[c.grade - 1] + ' ou mais');
    if (c.gradeW) out.push('Arma com Grau ' + 'DCBA'[c.gradeW - 1] + ' ou mais');
    if (c.unk) out.push('Condição não reconhecida (não conta)');
    if (c.perStat) out.push((c.n === 1 ? 'A cada ponto' : 'A cada ' + c.n) + ' de ' + (STATN[c.perStat] || c.perStat.toUpperCase()) + ' base');
    if (c.perBase) out.push('A cada ' + c.perBase + ' níveis de base');
    if (c.perSkill) out.push((c.n === 1 ? 'A cada nível de ' : 'A cada ' + c.n + ' níveis de ') + '[' + c.perSkill + ']');
    if (c.min) out.push(c.min === 'base' ? 'Nível de base ' + c.v + ' ou mais' : 'Com ' + c.min + ' ' + c.v + ' ou mais');
    if (c.zone2) out.push('Só no ' + c.zone2.split('|').map(function (z) { return ZONEN[z] || z; }).join(' ou no '));
    else if (c.zone) out.push(typeof c.zone === 'string' ? c.zone : 'No Sombrio, no Inferno e no Abismo');
    if (c.job) out.push('Para ' + c.job);
    return out.join(' · ');
  }
  function fxLine(f, txt) {
    var ct = condText(f.c);
    return h('div', { class: 'fx' }, ct ? [h('span', { class: 'fxc' }, [ct.replace(/[:.]\s*$/, '') + ':']), ' ' + txt] : [txt]);
  }
  function slotEditor(sl) {
    var c = h('div', { class: 'card' }, [h('h3', null, ['Editar: ' + slotName(sl)])]);
    if (!slotAllowed(sl)) { c.appendChild(h('div', { class: 'mut' }, ['Escudo indisponível com arma de duas mãos.'])); return c; }
    var e = b.eq[sl], it = e && Y.itemById[e.id];
    if (sl === 'shield' && it && it.c === 'w') {
      var dr = E.dualRule(b), why = leftBad() ? leftWhy() : '';
      c.appendChild(h('div', { class: why ? 'warn' : 'tip' }, [why ? 'Arma da mão esquerda inativa: ' + why
        : 'Duas armas: o ataque básico acerta com as duas mãos (direita ' + dr.rh + '%, esquerda ' + dr.lh + '%). As habilidades usam só a mão direita; cartas e efeitos da esquerda valem para tudo.']));
    } else if (sl === 'shield' && E.dualRule(b)) {
      c.appendChild(h('div', { class: 'tip' }, ['Este slot também aceita uma ' + (b.cls === 'nin' ? 'adaga' : 'adaga, espada de 1 mão ou machado de 1 mão') + ' na mão esquerda.']));
    }
    c.appendChild(h('div', { class: 'row' }, [
      h('button', { class: 'pri', on: { click: function () { pickerModal(itemsFor(sl), 'Escolher ' + slotName(sl), function (x) { if (!x) return; b.eq[sl] = E.newEq(x.id); if (sl === 'weapon' && x.th) delete b.eq.shield; refresh(true); }, { icon: true, cli: E.EXTRA_SLOT[sl] ? true : undefined, cmp: sl }); } } }, [it ? 'Trocar item' : 'Escolher item']),
      it ? h('button', { on: { click: function () { delete b.eq[sl]; refresh(true); } } }, ['Remover']) : null,
      it && cmdSlot(sl) ? h('button', { title: 'Copia o comando @item3 deste item', on: { click: function () { var o = gameCmd(sl); if (o) copyPlain(o.cmd, function () { toast('Copiado: ' + o.cmd + (o.warn.length ? ' · ' + o.warn.join('; ') : '')); }); } } }, ['Copiar comando']) : null,
      it ? h('span', { class: 'eqi lg' }, [itemIcon(it.id)]) : null, it ? h('b', null, [it.n]) : null, it ? idTag(it) : null, it ? cliTag(it) : null]));
    if (!it) return c;
    // descrição
    var info = [];
    if (it.a) info.push('ATQ ' + it.a); if (it.ma) info.push('ATQM ' + it.ma); if (it.d) info.push('DEF ' + it.d); if (it.md) info.push('MDEF ' + it.md); if (it.wl) info.push('Arma nv ' + it.wl); if (it.sl) info.push(it.sl + ' slot(s)'); if (it.wt) info.push('Peso ' + it.wt);
    if (it.only) info.push('só no ' + E.SLOT_NAMES[it.only].replace(/^Sombrio: a/, 'Sombrio: A'));
    c.appendChild(h('div', { class: 'tip' }, [info.join(' · ')]));
    var desc = itemDescription(it);
    if (desc) c.appendChild(h('details', null, [h('summary', null, ['Descrição completa']), h('div', {class:'tip idesc'}, [desc])]));
    (it.fx || []).forEach(function (f) {
      var txt = f.t || Object.keys(f.s || {}).map(function (k) { return lblKey(k) + ' ' + (f.s[k] > 0 ? '+' : '') + f.s[k]; }).join(', ');
      c.appendChild(fxLine(f, txt));
    });
    // sombrio / visual: só refino (sombrio) e linhas próprias do item
    if (it.origin) c.appendChild(h('div', {class:'tip'}, [it.origin]));
    if (E.EXTRA_SLOT[sl]) {
      if (E.EXTRA_SLOT[sl] === 'shadow') {
        var mxr = it.jl ? 15 : 20, sr2 = h('select', { on: { change: function (ev) { e.ref = +ev.target.value; refresh(true); } } });
        for (var r3 = 0; r3 <= mxr; r3++) sr2.appendChild(h('option', { value: r3, selected: r3 === e.ref }, ['+' + r3]));
        c.appendChild(h('div', { class: 'row' }, [h('label', { class: 'inl' }, ['Refino ', sr2])]));
      }
      if (it.jl) jlEditor(c, e, it);
      return c;
    }
    // refino / raridade / tier
    var rowOpt = h('div', { class: 'row' });
    if (sl !== 'ammo') {
      var sr = h('select', { on: { change: function (ev) { e.ref = +ev.target.value; refresh(true); } } });
      for (var r = 0; r <= 20; r++) sr.appendChild(h('option', { value: r, selected: r === e.ref }, ['+' + r]));
      rowOpt.appendChild(h('label', { class: 'inl' }, ['Refino ', sr]));
    }
    // grau (D a A): só nos itens com efeito por grau, ou na arma quando algum item pede "Arma com Grau X"
    if (it.grade || (sl === 'weapon' && E.SLOTS.some(function (s2) { var o2 = b.eq[s2], i2 = o2 && Y.itemById[o2.id]; return i2 && i2.gradeW; }))) {
      var gs = h('select', { on: { change: function (ev) { e.grade = +ev.target.value; refresh(true); } } });
      ['Sem grau', 'Grau D', 'Grau C', 'Grau B', 'Grau A'].forEach(function (n, gi) { gs.appendChild(h('option', { value: gi, selected: gi === (e.grade || 0) }, [n])); });
      rowOpt.appendChild(h('label', { class: 'inl', title: 'Grau do equipamento: libera os efeitos "Grau X ou mais"' }, ['Grau ', gs]));
    }
    var rs = h('select', { on: { change: function (ev) { e.rar = +ev.target.value; trimLines(e); refresh(true); } } });
    Y.bonus.rarities.forEach(function (r2) { rs.appendChild(h('option', { value: r2.id, selected: r2.id === e.rar }, [r2.n])); });
    rowOpt.appendChild(h('label', { class: 'inl' }, ['Raridade ', rs]));
    var ts = h('select', { on: { change: function (ev) { e.tier = +ev.target.value; clampLines(e); refresh(true); } } });
    if (e.tier > 4) e.tier = 4; // T5 ainda não existe no YggIdle
    [1, 2, 3, 4].forEach(function (n) { ts.appendChild(h('option', { value: n, selected: n === e.tier }, ['Tier ' + n + ' (×' + String(Y.bonus.tierMult[n]).replace('.', ',') + ')'])); });
    ts.appendChild(h('option', { value: 5, disabled: true }, ['Tier 5 · ainda não existe no YggIdle']));
    rowOpt.appendChild(h('label', { class: 'inl' }, ['Mapa ', ts]));
    c.appendChild(rowOpt);
    // linhas
    var rar = Y.bonus.rarities[e.rar];
    if (rar.max > 0 && sl !== 'ammo') {
      c.appendChild(h('div', { class: 'tip' }, ['Bônus aleatórios: ' + rar.min + '–' + rar.max + ' linhas · até ' + rar.dim + ' dimensional(is) · valores variam conforme o tier do mapa.']));
      e.lines = e.lines || [];
      while (e.lines.length < rar.max) e.lines.push({ t: '', p: '', v: 0, d: 0 });
      e.lines.forEach(function (L, i) { c.appendChild(lineEditor(e, L, i, sl)); });
    }
    // cartas
    var nsl = it.sl || 0;
    if (nsl > 0 && sl !== 'ammo') {
      c.appendChild(h('div', { class: 'row' }, [h('b', null, ['Cartas'])]));
      e.cards = e.cards || [];
      for (var i = 0; i < nsl; i++) (function (i) {
        c.appendChild(h('div', { class: 'row' }, [h('span', { class: 'mut' }, ['Slot ' + (i + 1)]),
          h('button', { on: { click: function () { pickerModal(cardsFor(E.cardSlot(sl, e), false, undefined, e.id), 'Carta (slot ' + (i + 1) + ')', function (x) { e.cards[i] = x ? x.id : 0; refresh(true); }, { clear: true, usable: false }); } } }, [e.cards[i] ? h('span', { class: 'mcell' }, [itemIcon(e.cards[i]), itemLabel(e.cards[i])]) : 'Escolher carta'])]));
      })(i);
    }
    if ((e.cards || []).some(function (id) { return id && Y.itemById[id] && Y.itemById[id].onlyItem && !E.cardFits(E.cardSlot(sl, e), id, undefined, e.id); })) {
      c.appendChild(h('div', { class: 'tip warn' }, ['Gema zodiacal incompatível: só funciona nas Botas do ArchAngeling. O encaixe salvo foi preservado e não entra no cálculo.']));
    }
    if (E.GEM_SLOTS[sl]) {
      c.appendChild(h('div', { class: 'row' }, [h('b', null, ['Gemas']), h('span', { class: 'tip' }, ['1 carta normal + 1 de miniboss/MVP. Gemas não contam para combos de cartas.'])]));
      e.gem = e.gem || [0, 0];
      [0, 1].forEach(function (gi) {
        c.appendChild(h('div', { class: 'row' }, [h('span', { class: 'mut' }, [gi ? 'Gema (miniboss/MVP)' : 'Gema (normal)']),
          h('button', { on: { click: function () { pickerModal(cardsFor(E.cardSlot(sl, e), true, gi), 'Gema ' + (gi ? 'de miniboss/MVP' : 'normal'), function (x) { e.gem[gi] = x ? x.id : 0; refresh(true); }, { clear: true, usable: false }); } } }, [e.gem[gi] ? h('span', { class: 'mcell' }, [itemIcon(E.gemId(e.gem[gi])), itemLabel(E.gemId(e.gem[gi]))]) : 'Escolher gema'])]));
      });
    }
    if (E.canEnch(it)) {
      var EN = Y.items.filter(function (x) { return x.s === 'ench'; });
      e.ench = e.ench || [];
      c.appendChild(h('div', { class: 'row' }, [h('b', null, ['Encantamento']), h('span', { class: 'tip' }, ['Bênção que vai na própria Batina. A Bênção do mesmo atributo da Batina ativa o bônus de conjunto.'])]));
      var es = h('select', { on: { change: function (ev) { var v = +ev.target.value; e.ench = v ? [v] : []; refresh(true); } } });
      es.appendChild(h('option', { value: 0 }, ['— sem Bênção —']));
      EN.forEach(function (x) { es.appendChild(h('option', { value: x.id, selected: e.ench[0] === x.id }, [x.n])); });
      c.appendChild(h('div', { class: 'row' }, [h('span', { class: 'mut' }, ['Bênção']), es]));
      var bx = e.ench[0] && Y.itemById[e.ench[0]];
      if (bx) (bx.fx || []).forEach(function (f) {
        var ks = Object.keys(f.s || {}), ae = ks.filter(function (k) { return /^dmgAtkEle:/.test(k); });
        var txt = f.t || (ae.length >= 10 ? ['Dano ' + (/Magic$/.test(ae[0]) ? 'mágico' : 'físico') + ' de todas as propriedades +' + f.s[ae[0]] + '%'] : ks.map(function (k) { return lblKey(k) + ' ' + (f.s[k] > 0 ? '+' : '') + f.s[k]; })).join(', ');
        c.appendChild(fxLine(f, txt));
      });
    }
    return c;
  }
  function trimLines(e) {
    var rar = Y.bonus.rarities[e.rar]; e.lines = (e.lines || []).slice(0, rar.max);
    var d = 0; e.lines.forEach(function (L) { if (L.d) { d++; if (d > rar.dim) L.d = 0; } });
    if (rar.max === 0) e.lines = [];
  }
  function clampLines(e) { (e.lines || []).forEach(function (L) { if (!L.t) return; var r = E.lineRange(L.t, e.rar, e.tier); if (r) L.v = Math.max(r[0], Math.min(r[1], L.v || r[1])); }); }
  // pool do item no jogo: alguns bônus só saem em certas peças (ex.: Pós-conjuração só no elmo do meio, armadura e acessório)
  function slotGrp(sl) { return sl === 'accL' || sl === 'accR' ? 'acc' : sl; }
  function inPool(tid, sl, itemId) {
    var t = E.BT[tid], it = Y.itemById[itemId];
    if (t && it && it.affixPool === 'caster' && t.f === 'p') return false;
    return !t || !t.slots || t.slots.indexOf(slotGrp(sl)) >= 0;
  }
  function offPoolText(t) {
    if (t.id === 'afterCast') return 'Não sai no drop desta peça. No drop e no Reroll Dimensional, a pós-conjuração está limitada a elmo do meio, armadura e acessório. No Planner, o bônus serve apenas para simular.';
    return 'Não sai no drop desta peça. Confira se há um método de transferência, Reroll ou Encantador Dimensional aplicável; a Pedra Dimensional não garante que a peça aceite este bônus.';
  }
  function bonusSourceTip(t, i) {
    var id = 'bonus-source-' + i;
    var tip = h('span', {class:'offnote', id:id, role:'tooltip'}, [offPoolText(t)]);
    var button = h('button', {type:'button', class:'offsource-btn', 'aria-describedby':id, 'aria-expanded':'false',
      on:{ click:function () { var on = this.getAttribute('aria-expanded') === 'true'; this.setAttribute('aria-expanded', String(!on)); },
        keydown:function (ev) { if (ev.key === 'Escape') { this.setAttribute('aria-expanded','false'); this.blur(); } } }}, ['Fora do drop ⓘ']);
    return h('div', {class:'offsource'}, [button, tip]);
  }
  function typesForSlot(sl) { return Y.bonus.types; }
  function paramOpts(t) {
    if (t.param === 'nb') return [['Normal', 'Normal'], ['Chefe', 'Chefe']];
    if (t.param === 'race') return Y.bonus.races.map(function (x) { return [x, x]; });
    if (t.param === 'ele') return Y.bonus.eles.map(function (x) { return [x, x]; });
    if (t.param === 'attr') return E.ST.map(function (x) { return [x, STN[x]]; });
    return null;
  }
  function lineEditor(e, L, i, sl) {
    var t = L.t ? E.BT[L.t] : null;
    var ts = h('select', { on: { change: function (ev) { L.t = ev.target.value; L.p = ''; var tt = E.BT[L.t]; if (tt) { var po = paramOpts(tt); if (po) L.p = po[0][0]; var r = E.lineRange(L.t, e.rar, e.tier); L.v = r ? r[1] : 0; } else L.v = 0; refresh(true); } } });
    ts.appendChild(h('option', { value: '' }, ['— linha vazia —']));
    ['p', 'm', 'n'].forEach(function (f) {
      var og = h('optgroup', { label: Y.bonus.families[f] });
      typesForSlot(sl).filter(function (x) { return x.f === f && E.lineRange(x.id, e.rar, e.tier); }).forEach(function (x) {
        var ok = inPool(x.id, sl, e.id); og.appendChild(h('option', { value: x.id, selected: x.id === L.t, class: ok ? '' : 'offpool', title: ok ? null : offPoolText(x) }, [(x.id === 'afterCast' ? x.n.split(' (')[0] : x.n) + (ok ? '' : ' (fora do drop)')]));
      });
      ts.appendChild(og);
    });
    var off = t && !inPool(L.t, sl, e.id);
    if (off) { ts.classList.add('offpool'); ts.title = offPoolText(t); ts.setAttribute('aria-describedby', 'bonus-source-' + i); }
    var row = h('div', { class: 'line' + (off ? ' offline' : '') }, [ts]);
    var offNote = off ? bonusSourceTip(t, i) : null;
    var po = t ? paramOpts(t) : null;
    if (po) { var ps = h('select', { on: { change: function (ev) { L.p = ev.target.value; refresh(false); } } }); po.forEach(function (o) { ps.appendChild(h('option', { value: o[0], selected: o[0] === L.p }, [o[1]])); }); row.appendChild(ps); } else row.appendChild(h('span'));
    if (t) {
      var r = E.lineRange(L.t, e.rar, e.tier);
      var vi = h('input', { type: 'number', min: r[0], max: r[1], value: L.v, on: { change: function (ev) { L.v = Math.max(r[0], Math.min(r[1], +ev.target.value || r[0])); ev.target.value = L.v; refresh(false); } } });
      row.appendChild(vi);
      row.appendChild(h('button', { title: 'Valor máximo', on: { click: function () { L.v = r[1]; vi.value = r[1]; refresh(false); } } }, ['máx ' + r[1] + (t.pct ? '%' : '')]));
      var dimCount = (e.lines || []).filter(function (x) { return x.d; }).length, rar = Y.bonus.rarities[e.rar];
      row.appendChild(h('label', { class: 'inl', title: 'Linha dimensional (reroll dimensional)' }, [h('input', { type: 'checkbox', checked: !!L.d, disabled: !L.d && dimCount >= rar.dim, on: { change: function (ev) { L.d = ev.target.checked ? 1 : 0; refresh(true); } } }), 'dim.']));
    }
    var pri = t ? prioRow(L) : null;
    if (pri) row.classList.add(L.pr === 'i' ? 'pri-i' : L.pr === 's' ? 'pri-s' : 'pri-0');
    return pri || offNote ? h('div', { class: 'lwrap' }, [row, pri, offNote]) : row;
  }
  // ----- prioridade de cada linha e metas da build (ex.: 90% de resistência a Neutro somando várias peças) -----
  function lineKey(t, p) { return t + '|' + (p || ''); }
  function goalName(g) { var t = E.BT[g.t], po = t && paramOpts(t), pl = po && (po.filter(function (o) { return o[0] === g.p; })[0] || [])[1]; return (t ? t.n : g.t) + (pl ? ' · ' + pl : ''); }
  function goalUnit(g) { var t = E.BT[g.t]; return t && t.pct ? '%' : ''; }
  function goalFor(L) { return (b.goals || []).filter(function (g) { return g.t === L.t && (g.p || '') === (L.p || ''); })[0] || null; }
  // soma das linhas iguais (mesmo bônus e mesmo parâmetro) em todas as peças equipadas
  function goalSum(g) {
    var tot = 0, by = [];
    Object.keys(b.eq).forEach(function (sl) {
      var e = b.eq[sl]; if (!e || !Y.itemById[e.id]) return;
      (e.lines || []).forEach(function (L) { if (L.t === g.t && (L.p || '') === (g.p || '') && L.v) { tot += L.v; by.push({ sl: sl, v: L.v, pr: L.pr, it: Y.itemById[e.id] }); } });
    });
    return { tot: tot, by: by };
  }
  function newGoal(L) {
    var t = E.BT[L.t], def = /resist/i.test(t.n) ? 90 : (E.lineRange(L.t, 4, 4) || [0, 10])[1] * 3;
    var v = prompt('Meta da build para "' + goalName({ t: L.t, p: L.p }) + '" (soma de todas as peças):', def);
    if (v === null) return null;
    var g = { id: 'g' + Date.now().toString(36), t: L.t, p: L.p || '', v: Math.max(1, +String(v).replace(',', '.') || def) };
    b.goals.push(g); return g;
  }
  function prioRow(L) {
    var g = L.pr === 's' ? goalFor(L) : null;
    var sel = h('select', { class: 'prisel', title: 'Prioridade desta linha na peça', on: { change: function (ev) {
      var v = ev.target.value;
      if (v === 's' && !goalFor(L) && !newGoal(L)) { ev.target.value = L.pr || ''; return; }
      if (v) L.pr = v; else delete L.pr;
      refresh(true); } } }, [h('option', { value: '' }, ['Sem prioridade']), h('option', { value: 'i', selected: L.pr === 'i' }, ['Ideal nesta peça']), h('option', { value: 's', selected: L.pr === 's' }, ['Somar em várias peças'])]);
    var kids = [h('small', { class: 'mut' }, ['Prioridade']), sel];
    if (g) {
      var sm = goalSum(g), pc = Math.min(100, sm.tot / g.v * 100);
      kids.push(h('span', { class: 'gchip' + (sm.tot >= g.v ? ' done' : '') }, ['Meta: ' + fmt(sm.tot, 1) + ' / ' + fmt(g.v, 1) + goalUnit(g), h('i', { style: 'width:' + pc + '%' })]));
    }
    return h('div', { class: 'prirow' }, kids);
  }
  function goalsCard() {
    var c = h('div', { class: 'card goals' }, [h('div', { class: 'ch' }, [h('h3', null, ['Metas da build']), h('span', { class: 'grow' }), h('small', { class: 'mut' }, ['soma das linhas iguais em todas as peças'])])]);
    if (!b.goals.length) c.appendChild(h('div', { class: 'tip' }, ['Nenhuma meta. Numa linha de bônus aleatório, escolha a prioridade "Somar em várias peças" para criar uma meta (ex.: 90% de resistência a Neutro), ou adicione abaixo.']));
    b.goals.forEach(function (g, gi) {
      var sm = goalSum(g), pc = Math.min(100, sm.tot / g.v * 100), u = goalUnit(g), done = sm.tot >= g.v;
      var vin = h('input', { type: 'number', class: 'num', value: g.v, min: 1, on: { change: function (ev) { g.v = Math.max(1, +ev.target.value || g.v); refresh(true); } } });
      c.appendChild(h('div', { class: 'goal' + (done ? ' done' : '') }, [
        h('div', { class: 'gh' }, [h('b', null, [goalName(g)]), h('span', { class: 'grow' }), h('span', { class: done ? 'ok' : 'warn' }, [fmt(sm.tot, 1) + u + ' de ']), vin, h('span', null, [u]),
          h('button', { class: 'sm ghost', title: 'Apagar a meta', on: { click: function () { b.goals.splice(gi, 1); Object.keys(b.eq).forEach(function (sl) { var e = b.eq[sl]; (e && e.lines || []).forEach(function (L) { if (L.pr === 's' && L.t === g.t && (L.p || '') === (g.p || '')) delete L.pr; }); }); refresh(true); } } }, ['×'])]),
        h('div', { class: 'gbar' }, [h('i', { style: 'width:' + pc + '%' })]),
        h('div', { class: 'gby' }, sm.by.length ? sm.by.map(function (x) { return h('span', { class: 'chip' + (x.pr === 's' ? ' ok' : x.pr === 'i' ? ' warn' : ''), title: x.it.n + (x.pr === 's' ? ' · marcada para somar' : x.pr === 'i' ? ' · ideal nesta peça' : '') }, [slotName(x.sl) + ' +' + fmt(x.v, 1) + u]); }).concat(done ? [] : [h('small', { class: 'mut' }, ['faltam ' + fmt(g.v - sm.tot, 1) + u])]) : [h('small', { class: 'mut' }, ['Nenhuma peça tem esta linha ainda.'])])]));
    });
    // adicionar meta à mão
    var ts = h('select'), ps = h('select'), vs = h('input', { type: 'number', class: 'num', value: 90, min: 1 });
    ts.appendChild(h('option', { value: '' }, ['Bônus…']));
    Y.bonus.types.forEach(function (x) { ts.appendChild(h('option', { value: x.id }, [x.n])); });
    function fillP() { ps.innerHTML = ''; var t = E.BT[ts.value], po = t && paramOpts(t); ps.style.display = po ? '' : 'none'; (po || []).forEach(function (o) { ps.appendChild(h('option', { value: o[0] }, [o[1]])); }); }
    ts.addEventListener('change', fillP); fillP();
    c.appendChild(h('div', { class: 'row gadd' }, [h('small', { class: 'mut' }, ['Nova meta:']), ts, ps, vs, h('button', { class: 'sm', on: { click: function () {
      if (!ts.value) { toast('Escolha o bônus da meta'); return; }
      var p = ps.style.display === 'none' ? '' : ps.value;
      if (b.goals.some(function (g) { return g.t === ts.value && (g.p || '') === p; })) { toast('Essa meta já existe'); return; }
      b.goals.push({ id: 'g' + Date.now().toString(36), t: ts.value, p: p, v: Math.max(1, +vs.value || 1) }); refresh(true); } } }, ['Adicionar'])]));
    return c;
  }
  function extraEditor() {
    var c = h('div', { class: 'card' }, [h('h3', null, ['Bônus personalizados'])]);
    c.appendChild(h('div', { class: 'tip' }, ['Para efeitos que o planner não reconheceu (ex.: ATQ +50, atkPct 10, dmgBoss:Phys 15, patk 5). Use as chaves internas.']));
    var keys = ['atk', 'matk', 'atkPct', 'matkPct', 'def', 'mdef', 'hp', 'sp', 'hit', 'flee', 'crit', 'critPct', 'critDmg', 'aspd', 'aspdPct', 'dmgPhys', 'dmgMagic', 'dmgBoth', 'dmgBoss:Phys', 'dmgBoss:Magic', 'dmgNormal:Phys', 'dmgNormal:Magic', 'patk', 'smatk', 'res', 'mres', 'crate', 'ignDef:all', 'ignMdef:all', 'castVar', 'str', 'agi', 'vit', 'int', 'dex', 'luk'];
    (b.extra || []).forEach(function (x, i) {
      var dl = h('input', { list: 'kdl', value: x.k, placeholder: 'chave', on: { change: function (ev) { x.k = ev.target.value; refresh(false); } } });
      c.appendChild(h('div', { class: 'row' }, [dl, h('input', { type: 'number', class: 'num', value: x.v, on: { change: function (ev) { x.v = +ev.target.value || 0; refresh(false); } } }),
        h('button', { on: { click: function () { b.extra.splice(i, 1); refresh(true); } } }, ['×'])]));
    });
    var dl2 = h('datalist', { id: 'kdl' }); keys.forEach(function (k) { dl2.appendChild(h('option', { value: k })); });
    c.appendChild(dl2);
    c.appendChild(h('button', { on: { click: function () { b.extra.push({ k: '', v: 0 }); refresh(true); } } }, ['+ Adicionar bônus']));
    return c;
  }

  // ---------- aba Habilidades (árvore no estilo ALT+S) ----------
  var skTab = 0, TYN = { p: 'Passiva', s: 'Ativa (em si)', u: 'Suporte', a: 'Ataque', g: 'Em área (chão)' };
  function tLv(ae) { return b.tree[ae] || 0; }
  function tabsOf() { return Y.trees[b.cls] || []; }
  function tabUsed(tb) { var u = 0; tb.sk.forEach(function (s) { if (!s[5]) u += tLv(s[0]); }); return u; }
  function inClass(ae) { return tabsOf().some(function (tb) { return tb.sk.some(function (s) { return s[0] === ae; }); }); }
  function reqOk(s) { return s[2].every(function (r) { return !inClass(r[0]) || tLv(r[0]) >= r[1]; }); }
  // pontos livres para a aba ti: como no jogo, os pontos de uma classe podem ir para as abas dela ou das classes anteriores
  // (ex.: depois dos 49 da 1ª classe, os pontos da 2ª ainda podem subir habilidades da 1ª)
  function tabLeft(ti) {
    var T = tabsOf(), best = Infinity, P = 0, U = 0;
    for (var k = T.length - 1; k >= 0; k--) { P += T[k].pts; U += tabUsed(T[k]); if (k <= ti) best = Math.min(best, P - U); }
    return Math.max(0, best === Infinity ? 0 : best);
  }
  function gateOk(ti) { var T = tabsOf(); for (var i = 0; i < ti; i++) if (tabUsed(T[i]) < T[i].pts) return false; return true; }
  function syncSim(ae) { var id = AKS[ae]; if (!id || !Y.skills[id]) return; var lv = tLv(ae), s = Y.skills[id]; if (s.k === 'b') b.buffs[id] = Math.min(s.max, lv); else if (lv) b.skills[id] = Math.min(s.max, lv); }
  function cascade() {
    var ch = true;
    while (ch) { ch = false; tabsOf().forEach(function (tb) { tb.sk.forEach(function (s) { if (tLv(s[0]) && !reqOk(s)) { delete b.tree[s[0]]; syncSim(s[0]); ch = true; } }); }); }
  }
  // como na janela do jogo, só que o que falta (pré-requisito, pontos, aba anterior) é avisado e nunca impede
  function canUp(s, ti) { return tLv(s[0]) < s[1]; }
  function tabLeftRaw(ti) { var T = tabsOf(), best = Infinity, P = 0, U = 0; for (var k = T.length - 1; k >= 0; k--) { P += T[k].pts; U += tabUsed(T[k]); if (k <= ti) best = Math.min(best, P - U); } return best === Infinity ? 0 : best; }
  function skMissing(s, ti) {
    var out = [];
    s[2].forEach(function (r) { if (inClass(r[0]) && tLv(r[0]) < r[1]) out.push(skLabel(r[0]) + ' ' + r[1]); });
    if (!gateOk(ti)) out.push('pontos da aba anterior');
    return out;
  }
  // sobe a habilidade; se faltar pré-requisito, preenche a cadeia inteira antes (como no jogo ao clicar numa avançada)
  function skUp(s, ti, n, fill) {
    var auto = null;
    if (fill && !reqOk(s) && tLv(s[0]) < s[1]) {
      var before = Object.assign({}, b.tree);
      s[2].forEach(function (r) { if (inClass(r[0]) && tLv(r[0]) < r[1]) learn(r[0], r[1]); });
      var changed = Object.keys(b.tree).filter(function (k) { return (b.tree[k] || 0) !== (before[k] || 0); });
      if (!reqOk(s)) { b.tree = before; changed.forEach(syncSim); toast('Pontos insuficientes para os pré-requisitos de ' + skLabel(s[0])); return -1; }
      auto = changed;
    }
    var k = 0; while (k < (n || 1) && canUp(s, ti)) { b.tree[s[0]] = tLv(s[0]) + 1; k++; }
    if (k || auto) { syncSim(s[0]); refresh(true); }
    if (auto && auto.length) toast('Pré-requisitos preenchidos: ' + auto.map(function (a) { return skLabel(a) + ' ' + tLv(a); }).join(', '));
    return k || (auto ? 1 : 0);
  }
  function skDown(s, n) { var lv = Math.max(0, tLv(s[0]) - (n || 1)); if (lv) b.tree[s[0]] = lv; else delete b.tree[s[0]]; syncSim(s[0]); refresh(true); }
  // Redefinir / Confirmar: a árvore confirmada fica guardada; Redefinir volta para ela
  var skBase = null;
  function skBaseKey() { return b.cls + ':' + b.stp; }
  function skBaseSync() { if (!skBase || skBase.k !== skBaseKey()) skBase = { k: skBaseKey(), t: JSON.stringify(b.tree) }; }
  function skPending() { var a = JSON.parse(skBase.t), n = 0, ks = {}; Object.keys(a).concat(Object.keys(b.tree)).forEach(function (k) { ks[k] = 1; }); Object.keys(ks).forEach(function (k) { if ((a[k] || 0) !== (b.tree[k] || 0)) n++; }); return n; }
  // aprende uma habilidade levando junto os pré-requisitos (usado pelo guia)
  function learn(ae, lv, seen) {
    seen = seen || {}; if (seen[ae]) return; seen[ae] = 1;
    var T = tabsOf();
    for (var ti = 0; ti < T.length; ti++) {
      var s = T[ti].sk.filter(function (x) { return x[0] === ae; })[0]; if (!s) continue;
      s[2].forEach(function (r) { if (inClass(r[0]) && tLv(r[0]) < r[1]) learn(r[0], r[1], seen); });
      var tb = T[ti];
      while (tLv(ae) < Math.min(lv, s[1]) && (s[5] || tabLeft(ti) > 0)) b.tree[ae] = tLv(ae) + 1;
      syncSim(ae); return;
    }
  }
  function applyOrderToTree(ord) {
    b.tree = {};
    (ord || []).forEach(function (o) { learn(o[0], o[1]); });
    refresh(true); toast('Árvore montada a partir da ordem do guia'); goTab('skills');
  }
  function skTipNode(s, ti) {
    var lv = tLv(s[0]);
    var reqs = s[2].filter(function (r) { return inClass(r[0]); });
    var deps = []; tabsOf().forEach(function (tb) { tb.sk.forEach(function (o) { o[2].forEach(function (r) { if (r[0] === s[0]) deps.push(skLabel(o[0]) + ' (pede ' + r[1] + ')'); }); }); });
    return skTipFull(s[0], lv, s[1], [
      reqs.length ? h('div', { class: 'treq' }, ['Requer: '].concat(reqs.map(function (r) { var ok = tLv(r[0]) >= r[1]; return h('span', { class: ok ? 'ok' : 'bad' }, [(ok ? '✓ ' : '✗ ') + skLabel(r[0]) + ' ' + r[1]]); }))) : null,
      deps.length ? h('div', { class: 'tip' }, ['Libera: ' + deps.join(', ')]) : null,
      !gateOk(ti) ? h('div', { class: 'warn tip' }, ['Aviso: no jogo, os pontos da aba anterior precisam ser gastos antes (troca de classe).']) : null,
      s[5] ? h('div', { class: 'tip ok' }, ['Não gasta pontos (habilidade de quest ou concedida).']) : null,
      h('div', { class: 'tip', style: 'opacity:.7' }, ['Clique: +1 · Botão direito: −1 · Shift+clique: máximo' + (reqs.some(function (r) { return tLv(r[0]) < r[1]; }) ? ' · Ctrl+clique: preenche os pré-requisitos' : '')])]);
  }
  // linhas de pré-requisito desenhadas sobre a grade
  function drawLinks(wrap, grid, tb, cells) {
    var NS = 'http://www.w3.org/2000/svg', old = wrap.querySelector('svg.sklinks'); if (old) old.remove();
    if (!grid.offsetWidth) return;
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'sklinks');
    svg.setAttribute('width', grid.offsetWidth); svg.setAttribute('height', grid.offsetHeight);
    svg.style.left = grid.offsetLeft + 'px'; svg.style.top = grid.offsetTop + 'px';
    tb.sk.forEach(function (s) {
      s[2].forEach(function (r) {
        var a = cells[r[0]], z = cells[s[0]]; if (!a || !z) return;
        var ab = a.querySelector('.skib'), zb = z.querySelector('.skib');
        var x1 = a.offsetLeft + ab.offsetLeft + ab.offsetWidth / 2, y1 = a.offsetTop + ab.offsetTop + ab.offsetHeight;
        var x2 = z.offsetLeft + zb.offsetLeft + zb.offsetWidth / 2, y2 = z.offsetTop + zb.offsetTop;
        var d;
        if (Math.abs(y2 - y1) < 8) { y1 = a.offsetTop + ab.offsetTop + ab.offsetHeight / 2; y2 = y1; x1 += (x2 > x1 ? 1 : -1) * ab.offsetWidth / 2; x2 -= (x2 > x1 ? 1 : -1) * zb.offsetWidth / 2; d = 'M' + x1 + ' ' + y1 + 'H' + x2; }
        else if (y2 < y1) { y1 = a.offsetTop + ab.offsetTop; y2 = z.offsetTop + z.offsetHeight; var my = y2 + 5; d = 'M' + x1 + ' ' + y1 + 'V' + my + 'H' + x2 + 'V' + y2; }
        else { y1 = a.offsetTop + a.offsetHeight; var my2 = z.offsetTop - 5; d = 'M' + x1 + ' ' + y1 + 'V' + my2 + 'H' + x2 + 'V' + y2; }
        var ok = tLv(r[0]) >= r[1], lit = tLv(r[0]) > 0 && tLv(s[0]) > 0, miss = tLv(s[0]) > 0 && !ok;
        var p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', 'lk' + (miss ? ' miss' : lit ? ' ok' : tLv(r[0]) ? ' part' : ''));
        p.setAttribute('data-a', r[0]); p.setAttribute('data-z', s[0]); svg.appendChild(p);
        var tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', x2 + 4); tx.setAttribute('y', y2 - 3); tx.setAttribute('class', 'lkn' + (ok ? ' ok' : '')); tx.textContent = r[1]; svg.appendChild(tx);
      });
    });
    wrap.insertBefore(svg, wrap.firstChild);
  }
  function tabExtra(win) {
    var G = grantedSkills();
    var box = h('div', { class: 'skextra' });
    if (!G.length) box.appendChild(h('div', { class: 'mut', style: 'padding:14px' }, ['Nenhuma habilidade extra. Elas aparecem aqui quando um equipamento, carta, consumível (pergaminho) ou a Ascensão da Árvore do Caos concede uma habilidade. Você também pode adicionar à mão abaixo.']));
    var KN = { item: 'Equipamento/carta', caos: 'Árvore do Caos', cons: 'Consumível', manual: 'Manual' };
    G.forEach(function (g) {
      var id = AKS[g.ae], ss = id && Y.skills[id];
      var row = h('div', { class: 'skx' + (g.on ? '' : ' off') }, [skillIcon(g.ae, 'sico lg'),
        h('span', { class: 'grow' }, [h('b', null, [skLabel(g.ae) + ' · Nv ' + g.lv]), h('small', null, [KN[g.kind] + ': ' + g.src + (g.on ? '' : ' · condição não atendida')])]),
        ss ? h('span', { class: 'chip ok' }, [ss.k === 'b' ? 'buff no cálculo' : 'no simulador']) : h('span', { class: 'chip' }, ['só referência']),
        g.kind === 'manual' ? h('button', { class: 'sm ghost', on: { click: function () { delete b.xsk[g.ae]; refresh(true); } } }, ['×']) : null]);
      tipOn(row, function () { return skTipFull(g.ae, g.lv, null, [g.txt ? h('div', { class: 'tip' }, ['Fonte: “' + g.txt + '”']) : null]); });
      box.appendChild(row);
    });
    var dl = h('datalist', { id: 'skall' }); Object.keys(Y.sk2 || {}).forEach(function (a) { dl.appendChild(h('option', { value: Y.sk2[a].n })); });
    var inp = h('input', { list: 'skall', placeholder: 'Nome da habilidade…', style: 'flex:1;min-width:200px' }), lvI = h('input', { type: 'number', class: 'num', min: 1, max: 10, value: 1, style: 'width:60px' });
    box.appendChild(h('div', { class: 'row', style: 'padding:10px 4px 0' }, [h('b', null, ['Adicionar à mão: ']), inp, 'Nv', lvI, dl,
      h('button', { class: 'sm', on: { click: function () { var ae = SKN[nrm(inp.value)]; if (!ae) { toast('Habilidade não encontrada'); return; } b.xsk[ae] = Math.max(1, +lvI.value || 1); refresh(true); } } }, ['Adicionar'])]));
    win.appendChild(box);
  }
  function tabSkills(t) {
    t.appendChild(stageBar());
    var T = tabsOf(); if (skTab > T.length) skTab = 0;
    var win = h('div', { class: 'rowin skwin', style: '--lc:' + Y.lineColor(b.cls) });
    var totUsed = 0, totPts = 0; T.forEach(function (tb) { totUsed += tabUsed(tb); totPts += tb.pts; });
    win.appendChild(h('div', { class: 'rotitle' }, [h('span', null, ['Habilidades']), h('small', null, ['ALT+S']), h('span', { class: 'grow' }), h('small', null, ['Total ' + totUsed + ' / ' + totPts + ' pontos'])]));
    var tabsEl = h('div', { class: 'sktabs' });
    T.forEach(function (tb, i) {
      var u = tabUsed(tb);
      tabsEl.appendChild(h('button', { class: (i === skTab ? 'on' : '') + (u >= tb.pts ? ' full' : ''), on: { click: function () { skTab = i; drawTab(); } } }, [h('span', null, [tb.n]), h('small', null, [u + '/' + tb.pts])]));
    });
    var nx = grantedSkills().length;
    tabsEl.appendChild(h('button', { class: 'xtab' + (skTab === T.length ? ' on' : ''), on: { click: function () { skTab = T.length; drawTab(); } } }, [h('span', null, ['Extra']), h('small', null, [nx ? nx + ' concedida(s)' : 'itens'])]));
    win.appendChild(tabsEl);
    if (skTab === T.length) { tabExtra(win); t.appendChild(win); tabSkillsSim(t); return; }
    if (!T.length) { win.appendChild(h('div', { class: 'mut', style: 'padding:16px' }, ['Árvore indisponível para esta classe.'])); t.appendChild(win); return; }
    skBaseSync();
    var tb = T[skTab], used = tabUsed(tb), left = tabLeftRaw(skTab), gate = gateOk(skTab);
    var rows = 1; tb.sk.forEach(function (s) { rows = Math.max(rows, s[4] + 1); });
    var grid = h('div', { class: 'skgrid', style: 'grid-template-rows:repeat(' + rows + ',auto)' });
    var cells = {};
    tb.sk.forEach(function (s) {
      var lv = tLv(s[0]), ok = reqOk(s) && gate, d = Y.sk2[s[0]] || { n: s[0] }, miss = lv ? skMissing(s, skTab) : [];
      var cls = 'skc' + (lv ? ' got' : '') + (lv >= s[1] ? ' max' : '') + (!ok && !lv ? ' lock' : '') + (s[5] ? ' free' : '') + (miss.length ? ' miss' : '');
      var ib = h('button', { class: 'skib', on: { click: function (e) { if (skUp(s, skTab, e.shiftKey ? 99 : 1, e.ctrlKey || e.metaKey) === 0) toast('Nível máximo'); },
        contextmenu: function (e) { e.preventDefault(); if (lv) skDown(s, e.shiftKey ? 99 : 1); } } }, [skillIcon(s[0])]);
      var cell = h('div', { class: cls, 'data-ae': s[0], style: 'grid-column:' + (s[3] + 1) + ';grid-row:' + (s[4] + 1) }, [ib,
        h('div', { class: 'skn' }, [d.n]),
        h('div', { class: 'skl' }, [h('button', { class: 'mi', disabled: !lv, on: { click: function () { skDown(s, 1); } } }, ['−']), h('span', null, [lv + '/' + s[1]]),
          h('button', { class: 'pl', disabled: lv >= s[1], title: !ok && lv < s[1] ? 'Falta: ' + skMissing(s, skTab).join(', ') + ' (só aviso)' : '', on: { click: function (e) { skUp(s, skTab, e.shiftKey ? 99 : 1, e.ctrlKey || e.metaKey); } } }, ['+'])]),
        miss.length ? h('span', { class: 'mbadge', title: 'Falta: ' + miss.join(', ') + '. No jogo isso impediria; aqui é só um aviso.' }, ['!']) : null,
        s[6] ? h('span', { class: 'ybadge', title: 'Customização do YggIdle' }, ['Y']) : null,
        (d.nt || []).length && !s[6] ? h('span', { class: 'nbadge', title: 'Alterada no YggIdle' }, ['✎']) : null]);
      cell.addEventListener('mouseenter', function (e) {
        showTip(e, skTipNode(s, skTab));
        s[2].forEach(function (r) { if (cells[r[0]]) cells[r[0]].classList.add('isreq'); });
        tb.sk.forEach(function (o) { if (o[2].some(function (r) { return r[0] === s[0]; }) && cells[o[0]]) cells[o[0]].classList.add('isdep'); });
        gw.querySelectorAll('path.lk').forEach(function (p) { if (p.getAttribute('data-z') === s[0] || p.getAttribute('data-a') === s[0]) p.classList.add('hi'); });
      });
      cell.addEventListener('mousemove', moveTip);
      cell.addEventListener('mouseleave', function () { hideTip(); Object.keys(cells).forEach(function (k) { cells[k].classList.remove('isreq', 'isdep'); }); gw.querySelectorAll('path.lk.hi').forEach(function (p) { p.classList.remove('hi'); }); });
      cells[s[0]] = cell; grid.appendChild(cell);
    });
    var gw = h('div', { class: 'skgw' }, [grid]);
    win.appendChild(gw);
    requestAnimationFrame(function () { drawLinks(gw, grid, tb, cells); });
    if (!window._skRz) { window._skRz = 1; window.addEventListener('resize', function () { if (tab === 'skills') drawTab(); }); }
    var pend = skPending(), nMiss = 0; T.forEach(function (tb2, ti2) { tb2.sk.forEach(function (s2) { if (tLv(s2[0]) && skMissing(s2, ti2).length) nMiss++; }); });
    win.appendChild(h('div', { class: 'skfoot' }, [
      h('span', { class: 'skpts' + (left > 0 ? '' : left < 0 ? ' neg' : ' zero') }, ['Pontos disponíveis: ', h('b', null, [String(left)])]),
      left < 0 ? h('span', { class: 'chip bad' }, [(-left) + ' ponto(s) a mais do que o jogo dá (só aviso)']) : null,
      used > tb.pts ? h('span', { class: 'chip' }, [(used - tb.pts) + ' ponto(s) vindos das classes seguintes']) : null,
      !gate ? h('span', { class: 'chip warn' }, ['Aviso: a aba anterior (' + T.slice(0, skTab).map(function (x) { return x.n; }).join(', ') + ') ainda tem pontos']) : null,
      nMiss ? h('span', { class: 'chip warn' }, [nMiss + ' habilidade(s) com pré-requisito faltando']) : null,
      b.stp != null && b.steps[b.stp] ? (function () { var jb = jobOf(b.steps[b.stp]), bd = skBudget(b.tree, jb); return h('span', { class: 'chip ' + (bd.ok ? 'ok' : 'bad'), title: 'Nível de classe do step ativo: sobe sozinho quando você distribui mais pontos; ajuste no ✎ do step' }, ['Step ' + (b.stp + 1) + ': ' + jobName(jb) + ' · ' + bd.u + '/' + bd.av + ' pontos']); })() : null,
      h('span', { class: 'grow' }),
      h('span', { class: 'legend' }, [h('i', { class: 'lg y' }, ['Y']), 'habilidade do YggIdle ', h('i', { class: 'lg n' }, ['✎']), 'alterada ', h('i', { class: 'lg f' }), 'não gasta pontos']),
      h('button', { class: 'sm ghost', on: { click: function () { tb.sk.forEach(function (s) { delete b.tree[s[0]]; }); cascade(); refresh(true); } } }, ['Zerar aba']),
      h('button', { class: 'sm ghost', on: { click: function () { if (confirm('Zerar todas as habilidades?')) { b.tree = {}; refresh(true); } } } }, ['Zerar tudo'])]));
    win.appendChild(h('div', { class: 'skconf' }, [pend ? h('small', { class: 'warn' }, [pend + ' habilidade(s) mudada(s) desde a última confirmação']) : h('small', { class: 'mut' }, ['Tudo confirmado']), h('span', { class: 'grow' }),
      h('button', { class: 'sm', disabled: !pend, title: 'Volta para a árvore confirmada', on: { click: function () { var old = b.tree; b.tree = JSON.parse(skBase.t); Object.keys(old).concat(Object.keys(b.tree)).forEach(syncSim); refresh(true); } } }, ['Redefinir']),
      h('button', { class: 'sm pri', disabled: !pend, title: 'Guarda a árvore atual como confirmada', on: { click: function () { skBase = { k: skBaseKey(), t: JSON.stringify(b.tree) }; toast('Habilidades confirmadas'); drawTab(); } } }, ['Confirmar'])]));
    t.appendChild(win);
    t.appendChild(h('div', { class: 'tip', style: 'margin:-6px 0 14px' }, ['Árvore com os pré-requisitos e as mudanças publicadas na wiki do YggIdle (1ª classe 49 pontos, 2ª classe 69). Depois de gastar os 49 da 1ª classe, os pontos da 2ª também podem ir para a 1ª, como no jogo. As linhas acendem quando as duas habilidades têm nível; o número é o nível exigido. O que falta para uma habilidade (pré-requisito, pontos ou a aba anterior) aparece como aviso (!), mas nunca impede.']));
    tabSkillsSim(t);
  }
  function tabSkillsSim(t) {
    var sk = simSkills();
    var bf = sk.filter(function (s) { return s.k === 'b'; }), at = sk.filter(function (s) { return s.k !== 'b'; });
    var c = h('details', { class: 'card', open: true }, [h('summary', null, ['Buffs e passivas ativas no cálculo'])]);
    c.appendChild(h('div', { class: 'tip' }, ['Nível 0 = desligado. Aprender na árvore já liga aqui. Passe o mouse para ver o efeito de cada nível.']));
    if (!bf.length) c.appendChild(h('div', { class: 'mut' }, ['Nenhum buff cadastrado para esta classe.']));
    bf.forEach(function (s) {
      var fxs = (function () { var lv = b.buffs[s.id] || 0; if (!lv) return ''; var f = s.fx(lv); return Object.keys(f).map(function (k) { return lblKey(k) + ' ' + (f[k] > 0 ? '+' : '') + fmt(f[k], 1); }).join(' · '); })();
      var row = h('div', { class: 'row skrow' }, [SKA[s.id] ? skillIcon(SKA[s.id]) : h('span', { class: 'sico' }), h('span', { style: 'min-width:240px' }, [s.n]),
        h('input', { type: 'number', class: 'num', min: 0, max: s.max, value: b.buffs[s.id] || 0, on: { change: function (e) { b.buffs[s.id] = Math.max(0, Math.min(s.max, +e.target.value || 0)); refresh(true); } } }), h('span', { class: 'mut' }, ['/ ' + s.max]),
        fxs ? h('span', { class: 'chip ok' }, [fxs]) : null]);
      if (SKA[s.id]) tipOn(row, function () {
        var tb = h('table', { class: 'tlv' }, [h('tr', null, [h('th', null, ['Nv']), h('th', null, ['Efeito no planner'])])]);
        for (var i = 1; i <= s.max; i++) { var f = s.fx(i); tb.appendChild(h('tr', { class: i === (b.buffs[s.id] || 0) ? 'cur' : '' }, [h('td', null, [String(i)]), h('td', null, [Object.keys(f).map(function (k) { return lblKey(k) + ' ' + (f[k] > 0 ? '+' : '') + fmt(f[k], 1); }).join(' · ')])])); }
        return skTipFull(SKA[s.id], b.buffs[s.id] || 0, s.max, [tb]);
      });
      c.appendChild(row);
    });
    t.appendChild(c);
    var c2 = h('details', { class: 'card', open: true }, [h('summary', null, ['Habilidades de ataque no simulador'])]);
    c2.appendChild(h('div', { class: 'tip' }, ['Multiplicadores e tempos são estimativas. O nível usado na simulação segue a árvore, mas pode ser ajustado aqui.']));
    var tb = h('table', { class: 'tbl' }, [h('tr', null, [h('th', null, ['Habilidade']), h('th', null, ['Nível']), h('th', null, ['Tipo']), h('th', null, ['Ratio']), h('th', null, ['Golpes']), h('th', null, ['SP']), h('th', null, ['Ciclo (s)'])])]);
    at.forEach(function (s) {
      var lv = b.skills[s.id] != null ? b.skills[s.id] : s.max;
      var tm = D.timing(R, s, lv);
      var nm = h('span', { class: 'mcell' }, [SKA[s.id] ? skillIcon(SKA[s.id]) : null, s.n]);
      if (SKA[s.id]) skTip(nm, SKA[s.id], lv, s.max);
      tb.appendChild(h('tr', null, [h('td', null, [nm]),
        h('td', null, [h('input', { type: 'number', class: 'num', min: 1, max: s.max, value: lv, style: 'width:56px', on: { change: function (e) { b.skills[s.id] = Math.max(1, Math.min(s.max, +e.target.value || 1)); refresh(true); } } })]),
        h('td', null, [s.k === 'm' ? 'Mágica' : 'Física']), h('td', null, [fmt(D.ratioFull(R, s, lv)) + '%']), h('td', null, [D.hitsOf(s, lv, R)]), h('td', null, [D.costOf(s, lv)]), h('td', null, [fmt(tm.cycle, 2)])]));
    });
    c2.appendChild(tb); t.appendChild(c2);
  }

  // ---------- aba Simulação ----------
  function monLabel(m) { return m.n + ' (Nv ' + m.lv + ', ' + (m.cls === 2 ? 'MVP' : m.cls === 1 ? 'Miniboss' : 'Comum') + ')'; }
  function autoRot() {
    var L = rotLvs(), sk = simSkills().filter(function (s) { return s.k !== 'b' && L[s.id] > 0 && (!s.w || s.w.indexOf(R.wtype) >= 0); });
    var mon = Y.monById[b.sim.mon] || Y.monsters[0]; var n = b.sim.n;
    var sc = sk.map(function (s) {
      var lv = L[s.id];
      var st = D.skillDamage(R, b, s, lv, mon, b.sim), tm = D.timing(R, s, lv);
      var cyc = tm.cycle + tm.cd;
      return { s: s, lv: lv, dps: st.perCast * Math.min(D.areaOf(R, s, lv), n) / Math.max(0.2, cyc), spps: D.costOf(s, lv, R) / Math.max(0.2, cyc) };
    }).sort(function (a, c) { return c.dps - a.dps; });
    var rot = [], spBudget = (R.sp / 60) + (b.sim.spRegen || 0);
    sc.forEach(function (x) { if (rot.length < 4) rot.push({ id: x.s.id, lv: x.lv }); });
    b.sim.rot = rot;
  }
  function simStage(t, mon) {
    var S = b.sim, maps = (mon && mon.sp || []).filter(function (m) { return Y.maps[m]; });
    if (mon && (!S.map || maps.indexOf(S.map) < 0)) S.map = maps[0] || null;
    var z = D.zoneOf(b), zm = D.zoneMult(R, b, {}, false);
    var mapUrl = S.map ? 'url(' + ART + 'mapas/' + S.map + '.png)' : 'none';
    var basic = mon ? D.skillDamage(R, b, D.basicOf(R), 1, mon, S) : null;
    var zk = b.opt.zone2 || 'normal';
    var stage = h('div', { class: 'simstage z-' + zk, style: '--map:' + mapUrl + ';--lc:' + Y.lineColor(b.cls) }, [
      h('div', { class: 'sky' }), h('div', { class: 'hills' }), h('div', { class: 'ground' }), h('div', { class: 'fog' }), h('span', { class: 'motes' }),
      h('div', { class: 'sstop' }, [
        S.map ? mapImg(S.map, 'ssmini') : null,
        h('div', { class: 'ssmap' }, [h('b', null, [S.map ? (Y.maps[S.map] || [S.map])[0] : 'Sem mapa']), h('small', null, [S.map || 'nenhum mapa']), S.map ? costTag(S.map, true) : null]),
        h('span', { class: 'grow' }),
        h('span', { class: 'sszone' }, [z.n])]),
      h('div', { class: 'ssfig me' }, [h('span', { class: 'ped' }), spriteEl(b.cls, 'big'), h('div', { class: 'ssbar' }, [h('b', null, [Y.classById[b.cls].n + ' · Nv ' + b.lv]), h('i', { class: 'hp' }), h('i', { class: 'sp' }), h('small', null, ['HP ' + fmt(R.hp) + ' · SP ' + fmt(R.sp)])])]),
      h('div', { class: 'ssvs' }, [h('span', null, ['VS'])]),
      mon ? h('div', { class: 'ssfig foe' + (mon.cls === 2 ? ' mvp' : mon.cls === 1 ? ' mini' : '') }, [h('span', { class: 'ped' }),
        basic ? h('div', { class: 'ssdmg' }, [h('b', null, [fmt(basic.avg)]), h('small', null, ['golpe básico · ' + fmt(basic.min) + '–' + fmt(basic.max) + (basic.critCh ? ' · crít. ' + fmt(basic.critAvg) : '') + (basic.dual ? ' · direita ' + fmt(basic.right.avg) + ' (' + basic.right.pct + '%) + esquerda ' + fmt(basic.left.avg) + ' (' + basic.left.pct + '%)' : '')])]) : null,
        mobImg(mon.id, 'mimg big'), h('div', { class: 'ssbar' }, [h('b', null, [(mon.cls === 2 ? '★ ' : '') + mon.n + ' · Nv ' + mon.lv]), h('i', { class: 'hp m' }), h('small', null, ['HP ' + fmt(mon.hp) + ' · ' + mon.race + ' · ' + mon.size + ' · ' + mon.ele + ' ' + mon.el])])]) :
        h('div', { class: 'ssfig foe' }, [h('div', { class: 'ssempty' }, ['Escolha um monstro abaixo'])])]);
    var mapRow = maps.length > 1 ? h('div', { class: 'row' }, ['Mapa: '].concat(maps.map(function (m) { return h('button', { class: 'sm' + (S.map === m ? ' on' : ''), on: { click: function () { S.map = m; refresh(true); } } }, [(Y.maps[m] || [m])[0] + ' (' + m + ')']); }))) : null;
    var card = h('div', { class: 'card simtop' }, [h('div', { class: 'ch' }, [h('h3', null, ['Cenário']), h('span', { class: 'grow' }), zoneSel()]), stage, mapRow]);
    t.appendChild(card);
    // painel ALT+A
    var st = function (k, lab) { var bon = R[k] - (b.stats[k] || 1); return h('div', { class: 'aa' }, [h('span', null, [lab]), h('b', null, [String(b.stats[k] || 1)]), h('em', null, [bon ? '+' + bon : ''])]); };
    var sv = function (lab, v) { return h('div', { class: 'aa v' }, [h('span', null, [lab]), h('b', null, [v])]); };
    var crm = D.critMult(R, b);
    var win = h('div', { class: 'rowin altA', style: '--lc:' + Y.lineColor(b.cls) }, [h('div', { class: 'rotitle' }, [h('span', null, ['Status']), h('small', null, ['ALT+A']), h('span', { class: 'grow' }), h('small', { title: ptsUsedTxt() }, [(R.ptsUsedMax > R.ptsUsed ? 'até ' : '') + fmt(R.ptsTotal - R.ptsUsed) + ' pontos livres'])]),
      h('div', { class: 'aagrid' }, [
        h('div', { class: 'aacol' }, [st('str', 'FOR'), st('agi', 'AGI'), st('vit', 'VIT'), st('int', 'INT'), st('dex', 'DES'), st('luk', 'SOR')]),
        h('div', { class: 'aacol' }, [sv('ATQ', fmt(R.batk * 2) + ' + ' + fmt(R.wAtkBase + R.refAtk + R.equipAtk)), sv('ATQM', fmt(R.statusMatk) + ' + ' + fmt(R.matk - R.statusMatk)), sv('Precisão', fmt(R.hit)), sv('Crítico', fmt(R.critChance, 1)), sv('Dano crítico', fmt(crm, 2) + '×'), sv('Pós-conj.', fmt(-(R.afterCast || 0)) + '%')]),
        h('div', { class: 'aacol' }, [sv('DEF', fmt(R.def) + ' + ' + fmt(R.def2)), sv('DEFM', fmt(R.mdef) + ' + ' + fmt(R.mdef2)), sv('Esquiva', fmt(R.flee) + ' + ' + fmt(R.flee2 / 10, 0)), sv('ASPD', fmt(R.aspdEff) + ' (' + fmt(R.aps, 2) + '/s)'), sv('Conj. var.', fmt(R.castScale * Math.max(0, 1 + (R.B.castVar || 0) / 100) * 100) + '%'), sv('Peso', fmt(R.weight) + '/' + fmt(R.maxWeight))])]),
      b.opt.traits ? h('div', { class: 'aagrid t' }, [
        h('div', { class: 'aacol' }, [st('pow', 'POD'), st('sta', 'STA'), st('wis', 'SAB')]), h('div', { class: 'aacol' }, [st('spl', 'FEI'), st('con', 'CON'), st('crt', 'CRV')]),
        h('div', { class: 'aacol' }, [sv('P.ATQ', fmt(R.patk)), sv('S.ATQM', fmt(R.smatk)), sv('RES', fmt(R.res)), sv('MRES', fmt(R.mres)), sv('H.PLUS', fmt(R.hplus)), sv('C.RATE', fmt(R.crate))])]) :
        h('div', { class: 'tip', style: 'padding:6px 10px' }, ['Traços de 4ª classe desligados neste local (valem no Sombrio, Inferno e Abismo).']),
      h('div', { class: 'aafoot' }, [h('span', null, ['HP ', h('b', null, [fmt(R.hp)])]), h('span', null, ['SP ', h('b', null, [fmt(R.sp)])]), h('span', null, ['Dano passa ', h('b', null, [fmt(zm.mult * 100, 1) + '%'])]), h('span', null, ['Penetração ', h('b', null, [fmt(zm.pen, 1) + '%'])]), h('span', null, ['Defesa Crítica do alvo ', h('b', null, [fmt(D.critDef(R, b), 1)])])])]);
    // dano esperado
    var dm = h('div', { class: 'card' }, [h('h3', null, ['Dano esperado' + (mon ? ' contra ' + mon.n : '')])]);
    if (mon) {
      var BS = D.basicOf(R), AC = D.autoBasic(R, b, mon, S), bcyc = Math.max(0.2, R.adelay / 1000);
      var rows = [{ n: 'Ataque básico' + (BS.a > 1 ? ' (área, até ' + BS.a + ' alvos)' : ''), s: BS, lv: 1 }].concat(simSkills().filter(function (s) { return s.k !== 'b' && (!s.w || s.w.indexOf(R.wtype) >= 0); }).map(function (s) { return { n: s.n, s: s, lv: b.skills[s.id] != null ? b.skills[s.id] : s.max }; }));
      var tb = h('table', { class: 'tbl' }, [h('tr', null, ['Ataque', 'Nv', 'Por golpe', 'Crítico', 'Por uso', 'Ciclo', 'DPS', 'Usos p/ matar'].map(function (x) { return h('th', null, [x]); }))]);
      rows.forEach(function (r) {
        var x = D.skillDamage(R, b, r.s, r.lv, mon, S), tm = r.s.id === 'basic' ? { cycle: R.adelay / 1000, cd: 0 } : D.timing(R, r.s, r.lv), cyc = Math.max(0.2, tm.cycle + (tm.cd || 0));
        var nm = h('span', { class: 'mcell' }, [SKA[r.s.id] ? skillIcon(SKA[r.s.id]) : null, r.n]); if (SKA[r.s.id]) skTip(nm, SKA[r.s.id], r.lv, r.s.max);
        tb.appendChild(h('tr', null, [h('td', null, [nm]), h('td', null, [String(r.lv)]), h('td', null, [fmt(x.min) + '–' + fmt(x.max)]), h('td', null, [x.critCh ? fmt(x.critAvg) + ' (' + fmt(x.critCh * 100) + '%)' : '—']),
          h('td', null, [h('b', null, [fmt(x.perCast)])]), h('td', null, [fmt(cyc, 2) + ' s']), h('td', null, [fmt(x.perCast / cyc)]), h('td', null, [x.perCast > 0 ? fmt(Math.ceil(mon.hp / x.perCast)) : '∞'])]));
      });
      AC.forEach(function (x) {
        var st = x.st, pc = st.perCast * x.ch, trg = D.acTrigTxt(x), cyc = null;
        // ciclo do gatilho: ataque básico, ou a habilidade de origem quando é uma só
        if (x.on === 'basic') cyc = bcyc;
        else if (x.on === 'skill' && x.org.length === 1 && Y.skills[x.org[0]]) {
          var os = Y.skills[x.org[0]], olv = b.skills[os.id] != null ? b.skills[os.id] : os.max, otm = D.timing(R, os, olv);
          cyc = Math.max(0.2, otm.cycle + (otm.cd || 0));
          if (x.perHit) pc = st.perCast * (1 - Math.pow(1 - x.ch, D.skillDamage(R, b, os, olv, mon, S).hits || 1));
        }
        var nm = h('span', { class: 'mcell' }, [SKA[x.s.id] ? skillIcon(SKA[x.s.id]) : null, x.s.n + ' (automático, ' + fmt(x.ch * 100, 1) + '% ' + trg + ')']); if (SKA[x.s.id]) skTip(nm, SKA[x.s.id], x.lv, x.s.max);
        tb.appendChild(h('tr', { title: 'Autoconjuração: ' + x.src }, [h('td', null, [nm]), h('td', null, [String(x.lv)]), h('td', null, [fmt(st.min) + '–' + fmt(st.max)]), h('td', null, [st.critCh ? fmt(st.critAvg) + ' (' + fmt(st.critCh * 100) + '%)' : '—']),
          h('td', null, [h('b', null, [fmt(pc)]), h('small', { class: 'mut' }, [' ' + trg])]), h('td', null, [cyc ? fmt(cyc, 2) + ' s' : '—']), h('td', null, [cyc ? fmt(pc / cyc) : '—']), h('td', null, ['—'])]));
      });
      dm.appendChild(tb);
      dm.appendChild(h('div', { class: 'tip' }, ['Já considera acerto, crítico, elemento, tamanho, DEF/DEFM, aura do local (' + z.n + ') e Penetração de Redução. DPS de um alvo, sem SP nem recargas compartilhadas: a simulação abaixo cuida disso.' +
        (BS.a > 1 ? ' O ataque básico acerta cada monstro da área com o dano da tabela' + (BS.chain ? ' e tem ' + fmt(BS.chain) + '% de chance por inimigo atingido de espalhar o golpe (reação em cadeia)' : '') + '; com vários monstros, use a simulação.' : '') +
        (AC.length ? ' As habilidades automáticas (autoconjuração de Ascensão, equipamentos e cartas) somam ao DPS do ataque ou da habilidade que as dispara; na simulação elas entram a cada disparo.' : '')]));
    } else dm.appendChild(h('div', { class: 'mut' }, ['Escolha um monstro para ver o dano.']));
    t.appendChild(h('div', { class: 'simgrid' }, [win, dm]));
  }
  function tabSim(t) {
    var S = b.sim, mon = Y.monById[S.mon];
    t.appendChild(stageBar());
    simStage(t, mon);
    var c = h('div', { class: 'card' }, [h('h3', null, ['Alvo e cenário'])]);
    c.appendChild(h('div', { class: 'row' }, [
      h('button', { class: 'pri', on: { click: function () { pickerModal(Y.monsters, 'Escolher monstro', function (m) { if (m) { S.mon = m.id; refresh(true); } }, { usable: false, mon: true }); } } }, [mon ? monLabel(mon) : 'Escolher monstro']),
      h('select', { on: { change: function (e) { var m = Y.monsters.filter(function (x) { return x.cls === +e.target.value; }); if (m.length) { pickerModal(m, 'Monstros', function (x) { if (x) { S.mon = x.id; refresh(true); } }, { usable: false, mon: true }); } e.target.value = ''; } } },
        [h('option', { value: '' }, ['Atalho por tipo…']), h('option', { value: 0 }, ['Comuns']), h('option', { value: 1 }, ['Minibosses']), h('option', { value: 2 }, ['MVPs'])])]));
    c.appendChild(h('div', { class: 'row' }, ['Quantidade: '].concat([1, 3, 5, 10].map(function (n) { return h('button', { class: S.n === n ? 'on' : '', on: { click: function () { S.n = n; refresh(true); } } }, ['1v' + n]); })).concat([
      h('label', { class: 'inl' }, [h('input', { type: 'checkbox', checked: S.farm, on: { change: function (e) { S.farm = e.target.checked; save(); } } }), 'Farm contínuo (monstros renascem)'])])));
    c.appendChild(h('div', { class: 'row' }, [
      h('label', { class: 'inl' }, ['Duração máx. (s) ', h('input', { class: 'num', type: 'number', value: S.maxT, on: { change: function (e) { S.maxT = Math.max(5, +e.target.value || 120); save(); } } })]),
      h('label', { class: 'inl' }, ['Intervalo de ataque do monstro (s) ', h('input', { class: 'num', type: 'number', step: 0.1, value: S.mobDelay, on: { change: function (e) { S.mobDelay = Math.max(0.2, +e.target.value || 1.5); save(); } } })]),
      h('label', { class: 'inl' }, ['Elemento do ataque ', (function () { var s = h('select', { on: { change: function (e) { S.mobEle = e.target.value; save(); } } }); ['auto'].concat(Y.bonus.eles).forEach(function (x) { s.appendChild(h('option', { value: x, selected: x === S.mobEle }, [x === 'auto' ? 'do monstro' : x])); }); return s; })()]),
      h('label', { class: 'inl', title: 'Elemento do ataque básico e das habilidades sem elemento próprio (arma elemental, Endow)' }, ['Elemento da arma ', (function () { var s = h('select', { on: { change: function (e) { S.weaponEle = e.target.value; refresh(true); } } }); Y.bonus.eles.forEach(function (x) { s.appendChild(h('option', { value: x, selected: x === (S.weaponEle || 'Neutro') }, [x])); }); return s; })()]),
      h('label', { class: 'inl', title: 'Garra de Tigre usada logo após Ruína (combo): ÷2 ×4/3 e dano fixo de Nv×500' }, [h('input', { type: 'checkbox', checked: !!S.tcCombo, on: { change: function (e) { S.tcCombo = e.target.checked; refresh(true); } } }), ' Garra de Tigre em combo ']),
      h('label', { class: 'inl' }, ['Regen HP/s ', h('input', { class: 'num', type: 'number', value: S.healPs, on: { change: function (e) { S.healPs = +e.target.value || 0; save(); } } })]),
      h('label', { class: 'inl' }, ['Regen SP/s ', h('input', { class: 'num', type: 'number', step: 0.5, value: S.spRegen, on: { change: function (e) { S.spRegen = +e.target.value || 0; save(); } } })])]));
    if (mon) {
      var tb = Object.keys(mon.tbl || {}).map(function (k) { return k + ' ' + mon.tbl[k] + '%'; }).join(' · ');
      c.appendChild(h('div', { class: 'tip' }, ['HP ' + fmt(mon.hp) + ' · DEF ' + mon.def + ' · MDEF ' + mon.mdef + ' · ATQ ' + mon.atk + ' · ' + mon.race + ' · ' + mon.size + ' · ' + mon.ele + ' ' + mon.el + ' · Elementos: ' + tb]));
    }
    t.appendChild(c);
    // rotação
    var c2 = h('div', { class: 'card' }, [h('h3', null, ['Rotação de habilidades (prioridade de cima para baixo)'])]);
    c2.appendChild(h('div', { class: 'tip' }, ['Sem habilidade disponível (recarga ou SP), o personagem usa o ataque básico.']));
    c2.appendChild(h('div', { class: 'tip' }, ['Só entram habilidades aprendidas na Árvore de Habilidades, adicionadas na aba Extra ou concedidas por equipamento/consumível. Nível: até o aprendido. Recarga: intervalo mínimo entre dois usos (0 = só a recarga da própria habilidade).']));
    var L = rotLvs(), sk = simSkills().filter(function (s) { return s.k !== 'b' && L[s.id] > 0; });
    rotAvail();
    S.rot = S.rot || [];
    S.rot.forEach(function (r, i) {
      var s = Y.skills[r.id]; if (!s) return;
      var mx = L[s.id] || 0, nm = h('span', { class: 'mcell', style: 'min-width:260px' + (mx ? '' : ';opacity:.5') }, [(i + 1) + '. ', SKA[s.id] ? skillIcon(SKA[s.id]) : null, s.n, mx ? null : h('small', { class: 'mut' }, [' · não aprendida (fica fora da simulação)'])]);
      if (SKA[s.id]) skTip(nm, SKA[s.id], r.lv || 1, s.max);
      var lvSel = h('select', { title: 'Nível usado na rotação', disabled: !mx, on: { change: function (e) { r.lv = +e.target.value; save(); } } },
        (mx ? Array.apply(null, Array(mx)).map(function (x, k) { return k + 1; }).reverse() : [r.lv || 1]).map(function (v) { return h('option', { value: v, selected: v === r.lv }, ['Nv ' + v]); }));
      var cdIn = h('input', { class: 'num', type: 'number', min: 0, step: 0.5, value: r.cd || 0, style: 'width:64px', title: 'Recarga de uso em segundos (0 = automática)',
        on: { change: function (e) { r.cd = Math.max(0, Math.min(600, +e.target.value || 0)); if (!r.cd) delete r.cd; save(); } } });
      c2.appendChild(h('div', { class: 'row' }, [nm, lvSel, h('label', { class: 'inl', title: 'Recarga de uso em segundos (0 = automática)' }, ['Recarga ', cdIn, ' s']),
        h('button', { on: { click: function () { if (i > 0) { var x = S.rot[i - 1]; S.rot[i - 1] = r; S.rot[i] = x; refresh(true); } } } }, ['↑']),
        h('button', { on: { click: function () { S.rot.splice(i, 1); refresh(true); } } }, ['×'])]));
    });
    var add = h('select', { on: { change: function (e) { if (e.target.value) { var s = Y.skills[e.target.value]; S.rot.push({ id: s.id, lv: L[s.id] || 1 }); refresh(true); } } } }, [h('option', { value: '' }, [sk.length ? '+ adicionar habilidade' : 'Nenhuma habilidade de dano aprendida'])]);
    var GS = grantSrc(), skC = sk.filter(function (s) { return !GS[s.id]; }), skG = sk.filter(function (s) { return GS[s.id]; });
    skC.forEach(function (s) { add.appendChild(h('option', { value: s.id }, [s.n])); });
    if (skG.length) add.appendChild(h('optgroup', { label: 'Concedidas por equipamento/consumível' }, skG.map(function (s) { return h('option', { value: s.id }, [s.n + ' · Nv ' + GS[s.id].lv + ' (' + GS[s.id].src + ')']); })));
    c2.appendChild(h('div', { class: 'row' }, [add, h('button', { on: { click: function () { autoRot(); refresh(true); } } }, ['Rotação automática'])]));
    t.appendChild(c2);
    // execução
    var c3 = h('div', { class: 'card' }, [h('h3', null, ['Resultado'])]);
    var run = h('button', { class: 'pri', disabled: !mon, on: { click: function () { runSim(c3); } } }, ['Simular']);
    var stSel = h('select', { title: 'Qual step da build entra na simulação', on: { change: function (e) { simStg = e.target.value; simRes = null; drawTab(); } } },
      [h('option', { value: 'cur', selected: simStg === 'cur' }, [b.stp != null ? 'Step ativo (' + (b.stp + 1) + ')' : 'Build atual'])].concat(b.steps.map(function (s, i) { return h('option', { value: i, selected: String(i) === simStg }, [stepName(i)]); })));
    c3.appendChild(h('div', { class: 'row' }, [run, h('label', { class: 'inl', title: 'Simula com o nível, atributos, equipamentos e habilidades desse step. A Árvore do Caos só conta nos steps com ela ligada.' }, ['Build ', stSel]), h('label', { class: 'inl' }, ['Repetições ', h('input', { class: 'num', type: 'number', value: S.runs, on: { change: function (e) { S.runs = Math.max(1, Math.min(1000, +e.target.value || 100)); save(); } } })])]));
    var cmpB = h('button', { disabled: !mon, title: 'Roda a mesma simulação (alvo, cenário e rotação) com cada step', on: { click: function () { simCompare(c3); } } }, ['Comparar steps']);
    c3.firstChild.nextSibling.appendChild(cmpB);
    t.appendChild(c3);
    if (simRes) { if (simRes.stg != null) c3.appendChild(h('div', { class: 'tip' }, ['Build simulada: ' + stepName(simRes.stg) + (caosOn(stepBuild(simRes.stg) || b) ? ' (com a Árvore do Caos)' : ' (sem a Árvore do Caos)')])); renderSim(c3, simRes); }
    if (simCmp) renderSimCmp(c3, simCmp);
  }
  var simCmp = null;
  function simCompare(host) {
    var S = b.sim, mon = Y.monById[S.mon]; if (!mon) return;
    var runs = Math.min(S.runs, 200), res = [];
    (b.steps.length ? b.steps.map(function (s, i) { return i; }) : [null]).forEach(function (i) {
      var bb = stepBuild(i); if (!bb) return; var rr = stepR(i);
      var cfg = { mon: mon, n: S.n, rot: rotAvail(), farm: S.farm, maxT: S.maxT, mobDelay: S.mobDelay, mobEle: S.mobEle, weaponEle: S.weaponEle || 'Neutro', tcCombo: !!S.tcCombo, healPs: S.healPs, spRegen: S.spRegen, seed: 12345 };
      var one = D.simulate(rr, bb, cfg, false), mc = D.monteCarlo(rr, bb, cfg, runs);
      res.push({ i: i, lv: bb.lv, one: one, mc: mc });
    });
    simCmp = { mon: mon.n || mon.name || '', runs: runs, res: res }; drawTab();
  }
  function renderSimCmp(c, s) {
    var tb = h('table', { class: 'tbl', style: 'margin-top:10px' }, [h('tr', null, ['Step', 'Nível', 'DPS médio', 'Tempo p/ matar (mediana)', 'Faixa p10–p90', 'Vitórias'].map(function (x) { return h('th', null, [x]); }))]);
    s.res.forEach(function (r) {
      var mc = r.mc;
      tb.appendChild(h('tr', { class: r.i === b.stp ? 'on' : '' }, [stepName(r.i) + (r.i === b.stp && r.i != null ? ' (ativo)' : ''), r.lv, fmt(r.one.dps), mc.p50 == null ? 'nunca venceu' : fmt(mc.p50, 1) + ' s', mc.p50 == null ? '—' : fmt(mc.p10, 1) + '–' + fmt(mc.p90, 1) + ' s', mc.wins + '/' + mc.runs].map(function (x) { return h('td', null, [String(x)]); })));
    });
    c.appendChild(h('h4', { style: 'margin:14px 0 0' }, ['Comparação entre steps' + (s.mon ? ' · ' + s.mon : '')]));
    c.appendChild(tb);
    if (s.res.length < 2) c.appendChild(h('div', { class: 'tip' }, ['Só um step. Crie mais steps (＋ Step) para ter o que comparar.']));
  }
  var simStg = 'cur';
  function simStgIdx() { var i = simStg === 'cur' ? b.stp : +simStg; return stepBuild(i) ? i : b.stp; }
  function runSim(host) {
    var S = b.sim, mon = Y.monById[S.mon]; if (!mon) return;
    var si = simStgIdx(), bb = stepBuild(si), rr = stepR(si);
    var cfg = { mon: mon, n: S.n, rot: rotAvail(), farm: S.farm, maxT: S.maxT, mobDelay: S.mobDelay, mobEle: S.mobEle, weaponEle: S.weaponEle || 'Neutro', tcCombo: !!S.tcCombo, healPs: S.healPs, spRegen: S.spRegen, seed: 12345 };
    var one = D.simulate(rr, bb, cfg, true);
    var mc = D.monteCarlo(rr, bb, cfg, S.runs);
    simRes = { one: one, mc: mc, cfg: cfg, stg: si };
    drawTab();
  }
  function renderSim(c, s) {
    var o = s.one, mc = s.mc, cfg = s.cfg;
    var mon = cfg.mon;
    c.appendChild(h('div', { class: 'kpis' }, [
      kpi('DPS médio', fmt(o.dps)), kpi('Resultado', o.win ? 'Vitória' : o.dead ? 'Derrota' : 'Tempo esgotado', o.win ? 'ok' : o.dead ? 'bad' : 'warn'),
      kpi('Tempo p/ matar (mediana)', mc.p50 == null ? 'nunca venceu' : fmt(mc.p50, 1) + ' s'), kpi('Faixa p10–p90', mc.p50 == null ? '—' : fmt(mc.p10, 1) + '–' + fmt(mc.p90, 1) + ' s'), kpi('Vitórias', mc.wins + '/' + mc.runs),
      kpi('Dano recebido/s', fmt(o.dtps)), kpi('HP mín.', fmt(o.minHp / R.hp * 100) + '%'), kpi('Abates', fmt(o.kills)), kpi('Acerto do monstro', fmt(o.mh.rate * 100) + '% · ' + fmt(o.mh.dmg) + ' dano')
    ]));
    // gráfico
    var cv = h('canvas', { width: 900, height: 280 }); c.appendChild(cv);
    drawChart(cv, o.series, cfg.maxT);
    c.appendChild(h('div', { class: 'tip' }, ['Verde: HP do jogador · Vermelho: HP total dos monstros · Dourado: SP.']));
    // tabela por habilidade
    var tb = h('table', { class: 'tbl' }, [h('tr', null, ['Habilidade', 'Mín', 'Médio', 'Máx', 'Crítico', 'Golpes', 'Acerto', 'Por uso'].map(function (x) { return h('th', null, [x]); }))]);
    var rows = [{ n: 'Ataque básico', st: o.basic }].concat(cfg.rot.map(function (r) { var sk = Y.skills[r.id]; return sk ? { n: sk.n + ' Nv' + r.lv, st: o.stat[sk.id] } : null; }).filter(Boolean));
    rows.forEach(function (r) { var st = r.st; tb.appendChild(h('tr', null, [r.n, fmt(st.min), fmt(st.avg), fmt(st.max), st.critCh ? fmt(st.critAvg) + ' (' + fmt(st.critCh * 100) + '%)' : '-', st.hits, fmt(st.hitCh * 100) + '%', fmt(st.perCast)].map(function (x, i) { return h('td', null, [String(x)]); }))); });
    c.appendChild(tb);
    var tb2 = h('table', { class: 'tbl', style: 'margin-top:10px' }, [h('tr', null, ['Contribuição (simulação única)', 'Usos', 'Dano total', '%'].map(function (x) { return h('th', null, [x]); }))]);
    Object.keys(o.perSkill).forEach(function (k) { var p = o.perSkill[k]; tb2.appendChild(h('tr', null, [p.n, fmt(p.casts), fmt(p.dmg), fmt(p.dmg / Math.max(1, o.dmgDealt) * 100) + '%'].map(function (x) { return h('td', null, [String(x)]); }))); });
    c.appendChild(tb2);
    c.appendChild(h('div', { class: 'tip', style: 'margin-top:8px' }, ['Hipóteses: ATQ do monstro = valor da wiki (golpe único), elemento do ataque configurável, variação de arma ±5% por nível, sem buffs/debuffs do monstro. Resultados são estimativas, não garantias.']));
  }
  function kpi(l, v, cls) { return h('div', { class: 'kpi' }, [h('small', null, [l]), h('span', { class: 'big ' + (cls || '') }, [String(v)])]); }
  function drawChart(cv, series, maxT) {
    var g = cv.getContext('2d'), W = cv.width, H = cv.height, pad = 30;
    g.clearRect(0, 0, W, H); g.fillStyle = '#0a160f'; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(184,138,68,.2)'; g.fillStyle = '#b9b095'; g.font = '12px sans-serif';
    for (var i = 0; i <= 4; i++) { var y = pad + (H - 2 * pad) * i / 4; g.beginPath(); g.moveTo(pad, y); g.lineTo(W - pad, y); g.stroke(); g.fillText((100 - i * 25) + '%', 2, y + 4); }
    var tmax = series.length ? Math.max(series[series.length - 1][0], 1) : 1;
    for (var j = 0; j <= 5; j++) { var x = pad + (W - 2 * pad) * j / 5; g.fillText((tmax * j / 5).toFixed(1) + 's', x - 10, H - 8); }
    [[1, '#5cba76'], [2, '#e58b7a'], [3, '#e8c477']].forEach(function (cc) {
      g.strokeStyle = cc[1]; g.lineWidth = 2; g.beginPath();
      series.forEach(function (p, k) { var x = pad + (W - 2 * pad) * p[0] / tmax, y = pad + (H - 2 * pad) * (1 - Math.max(0, Math.min(1, p[cc[0]]))); if (k) g.lineTo(x, y); else g.moveTo(x, y); });
      g.stroke();
    });
  }

  // =====================================================================
  //  v2 · dados auxiliares, habilidades concedidas, Árvore do Caos, consumíveis e fórmulas
  // =====================================================================
  var CHLOG = Y.changelog || [], VERSION = (CHLOG[0] || {}).v || '0.1.0';
  function openChangelog() {
    openModal(h('div', { class: 'chlog' }, [h('h3', null, ['Changelog · YggPlanner'])].concat(CHLOG.map(function (r, i) {
      var dt = (r.d || '').split('-').reverse().join('/');
      return h('section', { class: 'chv' + (i ? '' : ' cur') }, [
        h('div', { class: 'chh' }, [h('b', null, ['v' + r.v]), r.t ? h('span', null, [r.t]) : null, h('small', null, [dt]), i ? null : h('em', null, ['atual'])]),
        h('div', null, (r.g || []).map(function (g) { return h('div', { class: 'chg' }, [h('h4', null, [g[0]]), h('ul', null, g[1].map(function (x) { return h('li', null, [x]); }))]); }))
      ]);
    })).concat([h('p', { class: 'tip' }, ['Grande mudança avança o número do meio · hotfix estrutural soma 1 no último · correção leve recebe -hf1, -hf2…'])])));
  }
  ['ver', 'fver'].forEach(function (id) { var el = document.getElementById(id); if (el) { el.textContent = 'v' + VERSION; el.title = 'Ver changelog'; el.style.cursor = 'pointer'; el.onclick = openChangelog; } });
  var chl = document.getElementById('chlogLink'); if (chl) chl.onclick = function (e) { e.preventDefault(); openChangelog(); };
  function nrm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  // habilidades das 3ª classes e classes expandidas (data/skills3.js): nome, ícone, descrição do cliente e tabela por nível
  (function () {
    var S3 = Y.sk3; if (!S3) return;
    Y.skd = Y.skd || {}; Y.gsk = Y.gsk || {}; Y.sk2 = Y.sk2 || {};
    Object.keys(S3.d).forEach(function (a) {
      var x = S3.d[a];
      if (!Y.sk2[a]) Y.sk2[a] = { i: x.i, n: x.n, en: x.en, t: '', sp: (x.sp || []).map(String), nt: [] };
      var fresh = /^(AB_JUDEX|AB_ADORAMUS|SR_TIGERCANNON|SR_FLASHCOMBO|GS_PIERCINGSHOT|GS_SPREADATTACK|GN_SPORE_EXPLOSION|RL_D_TAIL)$/.test(a);
      if ((!Y.gsk[a] || fresh) && x.g) Y.gsk[a] = Object.assign({}, Y.gsk[a], { d: x.g, sp: x.sp || (Y.gsk[a] || {}).sp });
      if (!Y.skd[a] || fresh) Y.skd[a] = Object.assign({}, Y.skd[a], { n: x.n, i: x.i, t: x.t, d: x.d, c: x.c, l: x.l, yo: 1 });
    });
  })();
  var SKD = Y.skd || {}, SKN = {}, SKI = {};
  // habilidades que só existem na descrição (4ª classe, Ascensão): entram no catálogo com nome e ícone
  Y.sk2 = Y.sk2 || {};
  Object.keys(SKD).forEach(function (a) { if (!Y.sk2[a] && SKD[a].n && SKD[a].i) Y.sk2[a] = { i: SKD[a].i, n: SKD[a].n, t: '', sp: (SKD[a].sp || '').split(/\s*\/\s*/).filter(function (x) { return /^\d+$/.test(x); }), nt: [] }; });
  // dados do cliente do jogo (jogo.yggidle.com.br): SP por nível e descrição oficial do YggIdle têm prioridade
  var GSK = Y.gsk || {};
  Object.keys(GSK).forEach(function (a) {
    var g = GSK[a]; if (!g.sp) return;
    if (Y.sk2[a]) Y.sk2[a].sp = g.sp.slice();
    var id = AKS[a]; if (id && Y.skills[id]) Y.skills[id].spl = g.sp.slice();
  });
  Object.keys(Y.sk2 || {}).forEach(function (a) {
    var s = Y.sk2[a], k = nrm(s.n); if (!SKN[k]) SKN[k] = a;
    if (s.en && !SKN[nrm(s.en)]) SKN[nrm(s.en)] = a; if (s.i) SKI[s.i] = a;
  });
  // nomes do cliente do jogo (data/sknames.js) cobrem habilidades fora das árvores (Teleporte, Bloqueio, Consagração...)
  Object.keys(Y.skn || {}).forEach(function (a) { var k = nrm(Y.skn[a]); if (k.length > 2 && !SKN[k]) SKN[k] = a; });
  // nomes que os textos dos itens escrevem diferente do jogo
  [['cura', 'AL_HEAL'], ['perfeicao de arma', 'BS_WEAPONPERFECT'], ['esferas dagua', 'WZ_WATERBALL'], ['esferas d agua', 'WZ_WATERBALL']].forEach(function (x) { if (!SKN[x[0]]) SKN[x[0]] = x[1]; });
  var SKC = {}; Object.keys(SKN).forEach(function (k) { var c = k.replace(/ /g, ''); if (!SKC[c]) SKC[c] = SKN[k]; });
  function skFind(s) { var k = nrm(s); return SKN[k] || SKC[k.replace(/ /g, '')] || null; }
  function skNum(id) { var a = SKI[id] || (Y.skid || {})[id]; return a ? skLabel(a) : 'habilidade #' + id; }
  var CONS = {}; (Y.consum || []).forEach(function (c) { CONS[c.id] = c; });

  function zoneSel() {
    var s = h('select', { title: 'Onde você joga: muda aura, Defesa Crítica, corte da Árvore do Caos e traços', on: { change: function (e) {
      b.opt.zone2 = e.target.value; var z = D.ZONES[b.opt.zone2];
      b.opt.traits = b.opt.zone2 === 'sombrio' || b.opt.zone2 === 'inferno'; b.opt.zone = b.opt.traits;
      refresh(true); } } });
    Object.keys(D.ZONES).forEach(function (k) { s.appendChild(h('option', { value: k, selected: k === b.opt.zone2 }, [D.ZONES[k].n])); });
    var depth = b.opt.zone2 === 'sombrio' ? h('select', {title:'Profundidade do Sombrio para bônus condicionais de equipamento', on:{change:function(e){ b.opt.sombrioDepth = +e.target.value; refresh(true); }}},
      [[0,'Prof. não informada'],[1,'Prof. 1'],[2,'Prof. 2'],[3,'Prof. 3'],[4,'Prof. 4+']].map(function(o){ return h('option', {value:o[0], selected:(b.opt.sombrioDepth || 0) === o[0]},[o[1]]); })) : '';
    return h('label', { class: 'inl zsel' }, ['Local ', s, depth]);
  }

  // ----- habilidades concedidas por itens, Ascensão, consumíveis ou à mão -----
  // "Habilita [X] nv. 5", "Permite o uso da habilidade X em nível 1", "Concede [A] nv.4 e [B] nv.5", "magias A e B em nível 1"...
  // autoconjuração ("chance de", "automaticamente") não conta: a habilidade não fica disponível para usar.
  var GVERB = /(habilita|concede|permite|possibilita)/i, GAUTO = /(chance|autoconj|auto-conj|automaticamente|conjurar)/i;
  function tailSkill(part) {
    var w = part.replace(/[\[\]"“”'‘’]/g, ' ').trim().split(/\s+/).filter(Boolean);
    for (var k = Math.min(6, w.length); k > 0; k--) { var ae = skFind(w.slice(-k).join(' ')); if (ae) return ae; }
    return null;
  }
  function parseGrants(t) {
    var out = [], seen = {};
    String(t || '').split(/;|\n|\.\s+(?=[A-ZÀ-Ú])/).forEach(function (s) {
      var v = s.match(GVERB); if (!v || GAUTO.test(s)) return;
      var rx = /(?:\bem\s+)?(?:n[íi]vel|\bnv)\.?\s*0*(\d+)/gi, last = v.index + v[0].length, m;
      while ((m = rx.exec(s))) {
        if (m.index < last) continue;
        var lv = +m[1], pre = s.slice(last, m.index); last = rx.lastIndex;
        pre.split(/,|\s+e\s+/).forEach(function (p) { var ae = tailSkill(p); if (ae && !seen[ae] && lv > 0) { seen[ae] = 1; out.push({ ae: ae, lv: lv }); } });
      }
    });
    return out;
  }
  function parseGrant(t) { return parseGrants(t)[0] || null; }
  function grantedSkills() {
    var out = [], names = (R && R.G && R.G.names) || {};
    E.SLOTS.forEach(function (sl) {
      var e = b.eq[sl]; if (!e) return; var it = Y.itemById[e.id]; if (!it) return;
      var byId = function (c) { return c && Y.itemById[c] ? { x: Y.itemById[c] } : null; };
      var list = [{ x: it }].concat((e.cards || []).map(byId), (e.gem || []).map(function (c) { var o = byId(c); if (o) o.g = 1; return o; })).filter(Boolean);
      list.forEach(function (o) {
        var x = o.x;
        (o.g ? E.gemFx(x) : x.fx || []).forEach(function (f) {
          if (!f.t) return; var gs = parseGrants(f.t); if (!gs.length) return;
          var on = !f.c || !!E.condMult(f.c, { b: b, ref: e.ref || 0, names: names, refs: (R && R.G && R.G.refs) || {}, grade: e.grade || 0, self: E.norm ? E.norm(it.n) : '' });
          gs.forEach(function (g) { out.push({ ae: g.ae, lv: g.lv, src: x.n, srcId: x.id, kind: 'item', on: on, txt: f.t }); });
        });
      });
    });
    ascTiersFor(b).forEach(function (t) {
      (t.m || []).forEach(function (m) { if ((m.mecanica === 1 || m.mecanica === 5) && SKI[m.skill]) out.push({ ae: SKI[m.skill], lv: m.nivel || 1, src: 'Ascensão ' + ROMAN[t.slot] + ' (Árvore do Caos)', kind: 'caos', on: true, txt: mecText(m) }); });
    });
    (b.cons || []).forEach(function (c) {
      var it = CONS[c.id]; if (!it || !c.on) return;
      it.d.forEach(function (t) { parseGrants(t).forEach(function (g) { out.push({ ae: g.ae, lv: g.lv, src: it.n, srcId: it.id, kind: 'cons', on: true, txt: t }); }); });
    });
    Object.keys(b.xsk || {}).forEach(function (ae) { if (b.xsk[ae]) out.push({ ae: ae, lv: b.xsk[ae], src: 'Adicionada à mão', kind: 'manual', on: true }); });
    return out;
  }
  // habilidades concedidas (item, Ascensão, consumível ou à mão) que não são da classe: id do simulador -> { lv, src }
  function grantSrc() {
    var own = {}, out = {}; Y.skillsFor(b.cls).forEach(function (s) { own[s.id] = 1; });
    grantedSkills().forEach(function (g) {
      var id = AKS[g.ae]; if (!g.on || !id || !Y.skills[id] || own[id]) return;
      if (!out[id] || g.lv > out[id].lv) out[id] = { lv: Math.min(Y.skills[id].max, g.lv), src: g.src };
    });
    return out;
  }
  function simSkills() {
    var base = Y.skillsFor(b.cls).slice(), GS = grantSrc();
    // o nível acompanha o item: trocar ou tirar o equipamento atualiza
    Object.keys(GS).forEach(function (id) { base.push(Y.skills[id]); if (Y.skills[id].k !== 'b') b.skills[id] = GS[id].lv; });
    return base;
  }
  // nível que a rotação pode usar: aprendido na árvore, adicionado na aba Extra ou concedido por item/consumível (0 = indisponível)
  function rotLvs() {
    var GS = grantSrc(), out = {}, xs = b.xsk || {};
    simSkills().forEach(function (s) {
      if (GS[s.id]) { out[s.id] = GS[s.id].lv; return; }
      var ae = SKA[s.id]; out[s.id] = ae ? Math.min(s.max, Math.max(b.tree[ae] || 0, xs[ae] || 0)) : 0;
    });
    return out;
  }
  // rotação sem as habilidades indisponíveis (não aprendida, item retirado); o nível fica no máximo aprendido
  function rotAvail() {
    var L = rotLvs();
    return (b.sim.rot || []).filter(function (r) { var m = L[r.id] || 0; if (m && (!r.lv || r.lv > m)) r.lv = m; return m > 0; });
  }
  // buffs concedidos (por item, Ascensão ou à mão) entram no cálculo se a árvore não tiver o buff ligado
  E.hooks.push(function (bb, B, notes, add) {
    if (bb !== b) return;
    var seen = {};
    grantedSkills().forEach(function (g) {
      var id = AKS[g.ae], s = id && Y.skills[id]; if (!g.on || !s || s.k !== 'b' || bb.buffs[id] || seen[id]) return; seen[id] = 1;
      var fx = s.fx(Math.min(s.max, g.lv)); Object.keys(fx).forEach(function (k) { add(B, k, fx[k]); });
    });
  });

  // ----- tooltip completo de habilidade -----
  function cleanUnit(v) { return String(v).replace(/ sec\b/g, ' s').replace(/ cells?\b/g, ' células'); }
  // Valores do YggIdle que substituem a tabela original (bRO/Divine Pride), conforme yggidle.com.br/classes
  var SKO = {
    AB_JUDEX: { d: [[/3x3/g, '5x5']], ct: '0,5 s fixa + 2 s variável', dl: '0,5 s', c: ['ATQM', 'SP'], l: [['1.220%', '23'], ['1.540%', '29'], ['1.860%', '34'], ['2.180%', '38'], ['2.500%', '42']], rg: '11 células' },
    AB_ADORAMUS: { col: { SP: ['8', '11', '14', '17', '20', '23', '26', '29', '32', '35'] }, sp: '8 ~ 35' },
    LG_CANNONSPEAR: { c: ['ATQ', 'Área', 'SP'], l: [['140% + FOR', '3x3', '7'], ['280% + FOR', '3x3', '8'], ['420% + FOR', '5x5', '10'], ['560% + FOR', '5x5', '11'], ['700% + FOR', '5x5', '12']], sp: '7 ~ 12', cd: '-', rg: '6 células', dl: '0,6 s' },
    LK_SPIRALPIERCE: { col: { SP: ['9', '11', '12', '14', '15'] }, sp: '9 ~ 15', dl: '0,6 s' },
    MG_SOULSTRIKE: { dl: '0,8 s' }
  };
  function skData(ae) {
    var dd = SKD[ae] || {}, o = SKO[ae];
    if (!o) return dd;
    var r = Object.assign({}, dd, { yo: 1 });
    if (o.d && r.d) o.d.forEach(function (p) { r.d = r.d.replace(p[0], p[1]); });
    if (o.c) { r.c = o.c; r.l = o.l; }
    if (o.col) {
      r.c = (r.c || []).slice(); r.l = (r.l || []).map(function (x) { return x.slice(); });
      Object.keys(o.col).forEach(function (k) {
        var i = r.c.indexOf(k); if (i < 0) { i = r.c.length; r.c.push(k); }
        o.col[k].forEach(function (v, j) { if (!r.l[j]) r.l[j] = r.c.map(function () { return '—'; }); r.l[j][i] = v; });
      });
    }
    ['sp', 'ct', 'cd', 'rg', 'dl', 'fn'].forEach(function (k) { if (o[k] != null) r[k] = o[k]; });
    return r;
  }
  function skTipFull(ae, lv, max, extra) {
    var d = (Y.sk2 && Y.sk2[ae]) || { n: skLabel(ae), sp: [], nt: [] }, dd = skData(ae), sid = AKS[ae], ss = sid && Y.skills[sid];
    var L = Math.max(1, lv || 1); max = max || (ss && ss.max) || (dd.l && dd.l.length) || (d.sp && d.sp.length) || 1;
    var kids = [h('div', { class: 'ith' }, [skillIcon(ae, 'sico lg'), h('span', null, [h('b', null, [d.n]),
      h('small', null, [(d.en && d.en !== d.n ? d.en + ' · ' : '') + (dd.t || TYN[d.t] || '') + ' · Nv ' + (lv || 0) + '/' + max])])])];
    var ficha = [];
    var spv = SKO[ae] && SKO[ae].sp ? null : d.sp && d.sp.length ? d.sp[Math.min(d.sp.length, L) - 1] : null;
    if (spv != null && +spv) ficha.push(['SP (Nv ' + L + ')', String(spv)]); else if (dd.sp && dd.sp !== '0') ficha.push(['SP', dd.sp]);
    if (dd.ct) ficha.push(['Conjuração', cleanUnit(dd.ct)]);
    if (dd.cd) ficha.push(['Recarga', cleanUnit(dd.cd)]);
    if (dd.dl) ficha.push(['Pós-conjuração', cleanUnit(dd.dl)]);
    if (dd.rg) ficha.push(['Alcance', cleanUnit(dd.rg)]);
    if (ss && ss.k !== 'b') {
      var lvS = Math.min(ss.max, L);
      ficha.push(['Fórmula (Nv ' + lvS + ')', fmt(D.ratioFull(R, ss, lvS)) + '% do ' + (ss.k === 'm' ? 'ATQM' : 'ATQ') + (ss.ph || ss.hl ? ' por golpe × ' + D.hitsOf(ss, lvS, R) + ' golpe(s)' : ' · ' + D.hitsOf(ss, lvS, R) + ' golpe(s)') + (ss.e ? ' · ' + ss.e : '') + (D.areaOf(R, ss, lvS) > 1 ? ' · área' : '') + (ss.displayHits ? ' · exibido em ' + ss.displayHits + ' golpes' : '')]);
      if (R) { var tm = D.timing(R, ss, lvS); ficha.push(['Tempo de uso', fmt(tm.cast, 2) + ' s conj. · ciclo ' + fmt(tm.cycle, 2) + ' s' + (tm.cd ? ' · recarga ' + fmt(tm.cd, 1) + ' s' : '')]); }
    }
    if (ficha.length) kids.push(h('div', { class: 'tfic' }, ficha.map(function (f) { return h('span', null, [h('small', null, [f[0]]), h('b', null, [f[1]])]); })));
    var nts = d.nt || [];
    if (nts.length) kids.push(h('div', { class: 'tnote' }, [h('b', null, ['Como funciona no YggIdle'])].concat(nts.map(function (x) { return h('div', null, [x]); }))));
    var orig = nts.length && !dd.yo, gd = GSK[ae] && GSK[ae].d;
    if (ae === 'AB_JUDEX') gd = 'Dano sagrado em área de 5x5, proporcional ao nível base. O dano de cada uso aparece dividido em três números. Conjuração: 0,5 s fixa e 2 s variável; pós-conjuração: 0,5 s.';
    if (gd) { kids.push(h('div', { class: 'tdesc' }, [h('small', { class: 'tsrc yo' }, ['Descrição oficial do YggIdle (cliente do jogo)'])].concat(gd.split('\n').map(function (x) { return h('div', null, [x]); })))); orig = !dd.yo; }
    else if (dd.d) kids.push(h('div', { class: 'tdesc' }, (orig ? [h('small', { class: 'tsrc' }, ['Descrição original (bRO)'])] : []).concat(dd.d.split('\n').map(function (x) { return h('div', null, [x]); }))));
    if (dd.c && dd.l && dd.l.length) {
      var rows = dd.l.slice(0, Math.max(max, 1));
      if (orig) kids.push(h('small', { class: 'tsrc' }, ['Tabela original (bRO) — as mudanças do YggIdle acima têm prioridade']));
      else if (dd.yo) kids.push(h('small', { class: 'tsrc yo' }, ['Valores do YggIdle']));
      var tb = h('table', { class: 'tlv' }, [h('tr', null, [h('th', null, ['Nv'])].concat(dd.c.map(function (c) { return h('th', null, [c]); })))]);
      rows.forEach(function (row, i) { tb.appendChild(h('tr', { class: i + 1 === lv ? 'cur' : i + 1 === (lv || 0) + 1 ? 'nxt' : '' }, [h('td', null, [String(i + 1)])].concat(row.map(function (v) { return h('td', null, [v]); })))); });
      kids.push(tb);
      if (dd.fn) kids.push(h('small', { class: 'tsrc' }, [dd.fn]));
    } else if (d.sp && d.sp.length > 1) {
      kids.push(h('div', { class: 'tip' }, ['SP por nível: ' + d.sp.join(' / ')]));
    }
    if (ss && ss.k !== 'b' && R) {
      var mon = Y.monById[b.sim.mon];
      if (mon) { var st = D.skillDamage(R, b, ss, Math.min(ss.max, L), mon, b.sim); kids.push(h('div', { class: 'tdmg' }, ['Contra ' + mon.n + ': ', h('b', null, [fmt(st.perCast)]), ' por uso (' + fmt(st.min) + '–' + fmt(st.max) + ' por golpe' + (st.critCh ? ', crítico ' + fmt(st.critAvg) : '') + ')'])); }
    }
    (extra || []).forEach(function (x) { if (x) kids.push(x); });
    return h('div', { class: 'stip wide' }, kids);
  }
  function skTip(el, ae, lvf, max) { return tipOn(el, function () { return skTipFull(ae, typeof lvf === 'function' ? lvf() : lvf, max); }); }

  // ----- Árvore do Caos -----
  var CA = Y.caos || { nodes: [], edges: [], ef: {}, asc: [], mec: {} }, CN = {}, CADJ = {};
  CA.nodes.forEach(function (n) { CN[n.i] = n; CADJ[n.i] = []; });
  CA.edges.forEach(function (e) { if (CADJ[e[0]] && CADJ[e[1]]) { CADJ[e[0]].push(e[1]); CADJ[e[1]].push(e[0]); } });
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];
  var VCOL = { arcano: '#6aa7d8', lamina: '#e58b7a', bastiao: '#d1a45a', fronteira: '#a68be0', fortuna: '#5cba76', centro: '#e8c477' };
  var VNAME = { arcano: 'Arcano', lamina: 'Lâmina', bastiao: 'Bastião', fronteira: 'Fronteira', fortuna: 'Fortuna', centro: 'Centro' };
  var CTN = { entrada: 'Entrada', pequeno: 'Nó pequeno', notavel: 'Nó notável', fim: 'Nó final', juncao: 'Junção', joia: 'Encaixe de joia', furia: 'Fúria do Legado', escolha: 'Escolha de Fúria', ascensao: 'Ascensão', encaixe: 'Marca da Ascensão' };
  var CRAD = { entrada: 12, pequeno: 7, notavel: 13, fim: 15, juncao: 10, joia: 11, furia: 14, escolha: 9, ascensao: 11, encaixe: 18 };
  var CMAP = { 1: ['dmgPhys'], 2: ['dmgMagic'], 3: ['matkPct'], 4: ['dmgMagic'], 5: ['aspdPct'], 6: ['aspd'], 7: ['castVar', -1], 8: ['afterCast', -1], 9: ['crit'], 10: ['critDmg'],
    11: ['dmgMelee'], 12: ['dmgRanged'], 13: ['dmgNormal:Both'], 14: ['dmgBoss:Both'], 16: ['ignDef:Normal', 1, 'ignMdef:Normal'], 17: ['ignDef:Boss', 1, 'ignMdef:Boss'], 18: ['hpPct'],
    19: ['resMonster'], 20: ['resNormal'], 21: ['resBoss'], 22: ['def'], 23: ['resPhys'], 24: ['res', 1, null, 'caos'], 25: ['mdef'], 26: ['resMagic'], 27: ['mres', 1, null, 'caos'],
    28: ['resEle:Neutro'], 39: ['spCost', -1], 41: ['spPct'], 52: ['ignResCaos'], 53: ['resCaos'], 55: ['dmgCaos'], 56: ['penTree'], 57: ['flee'], 58: ['pflee'], 59: ['resEle:all'],
    60: ['dmgSize:all:Magic'], 61: ['castFixSec', -0.001], 62: ['dmgBoth'], 68: ['int'],
    70: ['dmgSize:all:Phys'], 71: ['matk'], 72: ['dmgAtkEle:all:Phys'], 73: ['atk'],
    // só exibição (o motor não usa, mas o painel de estatísticas mostra)
    15: ['dmgExec'], 31: ['regenHp'], 32: ['potHeal'], 33: ['dropPct'], 34: ['drop:Normal'], 35: ['drop:Boss'], 36: ['zenyBag'], 37: ['zenyKill'], 38: ['moveSpd'], 40: ['regenSp'],
    43: ['resSt:Atordoamento'], 44: ['resSt:Congelamento e Petrificação'], 45: ['resSt:Veneno e Sangramento'], 46: ['resSt:Maldição'], 48: ['expPct'], 49: ['expBoss'], 50: ['expCaos'], 51: ['expCaosParty'], 54: ['resPack'],
    63: ['zenyBagSomb'], 64: ['zenyBagInf'] };
  var CSHOW = { 15: 1, 31: 1, 32: 1, 33: 1, 34: 1, 35: 1, 36: 1, 37: 1, 38: 1, 40: 1, 43: 1, 44: 1, 45: 1, 46: 1, 48: 1, 49: 1, 50: 1, 51: 1, 54: 1, 63: 1, 64: 1 };
  function cCounts(n) { return n.t !== 'escolha' && n.t !== 'ascensao'; }
  function cPtsOf(bb) { var p = 0; Object.keys(bb.caos.n).forEach(function (id) { var n = CN[id]; if (n && cCounts(n)) p++; }); return p; }
  function cPts() { return cPtsOf(b); }
  function cCommon() { var p = 0; Object.keys(b.caos.n).forEach(function (id) { var n = CN[id]; if (n && cCounts(n) && n.t !== 'encaixe') p++; }); return p; }
  function caosCost(p) { return p <= 0 ? 0 : 125000 * p + 83000 * p * (p - 1) / 2; }
  function ascFor(bb) { var cl = Y.classById[bb.cls]; if (!cl) return null; var k = String(cl.rj || '').toUpperCase(); return CA.asc.filter(function (a) { return a.k === k; })[0] || null; }
  function ascTiersFor(bb) {
    var F = ascFor(bb), out = []; if (!F || !bb.caos) return out;
    Object.keys(bb.caos.n).forEach(function (id) { var n = CN[id]; if (n && n.t === 'ascensao' && n.s) { var t = (F.l[bb.caos.side] || [])[n.s - 1]; if (t) out.push({ slot: n.s, e: t.e, m: t.m, a: t.a }); } });
    return out.sort(function (a, c) { return a.slot - c.slot; });
  }
  // Ascensão atual e textos das mecânicas lidos da interface do jogo (data/arvores.js): substituem os de caos.js
  var CX = Y.caosX || null, CXM = (CX && CX.mec) || {};
  if (CX) {
    CA.asc = CX.asc; CA.ia = CX.ia;
    // Os clientes v114/v120 ainda trazem os valores antigos do Justiceiro Yang.
    // Notas oficiais de 18/12: https://yggidle.online/atualizacoes/patch-notes-18-12-1-7
    if ([114, 120].indexOf(+CX.versao) !== -1) {
      var gunYang114 = CA.asc.find(function (a) { return a.k === 'GUNSLINGER'; });
      if (gunYang114) {
        var tiers114 = gunYang114.l.yang;
        tiers114[0].m.forEach(function (m) {
          if (m.mecanica === 21 && m.arma === 'rifleInverno' && m.skill === 89) m.porMil = 500;
        });
        tiers114[2].m.forEach(function (m) {
          if (m.mecanica === 49 && m.arma === 'rifleInverno') { m.porMil = 500; m.pct = 50; }
        });
        tiers114[3].e.forEach(function (e) { if (e[0] === 71) e[1] = 85; });
      }
      var rifle114 = CA.ia && CA.ia.JUST_RIFLE_ENLOUQUECEDOR;
      if (rifle114) rifle114.t = '+15% de dano mágico';
    }
    Object.keys(CXM).forEach(function (id) { CA.mec[id] = [(CA.mec[id] || [])[0] || '', CXM[id].t, CXM[id].tCEI || '']; });
  }
  var ELN = { ELE_NEUTRAL: 'Neutro', ELE_WATER: 'Água', ELE_EARTH: 'Terra', ELE_FIRE: 'Fogo', ELE_WIND: 'Vento', ELE_POISON: 'Veneno', ELE_HOLY: 'Sagrado', ELE_DARK: 'Sombrio', ELE_GHOST: 'Fantasma', ELE_UNDEAD: 'Maldito' };
  function cxEle(v) { return v == null || !CX ? '' : ELN[CX.ele[v]] || ''; }
  function cxList(a, tipo) { a = a.filter(Boolean); try { return new Intl.ListFormat('pt-BR', { style: 'long', type: tipo }).format(a); } catch (e) { return a.join(tipo === 'disjunction' ? ' ou ' : ' e '); } }
  function cxItem(id) { if (CX && CX.itn && CX.itn[id]) return CX.itn[id]; var it = Y.itemById[id] || (Y.consum || []).filter(function (c) { return c.id === id; })[0]; return it ? String(it.n).replace(/\s*\[\d+\]$/, '') : 'item ' + id; }
  // nome do estado (SC_X): a habilidade de mesmo nome no cliente (SC_GIANTGROWTH → RK_GIANTGROWTH)
  function cxStatus(sc) {
    var x = String(sc || '').replace(/^SC_/, ''), skn = Y.skn || {};
    if (skn[x]) return skn[x];
    var k = Object.keys(skn).filter(function (k2) { return k2.slice(-x.length - 1) === '_' + x; })[0];
    return k ? skn[k] : x.toLowerCase().replace(/_/g, ' ');
  }
  function cxSeg(ms) { return fmt((ms || 0) / 1000, 1); }
  function cxDur(ms) { var mi = (ms || 0) >= 60000, v = (ms || 0) / (mi ? 60000 : 1000); return fmt(v, 1) + ' ' + (mi ? (v === 1 ? 'minuto' : 'minutos') : (v === 1 ? 'segundo' : 'segundos')); }
  // mesmo algoritmo do jogo (textoDaMecanica): um valor por marcador; o que a mecânica não traz fica vazio
  function mecText(m) {
    if (m.mecanica === 900) return m.texto || '';
    var X = CXM[m.mecanica];
    if (!X) { var M = CA.mec[m.mecanica]; if (!M) return 'Mecânica ' + m.mecanica; X = { t: M[1], tCEI: M[2] }; }
    var TM = (CX && CX.termos) || {}, termo = function (g, k) { return k != null && TM[g] ? TM[g][k] || '' : ''; };
    var fill = function (t, v) { return String(t).replace(/\{(\w+)\}/g, function (x, k) { return v[k] != null ? v[k] : x; }); };
    var IA = CA.ia && CA.ia[m.chave];
    var V = {
      skill: m.skill != null ? skNum(m.skill) : '', origem: m.origem != null ? skNum(m.origem) : '',
      sombras: cxList((m.sombras || []).map(skNum), 'conjunction'),
      status: m.status != null ? cxStatus(m.status) : '', requer: m.requer != null ? cxStatus(m.requer) : '',
      nivel: fmt(m.nivel || 0, 1), segundos: cxSeg(m.ms), duracao: cxDur(m.ms), runa: m.runa != null ? cxItem(m.runa) : '',
      pct: fmt(m.pct || 0, 1), chance: fmt((m.porMil || 0) / 10, 1),
      item: m.item != null ? cxItem(m.item) : cxList(((IA && IA.i) || []).map(cxItem), 'disjunction'),
      itemAlterado: IA ? fill(IA.t, (IA.k || []).reduce(function (o, id, i) { o['skill' + (i + 1)] = skNum(id); return o; }, {})) : '',
      origens: cxList((m.origens || []).map(skNum), 'disjunction'), tipo: termo('tipo', m.tipo),
      opcoes: cxList((m.opcoes || []).map(function (o) { return fill(o.nivel === 0 ? TM.opcaoAprendida || '{skill} no nível aprendido' : o.ouAprendido ? TM.opcaoOuAprendida || '{skill} nível {nivel}' : TM.opcao || '{skill} nível {nivel}', { skill: skNum(o.skill), nivel: fmt(o.nivel, 1) }); }), 'disjunction'),
      skillsDasOpcoes: cxList((m.opcoes || []).map(function (o) { return skNum(o.skill); }), 'disjunction'),
      alvo: termo('alvo', m.alvo), arma: termo('arma', m.arma), elemento: cxEle(m.elemento),
      skillFixa: X.sf != null ? skNum(X.sf) : '', itemFixo: X['if'] != null ? cxItem(X['if']) : '', elementoFixo: cxEle(X.ef), homunculo: X.ho || '',
      pontos: fmt(m.pontos || 0, 1), area: fmt(m.area || 0, 1),
      golpes: m.golpes != null ? fill(TM.golpes || ', {golpes} golpes', { golpes: fmt(m.golpes, 1) }) : '',
      fixa: cxSeg(m.fixaMs), variavel: cxSeg(m.variavelMs), qtd: fmt(m.qtd || 0, 1), pctGasto: fmt(m.pctGasto || 0, 1), teto: fmt(m.teto || 0, 1),
      pctDano: fmt(m.pctDano || 0, 1), nivelHomunculo: fmt(m.nivelHomunculo || 0, 1), golpesPorSeg: fmt(m.golpesPorSeg || 0, 1),
      intervalo: m.intervaloMs != null ? fill(TM.intervalo || ', no máximo 1 sorteio a cada {intervalo} s', { intervalo: cxSeg(m.intervaloMs) }) : '',
      comprimento: fmt(m.comprimento || 0, 1), armaItem: m.armaItem != null ? cxItem(m.armaItem) : '',
      invocado: m.invocado != null ? ((Y.monById || {})[m.invocado] || { n: 'monstro ' + m.invocado }).n : ''
    };
    var t = m.comprimento != null && m.armaItem == null && X.tFL ? X.tFL : m.comprimento != null && X.tF ? X.tF
      : m.elemento != null && m.item != null && X.tCEI ? X.tCEI : m.elemento != null && X.tCE ? X.tCE
      : m.requer == null ? X.t : X.tCR || X.t + ((CX && CX.req) || ', só durante o efeito de {requer}');
    var label = fill(t, V).replace(/\s+/g, ' ').replace(/\s+([,.:;])/g, '$1').trim();
    return m.mecanica === 49 && m.arma === 'rifleInverno' ? label + ' (transformação e Marcs não entram no DPS simulado)' : label;
  }
  // mecânicas da Ascensão que o motor soma (as demais ficam só como texto)
  var IA_FX = {
    // Ying IV do Sumo Sacerdote: "ATQ +7% a mais" com o Martelo de Rossi (as chances de 20% para 35% são de procs, só texto)
    ROSSI: function (bb, B, add) { add(B, 'atkPct', 7); },
    COLERA_TIGRE: function (bb, B, add) {
      if (bb.eq.weapon.ref >= 9) { add(B, 'skill:Combo Esmagador', -50); add(B, 'skill:Garra de Tigre', 30); }
      if (bb.eq.weapon.ref >= 11) { add(B, 'skill:Combo Esmagador', -30); add(B, 'skill:Garra de Tigre', 30); }
    },
    JUST_RIFLE_FOGO: function (bb, B, add) { add(B, 'dmgAtkEle:Água:Magic', 10); },
    JUST_RIFLE_ENLOUQUECEDOR: function (bb, B, add, ia) {
      var v = /([0-9]+(?:[.,][0-9]+)?)\s*%/.exec(ia.t || '');
      if (v) add(B, 'dmgMagic', +v[1].replace(',', '.'));
    },
    JUST_COBRA_FAIXA: function (bb, B, add) { add(B, 'areaSk:Ferir Alvo', 21); add(B, 'skill:Ferir Alvo', 30); add(B, 'ferirSplashPct', 85); },
    JUST_COBRA_LINHA: function (bb, B, add) { add(B, 'dmgRanged', 10); if (B.ferirSplashPct) add(B, 'ferirSplashPct', 15); },
    JUST_COBRA_CONJURACAO: function (bb, B, add) { add(B, 'castVar', -15); add(B, 'skill:Ferir Alvo', 50); },
    JUST_ANACONDA_DISPARO: function (bb, B, add) { add(B, 'areaSetSk:Disparo Espalhado', 49); },
    JUST_ANACONDA_SP: function (bb, B, add) { add(B, 'spSk:Disparo Espalhado', -25); },
    JUST_ANACONDA_VELOCIDADE: function (bb, B, add) { add(B, 'afterCastSecSk:Disparo Espalhado', -0.4); add(B, 'skill:Disparo Espalhado', 30); },
    JUST_PITON_MISSIL: function (bb, B, add) { add(B, 'spSk:Lançar Míssil', -50); },
    JUST_PITON_DANO_MISSIL: function (bb, B, add) { add(B, 'skill:Lançar Míssil', 100); },
    JUST_MAMBA_ESPALHAR: function (bb, B, add) { add(B, 'critDmg', 10); add(B, 'mambaSplash', 1); },
    JUST_MAMBA_RAJADA: function (bb, B, add) { add(B, 'skill:Rajada Certeira', 75); },
    JUST_MAMBA_CONCENTRAR: function (bb, B, add) { add(B, 'dmgRanged', 10); },
    JUST_VIBORA_ANJO: function (bb, B, add) { add(B, 'skill:Descarregar Tambor', 25); }
  };
  function ascMec(bb, B, add, m, slot) {
    var fresh = /^(hpr|cha|cre|gun)$/.test(bb.cls);
    if (fresh && !m.requer) {
      var sid = acSid(m.skill), sk = sid && Y.skills[sid];
      var n = sk && sk.n.replace(/\s*\(.*\)\s*$/, '');
      if (n && m.mecanica === 3) add(B, 'cooldownSk:' + n, m.ms / 1000);
      if (n && m.mecanica === 4) add(B, 'skill:' + n, m.pct);
      if (n && m.mecanica === 18) add(B, 'baseSkill:' + n, m.pontos);
      if (n && m.mecanica === 19 && m.area) add(B, 'areaSk:' + n, m.area * m.area);
      if (n && m.mecanica === 24) add(B, 'useEndowSk:' + n, 1);
      if (n && m.mecanica === 26) {
        add(B, 'castFixSetSk:' + n, (m.fixaMs || 0) / 1000);
        add(B, 'castVarSetSk:' + n, (m.variavelMs || 0) / 1000);
      }
      if (bb.cls === 'cha' && m.mecanica === 37) add(B, 'tigerAlwaysCombo', 1);
      if (bb.cls === 'cha' && m.mecanica === 83) add(B, 'noSizePen', 1);
      if (bb.cls === 'hpr' && m.mecanica === 76) add(B, 'uninterrupt', 1);
    }
    if (CX && +CX.versao === 120) {
      // Aplicar apenas partes inequívocas do rebalanceamento; procs incompletos ficam só na descrição.
      var v120Names = {406:'Impacto Meteoro', 212:'Apunhalar', 2211:'Meteoro Escarlate',
        2450:'Maldição de Jormungand', 2447:'Pó de Diamante', 2448:'Implosão Tóxica'};
      var n120 = v120Names[m.skill];
      if (bb.cls === 'asx' && slot === 3 && m.mecanica === 4 && m.skill === 406) add(B, 'skill:' + n120, m.pct);
      if (bb.cls === 'sta' && m.skill === 212) {
        if (m.mecanica === 25) add(B, 'afterCastSecSk:' + n120, m.ms / 1000);
        if (m.mecanica === 19) add(B, 'areaSetSk:' + n120, m.area * m.area);
      }
      if (bb.cls === 'hwz' && m.skill === 2211 && m.mecanica === 3) add(B, 'cooldownSk:' + n120, m.ms / 1000);
      if (bb.cls === 'pro' && m.mecanica === 4 && [2450,2447,2448].indexOf(m.skill) !== -1) add(B, 'skill:' + n120, m.pct);
      if ((bb.cls === 'hwz' && m.mecanica === 17 && (m.origens || []).indexOf(2214) !== -1) ||
          (bb.cls === 'sg' && m.mecanica === 12 && m.porSegundo) ||
          (bb.cls === 'sta' && m.mecanica === 17 && m.porMilRaid)) return;
    }
    if (m.arma === 'rifleInverno' && (!bb.eq.weapon || bb.eq.weapon.id !== 1280623)) return;
    var AC_MEC = { 9: 1, 12: 1, 17: 1, 21: 1, 54: 1 };
    if (AC_MEC[m.mecanica]) { // autoconjurações da Ascensão: entram no dano esperado e na simulação
      var src = 'Ascensão ' + ROMAN[slot], ch = (m.porMil || 0) / 1000, o = { src: src, melee: m.arma === 'corpoACorpo', ranged: m.arma === 'distancia' || m.arma === 'arco' || m.arma === 'rifleInverno', self: m.alvo === 'si' };
      if (m.mecanica === 21) acPush(bb, B, m.skill, m.nivel, ch, Object.assign(o, { on: 'basic' }));
      else if (m.mecanica === 54) acPush(bb, B, m.skill, m.nivel, ch, Object.assign(o, { on: 'any' }));
      else if (m.mecanica === 9 || m.mecanica === 12) { var og = acSid(m.origem); if (og) acPush(bb, B, m.skill, m.nivel, ch, Object.assign(o, { on: 'skill', org: [og], perHit: m.mecanica === 9 })); }
      else if (m.mecanica === 17) {
        var orgs = (m.origens || []).map(acSid).filter(Boolean), op = m.opcoes || [];
        op.forEach(function (x) { acPush(bb, B, x.skill, x.nivel, ch / op.length, Object.assign({}, o, m.tipo ? { on: m.tipo === 'magia' ? 'magic' : 'any' } : { on: 'skill', org: orgs })); });
      }
    } else if (m.mecanica === 16) { // ITEM_ALTERADO: só vale com o item equipado
      var IA = CA.ia && CA.ia[m.chave];
      if (IA && IA_FX[m.chave] && Object.keys(bb.eq || {}).some(function (sl) { return bb.eq[sl] && IA.i.indexOf(bb.eq[sl].id) >= 0; })) IA_FX[m.chave](bb, B, add, IA);
    }
  }
  // ----- autoconjurações (Ascensão, equipamentos e cartas): habilidade de dano lançada sozinha com uma chance -----
  // on: 'basic' (ataque básico), 'magic' (habilidade mágica), 'any' (ataque básico ou qualquer habilidade), 'skill' (só as de org)
  var ACSN = null; // nome em português do simulador -> id (o texto do item cita o nome que o jogador vê)
  function acSimByName(n) {
    if (!ACSN) { ACSN = {}; Object.keys(Y.skills).forEach(function (id) { var s = Y.skills[id]; if (s.k !== 'b') ACSN[nrm(s.n.replace(/\s*\(.*\)\s*$/, ''))] = id; }); }
    return ACSN[nrm(n)] || null;
  }
  function acSid(x) { if (x && Y.skills[x]) return Y.skills[x].k !== 'b' ? x : null; var a = typeof x === 'number' || /^\d+$/.test(x) ? (SKI[x] || (Y.skid || {})[x]) : x, id = a && AKS[a]; return id && Y.skills[id] && Y.skills[id].k !== 'b' ? id : null; }
  function acPush(bb, B, skill, lv, ch, o) {
    var id = acSid(skill), ss = id && Y.skills[id]; if (!ss || !(ch > 0) || o.self) return;
    var learned = (bb.skills || {})[id] || 0;
    lv = !lv || o.learned ? Math.max(lv || 0, learned || (lv ? 0 : ss.max)) : lv;
    (B._acBasic = B._acBasic || []).push(Object.assign({ s: ss, lv: Math.max(1, Math.min(lv, ss.max)), ch: ch }, o));
  }
  // "12,5% de chance de autoconjurar [Onda de Choque] nv. 3", "5% de chance de conjurar Bolas de Fogo nível 5 ou no maior nível aprendido"
  var ACRX = /(\d+(?:[.,]\d+)?)\s*%\s*de\s+chance\s+de\s+(?:autoconjurar|conjurar|lan[çc]ar(?:\s+automaticamente)?)\s+(?:a\s+habilidade\s+)?\[?([^\[\]\n.;,]+?)\]?\s*(?:(?:em\s+)?(?:nv\.?|n[íi]vel)\s*(\d+)|(?:no|em)\s+(?:maior\s+)?n[íi]vel\s+aprendido)/i;
  function acTrigger(proc) {
    var p = String(proc || '');
    if (!p) return { on: 'basic' };
    var u = p.match(/^Ao usar \[([^\]]+)\]$/i); if (u) { var og = acSid(skFind(u[1])); return og ? { on: 'skill', org: [og] } : null; }
    if (/receb|sofr|equip|derrot|aprender|ativ[oa]/i.test(p) || !/^Ao realizar ataques/i.test(p)) return null;
    var mag = /m[áa]gic/i.test(p), fis = /f[íi]sic|b[áa]sic/i.test(p);
    return { on: mag && fis ? 'any' : mag ? 'magic' : 'basic', melee: /corpo a corpo/i.test(p), ranged: /dist[âa]ncia/i.test(p) };
  }
  E.hooks.push(function (bb, B) {
    var names = {}, refs = {}, list = [];
    E.SLOTS.forEach(function (sl) {
      var e = bb.eq[sl], it = e && Y.itemById[e.id]; if (!it || (E.itemFits && !E.itemFits(sl, it))) return;
      var k = E.norm(it.n); names[k] = 1; refs[k] = Math.max(refs[k] || 0, e.ref || 0);
      list.push({ e: e, x: it, it: it });
      (e.cards || []).forEach(function (c) { var x = c && Y.itemById[c]; if (x) { names[E.norm(x.n)] = 1; list.push({ e: e, x: x, it: it }); } });
      (e.gem || []).forEach(function (c) { var x = c && Y.itemById[c]; if (x) list.push({ e: e, x: x, it: it, g: 1 }); });
    });
    list.forEach(function (o) {
      (o.g ? E.gemFx(o.x) : o.x.fx || []).forEach(function (f) {
        var m = f.t && f.t.match(ACRX); if (!m || /em voc[êe]|no usu[áa]rio|em si mesmo/i.test(f.t)) return;
        var tr = acTrigger((f.c && f.c.proc) || (f.t.match(/^(Ao [^,]+),/) || [])[1]); if (!tr) return;
        var c = f.c ? Object.assign({}, f.c) : null; if (c) delete c.proc;
        if (c && Object.keys(c).length && !E.condMult(c, { b: bb, ref: o.e.ref || 0, names: names, refs: refs, grade: o.e.grade || 0, self: E.norm(o.it.n) })) return;
        acPush(bb, B, acSimByName(m[2]) || skFind(m[2]), m[3] ? +m[3] : 0, parseFloat(m[1].replace(',', '.')) / 100, Object.assign(tr, { src: o.x.n, learned: /aprendido/i.test(f.t) }));
      });
    });
  });
  function cApply(list, asc, z, B, add) {
    (list || []).forEach(function (ev) {
      var id = ev[0], v = ev[1], m = CMAP[id];
      if (id === 29) { ['Fogo', 'Água', 'Terra', 'Vento'].forEach(function (e) { add(B, 'resEle:' + e, v); }); return; }
      if (id === 30) { ['Sagrado', 'Sombrio', 'Fantasma', 'Maldito', 'Veneno'].forEach(function (e) { add(B, 'resEle:' + e, v); }); return; }
      if (!m) return; if (m[3] === 'caos' && !z.caos) return;
      var k = asc && id === 56 ? 'penAsc' : m[0], f = m[1] || 1;
      add(B, k, v * f); if (m[2]) add(B, m[2], v * f);
    });
  }
  E.hooks.push(function (bb, B, notes, add) {
    if (!bb.caos || !caosOn(bb)) return;
    var z = D.zoneOf(bb), pts = 0;
    Object.keys(bb.caos.n).forEach(function (id) { var n = CN[id]; if (!n) return; if (cCounts(n)) pts++; cApply(n.e, false, z, B, add); });
    ascTiersFor(bb).forEach(function (t) { cApply(t.e, true, z, B, add); (t.m || []).forEach(function (m) { ascMec(bb, B, add, m, t.slot); notes.push({ src: 'Ascensão ' + ROMAN[t.slot], t: mecText(m), on: true }); }); });
    B._caosPts = (B._caosPts || 0) + pts;
  });
  // ----- joias da Árvore do Caos (Joias de Yggdrasil e Joia Ying Yang) -----
  var CJW = {
    1280668: { n: 'Joia Guardião de Yggdrasil', s: { hpPct: 15, spPct: 15 }, t: 'HP e SP máximos +15%' },
    1280669: { n: 'Joia Sombra de Yggdrasil', s: { dmgMelee: 15 }, t: 'Dano físico corpo a corpo +15%' },
    1280670: { n: 'Joia Instinto de Yggdrasil', s: { dmgRanged: 15 }, t: 'Dano físico à distância +15%' },
    1280671: { n: 'Joia Mágica de Yggdrasil', s: { dmgMagic: 15 }, t: 'Dano mágico +15%' }
  };
  var CJYY = { id: 1280677, n: 'Joia Ying Yang', s: { pow: 10, sta: 10, wis: 10, spl: 10, con: 10, crt: 10 }, t: '+10 nos 6 traços' };
  var CJ_ONLY = { res: 1, mres: 1, ignResCaos: 1, patk: 1, smatk: 1, pow: 1, sta: 1, wis: 1, spl: 1, con: 1, crt: 1 };
  function cjPool() { var d = (Y.items || []).filter(function (x) { return x.id === 1280507; })[0]; return (d && d.jl) || []; }
  function cjSlots(bb) {
    var nj = 0, yy = false;
    Object.keys(bb.caos.n).forEach(function (id) { var n = CN[id]; if (!n || n.t !== 'joia') return; if (n.yy) yy = true; else nj++; });
    return { j: Math.min(2, nj), yy: yy };
  }
  function cjAdd(bb, s, z, B, add) { Object.keys(s).forEach(function (k) { if (CJ_ONLY[k] && !z.caos) return; add(B, k, s[k]); }); }
  E.hooks.push(function (bb, B, notes, add) {
    if (!bb.caos || !caosOn(bb)) return;
    var z = D.zoneOf(bb), sl = cjSlots(bb), pool = cjPool();
    (bb.caos.jw || []).slice(0, sl.j).forEach(function (j) {
      var J = j && CJW[j.id]; if (!J) return;
      cjAdd(bb, J.s, z, B, add);
      var r = Math.max(0, Math.min(3, j.r || 0));
      (j.l || []).slice(0, r).forEach(function (ix) { var L = pool[ix]; if (!L) return; var o = {}; L.k.forEach(function (k) { o[k] = L.v[r - 1]; }); cjAdd(bb, o, z, B, add); });
    });
    if (sl.yy && bb.caos.yy) cjAdd(bb, CJYY.s, z, B, add);
  });
  function cjCard() {
    var sl = cjSlots(b), pool = cjPool(), jw = b.caos.jw;
    var c = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, ['Joias do Caos']), h('span', { class: 'grow' }), h('small', { class: 'mut' }, ['itens próprios do YggIdle'])])]);
    c.appendChild(h('div', { class: 'tip' }, ['Joias de Yggdrasil: até 2 por personagem (podem ser iguais), uma em cada Encaixe de Joia comprado. A raridade e as linhas vêm do Lapidário, como na Joia do Destino: cada raridade libera 1 linha (até 3, Épica no topo). RES, MRES, Ignorar RES, P.ATQ, S.ATQM e traços só contam no Sombrio, no Inferno e no Abismo; o resto vale em todo o jogo. Nada disso vale em PvP, GvG nem Battleground.']));
    var grid = h('div', { class: 'cjgrid' });
    for (var i = 0; i < 2; i++) (function (i) {
      var on = i < sl.j, j = jw[i] || { id: 0, r: 0, l: [] };
      var box = h('div', { class: 'cjbox' + (on ? '' : ' off') }, [h('b', null, ['Encaixe ' + (i + 1)])]);
      var sel = h('select', { disabled: !on, on: { change: function (ev) { var v = +ev.target.value; if (!v) jw[i] = null; else jw[i] = { id: v, r: (jw[i] && jw[i].r) || 0, l: (jw[i] && jw[i].l) || [] }; refresh(true); } } });
      sel.appendChild(h('option', { value: 0 }, [on ? '— vazio —' : 'compre um Encaixe de Joia na árvore']));
      Object.keys(CJW).forEach(function (id) { sel.appendChild(h('option', { value: id, selected: +id === j.id }, [CJW[id].n])); });
      box.appendChild(sel);
      if (on && CJW[j.id]) {
        box.appendChild(h('div', { class: 'mut' }, ['Efeito base: ' + CJW[j.id].t]));
        var rs = h('select', { on: { change: function (ev) { j.r = +ev.target.value; j.l = (j.l || []).slice(0, j.r); refresh(true); } } });
        JLR.forEach(function (nm, r) { rs.appendChild(h('option', { value: r, selected: r === (j.r || 0) }, [nm])); });
        box.appendChild(h('label', { class: 'inl' }, ['Raridade ', rs]));
        j.l = j.l || [];
        for (var q = 0; q < 3; q++) (function (q) {
          var ok = q < (j.r || 0);
          var ls = h('select', { disabled: !ok, on: { change: function (ev) { var v = ev.target.value; if (v === '') j.l.splice(q, 1); else j.l[q] = +v; refresh(true); } } });
          ls.appendChild(h('option', { value: '' }, [ok ? '— linha vazia —' : 'liberada na raridade ' + JLR[q + 1]]));
          var grp = {};
          pool.forEach(function (L, ix) {
            var u = j.l.indexOf(ix); if (u >= 0 && u !== q) return;
            if (!grp[L.g]) { grp[L.g] = h('optgroup', { label: L.g }); ls.appendChild(grp[L.g]); }
            grp[L.g].appendChild(h('option', { value: ix, selected: j.l[q] === ix }, [L.n + ' +' + L.v[Math.max(0, (j.r || 1) - 1)]]));
          });
          box.appendChild(h('div', { class: 'line' }, [h('span', { class: 'mut' }, ['Linha ' + (q + 1)]), ls]));
        })(q);
      }
      grid.appendChild(box);
    })(i);
    var yb = h('div', { class: 'cjbox' + (sl.yy ? '' : ' off') }, [h('b', null, ['Encaixe Ying Yang'])]);
    var yc = h('input', { type: 'checkbox', checked: !!b.caos.yy, disabled: !sl.yy, on: { change: function (ev) { b.caos.yy = ev.target.checked ? 1 : 0; refresh(true); } } });
    yb.appendChild(h('label', { class: 'inl' }, [yc, CJYY.n]));
    yb.appendChild(h('div', { class: 'mut' }, [sl.yy ? 'Efeito base: ' + CJYY.t + ' (só no Sombrio, no Inferno e no Abismo). O efeito escondido, revelado no Abismo, não entra no cálculo.' : 'Compre um Encaixe Ying Yang (depois da Fúria do Legado) para usar. Só 1 por personagem, fora do limite de 2 joias.']));
    grid.appendChild(yb);
    c.appendChild(grid);
    return c;
  }
  function cAdj(id) { return (CADJ[id] || []).some(cHas); }
  function cHas(id) { return !!b.caos.n[id]; }
  function cExcl(n) { if (!n.x1) return null; var blk = null; Object.keys(b.caos.n).forEach(function (id) { var m = CN[id]; if (m && m.x1 === n.x1 && m.x2 !== n.x2) blk = m; }); return blk; }
  function cWhy(n) {
    if (cHas(n.i)) return null;
    if (n.off) return 'Em breve: ainda não aberto no jogo.';
    var ex = cExcl(n); if (ex) return 'Exclusivo: você já escolheu “' + ex.n + '”.';
    if (n.t !== 'entrada' && !cAdj(n.i)) return 'Precisa de um nó vizinho comprado.';
    if (cCounts(n) && cPts() >= 100) return 'Limite de 100 pontos atingido.';
    if (n.t === 'encaixe' && cCommon() < 30) return 'A Marca exige 30 nós comuns (você tem ' + cCommon() + ').';
    if (n.t === 'ascensao' && !cHas(7)) return 'Compre a Marca da Ascensão primeiro.';
    return '';
  }
  function cPrune() {
    var ok = {}, q = [];
    Object.keys(b.caos.n).forEach(function (id) { if (CN[id] && CN[id].t === 'entrada') { ok[id] = 1; q.push(+id); } });
    while (q.length) { var x = q.shift(); (CADJ[x] || []).forEach(function (y) { if (cHas(y) && !ok[y]) { ok[y] = 1; q.push(y); } }); }
    var rm = 0; Object.keys(b.caos.n).forEach(function (id) { if (!ok[id]) { delete b.caos.n[id]; rm++; } });
    if (cHas(7) && cCommon() < 30) { delete b.caos.n[7]; rm++; CA.nodes.forEach(function (n) { if (n.t === 'ascensao' && cHas(n.i)) { delete b.caos.n[n.i]; } }); cPrune(); }
    return rm;
  }
  var cView = null, cFind = '';
  var cDragNow = null;
  // aba Árvores da build: Árvore do Caos, Bênçãos de Freya e Influência de Marabô desta build (a página Árvores guarda as da conta)
  var bTreeView = 'caos';
  function tabCaos(t) {
    if (TM) { tabCaos0(t); return; }
    t.appendChild(h('nav', { class: 'tabs ttabs btabs' }, Object.keys(TKIND).map(function (k) {
      var n = k === 'caos' ? Object.keys((b.caos || {}).n || {}).length : (b[k] || []).length;
      return h('button', { class: k === bTreeView ? 'on' : '', on: { click: function () { bTreeView = k; drawTab(); } } }, [TKIND[k], h('small', null, [' ' + n])]);
    })));
    if (bTreeView === 'caos') { tabCaos0(t); return; }
    buildTreeEditor(t, bTreeView);
  }
  function buildTreeEditor(t, kind) {
    var ids = b[kind] || [];
    function upd(nw) { b[kind] = nw; save(); refresh(true); }
    var P = ACC[kind].presets;
    var sel = h('select', { class: 'psel' }, [h('option', { value: '' }, [P.length ? 'Presets da conta (' + P.length + ')…' : 'Nenhum preset na conta'])].concat(P.map(function (p, i) { return h('option', { value: i }, [p.n + ' · ' + p.d.length + ' nó(s)']); })));
    var top = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, [TKIND[kind] + ' desta build']), h('span', { class: 'grow' }), kind === 'marabo' ? zoneSel() : null,
      sel,
      h('button', { class: 'sm', title: 'Troca a marcação desta build pelo preset escolhido', on: { click: function () {
        if (sel.value === '') { toast('Escolha um preset'); return; } var p = P[+sel.value];
        if (ids.length && !confirm('Trocar a marcação desta build pelo preset “' + p.n + '”?')) return; upd(cl(p.d)); toast('Preset “' + p.n + '” na build'); } } }, ['Usar preset']),
      h('button', { class: 'sm', title: 'Guarda a marcação desta build como um preset da conta (página Árvores)', on: { click: function () {
        if (!ids.length) { toast('Nada marcado'); return; } if (P.length >= PRESET_MAX) { toast('Limite de ' + PRESET_MAX + ' presets nesta árvore'); return; }
        var n = prompt('Nome do preset:', b.name || ''); if (n === null) return; P.push({ n: n.trim() || b.name || 'Preset ' + (P.length + 1), d: cl(ids), ts: Date.now() }); acctSave(); drawTab(); toast('Preset salvo na conta'); } } }, ['Salvar como preset']),
      h('button', { class: 'sm ghost', on: { click: function () { if (ids.length && confirm('Desmarcar tudo em ' + TKIND[kind] + ' desta build?')) upd([]); } } }, ['Desmarcar tudo'])])]);
    top.appendChild(kind === 'freya' ? freyaEditor(ids, upd) : maraboEditor(ids, upd));
    t.appendChild(top);
    var cols = h('div', { class: 'gcols' }); (kind === 'freya' ? freyaSummary(ids) : maraboSummary(ids)).forEach(function (x) { cols.appendChild(x); }); t.appendChild(cols);
    t.appendChild(h('div', { class: 'tip' }, ['Esta marcação é da build e vai junto no Salvar, no Exportar e no Link. A página Árvores (no topo) continua guardando a marcação da conta e os presets.']));
  }
  function tabCaos0(t) {
    var pts = cPts(), F = ascFor(b), asc = CA.nodes.filter(function (n) { return n.t === 'ascensao' && cHas(n.i); }).length;
    var zeny = 0; Object.keys(b.caos.n).forEach(function (id) { if (CN[id]) zeny += CN[id].z || 0; });
    var c = h('div', { class: 'card caoshead' }, [h('div', { class: 'ch' }, [h('h3', null, ['Árvore do Caos']), h('span', { class: 'grow' }), zoneSel(),
      h('button', { class: 'sm ghost', on: { click: function () { if (confirm('Zerar a Árvore do Caos?')) { b.caos.n = {}; refresh(true); } } } }, ['Zerar árvore'])])]);
    c.appendChild(h('div', { class: 'kpis' }, [kpi('Pontos', pts + ' / 100', pts >= 100 ? 'warn' : ''), kpi('Caos dos pontos', fmt(caosCost(pts))), kpi('Caos da Ascensão', fmt(asc * 10000000)),
      kpi('Zeny dos nós', fmt(zeny)), kpi('Nós comuns', cCommon() + (cHas(7) ? ' · Marca ✓' : ' / 30 p/ Marca')), kpi('Corte fora do Caos', fmt(Math.max(0, Math.min(30, pts * 0.3) - D.penetration(R)), 1) + '%')]));
    if (!caosOn(b)) c.appendChild(h('div', { class: 'coffnote' }, [stepName(b.stp) + ': a Árvore do Caos está desligada neste step (✎ do step para ligar); aqui você pode montá-la, mas os bônus aparecem ', h('span', { class: 'coff' }, ['(em vermelho)']), ' no painel da direita, sem contar. ',
      h('button', { class: 'sm ghost', on: { click: function () { var s = b.steps[b.stp]; if (s) { s.caos = true; save(); refresh(true); toast('Árvore do Caos ligada no ' + stepName(b.stp)); } } } }, ['Ligar neste step'])]));
    var side = h('div', { class: 'row' }, [h('b', null, ['Ascensão: ']), F ? h('span', null, [F.n]) : h('span', { class: 'mut' }, ['sem Ascensão para esta classe']),
      F ? h('span', { class: 'seg2' }, ['yang', 'ying'].map(function (sd) { return h('button', { class: b.caos.side === sd ? 'on' : '', on: { click: function () { b.caos.side = sd; refresh(true); } } }, [sd === 'yang' ? '☀ Yang' : '☾ Ying']); })) : null,
      h('span', { class: 'grow' }),
      h('input', { placeholder: 'Buscar nó (nome ou efeito)…', value: cFind, style: 'min-width:220px', on: { input: function (e) { cFind = e.target.value; paint(); } } })]);
    c.appendChild(side);
    c.appendChild(h('div', { class: 'tip' }, ['Clique para comprar · clique num nó comprado para remover (os nós que ficarem soltos saem junto) · roda do mouse: zoom · arrastar: mover. Fora do Sombrio, do Inferno e do Abismo, cada ponto corta 0,3% do seu dano (até 30%); a Penetração de Redução devolve 1% por 1%.']));
    t.appendChild(c);
    // mapa
    var NS = 'http://www.w3.org/2000/svg';
    function S(tag, at) { var e = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }
    var X0 = -1110, Y0 = -1070, W0 = 1980, H0 = 2010;
    if (!cView) cView = { x: X0, y: Y0, w: W0, h: H0 };
    var svg = S('svg', { class: 'caosmap', viewBox: [cView.x, cView.y, cView.w, cView.h].join(' ') });
    var gE = S('g'), gN = S('g'); svg.appendChild(gE); svg.appendChild(gN);
    var ring = S('circle', { cx: 0, cy: 0, r: 120, class: 'cring' }); gE.appendChild(ring);
    var elE = [], elN = {};
    CA.edges.forEach(function (e) { var a = CN[e[0]], z = CN[e[1]]; if (!a || !z) return; var l = S('line', { x1: a.x, y1: a.y, x2: z.x, y2: z.y }); elE.push([l, e[0], e[1]]); gE.appendChild(l); });
    CA.nodes.forEach(function (n) {
      var g = S('g', { transform: 'translate(' + n.x + ',' + n.y + ')', class: 'cn t-' + n.t });
      var r = CRAD[n.t] || 8;
      if (n.t === 'notavel' || n.t === 'fim' || n.t === 'encaixe') g.appendChild(S('circle', { r: r + 5, class: 'halo' }));
      var shape = n.t === 'joia' || n.t === 'escolha' ? S('rect', { x: -r, y: -r, width: r * 2, height: r * 2, rx: 3, transform: 'rotate(45)' }) : S('circle', { r: r });
      shape.setAttribute('class', 'core'); shape.style.setProperty('--vc', VCOL[n.v] || '#ccc');
      g.appendChild(shape);
      if (n.t === 'ascensao') { var tx = S('text', { 'text-anchor': 'middle', dy: 4, class: 'ctx' }); tx.textContent = ROMAN[n.s] || ''; g.appendChild(tx); }
      if (n.t === 'encaixe') { var t2 = S('text', { 'text-anchor': 'middle', dy: 5, class: 'ctx big' }); t2.textContent = '✦'; g.appendChild(t2); }
      g.addEventListener('mouseenter', function (ev) { showTip(ev, cTip(n)); });
      g.addEventListener('mousemove', moveTip); g.addEventListener('mouseleave', hideTip);
      g.addEventListener('click', function (ev) {
        if (drag && drag.moved) return;
        if (cHas(n.i)) { delete b.caos.n[n.i]; var rm = cPrune(); hideTip(); refresh(true); if (rm) toast(rm + ' nó(s) soltos removidos junto'); return; }
        var w = cWhy(n); if (w) { toast(w); return; }
        b.caos.n[n.i] = 1; hideTip(); refresh(true);
      });
      elN[n.i] = g; gN.appendChild(g);
    });
    function paint() {
      var q = nrm(cFind);
      elE.forEach(function (x) { x[0].setAttribute('class', cHas(x[1]) && cHas(x[2]) ? 'got' : (cHas(x[1]) || cHas(x[2])) ? 'half' : ''); });
      CA.nodes.forEach(function (n) {
        var w = cWhy(n), st = cHas(n.i) ? 'got' : n.off ? 'off' : w === '' ? 'av' : 'lock';
        var hit = q && nrm(n.n + ' ' + n.d).indexOf(q) >= 0;
        elN[n.i].setAttribute('class', 'cn t-' + n.t + ' ' + st + (hit ? ' hit' : '') + (q && !hit ? ' dim' : ''));
      });
    }
    paint();
    // zoom e arrasto
    var drag = null;
    function setVB() { svg.setAttribute('viewBox', [cView.x, cView.y, cView.w, cView.h].join(' ')); }
    svg.addEventListener('wheel', function (e) {
      e.preventDefault(); var r = svg.getBoundingClientRect(), k = e.deltaY > 0 ? 1.15 : 1 / 1.15;
      var px = cView.x + (e.clientX - r.left) / r.width * cView.w, py = cView.y + (e.clientY - r.top) / r.height * cView.h;
      var nw = Math.max(200, Math.min(W0 * 1.4, cView.w * k)), nh = nw * cView.h / cView.w;
      cView.x = px - (px - cView.x) * nw / cView.w; cView.y = py - (py - cView.y) * nh / cView.h; cView.w = nw; cView.h = nh; setVB();
    }, { passive: false });
    // arrasto: preventDefault evita seleção de texto / arrastar nativo (os nós grandes têm texto e halo, e o
    // navegador "engolia" o mouseup, deixando o mapa preso ao cursor); os ouvintes da janela ficam registrados uma vez só
    svg.addEventListener('mousedown', function (e) { if (e.button !== 0) return; e.preventDefault(); drag = { x: e.clientX, y: e.clientY, vx: cView.x, vy: cView.y, moved: false }; cDragNow = { get: function () { return drag; }, end: function () { drag = null; }, move: onMove }; });
    svg.addEventListener('dragstart', function (e) { e.preventDefault(); });
    // toque: um dedo arrasta, dois dedos aproximam/afastam
    var pz = null;
    function tps(e) { return [].map.call(e.touches, function (t) { return [t.clientX, t.clientY]; }); }
    svg.addEventListener('touchstart', function (e) {
      var p = tps(e);
      if (p.length === 1) { pz = null; drag = { x: p[0][0], y: p[0][1], vx: cView.x, vy: cView.y, moved: false, touch: 1 }; }
      else if (p.length === 2) { drag = { moved: true, touch: 1 }; pz = { d: Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, cx: (p[0][0] + p[1][0]) / 2, cy: (p[0][1] + p[1][1]) / 2, v: { x: cView.x, y: cView.y, w: cView.w, h: cView.h } }; hideTip(); }
    }, { passive: true });
    svg.addEventListener('touchmove', function (e) {
      var p = tps(e), r = svg.getBoundingClientRect();
      if (pz && p.length === 2) {
        e.preventDefault(); var d = Math.hypot(p[0][0] - p[1][0], p[0][1] - p[1][1]) || 1, v = pz.v;
        var nw = Math.max(200, Math.min(W0 * 1.4, v.w * pz.d / d)), nh = nw * v.h / v.w;
        var fx = (pz.cx - r.left) / r.width, fy = (pz.cy - r.top) / r.height, px = v.x + fx * v.w, py = v.y + fy * v.h;
        var mx = ((p[0][0] + p[1][0]) / 2 - pz.cx) / r.width * nw, my = ((p[0][1] + p[1][1]) / 2 - pz.cy) / r.height * nh;
        cView.w = nw; cView.h = nh; cView.x = px - fx * nw - mx; cView.y = py - fy * nh - my; setVB(); return;
      }
      if (drag && drag.touch && p.length === 1 && drag.vx != null) {
        var dx = p[0][0] - drag.x, dy = p[0][1] - drag.y;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) < 6) return;
        e.preventDefault(); if (!drag.moved) hideTip(); drag.moved = true;
        cView.x = drag.vx - dx / r.width * cView.w; cView.y = drag.vy - dy / r.height * cView.h; setVB();
      }
    }, { passive: false });
    svg.addEventListener('touchend', function (e) {
      if (e.touches.length) { pz = null; return; } // sobrou um dedo depois da pinça: espera soltar
      var d = drag; pz = null; setTimeout(function () { if (drag === d) drag = null; }, 400); // o clique sintético vem depois do touchend
    });
    function onMove(e) {
      if (!drag) return;
      if (!e.buttons) { drag = null; return; } // botão já solto fora da janela
      var r = svg.getBoundingClientRect(); var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      if (!drag.moved) return;
      cView.x = drag.vx - dx / r.width * cView.w; cView.y = drag.vy - dy / r.height * cView.h; setVB();
    }
    if (!window._cDragOn) {
      window._cDragOn = 1;
      window.addEventListener('mousemove', function (e) { if (cDragNow) cDragNow.move(e); });
      window.addEventListener('mouseup', function () { var d = cDragNow; if (d) setTimeout(function () { d.end(); if (cDragNow === d) cDragNow = null; }, 0); });
      window.addEventListener('blur', function () { if (cDragNow) { cDragNow.end(); cDragNow = null; } });
    }
    var mapCard = h('div', { class: 'card caoswrap' }, [svg, h('div', { class: 'czoom' }, [
      h('button', { class: 'sm', title: 'Aproximar', on: { click: function () { cView.x += cView.w * .15; cView.y += cView.h * .15; cView.w *= .7; cView.h *= .7; setVB(); } } }, ['+']),
      h('button', { class: 'sm', title: 'Afastar', on: { click: function () { cView.x -= cView.w * .2; cView.y -= cView.h * .2; cView.w *= 1.4; cView.h *= 1.4; setVB(); } } }, ['−']),
      h('button', { class: 'sm', title: 'Centralizar', on: { click: function () { cView = { x: X0, y: Y0, w: W0, h: H0 }; setVB(); } } }, ['⌂'])]),
      h('div', { class: 'clegend' }, Object.keys(VNAME).map(function (k) { return h('span', null, [h('i', { style: 'background:' + VCOL[k] }), VNAME[k]]); }))]);
    t.appendChild(mapCard);
    // resumo
    var sum = {}, order = [];
    Object.keys(b.caos.n).forEach(function (id) { var n = CN[id]; (n && n.e || []).forEach(function (ev) { if (sum[ev[0]] == null) { sum[ev[0]] = 0; order.push(ev[0]); } sum[ev[0]] += ev[1]; }); });
    var tiers = ascTiersFor(b);
    tiers.forEach(function (tt) { (tt.e || []).forEach(function (ev) { if (sum[ev[0]] == null) { sum[ev[0]] = 0; order.push(ev[0]); } sum[ev[0]] += ev[1]; }); });
    var cols = h('div', { class: 'gcols' });
    var cS = h('div', { class: 'card' }, [h('h3', null, ['Bônus somados'])]);
    if (!order.length) cS.appendChild(h('div', { class: 'mut' }, ['Nenhum nó comprado.']));
    order.sort(function (a, c2) { return a - c2; }).forEach(function (id) {
      var ef = CA.ef[id] || ['?', 'pct', 'efeito ' + id], u = ef[1] === 'pct' ? '%' : ef[1] === 'ms' ? ' s' : ef[1] === 'permil' ? '‰' : '';
      var neg = CMAP[id] && CMAP[id][1] < 0 ? '−' : /^(REDUCAO|CUSTO_SP)/.test(ef[0]) && ef[0] !== 'REDUCAO_POS_CONJURACAO' && ef[0] !== 'REDUCAO_CONJURACAO' ? '−' : (ef[0] === 'REDUCAO_CONJURACAO' || ef[0] === 'REDUCAO_POS_CONJURACAO' ? '−' : '+');
      cS.appendChild(h('div', { class: 'kv' + ((CMAP[id] && !CSHOW[id]) || id === 29 || id === 30 ? ' calc' : '') }, [h('span', null, [ef[2]]), h('b', null, [(ef[1] === 'flag' ? '✓' : neg + fmt(ef[1] === 'ms' ? sum[id] / 1000 : sum[id], ef[1] === 'ms' ? 2 : 1) + u)])]));
    });
    cS.appendChild(h('div', { class: 'tip' }, ['Em dourado: entra no cálculo do planner. Os demais aparecem só como resumo (drop, EXP, regeneração, resistências a status…).']));
    cols.appendChild(cS);
    var cA = h('div', { class: 'card' }, [h('h3', null, ['Ascensão' + (F ? ' · ' + F.n : '')])]);
    if (!F) cA.appendChild(h('div', { class: 'mut' }, ['A Ascensão existe para as classes transcendidas e expandidas com Runa da Ascensão.']));
    else ['yang', 'ying'].forEach(function (sd) {
      var box = h('div', { class: 'ascside' + (b.caos.side === sd ? ' on' : '') }, [h('b', null, [sd === 'yang' ? '☀ Yang' : '☾ Ying'])]);
      (F.l[sd] || []).forEach(function (tt, i) {
        var node = CA.nodes.filter(function (n) { return n.t === 'ascensao' && n.s === i + 1; })[0], got = node && cHas(node.i) && b.caos.side === sd;
        var txt = (tt.e || []).map(cEfTxt).concat((tt.m || []).map(mecText));
        box.appendChild(h('div', { class: 'asct' + (got ? ' got' : '') }, [h('i', null, [ROMAN[i + 1]]), h('span', null, [txt.join('; ') || '—'])]));
      });
      cA.appendChild(box);
    });
    cA.appendChild(h('div', { class: 'tip' }, ['Cada nó de Ascensão custa 10.000.000 de Caos e não conta como ponto. A Marca exige 30 nós comuns.']));
    cols.appendChild(cA);
    t.appendChild(cols);
    t.appendChild(cjCard());
  }
  // efeito da Ascensão em texto ("-0,5 s Conjuração fixa", "+30% Dano à distância")
  function cEfTxt(ev) {
    var ef = CA.ef[ev[0]] || ['', '', 'efeito ' + ev[0]], neg = CMAP[ev[0]] && CMAP[ev[0]][1] < 0, v = ev[1];
    if (ef[1] === 'flag') return ef[2];
    var val = ef[1] === 'ms' ? fmt(v / 1000, 2) + ' s' : fmt(v, 1) + (ef[1] === 'pct' ? '%' : ef[1] === 'permil' ? '‰' : '');
    return (neg ? '-' : '+') + val + ' ' + ef[2];
  }
  function cTip(n) {
    var w = cWhy(n), got = cHas(n.i);
    var kids = [h('div', { class: 'ith' }, [h('span', { class: 'cdot', style: 'background:' + (VCOL[n.v] || '#ccc') }), h('span', null, [h('b', null, [n.n]), h('small', null, [(CTN[n.t] || n.t) + ' · ' + (VNAME[n.v] || n.v) + ' · profundidade ' + n.p])])])];
    if (n.d) kids.push(h('div', { class: 'tdesc' }, n.d.split(/;\s*/).map(function (x) { return h('div', null, [x]); })));
    if (n.t === 'ascensao') { var F = ascFor(b), tt = F && (F.l[b.caos.side] || [])[n.s - 1]; if (tt) kids.push(h('div', { class: 'tnote' }, [h('b', null, [F.n + ' · ' + (b.caos.side === 'yang' ? 'Yang' : 'Ying')])].concat((tt.e || []).map(function (ev) { return h('div', null, [cEfTxt(ev)]); })).concat((tt.m || []).map(function (m) { return h('div', null, [mecText(m)]); })))); }
    var cost = [];
    if (n.z) cost.push(fmt(n.z) + ' zeny');
    if (n.t === 'ascensao') cost.push('10.000.000 de Caos');
    else if (cCounts(n) && !got) cost.push(fmt(125000 + 83000 * cPts()) + ' de Caos (ponto ' + (cPts() + 1) + ')');
    if (cost.length) kids.push(h('div', { class: 'tip' }, ['Custo: ' + cost.join(' + ')]));
    if (n.x1 && /LINHA_DO_ZENY/.test(n.x1)) kids.push(h('div', { class: 'tip' }, ['Linha do Zeny: escolha só uma das três linhas.']));
    if (n.yy) kids.push(h('div', { class: 'tip' }, ['Encaixe exclusivo da Joia Ying Yang.']));
    kids.push(h('div', { class: 'tip ' + (got ? 'ok' : w ? 'bad' : 'ok') }, [got ? '✓ Comprado (clique para remover)' : w || 'Disponível: clique para comprar']));
    return h('div', { class: 'stip' }, kids);
  }

  // ----- consumíveis -----
  E.hooks.push(function (bb, B, notes, add) {
    (bb.cons || []).forEach(function (c) { var it = CONS[c.id]; if (!it || !c.on) return; Object.keys(it.s || {}).forEach(function (k) { add(B, k, it.s[k] * (c.q || 1)); }); });
  });
  var consQ = '', consKind = '';
  function consTip(it) {
    return h('div', { class: 'stip' }, [h('div', { class: 'ith' }, [itemIcon(it.id, 'ico lg'), h('span', null, [h('b', null, [it.n]), h('small', null, ['#' + it.id + (it.du ? ' · dura ' + it.du : '') + (it.w != null ? ' · peso ' + it.w : '')])])]),
      h('div', { class: 'tdesc' }, it.d.map(function (x) { return h('div', null, [x]); })),
      it.s ? h('div', { class: 'tdmg' }, ['No cálculo: ' + Object.keys(it.s).map(function (k) { return lblKey(k) + ' ' + (it.s[k] > 0 ? '+' : '') + it.s[k]; }).join(' · ')]) : h('div', { class: 'tip' }, ['Sem efeito numérico no planner.'])]);
  }
  function tabCons(t) {
    var c = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, ['Consumíveis em uso']), h('span', { class: 'grow' }),
      b.cons.length ? h('button', { class: 'sm ghost', on: { click: function () { b.cons = []; refresh(true); } } }, ['Remover todos']) : null])]);
    if (!b.cons.length) c.appendChild(h('div', { class: 'mut' }, ['Nenhum consumível. Adicione pela lista abaixo: comidas, poções, pergaminhos e itens de uso.']));
    b.cons.forEach(function (x, i) {
      var it = CONS[x.id]; if (!it) return;
      var row = h('div', { class: 'consrow' + (x.on ? ' on' : '') }, [
        h('input', { type: 'checkbox', checked: x.on, title: 'Ligado no cálculo', on: { change: function (e) { x.on = e.target.checked; refresh(true); } } }),
        itemIcon(it.id), h('span', { class: 'cn2' }, [h('b', null, [it.n]), h('small', null, [it.s ? Object.keys(it.s).map(function (k) { return lblKey(k) + ' ' + (it.s[k] > 0 ? '+' : '') + it.s[k]; }).join(' · ') : (it.d[1] || it.d[0] || '')])]),
        it.du ? h('span', { class: 'chip' }, [it.du]) : null,
        h('button', { class: 'sm ghost', on: { click: function () { b.cons.splice(i, 1); refresh(true); } } }, ['×'])]);
      tipOn(row, function () { return consTip(it); }); c.appendChild(row);
    });
    t.appendChild(c);
    var c2 = h('div', { class: 'card' }, [h('h3', null, ['Adicionar consumível'])]);
    var q = h('input', { placeholder: 'Buscar por nome ou efeito…', value: consQ, style: 'flex:1' }), list = h('div', { class: 'conslist' }), chips = h('div', { class: 'cfil' }), cnt = h('span', { class: 'mut' });
    var KIND = [['', 'Todos'], ['calc', 'Mudam atributos'], ['buff', 'Buffs e comidas'], ['cura', 'Cura e recuperação'], ['pergaminho', 'Pergaminhos de habilidade'], ['arma', 'Propriedade da arma'], ['mascote', 'Mascotes'], ['util', 'Utilidades'], ['caixa', 'Caixas']];
    function kOk(it, k) { return !k || (k === 'calc' ? !!it.s || it.d.some(parseGrant) : (it.k || 'util') === k); }
    function drawChips() {
      chips.innerHTML = '';
      KIND.forEach(function (k) {
        var n = (Y.consum || []).filter(function (it) { return kOk(it, k[0]); }).length;
        chips.appendChild(h('button', { class: consKind === k[0] ? 'on' : '', on: { click: function () { consKind = k[0]; drawChips(); fill(); } } }, [k[1] + ' ', h('small', null, [String(n)])]));
      });
    }
    c2.appendChild(h('div', { class: 'row' }, [q, cnt])); c2.appendChild(chips);
    function fill() {
      list.innerHTML = ''; var s = nrm(consQ), n = 0;
      (Y.consum || []).forEach(function (it) {
        if (!kOk(it, consKind)) return;
        if (s && nrm(it.n + ' ' + it.d.join(' ')).indexOf(s) < 0) return; n++;
        var has = b.cons.some(function (x) { return x.id === it.id; });
        var el = h('button', { class: 'consit' + (has ? ' on' : ''), on: { click: function () { if (has) return; b.cons.push({ id: it.id, on: true }); refresh(true); } } }, [itemIcon(it.id), h('span', null, [h('b', null, [it.n]), h('small', null, [it.s ? Object.keys(it.s).map(function (k) { return lblKey(k) + ' ' + (it.s[k] > 0 ? '+' : '') + it.s[k]; }).join(' · ') : (it.d[1] || it.d[0] || '').slice(0, 80)])])]);
        tipOn(el, function () { return consTip(it); }); list.appendChild(el);
      });
      if (!n) list.appendChild(h('div', { class: 'mut' }, ['Nada encontrado.']));
      cnt.textContent = n + ' de ' + (Y.consum || []).length + ' itens';
    }
    q.addEventListener('input', function () { consQ = q.value; fill(); }); drawChips(); fill();
    c2.appendChild(list);
    c2.appendChild(h('div', { class: 'tip' }, ['Dados, ícones e descrições da wiki do YggIdle. Comidas de atributo do mesmo tipo não acumulam no jogo: ligue só uma de cada.']));
    t.appendChild(c2);
  }

  // ----- fórmulas do jogo -----
  function tabForm(t) {
    var F = [
      ['Pontos de atributo', 0, ['Custo para subir um atributo de x para x+1: ⌊(x − 1) / 10⌋ + 2 (até 100); de 100 a 119: 4 × ⌊(x − 100) / 5⌋ + 16; de 120 em diante: entre 32 e 36 por ponto (estimativa, o valor exato não é publicado).', 'Atributos vão até 130 e o nível máximo é 175.', 'Total de pontos por nível: tabela de renewal do rAthena (servidor do YggIdle) + 52 para as transcendentais. Nível 99: 1.325; nível 175: 3.330 (expandidas: 1.273 e 3.278).', 'No YggIdle as classes básicas são as “T” (transcendentais): começam no nível 1 com 100 pontos e têm +25% de HP e SP. Classes expandidas começam com 48.'], function () { return 'Seus pontos: ' + ptsUsedTxt(); }],
      ['Traços (4ª classe)', 1, ['Pontos de traço: (nível − 100) × 3 + 3.', 'P.ATQ = ⌊POD / 3⌋ + ⌊CON / 5⌋ · S.ATQM = ⌊FEI / 3⌋ + ⌊CON / 5⌋.', 'RES = STA + ⌊STA / 3⌋ × 5 · MRES = SAB + ⌊SAB / 3⌋ × 5.', 'H.PLUS = CRV · C.RATE = ⌊CRV / 3⌋.', 'No YggIdle os traços e os atributos de 4ª classe só valem no Mundo Sombrio, no Portal do Inferno e no Abismo de Ácido.'], function () { return 'P.ATQ ' + R.patk + ' · S.ATQM ' + R.smatk + ' · RES ' + R.res + ' · MRES ' + R.mres; }],
      ['ATQ de status', 0, ['Corpo a corpo: FOR + ⌊DES / 5⌋ + ⌊SOR / 3⌋ + ⌊nível / 4⌋ + 5 × POD.', 'À distância: troque FOR por DES (e DES por FOR).', 'No golpe, o ATQ de status conta em dobro e o ATQ da arma é multiplicado pelo ajuste de tamanho.'], function () { return 'ATQ de status: ' + R.batk; }],
      ['ATQM', 0, ['ATQM de status = INT + ⌊INT / 2⌋ + ⌊DES / 5⌋ + ⌊SOR / 3⌋ + ⌊nível / 4⌋ + 5 × FEI.', 'ATQM total = (status + arma + refino + equipamentos) × (1 + ATQM% / 100).'], function () { return 'ATQM: ' + R.matk; }],
      ['Precisão e Esquiva', 0, ['Precisão = nível + DES + ⌊SOR / 3⌋ + 175 + 2 × CON + bônus.', 'Esquiva = nível + AGI + ⌊SOR / 5⌋ + 100 + 2 × CON + bônus.', 'Esquiva perfeita = SOR + 10 + bônus × 10 (em décimos de %).', 'Chance de acertar o monstro = 80 + sua Precisão − (nível + AGI + 100 do monstro), entre 5% e 100%.'], function () { return 'Precisão ' + R.hit + ' · Esquiva ' + R.flee; }],
      ['Crítico', 1, ['Chance = 1 + SOR × 0,3 + bônus (o planner mostra em %).', 'Dano crítico no YggIdle: 1,4 × (1 + extra × eficiência × (1 − sobra / 100)), onde extra = dano crítico (%) + C.RATE.', 'Eficiência = 1 − 0,5 × min(Defesa Crítica, 30) / 30: contra 30 ou mais, o extra rende a metade.', 'Sobra = Defesa Crítica − extra / 2 (cada 2 pontos de extra tiram 1 ponto da defesa).', 'Defesa Crítica: mapa comum 0,3 por ponto da Árvore do Caos (até 30); Chefenias e LHZ 30; Sombrio 40; Inferno e Abismo 50; PvP 0.', 'Exemplo da wiki com 100% de dano crítico: 2,8× sem pontos na árvore, 2,52× com 40 pontos e 2,1× com 100.'], function () { return 'Seu multiplicador agora: ' + fmt(D.critMult(R, b), 2) + '× (Defesa Crítica ' + fmt(D.critDef(R, b), 1) + ')'; }],
      ['Velocidade de ataque', 0, ['ASPD = ⌊√(DES² / 5 (ou / 7 à distância) + AGI² / 2) / 4 + 196⌋ − penalidade da arma da classe + bônus.', 'Movimento do ataque (ms) = 2000 − ASPD × 10, reduzido pela velocidade de ataque %. Intervalo entre ataques = 2 × movimento.', 'Limite configurável na aba Status (padrão 193).'], function () { return 'ASPD efetiva ' + R.aspdEff + ' · ' + fmt(R.aps, 2) + ' ataques/s'; }],
      ['HP e SP', 0, ['HP base cresce com o nível conforme a tabela da classe; HP = base × (1 + VIT / 100) × 1,25 (transcendidas) + bônus, depois × (1 + HP% / 100).', 'SP = base × (1 + INT / 100) × 1,25 (transcendidas) + bônus, depois × (1 + SP% / 100).'], function () { return 'HP ' + fmt(R.hp) + ' · SP ' + fmt(R.sp); }],
      ['Defesas', 0, ['Redução por DEF do alvo: dano × (4000 + DEF) / (4000 + DEF × 10). DEF de status (subtrativa) = ⌊(nível + VIT) / 2 + AGI / 5⌋.', 'Redução por DEFM: dano × (1000 + DEFM) / (1000 + DEFM × 10). DEFM de status = ⌊INT + nível / 4 + (DES + VIT) / 5⌋.', 'RES e MRES reduzem o dano em RES / (RES + 400).'], function () { return 'DEF ' + R.def + ' + ' + R.def2 + ' · DEFM ' + R.mdef + ' + ' + R.mdef2; }],
      ['Conjuração', 1, ['Conjuração variável = base × (1 − √((DES × 2 + INT) / 530)) × (1 + bônus % / 100). Some 265 de DES × 2 + INT para zerar.', 'No YggIdle a conjuração fixa tem no máximo 0,5 s.', 'Pós-conjuração = base × (1 + bônus % / 100); o ciclo usa o maior entre a pós-conjuração e o movimento do ataque.'], function () { return 'Fator de conjuração variável: ' + fmt(R.castScale * 100, 1) + '%'; }],
      ['Dano físico', 0, ['Golpe = (2 × ATQ de status + ATQ da arma × tamanho + refino + ATQ de equipamentos) × (1 + ATQ% / 100) × razão da habilidade × elemento × modificadores × redução por DEF × (1 + P.ATQ / 100).', 'Modificadores: cada grupo soma dentro de si e multiplica os outros (dano físico/geral, raça, elemento do alvo, chefe/comum, tamanho, elemento do ataque).', 'Variação da arma: ±5% por nível da arma.'], null],
      ['Dano mágico', 0, ['Golpe = ATQM × razão × elemento × modificadores × redução por DEFM × (1 + S.ATQM / 100), variando ±5%.'], null],
      ['Elementos', 1, ['Tabela de elementos com as mudanças do YggIdle: um elemento contra ele mesmo resiste menos (25%, 15%, 10% e 5% nos níveis 1 a 4).', 'Resistência elemental do jogador tem teto de 90%.'], null],
      ['Árvore do Caos', 1, ['Custo em Caos do ponto n = 125.000 + 83.000 × (n − 1). Total de n pontos = 125.000 × n + 83.000 × n × (n − 1) / 2 (10 pontos = 4.985.000; 100 pontos = 423.350.000).', 'Nós de Ascensão: 10.000.000 de Caos cada, não contam como ponto. A Marca exige 30 nós comuns. Máximo de 100 pontos.', 'Fora do Sombrio, do Inferno e do Abismo, cada ponto corta 0,3% do seu dano (até 30%).'], function () { return cPts() + ' pontos · ' + fmt(caosCost(cPts())) + ' de Caos'; }],
      ['Aura e Penetração de Redução', 1, ['Aura (quanto do dano passa): Sombrio 30%, Inferno/Abismo 20%, Invasão de LHZ 70%, Chefenia de Season 30%, chefe da Chefenia de Guild 5%.', 'Penetração de Redução tira 1% do corte por 1%: árvore até 25%, Ascensão V +5%, Joias de Yggdrasil até 20%, total de 50% (Joia Ying Yang e Revanche passam do total).', 'Monstros do Sombrio têm 1.200 de RES/MRES e os do Inferno 2.000 (o planner aplica RES / (RES + 400), com o “Ignora RES no Caos”).'], function () { var z = D.zoneMult(R, b, {}, false); return z.zone + ': passa ' + fmt(z.mult * 100, 1) + '% do dano · Penetração ' + fmt(z.pen, 1) + '%'; }],
      ['Buffs e outras regras do YggIdle', 1, ['Buffs do Ferreiro duram 5 minutos.', 'Nada das regras do Legado (aura, Defesa Crítica, corte da árvore) vale em PvP, GvG ou Battleground.', 'Chefes do Legado esperam 3 s depois de cada habilidade.'], null]
    ];
    var c = h('div', { class: 'card' }, [h('h3', null, ['Fórmulas do jogo']), h('div', { class: 'tip' }, ['Fórmulas usadas pelo planner. As marcadas com ', h('span', { class: 'ybadge inl' }, ['Y']), ' são regras próprias do YggIdle, tiradas da wiki do jogo. O valor em verde é o da sua build agora.'])]);
    t.appendChild(c);
    var grid = h('div', { class: 'fgrid' });
    F.forEach(function (f) {
      grid.appendChild(h('div', { class: 'card fcard' }, [h('div', { class: 'ch' }, [h('h3', null, [f[0]]), f[1] ? h('span', { class: 'ybadge inl', title: 'Regra do YggIdle' }, ['Y']) : null]),
        h('ul', { class: 'bul' }, f[2].map(function (x) { return h('li', null, [x]); })), f[3] ? h('div', { class: 'fval' }, [f[3]()]) : null]));
    });
    t.appendChild(grid);
    t.appendChild(skFormCard());
  }

  // ----- card de fórmulas das habilidades (aba Fórmulas) -----
  var skfF = { q: '', cls: '', k: '' }, skfIdx = null;
  var HLT = { lv: 'Nv golpes', lv2: 'Nv + 2 golpes', bowl: '3 golpes com espada de duas mãos, 2 com as outras armas', size: '1, 2 ou 3 golpes conforme o tamanho do alvo (P/M/G)',
    wblade: '⌊Nv / 2⌋ + 1 golpes', dagger2: '2 golpes com adaga, 1 com as outras armas', pwave: 'Nv + 2 ondas (o dobro com Livro ou Cajado)', wball: '1 / 1 / 9 / 9 / 25 golpes',
    half: '⌈Nv / 2⌉ golpes', lv4: '4 golpes', meteor: '⌈Nv / 2⌉ + 2 meteoros', blitz: '2 golpes' };
  var ATN = { str: 'FOR', agi: 'AGI', vit: 'VIT', int: 'INT', dex: 'DES', luk: 'SOR' };
  function pctN(x) { return fmt(x, 2) + '%'; }
  function skFormula(ss) {
    var m = ss.m || [0, 0], f = !m[1] ? pctN(m[0]) : !m[0] ? pctN(m[1]) + ' × Nv' : pctN(m[0]) + ' + ' + pctN(m[1]) + ' × Nv';
    if (ss.si) f += ' + ' + fmt(ss.si, 2) + ' × INT';
    if (ss.strl) f += ' + FOR × Nv';
    if (ss.m[1] && (ss.si || ss.strl || ss.sf || ss.bl)) f = '(' + f + ')';
    if (ss.sf) f += ' × (1 + ' + Object.keys(ss.sf).map(function (k) { return fmt(ss.sf[k] * 100, 2) + '% × ' + (ATN[k] || k); }).join(' + ') + ')';
    if (ss.bl) f += ' × nível de base / 100';
    var lines = [(ss.k === 'm' ? 'Dano mágico: ' : 'Dano físico: ') + f + ' do ' + (ss.k === 'm' ? 'ATQM' : 'ATQ')];
    if (ss.sp2) lines.push('Dano dobrado com lança.');
    var hx = ss.hl && HLT[ss.hl] ? HLT[ss.hl] : (ss.h || 1) + ' golpe' + ((ss.h || 1) > 1 ? 's' : '');
    lines.push('Golpes: ' + hx + ((ss.ph || ss.hl) ? ' — o % vale para cada golpe' : (ss.h || 1) > 1 ? ' — o % é dividido entre os golpes' : ''));
    var ex = []; if (ss.e) ex.push('Elemento: ' + ss.e); if (ss.a > 1) ex.push('Área'); if (ss.max) ex.push('Nível máximo ' + ss.max);
    if (ex.length) lines.push(ex.join(' · '));
    return lines;
  }
  var S3N = {}; ((Y.sk3 || {}).cls || []).forEach(function (c) { S3N['3:' + c.k] = c.n; });
  function clsName3(c) { return S3N[c] || (Y.classById[c] || {}).n || c; }
  // fórmula das habilidades das 3ª classes pela tabela do cliente: "1.050% + 150% × Nv" quando cresce em passo fixo
  function sk3Formula(x) {
    var ci = -1, col = '';
    (x.c || []).forEach(function (c, i) { if (ci < 0 && /^(ATQM?|Dano)\b/i.test(c)) { ci = i; col = c; } });
    var out = [], tp = x.f === 'm' ? 'mágico' : 'físico', base = x.f === 'm' ? 'ATQM' : 'ATQ';
    if (ci >= 0) {
      var v = x.l.map(function (r) { var m = String(r[ci] || '').match(/^([\d.]+(?:,\d+)?)\s*%$/); return m ? +m[1].replace(/\./g, '').replace(',', '.') : null; });
      if (v.every(function (n) { return n != null; }) && v.length) {
        var st = v.length > 1 ? v[1] - v[0] : 0, lin = v.every(function (n, i) { return Math.abs(n - (v[0] + st * i)) < 1e-6; });
        if (lin && st) { var a0 = v[0] - st; out.push('Dano ' + tp + ': ' + (a0 ? fmt(a0) + '% + ' : '') + fmt(st) + '% × Nv do ' + base + (v.length > 1 ? ' (' + fmt(v[0]) + '% no Nv 1, ' + fmt(v[v.length - 1]) + '% no Nv ' + v.length + ')' : '')); }
        else out.push('Dano ' + tp + ' por nível: ' + v.map(function (n, i) { return 'Nv ' + (i + 1) + ' ' + fmt(n) + '%'; }).join(' · ') + ' do ' + base);
      } else out.push('Dano ' + tp + ' por nível (' + col + '): ' + x.l.map(function (r, i) { return 'Nv ' + (i + 1) + ' ' + r[ci]; }).join(' · '));
    } else out.push('Dano ' + tp + ': o cliente não traz a % por nível; veja a descrição.');
    if (/n[íi]vel de base/i.test(x.d || '')) out.push('O dano é afetado pelo nível de base.');
    if (x.c && x.c.length > (ci >= 0 ? 1 : 0)) out.push('Outras colunas da tabela: ' + x.c.filter(function (c, i) { return i !== ci; }).join(', ') + ' (abra para ver por nível).');
    out.push('Tabela do cliente do YggIdle. Esta classe ainda não é jogável no planner, então não há valor com a sua build.');
    return out;
  }
  function skfBuild() {
    if (skfIdx) return skfIdx;
    var map = {}, list = [];
    (Y.classes || []).forEach(function (c) {
      (Y.trees[c.id] || []).forEach(function (tb) {
        tb.sk.forEach(function (s) {
          var o = map[s[0]];
          if (!o) { o = map[s[0]] = { ae: s[0], max: s[1], cls: [], n: skLabel(s[0]) }; list.push(o); }
          if (o.cls.indexOf(c.id) < 0) o.cls.push(c.id);
        });
      });
    });
    // 3ª classes e classes expandidas (data/skills3.js): ainda não jogáveis no planner, entram pela tabela do cliente
    ((Y.sk3 || {}).cls || []).forEach(function (c) {
      c.sk.forEach(function (a) {
        var x = Y.sk3.d[a] || {}, o = map[a];
        if (!o) { o = map[a] = { ae: a, max: x.max || 1, cls: [], n: skLabel(a) }; list.push(o); }
        if (o.cls.indexOf('3:' + c.k) < 0) o.cls.push('3:' + c.k);
        if (!o.s3) o.s3 = x;
      });
    });
    list.forEach(function (o) {
      var d = (Y.sk2 && Y.sk2[o.ae]) || {}, sid = AKS[o.ae], ss = sid && Y.skills[sid];
      o.ss = ss && ss.k !== 'b' ? ss : null;
      o.kind = o.ss ? (o.ss.k === 'm' ? 'm' : 'f') : o.s3 && o.s3.f !== 'o' ? o.s3.f : 'o';
      o.key = [o.n, d.en || '', o.ae].join(' ').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    });
    list.sort(function (a, c) { return a.n.localeCompare(c.n, 'pt-BR'); });
    return (skfIdx = list);
  }
  function skFormCard() {
    var list = skfBuild();
    var box = h('div', { class: 'skfl' }), cnt = h('small', { class: 'skfc' });
    var q = h('input', { type: 'search', class: 'skfq', placeholder: 'Buscar habilidade (português, inglês ou código)…', value: skfF.q, on: { input: function () { skfF.q = q.value; draw(); } } });
    var sc = h('select', { on: { change: function () { skfF.cls = sc.value; draw(); } } }, [h('option', { value: '' }, ['Todas as classes']), h('option', { value: 'cur' }, ['Minha classe (' + ((Y.classById[b.cls] || {}).n || b.cls) + ')'])]
      .concat([h('optgroup', { label: 'Classes do planner' }, (Y.classes || []).filter(function (c) { return (Y.trees[c.id] || []).length; }).map(function (c) { return h('option', { value: c.id }, [c.n]); }))])
      .concat((Y.sk3 || {}).cls ? [h('optgroup', { label: '3ª classes e expandidas' }, [h('option', { value: '3:*' }, ['Todas as 3ª classes'])].concat(Y.sk3.cls.map(function (c) { return h('option', { value: '3:' + c.k }, [c.n]); })))] : []));
    sc.value = skfF.cls;
    var sk = h('select', { on: { change: function () { skfF.k = sk.value; draw(); } } }, [h('option', { value: '' }, ['Todos os tipos']), h('option', { value: 'd' }, ['Só de dano']),
      h('option', { value: 'f' }, ['Dano físico']), h('option', { value: 'm' }, ['Dano mágico']), h('option', { value: 'o' }, ['Suporte e outras'])]);
    sk.value = skfF.k;
    function draw() {
      var qq = skfF.q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(), ci = skfF.cls === 'cur' ? b.cls : skfF.cls;
      var res = list.filter(function (o) {
        if (ci === '3:*' ? !o.cls.some(function (c) { return c.indexOf('3:') === 0; }) : ci && o.cls.indexOf(ci) < 0) return false;
        if (skfF.k === 'd' ? o.kind === 'o' : skfF.k && o.kind !== skfF.k) return false;
        return !qq || qq.split(/\s+/).every(function (w) { return o.key.indexOf(w) >= 0; });
      });
      var LIM = 60; box.innerHTML = '';
      cnt.textContent = res.length + ' habilidade' + (res.length === 1 ? '' : 's') + (res.length > LIM ? ' · mostrando ' + LIM + ', refine a busca' : '');
      res.slice(0, LIM).forEach(function (o) {
        var cl = o.cls.map(clsName3);
        var sum = h('summary', null, [skillIcon(o.ae), h('span', { class: 'skfn' }, [h('b', null, [o.n]), h('small', null, [cl.slice(0, 3).join(', ') + (cl.length > 3 ? ' +' + (cl.length - 3) : '')])]),
          h('span', { class: 'skfk k' + o.kind }, [o.kind === 'm' ? 'Mágico' : o.kind === 'f' ? 'Físico' : 'Outra'])]);
        var body = h('div', { class: 'skfb' });
        var det = h('details', { class: 'skfi' }, [sum, body]);
        if (o.ss) {
          var L = o.ss.max, val = R ? fmt(D.ratioFull(R, o.ss, L)) + '% × ' + D.hitsOf(o.ss, L, R) + ' golpe(s) no Nv ' + L + ' com a sua build' : null;
          body.appendChild(h('ul', { class: 'bul' }, skFormula(o.ss).map(function (x) { return h('li', null, [x]); })));
          if (val) body.appendChild(h('div', { class: 'fval' }, [val]));
        } else if (o.s3 && o.s3.f !== 'o') body.appendChild(h('ul', { class: 'bul' }, sk3Formula(o.s3).map(function (x) { return h('li', null, [x]); })));
        det.addEventListener('toggle', function () {
          if (!det.open || det._f) return; det._f = 1;
          body.appendChild(skTipFull(o.ae, o.max, o.max));
        });
        box.appendChild(det);
      });
      if (!res.length) box.appendChild(h('div', { class: 'tip' }, ['Nenhuma habilidade encontrada.']));
    }
    draw();
    return h('div', { class: 'card skfcard' }, [h('div', { class: 'ch' }, [h('h3', null, ['Fórmulas das habilidades'])]),
      h('div', { class: 'tip' }, ['Todas as habilidades das árvores do jogo, incluindo as das 3ª classes e classes expandidas. As de dano mostram a fórmula usada pelo planner e o valor com a sua build (nas 3ª classes, a fórmula vem da tabela do cliente do jogo); abra uma habilidade para ver a descrição do YggIdle e a tabela por nível.']),
      h('div', { class: 'skfbar' }, [q, sc, sk]), cnt, box]);
  }

  // ---------- aba Tutores (builds recomendadas, curadoria em data/destaques.js) ----------
  var TUT = Y.tutores || {}, DEST = (Y.destaques || []).map(function (x, i) { return Object.assign({ _i: i }, x); });
  var TAGC = { farm: '#74b85a', chefe: '#d0613f', iniciante: '#5f8de0', pvp: '#a274d8', suporte: '#e6c86b', endgame: '#e8c477' };
  var tutF = { cls: 'cur', tag: null, q: '' };
  function verCmp(a, b2) { a = String(a || '0').split('.'); b2 = String(b2 || '0').split('.'); for (var i = 0; i < 3; i++) { var d = (+a[i] || 0) - (+b2[i] || 0); if (d) return d; } return 0; }
  // aceita qualquer formato do Importar: JSON, código do Exportar ou link do botão Link (#b=…); link curto não (precisa abrir no navegador)
  function destBuild(d) {
    return (d.code ? readCode(d.code) : Promise.resolve(Object.assign({}, d.build || {}))).then(function (o) {
      o.cls = o.cls || d.cls; if (!o.name) o.name = d.t; if (d.lv && !o.lv) o.lv = d.lv; if (d.sex && !o.sex) o.sex = d.sex;
      return ensure(o);
    });
  }
  function openDest(d) {
    var lib = libGet();
    if (!(curId && lib[curId] && savedSnap === snap()) && !confirm('Abrir “' + d.t + '”? A build atual tem alterações não salvas e será substituída.')) return;
    destBuild(d).then(function (o) {
      b = o; curId = null; savedSnap = null; draftNewBuild(); try { localStorage.removeItem(CUR); } catch (e) { }
      simRes = null; closeModal(); syncHeader(); refresh(); updateState(); goTab('guide'); toast('Build de ' + ((TUT[d.tutor] || {}).n || 'tutor') + ' aberta');
    }, function (e) { toast('Não foi possível abrir a build: ' + e.message); });
  }
  function tutAvatar(k, cls) { var t = TUT[k] || {}; return h('span', { class: 'tav ' + (cls || ''), style: '--lc:' + Y.lineColor(t.cls || 'nov') }, [spriteEl(t.cls || 'nov', 'head', t.sex)]); }
  function tagChip(tg) { var c = TAGC[String(tg).toLowerCase()]; return h('span', { class: 'ttag', style: c ? '--tc:' + c : '' }, [tg]); }
  function destCard(d, k) {
    var c = Y.classById[d.cls] || {}, t = TUT[d.tutor] || { n: d.tutor || 'Tutor' }, old = verCmp(d.v, VERSION) < 0;
    var card = h('article', { class: 'dcard' + (d.principal ? ' pin' : '') + (d.exemplo ? ' demo' : ''), style: '--lc:' + Y.lineColor(d.cls) + ';animation-delay:' + (k * 40) + 'ms' }, [
      h('div', { class: 'dstage' }, [h('span', { class: 'rune' }), h('span', { class: 'motes' }), h('span', { class: 'ped' }), spriteEl(d.cls, 'big', d.sex),
        h('div', { class: 'dbadges' }, [d.principal ? h('span', { class: 'dpin', title: 'Build principal da classe, fixada pelos tutores' }, ['★ Principal']) : null,
          d.exemplo ? h('span', { class: 'ddemo' }, ['Exemplo']) : null]),
        h('div', { class: 'dcls' }, [h('b', null, [c.n || d.cls]), h('small', null, [(c.line || '') + (d.lv ? ' · Nv ' + d.lv : '')])])]),
      h('div', { class: 'dbody' }, [
        h('h4', null, [d.t]),
        (d.tags || []).length ? h('div', { class: 'dtags' }, d.tags.map(tagChip)) : null,
        d.desc ? h('p', { class: 'ddesc' }, [d.desc]) : null,
        h('button', { class: 'dtutor', title: 'Ver perfil do tutor', on: { click: function () { openTutor(d.tutor); } } }, [tutAvatar(d.tutor), h('span', null, [h('b', null, [t.n]), h('small', { class: 'tver' }, ['✔ Tutor'])])]),
        h('div', { class: 'dmeta' + (old ? ' old' : '') }, [h('span', null, ['v' + (d.v || '?')]), d.d ? h('span', null, [d.d.split('-').reverse().join('/')]) : null,
          old ? h('span', { class: 'dold', title: 'O planner e o jogo mudaram desde que esta build foi montada. Confira os valores antes de seguir.' }, ['⚠ Montada na v' + d.v + ': pode estar desatualizada']) : null]),
        h('div', { class: 'dact' }, [
          h('button', { class: 'pri', on: { click: function () { openDest(d); } } }, ['Abrir no planner ▸']),
          h('button', { class: 'ghost', title: 'Copia o link desta build', on: { click: function () { destBuild(d).then(copyLink, function (e) { toast('Não foi possível gerar o link: ' + e.message); }); } } }, ['Link'])])])]);
    card.addEventListener('mousemove', function (e) { var r = card.getBoundingClientRect(); card.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); card.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
    return card;
  }
  function sortDest(a, b2) { return (b2.principal ? 1 : 0) - (a.principal ? 1 : 0) || (a.exemplo ? 1 : 0) - (b2.exemplo ? 1 : 0) || String(b2.d || '').localeCompare(String(a.d || '')) || a._i - b2._i; }
  function openTutor(k) {
    var t = TUT[k] || { n: k }, list = DEST.filter(function (d) { return d.tutor === k; }).sort(sortDest);
    var grid = h('div', { class: 'dgrid' }); list.forEach(function (d, i) { grid.appendChild(destCard(d, i)); });
    openModal(h('div', { class: 'tprof', style: '--lc:' + Y.lineColor(t.cls || 'nov') }, [
      h('div', { class: 'tph' }, [tutAvatar(k, 'lg'), h('div', null, [h('h3', null, [t.n]), h('small', { class: 'tver' }, ['✔ Tutor do YggPlanner · ' + list.length + ' build' + (list.length === 1 ? '' : 's')]),
        t.desc ? h('p', null, [t.desc]) : null,
        (t.links || []).length ? h('div', { class: 'tlinks' }, t.links.map(function (l) { return h('a', { href: l[1], target: '_blank', rel: 'noopener', class: 'tlink' }, [l[0] + ' ↗']); })) : null])]),
      grid, h('div', { class: 'row' }, [h('button', { on: { click: closeModal } }, ['Fechar'])])]), 'wide xl');
  }
  function openSend() {
    var c = Y.classById[b.cls];
    var fT = h('input', { value: b.name || c.n, placeholder: 'Título da build' }), fN = h('input', { placeholder: 'Seu nome de tutor' });
    var fTags = h('input', { placeholder: 'Farm, Chefe, Iniciante…' }), fD = h('textarea', { placeholder: 'Resumo curto: para que serve, nível, equipamento-chave…', style: 'height:70px' });
    var out = h('textarea', { readonly: true, style: 'height:120px;font-family:monospace;font-size:11px' });
    function gen() {
      var o = { cls: b.cls, sex: b.sex, t: fT.value.trim() || c.n, tutor: nrm(fN.value).replace(/ /g, '') || 'tutor', tags: fTags.value.split(',').map(function (x) { return x.trim(); }).filter(Boolean),
        lv: b.lv, v: VERSION, d: new Date().toISOString().slice(0, 10), desc: fD.value.trim(), code: toCode(b) };
      out.value = JSON.stringify(o, null, 1) + ',' + (fN.value.trim() ? '\n// tutor: ' + fN.value.trim() : '');
    }
    [fT, fN, fTags, fD].forEach(function (x) { x.addEventListener('input', gen); }); gen();
    openModal(h('div', { class: 'dsend' }, [h('h3', null, ['Enviar minha build']),
      h('div', { class: 'tip' }, ['Preencha e copie o bloco abaixo. Mande para o Rizakh (Discord ou Twitch); depois da revisão a build entra na aba Tutores. O bloco já leva a build atual inteira: atributos, equipamentos, habilidades, guia e anotações.']),
      h('div', { class: 'dform' }, [h('label', null, ['Título', fT]), h('label', null, ['Seu nome', fN]), h('label', null, ['Rótulos (separados por vírgula)', fTags]), h('label', { class: 'full' }, ['Resumo', fD])]),
      out, h('div', { class: 'row' }, [h('button', { class: 'pri', on: { click: function () { out.select(); (navigator.clipboard ? navigator.clipboard.writeText(out.value) : Promise.reject()).then(function () { toast('Bloco copiado'); }, function () { document.execCommand('copy'); toast('Bloco copiado'); }); } } }, ['Copiar bloco']),
        h('button', { on: { click: closeModal } }, ['Fechar'])])]), 'wide');
  }
  function tabTut(t) {
    var cur = Y.classById[b.cls];
    var all = DEST.slice().sort(sortDest), tags = {};
    all.forEach(function (d) { (d.tags || []).forEach(function (x) { tags[x] = 1; }); });
    var head = h('div', { class: 'card thead', style: '--lc:' + Y.lineColor(b.cls) }, [
      h('div', { class: 'thx' }, [h('h3', null, ['Builds dos tutores']),
        h('p', { class: 'mut' }, ['Builds montadas e revisadas por tutores do YggIdle. Abra uma no planner para ver atributos, equipamentos, habilidades e a rota de mapas, e ajuste à vontade.'])]),
      h('button', { class: 'ghost', on: { click: openSend } }, ['✉ Enviar minha build'])]);
    t.appendChild(head);
    var q = h('input', { class: 'search', placeholder: 'Buscar por título, classe ou tutor…', value: tutF.q });
    var bar = h('div', { class: 'tfil' });
    function chip(lbl, on, fn, col) { return h('button', { class: on ? 'on' : '', style: col ? '--tc:' + col : '', on: { click: fn } }, [lbl]); }
    function drawBar() {
      bar.innerHTML = '';
      bar.appendChild(chip(cur.n, tutF.cls === 'cur', function () { tutF.cls = 'cur'; drawBar(); fill(); }));
      bar.appendChild(chip('Todas as classes', tutF.cls === 'all', function () { tutF.cls = 'all'; drawBar(); fill(); }));
      bar.appendChild(h('span', { class: 'sep' }));
      bar.appendChild(chip('Todos os rótulos', !tutF.tag, function () { tutF.tag = null; drawBar(); fill(); }));
      Object.keys(tags).sort().forEach(function (x) { bar.appendChild(chip(x, tutF.tag === x, function () { tutF.tag = x; drawBar(); fill(); }, TAGC[x.toLowerCase()])); });
    }
    var body = h('div');
    function fill() {
      body.innerHTML = ''; var s = nrm(q.value); tutF.q = q.value;
      var list = all.filter(function (d) {
        if (tutF.cls === 'cur' && d.cls !== b.cls) return false;
        if (tutF.tag && (d.tags || []).indexOf(tutF.tag) < 0) return false;
        if (s) { var c = Y.classById[d.cls] || {}; if (nrm([d.t, c.n, c.line, (TUT[d.tutor] || {}).n, (d.tags || []).join(' ')].join(' ')).indexOf(s) < 0) return false; }
        return true;
      });
      if (!list.length) {
        body.appendChild(h('div', { class: 'card dempty' }, [h('div', { class: 'deico' }, [spriteEl(b.cls, 'mid')]),
          h('b', null, [tutF.cls === 'cur' ? 'Ainda não há build de tutor para ' + cur.n + '.' : 'Nenhuma build encontrada.']),
          h('p', { class: 'mut' }, ['É tutor? Monte a build e use “Enviar minha build” para ela aparecer aqui.']),
          tutF.cls === 'cur' && all.length ? h('button', { on: { click: function () { tutF.cls = 'all'; drawBar(); fill(); } } }, ['Ver todas as classes (' + all.length + ')']) : null]));
        return;
      }
      if (tutF.cls === 'all') {
        var by = {}, ord = []; list.forEach(function (d) { if (!by[d.cls]) { by[d.cls] = []; ord.push(d.cls); } by[d.cls].push(d); });
        var k = 0;
        ord.forEach(function (cid) {
          var g = h('div', { class: 'dgrid' }); by[cid].forEach(function (d) { g.appendChild(destCard(d, k++)); });
          body.appendChild(h('section', { class: 'dsec' }, [h('div', { class: 'clh', style: '--lc:' + Y.lineColor(cid) }, [(Y.classById[cid] || {}).n || cid]), g]));
        });
      } else { var g2 = h('div', { class: 'dgrid' }); list.forEach(function (d, i) { g2.appendChild(destCard(d, i)); }); body.appendChild(g2); }
      var tk = Object.keys(TUT); if (tk.length) body.appendChild(h('div', { class: 'card ttuts' }, [h('h3', null, ['Tutores']), h('div', { class: 'tlist' }, tk.map(function (k2) {
        var n = DEST.filter(function (d) { return d.tutor === k2; }).length;
        return h('button', { class: 'dtutor', on: { click: function () { openTutor(k2); } } }, [tutAvatar(k2), h('span', null, [h('b', null, [TUT[k2].n]), h('small', null, [n + ' build' + (n === 1 ? '' : 's')])])]);
      }))]));
    }
    q.addEventListener('input', fill);
    t.appendChild(h('div', { class: 'tbar' }, [q, bar])); t.appendChild(body); drawBar(); fill();
  }
  function tutCount(cls) { return DEST.filter(function (d) { return d.cls === cls; }).length; }

  // ---------- página Árvores: Árvore do Caos, Bênçãos de Freya e Influência de Marabô da conta, com presets ----------
  // Só simulação. A marcação da conta fica neste navegador; cada build também guarda a sua (caos, freya, marabo).
  var TK = 'yggplanner.trees', TM = null, PRESET_MAX = 50;
  var FR = Y.freya || { trees: [], nodes: [], edges: [], boxes: {}, perTree: {}, zeny: {}, caos1: {}, caosStep: {}, tetos: {}, esc: 100 };
  var MB = Y.marabo || { nodes: [], efeitos: [], zeny: [], raiz: 1, esc: 100 };
  var FRN = {}, FRT = {}, MBN = {};
  FR.nodes.forEach(function (n) { FRN[n.i] = n; (FRT[n.a] = FRT[n.a] || []).push(n); });
  MB.nodes.forEach(function (n) { MBN[n.i] = n; });
  var TKIND = { caos: 'Árvore do Caos', freya: 'Bênçãos de Freya', marabo: 'Influência de Marabô' };
  function acctGet() {
    var o; try { o = JSON.parse(localStorage.getItem(TK) || '{}') || {}; } catch (e) { o = {}; }
    o.caos = o.caos || {}; o.caos.cur = Object.assign({ n: {}, side: 'yang', jw: [], yy: 0 }, o.caos.cur || {}); o.caos.presets = o.caos.presets || [];
    ['freya', 'marabo'].forEach(function (k) { o[k] = o[k] || {}; o[k].cur = Array.isArray(o[k].cur) ? o[k].cur : []; o[k].presets = o[k].presets || []; });
    o.view = TKIND[o.view] ? o.view : 'caos'; o.ft = o.ft || 'manipulacao';
    return o;
  }
  var ACC = acctGet();
  function acctSave() { try { localStorage.setItem(TK, JSON.stringify(ACC)); } catch (e) { toast('Não foi possível salvar as árvores (armazenamento cheio?)'); } }
  function setOf(a) { var o = {}; (a || []).forEach(function (i) { o[i] = 1; }); return o; }
  function idsOf(o) { return Object.keys(o).filter(function (k) { return o[k]; }).map(Number).sort(function (a, c) { return a - c; }); }

  // ----- Bênçãos de Freya: regras do jogo (entrada, vizinho marcado, nós exigidos e o último nó que pede a bênção inteira) -----
  function frBlocked(n, U) {
    if (n.u) { var f = FRT[n.a].filter(function (o) { return o.i !== n.i && !U[o.i]; }).length; if (f) return 'Último nó: faltam ' + f + ' nós desta bênção'; }
    if (!n.en && !n.vz.some(function (v) { return U[v]; })) return 'Precisa de um nó vizinho marcado';
    var rq = (n.rq || []).filter(function (r) { return !U[r]; }); if (rq.length) return 'Precisa de: ' + rq.map(function (r) { return (FRN[r] || {}).n; }).join(', ');
    return null;
  }
  function frPrune(U) {
    for (;;) {
      var reach = {}, q = [];
      Object.keys(U).forEach(function (id) { if (U[id] && FRN[id] && FRN[id].en) { reach[id] = 1; q.push(+id); } });
      for (var i = 0; i < q.length; i++) FRN[q[i]].vz.forEach(function (v) { if (U[v] && !reach[v]) { reach[v] = 1; q.push(v); } });
      var out = 0;
      Object.keys(U).forEach(function (id) {
        var n = FRN[id]; if (!U[id]) return;
        var ok = n && reach[id] && (n.rq || []).every(function (r) { return U[r]; }) && (!n.u || FRT[n.a].every(function (o) { return o.i === n.i || U[o.i]; }));
        if (!ok) { delete U[id]; out++; }
      });
      if (!out) return U;
    }
  }
  // menor caminho até um nó (passando por vizinhos, nunca pelo último nó), depois os nós exigidos; devolve a ordem de compra
  function frPath(target, U) {
    var W = Object.assign({}, U), add = [], pend = [target];
    for (var k = 0; k < pend.length && k < 400; k++) {
      var id = pend[k]; if (W[id]) continue;
      var prev = {}, q = [], found = null;
      FR.nodes.forEach(function (n) { if (W[n.i]) { prev[n.i] = 0; q.push(n.i); } });
      FR.nodes.forEach(function (n) { if (n.en && !W[n.i] && prev[n.i] == null) { prev[n.i] = -1; q.push(n.i); } });
      for (var i = 0; i < q.length && !found; i++) {
        var c = q[i]; if (c === id) { found = c; break; }
        if (!W[c] && FRN[c].u && c !== id) continue;
        FRN[c].vz.forEach(function (v) { if (prev[v] == null && (!FRN[v].u || v === id)) { prev[v] = c; q.push(v); } });
      }
      if (prev[id] == null) return null;
      var path = [], c2 = id; while (c2 > 0 && !W[c2]) { path.unshift(c2); c2 = prev[c2]; }
      path.forEach(function (p) { W[p] = 1; add.push(p); var n = FRN[p]; (n.rq || []).forEach(function (r) { if (!W[r]) pend.push(r); }); if (n.u) FRT[n.a].forEach(function (o) { if (!W[o.i]) pend.push(o.i); }); });
    }
    // ordem válida de compra
    var cur = Object.assign({}, U), rest = add.slice(), ord = [];
    while (rest.length) {
      var j = -1; for (var x = 0; x < rest.length; x++) if (!frBlocked(FRN[rest[x]], cur)) { j = x; break; }
      if (j < 0) return null;
      cur[rest[j]] = 1; ord.push(rest.splice(j, 1)[0]);
    }
    return ord;
  }
  function frCost(ids) {
    var cnt = {}, z = 0, c = 0; ids.forEach(function (i) { var n = FRN[i]; if (n) cnt[n.a] = (cnt[n.a] || 0) + 1; });
    Object.keys(cnt).forEach(function (k) { for (var j = 1; j <= cnt[k]; j++) { z += (FR.zeny[k] || [])[j - 1] || 0; c += ((FR.caos1[k] || 0) + (FR.caosStep[k] || 0) * (j - 1)) * (FR.esc || 100); } });
    return { cnt: cnt, zeny: z, caos: c, n: ids.length };
  }
  var FRE = { 1: 'caos', 2: 'severa', 3: 'refino', 4: 'teto', 5: 'ascensao', 6: 'joia', 7: 'bencao', 8: 'chave', 9: 'chaveBoss', 10: 'amn', 11: 'amnBoss', 12: 'yingYangBoss' };
  var FRL = [['caos', 'Experiência do Caos', 100, '%', 'caosCentPct'], ['severa', 'Chance de dano grave no refino', 1, '%', 'severaPct', '−'], ['refino', 'Chance de refino acima do +15', 100, ' ponto(s)', 'refinoCentPp'],
    ['teto', 'Bênção do Ferreiro vale até', 0, '', null, '+'], ['joia:guardiao', 'Drop da Joia Guardião de Yggdrasil', 10000, '%', 'joiaPpm'], ['joia:sombra', 'Drop da Joia Sombra de Yggdrasil', 10000, '%', 'joiaPpm'],
    ['joia:instinto', 'Drop da Joia Instinto de Yggdrasil', 10000, '%', 'joiaPpm'], ['joia:magica', 'Drop da Joia Mágica de Yggdrasil', 10000, '%', 'joiaPpm'], ['bencao', 'Linha da Bênção de Freya', 1, '%', 'bencaoLinhaPct'],
    ['chave', 'Drop de Chave em monstro comum (Sombrio, Inferno, Abismo)', 10000, '%', 'chavePpm'], ['amn', 'Drop da Chave Divina em monstro comum', 10000, '%', 'amnPpm'],
    ['ascensao', 'Drop da Runa da Ascensão em chefe', 10000, '%', 'ascensaoPpm'], ['chaveBoss', 'Drop de Chave em chefe', 10000, '%', 'chaveBossPpm'], ['amnBoss', 'Drop da Chave Divina em chefe', 10000, '%', 'amnBossPpm'],
    ['yingYangBoss', 'Drop da Joia Ying Yang em chefe', 10000, '%', 'yingyangBossPpm']];
  function frBonus(ids) {
    var s = {}, teto = FR.tetoBase || 15;
    ids.forEach(function (i) { var n = FRN[i]; if (!n) return; var k = FRE[n.e]; if (k === 'teto') teto = Math.max(teto, n.v); else { if (k === 'joia') k = 'joia:' + n.j; s[k] = (s[k] || 0) + n.v; } });
    var T = FR.tetos || {}; FRL.forEach(function (l) { if (l[4] && T[l[4]] != null && s[l[0]] != null) s[l[0]] = Math.min(s[l[0]], T[l[4]]); });
    s.teto = teto; return s;
  }
  // ----- Influência de Marabô: cada nó pede o nó anterior (ou o alternativo); pares de chefe são exclusivos -----
  function mbLiga(p, U) { return p === MB.raiz || !!U[p] || !!(MBN[p] && MBN[p].ex && U[MBN[p].ex]); }
  function mbBlocked(n, U) {
    if (n.i === MB.raiz) return null;
    if (n.ex && U[n.ex]) return 'Exclusivo com ' + (MBN[n.ex] || {}).n + ' (escolha um dos dois)';
    if (!(mbLiga(n.p, U) || (n.po && mbLiga(n.po, U)))) return 'Precisa de ' + ((MBN[n.p] || {}).n || 'nó anterior') + (n.po ? ' ou ' + (MBN[n.po] || {}).n : '');
    return null;
  }
  function mbPrune(U) {
    for (;;) { var out = 0; Object.keys(U).forEach(function (id) { var n = MBN[id]; if (U[id] && (!n || +id === MB.raiz || mbBlocked(n, U))) { delete U[id]; out++; } }); if (!out) return U; }
  }
  function mbPath(target, U) {
    var list = [], cur = target, W = Object.assign({}, U);
    for (var k = 0; k < 400 && cur && cur !== MB.raiz && !W[cur]; k++) {
      var n = MBN[cur]; if (!n) return null;
      if (n.ex && W[n.ex]) return null;
      list.unshift(cur);
      if (mbLiga(n.p, W) || (n.po && mbLiga(n.po, W))) break;
      cur = n.p;
    }
    return list;
  }
  function mbCost(ids) {
    var k = ids.filter(function (i) { return i !== MB.raiz; }).length, z = 0, c = 0;
    for (var j = 1; j <= k; j++) { z += MB.zeny[j - 1] || 0; c += (MB.caos1 + MB.caosStep * (j - 1)) * (MB.esc || 100); }
    return { n: k, zeny: z, caos: c };
  }
  var MBE = {}; MB.efeitos.forEach(function (e) { MBE[e.id] = e; });
  var MBL = {}; MB.nodes.forEach(function (n) { if (n.e && !MBL[n.e]) MBL[n.e] = n.d.replace(/^[+-]?[\d.,]+%?\s*(de\s)?/, ''); });
  function mbBonus(ids) {
    var s = {}; ids.forEach(function (i) { var n = MBN[i]; if (n && n.e) s[n.e] = (s[n.e] || 0) + n.v; });
    Object.keys(s).forEach(function (k) { var e = MBE[k]; if (e) s[k] = Math.min(s[k], e.teto); });
    return s;
  }
  function mbFmt(e, v) { return e.unidade === 'flag' ? '✓' : e.unidade === 'pts' ? '+' + v : (e.id === 5 ? '−' : '+') + fmt(v / 100, 2) + '%'; }
  // Marabô na build: resistências a Fogo, Água, Vento e Terra valem no Inferno e no Abismo
  var MBRES = { 6: 'Fogo', 7: 'Água', 8: 'Vento', 9: 'Terra' };
  E.hooks.push(function (bb, B, notes, add) {
    var z = bb.opt && bb.opt.zone2; if (!bb.marabo || !bb.marabo.length) return;
    var s = mbBonus(bb.marabo);
    Object.keys(MBRES).forEach(function (k) { if (!s[k]) return; if (z === 'inferno' || z === 'abismo') add(B, 'resEle:' + MBRES[k], s[k] / 100); else notes.push({ src: 'Influência de Marabô', t: 'Resistência a ' + MBRES[k] + ' +' + fmt(s[k] / 100, 1) + '% (só no Inferno e no Abismo)', on: false }); });
  });

  // ----- mapa genérico (SVG com zoom e arrasto) usado por Freya e Marabô -----
  var tView = {};
  function treeMap(key, nodes, edges, box, st) {
    var NS = 'http://www.w3.org/2000/svg';
    function S(tag, at) { var e = document.createElementNS(NS, tag); Object.keys(at || {}).forEach(function (k) { e.setAttribute(k, at[k]); }); return e; }
    var V0 = { x: box.x - 30, y: box.y - 30, w: box.w + 60, h: box.h + 60 };
    if (!tView[key]) tView[key] = Object.assign({}, V0);
    var V = tView[key], svg = S('svg', { class: 'tmap', viewBox: [V.x, V.y, V.w, V.h].join(' ') });
    function setVB() { svg.setAttribute('viewBox', [V.x, V.y, V.w, V.h].join(' ')); }
    var gE = S('g'), gN = S('g'); svg.appendChild(gE); svg.appendChild(gN);
    (st.decos || []).forEach(function (d) { var tx = S('text', { x: d.x, y: d.y, class: 'tdeco', style: 'fill:' + (d.c || '') }); tx.textContent = d.t; gE.appendChild(tx); });
    edges.forEach(function (ed) {
      var a = st.byId[ed[0]], z = st.byId[ed[1]]; if (!a || !z) return;
      var sa = st.state(a), sz = st.state(z), on = (sa === 'on' || sa === 'root') && (sz === 'on' || sz === 'root');
      var av = !on && ((sa === 'on' || sa === 'root') && sz === 'av' || (sz === 'on' || sz === 'root') && sa === 'av');
      gE.appendChild(S('line', { x1: a.x, y1: a.y, x2: z.x, y2: z.y, class: 'te' + (on ? ' on' : av ? ' av' : '') + (ed[2] === 'alt' ? ' alt' : ''), style: on ? 'stroke:' + st.color(z) : '' }));
    });
    nodes.forEach(function (n) {
      var s = st.state(n), r = st.size(n), col = st.color(n);
      var g = S('g', { class: 'tn ' + s, transform: 'translate(' + n.x + ' ' + n.y + ')' });
      if (st.shape(n) === 'd') g.appendChild(S('rect', { x: -r, y: -r, width: r * 2, height: r * 2, transform: 'rotate(45)', style: '--c:' + col }));
      else g.appendChild(S('circle', { r: r, style: '--c:' + col }));
      if (st.label && st.label(n)) { var tx = S('text', { y: r + 9, class: 'tlab' }); tx.textContent = st.label(n); g.appendChild(tx); }
      g.addEventListener('click', function (e) { if (drag && drag.moved) return; e.stopPropagation(); hideTip(); st.click(n); });
      g.addEventListener('mouseenter', function (e) { showTip(e, st.tip(n)); });
      g.addEventListener('mousemove', moveTip); g.addEventListener('mouseleave', hideTip);
      gN.appendChild(g);
    });
    var drag = null;
    svg.addEventListener('wheel', function (e) {
      e.preventDefault(); var f = e.deltaY > 0 ? 1.15 : 1 / 1.15, rc = svg.getBoundingClientRect();
      var px = V.x + (e.clientX - rc.left) / rc.width * V.w, py = V.y + (e.clientY - rc.top) / rc.height * V.h;
      V.w *= f; V.h *= f; V.x = px - (px - V.x) * f; V.y = py - (py - V.y) * f; setVB();
    }, { passive: false });
    svg.addEventListener('pointerdown', function (e) { drag = { x: e.clientX, y: e.clientY, vx: V.x, vy: V.y, moved: false }; });
    svg.addEventListener('pointermove', function (e) {
      if (!drag) return; var rc = svg.getBoundingClientRect(); if (!rc.width) return;
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 4) { drag.moved = true; try { svg.setPointerCapture(e.pointerId); } catch (x) { } }
      if (drag.moved) { V.x = drag.vx - dx / rc.width * V.w; V.y = drag.vy - dy / rc.height * V.h; setVB(); }
    });
    function endDrag() { setTimeout(function () { drag = null; }, 0); }
    svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag); svg.addEventListener('pointerleave', function () { if (drag && !drag.moved) drag = null; });
    var tools = h('div', { class: 'tmtools' }, [
      h('button', { class: 'sm', title: 'Aproximar', on: { click: function () { V.x += V.w * .15; V.y += V.h * .15; V.w *= .7; V.h *= .7; setVB(); } } }, ['+']),
      h('button', { class: 'sm', title: 'Afastar', on: { click: function () { V.x -= V.w * .2; V.y -= V.h * .2; V.w *= 1.4; V.h *= 1.4; setVB(); } } }, ['−']),
      h('button', { class: 'sm', title: 'Centralizar', on: { click: function () { Object.assign(V, V0); setVB(); } } }, ['⌂'])]);
    return h('div', { class: 'tmwrap' }, [svg, tools]);
  }
  function tipBox(n, extra) { return h('div', null, [h('b', null, [n.n]), h('div', null, [n.d])].concat(extra || [])); }

  // ----- editores (Freya e Marabô) sobre uma lista de ids; onChange recebe a lista nova -----
  // as três bênçãos lado a lado num mapa só (no jogo cada uma tem a origem no próprio centro)
  var FRU = null, FRBOX = null, FRDECO = [];
  function frUnified() {
    if (FRU) return;
    FRU = {}; FRDECO = []; var x0 = 0, GAP = 90, top = 1e9, bot = -1e9;
    FR.trees.forEach(function (tr) {
      var bx = FR.boxes[tr.k] || { x: -400, y: -400, w: 800, h: 800 }, dx = x0 - bx.x;
      (FRT[tr.k] || []).forEach(function (n) { FRU[n.i] = Object.assign({}, n, { x: n.x + dx, y: n.y }); });
      top = Math.min(top, bx.y); bot = Math.max(bot, bx.y + bx.h);
      FRDECO.push({ x: x0 + bx.w / 2, k: tr.k, n: tr.n, cor: tr.cor });
      x0 += bx.w + GAP;
    });
    FRDECO.forEach(function (d) { d.y = top - 26; });
    FRBOX = { x: 0, y: top - 50, w: x0 - GAP, h: bot - top + 50 };
  }
  function freyaEditor(ids, onChange) {
    frUnified();
    var U = setOf(ids), wrap = h('div'), cost = frCost(ids), TC = {};
    FR.trees.forEach(function (tr) { TC[tr.k] = tr; });
    wrap.appendChild(h('div', { class: 'seg2 ftabs' }, FR.trees.map(function (tr) {
      var n = cost.cnt[tr.k] || 0;
      return h('span', { class: 'fchip', style: '--fc:' + tr.cor, title: tr.lore || '' }, [tr.n, h('small', null, [' ' + n + '/' + (FR.perTree[tr.k] || 0)])]);
    })));
    wrap.appendChild(h('div', { class: 'tip' }, ['As três bênçãos ficam no mesmo mapa; passe o mouse no nome de cada uma para ler a história. Clique num nó para marcar (um nó bloqueado traz o caminho mais curto junto) · clique num marcado para desmarcar (o que ficar solto sai junto) · roda do mouse: zoom · arrastar: mover.']));
    var nodes = FR.nodes.map(function (n) { return FRU[n.i]; });
    var SZ = { pequeno: 7, notavel: 12, grande: 15, centro: 20 };
    wrap.appendChild(treeMap('fr-all', nodes, FR.edges || [], FRBOX, {
      byId: FRU, size: function (n) { return SZ[n.nv] || 7; }, color: function (n) { return (TC[n.a] || {}).cor || '#e8c477'; }, shape: function (n) { return n.j && n.nv === 'notavel' ? 'd' : 'c'; },
      decos: FRDECO.map(function (d) { return { x: d.x, y: d.y, t: d.n + ' · ' + (cost.cnt[d.k] || 0) + '/' + (FR.perTree[d.k] || 0), c: d.cor }; }),
      label: function (n) { return n.u ? '+18/+19' : FRE[n.e] === 'teto' ? '+' + n.v : ''; },
      state: function (n) { return U[n.i] ? 'on' : frBlocked(n, U) ? 'off' : 'av'; },
      tip: function (n) { var bl = !U[n.i] && frBlocked(n, U); return tipBox(n, [h('div', { class: 'tip', style: 'color:' + ((TC[n.a] || {}).cor || '') }, [(TC[n.a] || {}).n || '']), bl ? h('div', { class: 'warn tip' }, [bl]) : null, h('div', { class: 'tip', style: 'opacity:.7' }, [U[n.i] ? 'Clique para desmarcar' : bl ? 'Clique para marcar o caminho até aqui' : 'Clique para marcar'])]); },
      click: function (n) {
        if (U[n.i]) { delete U[n.i]; var before = Object.keys(U).length; frPrune(U); var rm = before - Object.keys(U).length; onChange(idsOf(U)); if (rm) toast(rm + ' nó(s) soltos desmarcados junto'); return; }
        var bl = frBlocked(n, U);
        if (!bl) { U[n.i] = 1; onChange(idsOf(U)); return; }
        var p = frPath(n.i, U); if (!p) { toast(bl); return; }
        p.forEach(function (i) { U[i] = 1; }); onChange(idsOf(U)); if (p.length > 1) toast(p.length + ' nós marcados (caminho até ' + n.n + ')');
      }
    }));
    return wrap;
  }
  function freyaSummary(ids) {
    var c = frCost(ids), s = frBonus(ids);
    var k = h('div', { class: 'kpis' }, [kpi('Nós', c.n + ' / ' + FR.nodes.length)].concat(FR.trees.map(function (tr) { return kpi(tr.n.replace('Bênção d', 'B. d'), (c.cnt[tr.k] || 0) + ' / ' + (FR.perTree[tr.k] || 0)); }))
      .concat([kpi('Zeny', fmt(c.zeny)), kpi('Exp. do Caos', fmt(c.caos)), kpi('Bênçãos ou pontos livres', fmt(c.n))]));
    var bl = h('div', { class: 'card' }, [h('h3', null, ['O que a marcação dá'])]);
    var any = false;
    FRL.forEach(function (l) {
      var v = s[l[0]]; if (l[0] === 'teto') { if (v === (FR.tetoBase || 15)) return; } else if (!v) return;
      any = true; bl.appendChild(h('div', { class: 'kv calc' }, [h('span', null, [l[1]]), h('b', null, [(l[5] || '+') + (l[2] ? fmt(v / l[2], 4) : v) + l[3]])]));
    });
    if (!any) bl.appendChild(h('div', { class: 'mut' }, ['Nenhum nó marcado.']));
    bl.appendChild(h('div', { class: 'tip' }, ['Bônus de conta: EXP do Caos, refino e drops. Não mudam os atributos da build. Já com os tetos do jogo. Custo: cada nó de uma bênção custa mais que o anterior (Zeny e Experiência do Caos), e cada nó gasta uma Bênção de Freya ou um ponto livre.']));
    return [h('div', { class: 'card' }, [k]), bl];
  }
  function maraboEditor(ids, onChange) {
    var U = setOf(ids), wrap = h('div');
    wrap.appendChild(h('div', { class: 'tip' }, ['A Raiz de Marabô é grátis. Cada nó pede o anterior; os chefes vêm em pares exclusivos (escolha um de cada par). Clique num nó bloqueado para marcar o caminho até ele. Roda do mouse: zoom · arrastar: mover.']));
    var edges = [];
    MB.nodes.forEach(function (n) { if (n.p && MBN[n.p]) edges.push([n.p, n.i]); if (n.po && MBN[n.po]) edges.push([n.po, n.i, 'alt']); });
    var FAM = { P: '#6fc3d8', F: '#c46be0', R: '#e0b84e', H: '#6fc3d8', X1: '#6fc3d8', X2: '#6fc3d8', Y1: '#c46be0', Y2: '#c46be0', Z1: '#e0b84e', Z2: '#e0b84e', CP: '#6fc3d8', CF: '#c46be0', CR: '#e0b84e', D: '#e8c477', RZ: '#e58b7a' };
    var SZ = { raiz: 14, pequeno: 3.6, notavel: 6.5, chefe: 9, drop: 5.5, abrir: 7 };
    var xs = MB.nodes.map(function (n) { return n.x; }), ys = MB.nodes.map(function (n) { return n.y; });
    var box = { x: Math.min.apply(null, xs), y: Math.min.apply(null, ys), w: Math.max.apply(null, xs) - Math.min.apply(null, xs), h: Math.max.apply(null, ys) - Math.min.apply(null, ys) };
    wrap.appendChild(treeMap('mb', MB.nodes, edges, box, {
      byId: MBN, size: function (n) { return SZ[n.nv] || 4; }, color: function (n) { var f = n.fa || ''; return FAM[f] || FAM[f[0]] || (/^(RES|PELE)/.test(f) ? '#e58b7a' : '#9fd39a'); },
      shape: function (n) { return n.nv === 'chefe' || n.nv === 'drop' ? 'd' : 'c'; }, label: function (n) { return n.nv === 'chefe' ? n.n : ''; },
      state: function (n) { return n.i === MB.raiz ? 'root' : U[n.i] ? 'on' : mbBlocked(n, U) ? 'off' : 'av'; },
      tip: function (n) { var bl = n.i !== MB.raiz && !U[n.i] && mbBlocked(n, U); return tipBox(n, [bl ? h('div', { class: 'warn tip' }, [bl]) : null]); },
      click: function (n) {
        if (n.i === MB.raiz) return;
        if (U[n.i]) { delete U[n.i]; var before = Object.keys(U).length; mbPrune(U); var rm = before - Object.keys(U).length; onChange(idsOf(U)); if (rm) toast(rm + ' nó(s) soltos desmarcados junto'); return; }
        var bl = mbBlocked(n, U); if (!bl) { U[n.i] = 1; onChange(idsOf(U)); return; }
        var p = mbPath(n.i, U); if (!p || !p.length) { toast(bl); return; }
        p.forEach(function (i) { U[i] = 1; }); mbPrune(U); onChange(idsOf(U)); if (p.length > 1) toast(p.length + ' nós marcados (caminho até ' + n.n + ')');
      }
    }));
    return wrap;
  }
  function maraboSummary(ids) {
    var c = mbCost(ids), s = mbBonus(ids);
    var k = h('div', { class: 'card' }, [h('div', { class: 'kpis' }, [kpi('Nós', c.n + ' / ' + MB.max), kpi('Zeny', fmt(c.zeny)), kpi('Exp. do Caos', fmt(c.caos))])]);
    var bl = h('div', { class: 'card' }, [h('h3', null, ['O que a marcação dá'])]), any = false;
    MB.efeitos.forEach(function (e) { var v = s[e.id]; if (!v) return; any = true; bl.appendChild(h('div', { class: 'kv' + (MBRES[e.id] ? ' calc' : '') }, [h('span', null, [MBL[e.id] || e.chave]), h('b', null, [mbFmt(e, v)])])); });
    if (!any) bl.appendChild(h('div', { class: 'mut' }, ['Nenhum nó marcado.']));
    bl.appendChild(h('div', { class: 'tip' }, ['Em dourado: entra no cálculo da build (resistências, só no Inferno e no Abismo). Os demais são das mecânicas do Inferno (Prisão Caótica, Fenda de Marabô e Relicário). Já com os tetos do jogo.']));
    return [k, bl];
  }

  // ----- presets e ligação com as builds -----
  function treeData(kind) { return kind === 'caos' ? ACC.caos.cur : ACC[kind].cur; }
  function treeEmpty(kind, d) { return kind === 'caos' ? !caosAny({ caos: d }) : !(d || []).length; }
  function treeCount(kind, d) { return kind === 'caos' ? Object.keys((d || {}).n || {}).length : (d || []).length; }
  function buildTree(bb, kind) { return kind === 'caos' ? cl(bb.caos) : cl(bb[kind] || []); }
  function buildTargets() {
    var lib = libGet(), out = [{ id: '', n: 'Build atual: ' + ((TM ? TM.realB : b).name || 'Sem nome') }];
    Object.keys(lib).sort(function (a, c) { return lib[c].ts - lib[a].ts; }).forEach(function (id) { if (id !== curId) out.push({ id: id, n: lib[id].name + ' (' + ((Y.classById[lib[id].cls] || {}).n || '?') + ' · Nv ' + lib[id].lv + ')' }); });
    return out;
  }
  function setTree(kind, d) { if (kind === 'caos') { ACC.caos.cur = d; if (TM && TM.kind === 'caos') b.caos = ACC.caos.cur; } else ACC[kind].cur = d; acctSave(); }
  function presetBar(kind) {
    var P = ACC[kind].presets, cur = treeData(kind);
    var sel = h('select', { class: 'psel' }, [h('option', { value: '' }, [P.length ? 'Presets (' + P.length + '/' + PRESET_MAX + ')…' : 'Nenhum preset salvo'])].concat(P.map(function (p, i) { return h('option', { value: i }, [p.n + ' · ' + treeCount(kind, p.d) + ' nó(s)']); })));
    function pick() { var i = sel.value; if (i === '') { toast('Escolha um preset'); return null; } return P[+i]; }
    function bt(lbl, tip, fn, cls) { return h('button', { class: 'sm ' + (cls || ''), title: tip, on: { click: fn } }, [lbl]); }
    var tg = h('select', { class: 'bsel' }, buildTargets().map(function (o) { return h('option', { value: o.id }, [o.n]); }));
    return h('div', { class: 'card tpre' }, [
      h('div', { class: 'row' }, [h('b', null, ['Presets']), sel,
        bt('Abrir', 'Coloca o preset na marcação acima', function () { var p = pick(); if (!p) return; if (!treeEmpty(kind, cur) && !confirm('Trocar a marcação atual pelo preset “' + p.n + '”?')) return; setTree(kind, cl(p.d)); drawTreesPage(); }),
        bt('Salvar como novo', 'Guarda a marcação acima como um preset novo', function () { if (P.length >= PRESET_MAX) { toast('Limite de ' + PRESET_MAX + ' presets nesta árvore'); return; } var n = prompt('Nome do preset:', ''); if (n === null) return; P.push({ n: n.trim() || 'Preset ' + (P.length + 1), d: cl(cur), ts: Date.now() }); acctSave(); drawTreesPage(); toast('Preset salvo'); }, 'pri'),
        bt('Atualizar', 'Substitui o preset escolhido pela marcação acima', function () { var p = pick(); if (!p || !confirm('Substituir o preset “' + p.n + '” pela marcação atual?')) return; p.d = cl(cur); p.ts = Date.now(); acctSave(); drawTreesPage(); toast('Preset atualizado'); }),
        bt('Renomear', '', function () { var p = pick(); if (!p) return; var n = prompt('Novo nome:', p.n); if (n === null) return; p.n = n.trim() || p.n; acctSave(); drawTreesPage(); }),
        bt('Apagar', '', function () { var p = pick(); if (!p || !confirm('Apagar o preset “' + p.n + '”? Não dá para desfazer.')) return; P.splice(+sel.value, 1); acctSave(); drawTreesPage(); }, 'ghost')]),
      h('div', { class: 'row' }, [h('b', null, ['Builds']), tg,
        bt('Copiar da build para um preset', 'Cria um preset com a marcação desta árvore guardada na build escolhida', function () {
          if (P.length >= PRESET_MAX) { toast('Limite de ' + PRESET_MAX + ' presets nesta árvore'); return; }
          var src = tg.value ? (libGet()[tg.value] || {}).b : (TM ? TM.realB : b); if (!src) return; src = ensure(cl(src));
          var d = buildTree(src, kind); if (treeEmpty(kind, d)) { toast('Essa build não tem nada marcado em ' + TKIND[kind]); return; }
          var n = prompt('Nome do preset:', src.name || ''); if (n === null) return; P.push({ n: n.trim() || src.name || 'Preset', d: d, ts: Date.now() }); acctSave(); drawTreesPage(); toast('Preset criado a partir da build');
        }),
        bt('Usar o preset na build', 'Troca a marcação desta árvore na build escolhida pelo preset (pergunta antes)', function () {
          var p = pick(); if (!p) return; var lbl = tg.options[tg.selectedIndex].textContent;
          if (!confirm('Usar o preset “' + p.n + '” em ' + TKIND[kind] + ' de “' + lbl + '”? A marcação dessa árvore na build será substituída.')) return;
          var d = cl(p.d);
          if (!tg.value) { var rb = TM ? TM.realB : b; if (kind === 'caos') rb.caos = Object.assign({ n: {}, side: 'yang', jw: [], yy: 0 }, d); else rb[kind] = d; try { localStorage.setItem(LS, JSON.stringify(rb)); } catch (e) { } }
          else { var lib = libGet(), e2 = lib[tg.value]; if (!e2) return; if (kind === 'caos') e2.b.caos = Object.assign({ n: {}, side: 'yang', jw: [], yy: 0 }, d); else e2.b[kind] = d; e2.ts = Date.now(); libSet(lib); }
          toast('Preset aplicado na build');
        })]),
      h('div', { class: 'tip' }, ['Até ' + PRESET_MAX + ' presets por árvore, guardados neste navegador. A marcação acima é a da sua conta (separada das builds).'])]);
  }
  function drawTreesPage() {
    var pg = $('#treesPage'); if (!pg) return;
    var kind = ACC.view; pg.innerHTML = ''; hideTip();
    if (TM && TM.kind !== kind) leaveCaosShadow();
    pg.appendChild(h('div', { class: 'thead' }, [h('button', { class: 'ghost', on: { click: closeTrees } }, ['← Voltar para a build']), h('h2', null, ['Árvores da conta']), h('span', { class: 'grow' }),
      h('span', { class: 'chip warn' }, ['Só simulação: nada é comprado no jogo'])]));
    pg.appendChild(h('nav', { class: 'tabs ttabs' }, Object.keys(TKIND).map(function (k) { var d = treeData(k); return h('button', { class: k === kind ? 'on' : '', on: { click: function () { ACC.view = k; acctSave(); drawTreesPage(); } } }, [TKIND[k], h('small', null, [' ' + treeCount(k, d)])]); })));
    pg.appendChild(presetBar(kind));
    var body = h('div', { class: 'tbody' }); pg.appendChild(body);
    if (kind === 'caos') { enterCaosShadow(); tabCaos(body); return; }
    var ids = treeData(kind);
    function upd(nw) { setTree(kind, nw); drawTreesPage(); }
    var top = h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, [TKIND[kind]]), h('span', { class: 'grow' }),
      h('button', { class: 'sm ghost', on: { click: function () { if (confirm('Desmarcar tudo em ' + TKIND[kind] + '?')) upd([]); } } }, ['Desmarcar tudo'])])]);
    top.appendChild(kind === 'freya' ? freyaEditor(ids, upd) : maraboEditor(ids, upd));
    body.appendChild(top);
    var cols = h('div', { class: 'gcols' }); (kind === 'freya' ? freyaSummary(ids) : maraboSummary(ids)).forEach(function (x) { cols.appendChild(x); }); body.appendChild(cols);
  }
  // a Árvore do Caos reaproveita o editor da build: enquanto a página está aberta, "b" vira uma cópia com o Caos da conta
  function enterCaosShadow() {
    if (TM && TM.kind === 'caos') { b.caos = ACC.caos.cur; recompute(); return; }
    var real = TM ? TM.realB : b, sh = cl(real); sh.stp = null; sh.steps = []; sh.caos = ACC.caos.cur;
    TM = { kind: 'caos', realB: real }; b = sh; recompute();
  }
  function leaveCaosShadow() { if (TM && TM.kind === 'caos') { b = TM.realB; TM = { kind: 'other', realB: b }; recompute(); } }
  function openTrees() {
    if ($('#treesPage')) return;
    TM = { kind: 'other', realB: b };
    document.querySelector('main.layout').style.display = 'none';
    var pg = h('section', { id: 'treesPage', class: 'treespage' }); document.querySelector('main.layout').insertAdjacentElement('afterend', pg);
    $('#btnTrees').classList.add('on'); drawTreesPage(); window.scrollTo(0, 0);
  }
  function closeTrees() {
    if (TM && TM.kind === 'caos') ACC.caos.cur = b.caos;
    acctSave();
    if (TM) b = TM.realB; TM = null;
    var pg = $('#treesPage'); if (pg) pg.remove(); hideTip();
    document.querySelector('main.layout').style.display = ''; $('#btnTrees').classList.remove('on');
    refresh(true);
  }
  // cartão na aba Árvore do Caos da build: Freya e Marabô da build
  function buildTreesCard() {
    var nf = (b.freya || []).length, nm = (b.marabo || []).length;
    return h('div', { class: 'card' }, [h('div', { class: 'ch' }, [h('h3', null, ['Freya e Marabô desta build']), h('span', { class: 'grow' }), h('button', { class: 'sm', on: { click: openTrees } }, ['Abrir Árvores'])]),
      h('div', { class: 'row' }, [h('span', { class: 'chip' }, ['Bênçãos de Freya: ' + nf + ' nó(s)']), h('span', { class: 'chip' }, ['Influência de Marabô: ' + nm + ' nó(s)'])]),
      h('div', { class: 'tip' }, ['Planeje na página Árvores e use “Usar o preset na build” para trazer a marcação. As resistências da Influência de Marabô entram nos status no Inferno e no Abismo; as Bênçãos de Freya são bônus de conta (EXP do Caos, refino e drops).'])]);
  }

  // ---------- primeiro uso: tour curto (aparece uma vez; “Como usar” no rodapé abre de novo) ----------
  var TOUR_K = 'yggplanner.tour';
  var TOUR = [
    { sel: '#bCls', t: 'Escolha a classe', d: 'Comece pela classe final da build (ex.: Sumo Sacerdote). O guia, as árvores e os cálculos seguem a classe escolhida.' },
    { tab: 'guide', sel: '.lvcard', t: 'O guia nível a nível', d: 'Arraste a régua para ver a build em cada nível. Passando o mouse (ou o dedo) aparece o que muda naquele nível: atributos e habilidades.' },
    { tab: 'guide', sel: '.stcard', t: 'Monte a jornada em steps', d: 'Cada step é a build completa numa faixa de nível: mapa, instrução, classe e nível de classe, atributos, equipamentos e habilidades. Clique em “＋ Adicionar step” para criar o Step 1.' },
    { tab: 'guide', sel: '.jcard', t: 'Veja a jornada inteira', d: 'O gráfico mostra os atributos do Nv 1 ao 175, os steps, as trocas de classe e os mapas. A lista de steps estima o tempo de cada um.' },
    { tab: 'status', sel: '.stgbar', t: 'As abas editam o step ativo', d: 'Status, Equipamentos e Habilidades mostram o step escolhido nesta barra. “⇄ Comparar” põe dois steps (ou builds salvas) lado a lado.' },
    { sel: '#btnUndo', t: 'Sem medo de errar', d: 'Desfaça e refaça com ↶ ↷ ou Ctrl+Z / Ctrl+Y. Tudo fica salvo no navegador; “Salvar” guarda na biblioteca e “Link” gera um link para compartilhar.' }];
  var tourEl = null;
  function tourEnd(done) { if (tourEl) { tourEl.remove(); tourEl = null; } window.removeEventListener('resize', tourPos); try { localStorage.setItem(TOUR_K, done ? 'ok' : 'skip'); } catch (e) { } }
  var tourI = 0;
  function tourPos() {
    if (!tourEl) return; var st = TOUR[tourI], el = $(st.sel), hole = tourEl.firstChild, bub = tourEl.lastChild;
    if (!el) { hole.style.display = 'none'; bub.style.left = '50%'; bub.style.top = '30%'; bub.style.transform = 'translateX(-50%)'; return; }
    var r = el.getBoundingClientRect(), pad = 6; hole.style.display = 'block';
    hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = Math.min(r.height + pad * 2, innerHeight - 20) + 'px';
    var bw = Math.min(340, innerWidth - 20), x = Math.max(10, Math.min(innerWidth - bw - 10, r.left)), below = r.bottom + 12 + 170 < innerHeight;
    bub.style.width = bw + 'px'; bub.style.left = x + 'px'; bub.style.transform = '';
    var tall = r.height > innerHeight * 0.55;
    bub.style.top = (tall ? innerHeight - bub.offsetHeight - 10 : below ? Math.min(r.bottom + 12, innerHeight - 190) : Math.max(10, r.top - 12 - bub.offsetHeight)) + 'px';
  }
  function tourShow(i) {
    tourI = i; var st = TOUR[i]; if (!st) { tourEnd(true); toast('Pronto! Bom planejamento.'); return; }
    if (st.tab && tab !== st.tab) goTab(st.tab);
    if (!tourEl) { tourEl = h('div', { class: 'tour' }, [h('div', { class: 'tourhole' }), h('div', { class: 'tourbub' })]); document.body.appendChild(tourEl); window.addEventListener('resize', tourPos); }
    var bub = tourEl.lastChild; bub.innerHTML = '';
    bub.appendChild(h('small', { class: 'mut' }, ['Como usar · ' + (i + 1) + ' de ' + TOUR.length]));
    bub.appendChild(h('h4', null, [st.t])); bub.appendChild(h('p', null, [st.d]));
    bub.appendChild(h('div', { class: 'row' }, [h('button', { class: 'sm ghost', on: { click: function () { tourEnd(false); } } }, ['Pular']), h('span', { class: 'grow' }),
      i ? h('button', { class: 'sm', on: { click: function () { tourShow(i - 1); } } }, ['← Voltar']) : null,
      h('button', { class: 'sm pri', on: { click: function () { tourShow(i + 1); } } }, [i === TOUR.length - 1 ? 'Começar' : 'Próximo →'])]));
    var el = $(st.sel); if (el) el.scrollIntoView({ block: el.offsetHeight > innerHeight * 0.55 ? 'start' : 'center' });
    setTimeout(tourPos, 60);
  }
  function tourStart() { tourShow(0); }
  function tourMaybe() { var v = null; try { v = localStorage.getItem(TOUR_K); } catch (e) { } if (!v && !location.hash) setTimeout(tourStart, 700); }

  // ---------- início ----------
  function init() {
    var m = location.hash.match(/#b=([^&]+)/);
    try { b = m && !/^[zjyx]/.test(m[1]) ? ensure(fromCode(decodeURIComponent(m[1]))) : load(); } catch (e) { b = load(); if (m) setTimeout(function () { toast('Link inválido ou incompleto: abrindo a build salva neste navegador'); }, 300); }
    // depois de lido, o link sai da barra de endereço: reabrir a aba não sobrescreve as alterações feitas depois
    function dropHash() { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
    function draftOnLink() { curId = null; savedSnap = null; draftNewBuild(); try { localStorage.removeItem(CUR); } catch (e) { } }
    if (m && !/^[zjyx]/.test(m[1])) { draftOnLink(); dropHash(); }
    if (m && /^[zjyx]/.test(m[1])) readCode(m[1]).then(function (o) { b = ensure(o); draftOnLink(); simRes = null; syncHeader(); refresh(true); dropHash(); toast('Build do link carregada'); })
      .catch(function (e) { dropHash(); toast('Link inválido (' + ((e && e.message) || 'erro') + '): abrindo a build salva neste navegador'); });
    try { var cid = localStorage.getItem(CUR), e = cid && libGet()[cid]; if (e) { curId = cid; savedSnap = JSON.stringify(ensure(e.b)); } } catch (x) { }
    initHeader(); syncHeader(); recompute(); drawStats(); drawTab(); updateState(); undoInit();
    var dv = $('#dver'), V = Y.dataVer; if (dv && V && V.gerado) { var dd = V.gerado.split('-'); dv.textContent = ' · dados de ' + dd[2] + '/' + dd[1] + '/' + dd[0]; dv.title = 'Data em que os dados (itens, monstros, mapas, árvores) foram gerados por tools/regen.py' + (V.jogo ? ' · versão dos dados da interface do jogo: ' + V.jogo : ''); }
    var fl = $('#chlogLink'); if (fl && !$('#tourLink')) { var tl = h('a', { href: '#', id: 'tourLink', on: { click: function (e) { e.preventDefault(); tourStart(); } } }, ['Como usar']); fl.parentNode.insertBefore(tl, fl.nextSibling); fl.parentNode.insertBefore(document.createTextNode(' · '), tl); }
    tourMaybe();
  }
  init();
})();
