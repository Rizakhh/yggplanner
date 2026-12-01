// fxparse.js — parser de reforço, executado no carregamento (antes do engine).
// Converte em stats ({s}) as linhas de efeito ({t}) que o gerador (tools/parse_bonus.py) não reconheceu,
// para que entrem nas estatísticas. Ex.: Carta Kiel-D-01 "Tempo de pós-conjuração das habilidades -30%."
// Só converte a linha quando TODAS as partes dela são reconhecidas; o resto continua como nota.
(function () {
  var Y = window.YGG; if (!Y) return;
  var ELE = ['Neutro', 'Água', 'Terra', 'Fogo', 'Vento', 'Veneno', 'Sagrado', 'Sombrio', 'Fantasma', 'Maldito'];
  var RACE = { humanoide: 'Humanoide', humanoides: 'Humanoide', humano: 'Humano', humanos: 'Humano', bruto: 'Bruto', brutos: 'Bruto', planta: 'Planta', plantas: 'Planta',
    inseto: 'Inseto', insetos: 'Inseto', amorfo: 'Amorfo', amorfos: 'Amorfo', peixe: 'Peixe', peixes: 'Peixe', 'morto-vivo': 'Morto-vivo', 'mortos-vivos': 'Morto-vivo',
    'demônio': 'Demônio', 'demônios': 'Demônio', 'dragão': 'Dragão', 'dragões': 'Dragão', anjo: 'Anjo', anjos: 'Anjo', doram: 'Doram' };
  var SIZE = { pequeno: 'Pequeno', 'médio': 'Médio', grande: 'Grande' };
  var FLAT = { 'atq': 'atk', 'atqm': 'matk', 'def': 'def', 'defm': 'mdef', 'hp máx': 'hp', 'sp máx': 'sp', 'hp': 'hp', 'sp': 'sp', 'precisão': 'hit', 'esquiva': 'flee',
    'crítico': 'crit', 'crit': 'crit', 'for': 'str', 'agi': 'agi', 'vit': 'vit', 'int': 'int', 'des': 'dex', 'sor': 'luk', 'p.atq': 'patk', 's.atqm': 'smatk',
    'esquiva perfeita': 'pflee', 'todos os atributos': 'allStats', 'mhp': 'hp', 'msp': 'sp', 'pow': 'pow', 'sta': 'sta', 'wis': 'wis', 'spl': 'spl', 'con': 'con', 'crt': 'crt',
    'res': 'res', 'mres': 'mres', 'c.rate': 'crate', 'h.plus': 'hplus' };
  var PCT = { 'atq': 'atkPct', 'atqm': 'matkPct', 'def': 'defPct', 'defm': 'mdefPct', 'hp máx': 'hpPct', 'sp máx': 'spPct', 'hp': 'hpPct', 'sp': 'spPct', 'mhp': 'hpPct', 'msp': 'spPct',
    'precisão': 'hitPct', 'esquiva': 'fleePct', 'velocidade de ataque': 'aspdPct', 'dano crítico': 'critDmg', 'dano físico': 'dmgPhys', 'dano mágico': 'dmgMagic',
    'dano físico corpo a corpo': 'dmgMelee', 'dano físico à distância': 'dmgRanged', 'atraso após habilidade': 'afterCast', 'pós-conjuração': 'afterCast' };
  function num(s) { return parseFloat(String(s).replace(',', '.')); }
  function sg(s) { return s === '-' ? -1 : 1; }
  function list(s, map) { // "Humanoide e Humano" -> ['Humanoide','Humano']
    var out = []; String(s).split(/\s*,\s*|\s+e\s+/).forEach(function (x) { var v = map[x.toLowerCase().trim()]; if (v) out.push(v); else out.push(null); });
    return out.indexOf(null) >= 0 ? null : out;
  }
  function many(keys, v) { var o = {}; keys.forEach(function (k) { o[k] = v; }); return o; }
  var N = '(\\d+(?:[.,]\\d+)?)', S = '([+-]) ?', AD = '(?: adicional| adicionais)?';
  // atalhos nos padrões: "SN" = sinal + número, "N" solto antes de % / espaço = número, "AD" = "adicional" opcional
  function rx(s) { return new RegExp('^' + s.replace(/SN/g, S + N).replace(/(^|[ ?)-])N(?=%| \(|$)/g, '$1' + N).replace(/AD/g, AD) + '$', 'i'); }
  var SKFIX = { 'Ressoância': 'Ressonância' }; // erros de digitação da wiki
  var SKN = {}; // nomes de habilidade conhecidos (minúsculas)
  Object.keys(Y.skn || {}).forEach(function (k) { SKN[String(Y.skn[k]).toLowerCase()] = 1; });
  Object.keys(Y.skills || {}).forEach(function (k) { var s = Y.skills[k]; if (s && s.n) SKN[String(s.n).toLowerCase().replace(/\s*\(.*\)\s*$/, '')] = 1; });
  var RULES = [
    // pós-conjuração
    [rx('(?:Tempo de )?pós-conjuração(?: de todas as habilidades| das habilidades)? SN%AD'), function (m) { return { afterCast: sg(m[1]) * num(m[2]) }; }],
    [rx('reduz (?:o tempo de |a )?pós-conjuração(?: das habilidades)? em (?:mais )?N%AD'), function (m) { return { afterCast: -num(m[1]) }; }],
    // conjuração variável
    [rx('(?:Tempo de )?conjuração variável(?: de todas as habilidades| das habilidades)? SN%AD'), function (m) { return { castVar: sg(m[1]) * num(m[2]) }; }],
    [rx('reduz (?:o tempo de |a )?conjuração variável(?: das habilidades)? em (?:mais )?N%AD'), function (m) { return { castVar: -num(m[1]) }; }],
    // conjuração fixa (segundos e %)
    [rx('(?:Tempo de )?conjuração fixa(?: de todas as habilidades)? -N (?:s|segundos?)AD'), function (m) { return { castFixSec: -num(m[1]) }; }],
    [rx('(?:Tempo de )?conjuração fix[ao](?: de todas as habilidades| das habilidades)? SN%AD'), function (m) { return { castFix: sg(m[1]) * num(m[2]) }; }],
    // sem sinal ("Conjuração fixa 0,5 segundos") = redução; "+N s" = aumento
    [rx('(?:Tempo de )?conjuração fixa \\+?N (?:s|seg\\.?|segundos?)AD'), function (m) { return { castFixSec: (/\+\d/.test(m[0]) ? 1 : -1) * num(m[1]) }; }],
    [rx('reduz (?:a )?conjuração fixa em N (?:s|segundos?)AD'), function (m) { return { castFixSec: -num(m[1]) }; }],
    [rx('(?:Tempo de )?conjuração fixa e variável SN%AD'), function (m) { var v = sg(m[1]) * num(m[2]); return { castFix: v, castVar: v }; }],
    // por habilidade: "Conjuração fixa de [X] -0,5 segundos", "Conjuração fixa e variável de [X] -50%"
    [rx('(?:Tempo de )?conjuração fixa( e variável)? de ((?:\\[[^\\]]+\\](?:, | e )?)+) SN ?(%|s|seg\\.?|segundos?)AD'), function (m) {
      var v = sg(m[3]) * num(m[4]), pct = m[5] === '%', o = {};
      m[2].match(/\[([^\]]+)\]/g).forEach(function (x) {
        var sk = SKFIX[x.slice(1, -1)] || x.slice(1, -1);
        o[(pct ? 'castFixSkPct:' : 'castFixSk:') + sk] = v;
        if (m[1]) { if (!pct) return; o['castVarSk:' + sk] = v; }
      });
      return m[1] && !pct ? null : o;
    }],
    [rx('reduz a conjuração fixa de (\\S+(?: \\S+)?) em N (?:s|segundos?)AD'), function (m) { var o = {}; o['castFixSk:' + (SKFIX[m[1]] || m[1])] = -num(m[2]); return o; }],
    // velocidade de ataque
    [rx('(?:aumenta (?:ainda mais )?a )?velocidade de ataque \\(reduz o atraso após ataque em (?:mais )?N%\\)'), function (m) { return { aspdPct: num(m[1]) }; }],
    [rx('Velocidade de ataque(?: \\(ASPD\\))? SN(%)?AD'), function (m) { return m[3] ? { aspdPct: sg(m[1]) * num(m[2]) } : { aspd: sg(m[1]) * num(m[2]) }; }],
    // dano
    [rx('aumenta o dano (físico|mágico) contra inimigos de todos os tamanhos em N%'), function (m) { var o = {}; o['dmgSize:all:' + (/f/i.test(m[1]) ? 'Phys' : 'Magic')] = num(m[2]); return o; }],
    [rx('Dano mágico de todas as propriedades SN%AD'), function (m) { return many(ELE.map(function (x) { return 'dmgAtkEle:' + x + ':Magic'; }), sg(m[1]) * num(m[2])); }],
    // "dano de Impacto Cratera +10%" (sem colchetes): só se for nome de habilidade conhecido
    [rx('dano de ([^\\[\\]%+-]+?) SN%AD'), function (m) { var n = m[1].trim(); if (!SKN[n.toLowerCase()]) return null; var o = {}; o['skill:' + n] = sg(m[2]) * num(m[3]); return o; }],
    [rx('aumenta o dano físico (?:à|a) distância em N%'), function (m) { return { dmgRanged: num(m[1]) }; }],
    [rx('aumenta o ataque físico contra (\\S+) em N%'), function (m) { var r = list(m[1], RACE); return r && many(r.map(function (x) { return 'dmgRace:' + x + ':Phys'; }), num(m[2])); }],
    [rx('ignora a defesa física de (\\S+) em N%'), function (m) { var r = list(m[1], RACE); return r && many(r.map(function (x) { return 'ignDef:race:' + x; }), num(m[2])); }],
    [rx('Dano (de|contra) ((?:\\[[^\\]]+\\](?:, | e )?)+) SN%AD'), function (m) {
      if (m[1].toLowerCase() !== 'de') return null; var sk = m[2].match(/\[([^\]]+)\]/g).map(function (x) { return 'skill:' + x.slice(1, -1); }); return many(sk, sg(m[3]) * num(m[4]));
    }],
    // EXP e drop
    [rx('EXP(?: de base e de classe)?(?: adquirida)? (?:ao derrotar|de) monstros SN%AD'), function (m) { return { expPct: sg(m[1]) * num(m[2]) }; }],
    [rx('EXP de base e de classe SN% ao derrotar monstros'), function (m) { return { expPct: sg(m[1]) * num(m[2]) }; }],
    [rx('Taxa de DROP SN%AD'), function (m) { return { dropPct: sg(m[1]) * num(m[2]) }; }],
    // regeneração natural
    [rx('Regen(?:\\.|eração)(?: natural)? de (HP e SP|HP|SP) SN%AD'), function (m) {
      var v = sg(m[2]) * num(m[3]); return many({ 'hp e sp': ['regenHp', 'regenSp'], hp: ['regenHp'], sp: ['regenSp'] }[m[1].toLowerCase()], v);
    }],
    // cura recebida
    [rx('(?:Efetividade de )?cura recebida(?: por itens e habilidades)? SN%AD'), function (m) { return { healPct: sg(m[1]) * num(m[2]) }; }],
    // resistências
    [rx('Resistência a todos os tamanhos SN%AD'), function (m) { return many(['resSize:Pequeno', 'resSize:Médio', 'resSize:Grande'], sg(m[1]) * num(m[2])); }],
    [rx('Resistência aos tamanhos (.+?) SN%AD'), function (m) { var r = list(m[1], SIZE); return r && many(r.map(function (x) { return 'resSize:' + x; }), sg(m[2]) * num(m[3])); }],
    [rx('Resistência a todas as propriedades, exceto Neutro SN%AD'), function (m) { return many(ELE.slice(1).map(function (x) { return 'resEle:' + x; }), sg(m[1]) * num(m[2])); }],
    [rx('Resistência a (?:oponentes de )?todas as propriedades SN%AD'), function (m) { return { 'resEle:all': sg(m[1]) * num(m[2]) }; }],
    [rx('Resistência (?:a|à|as|às) (?:oponentes de )?propriedades? (.+?) SN%AD'), function (m) {
      var map = {}; ELE.forEach(function (e) { map[e.toLowerCase()] = e; }); var r = list(m[1], map); return r && many(r.map(function (x) { return 'resEle:' + x; }), sg(m[2]) * num(m[3]));
    }],
    [rx('Resistência a todas as raças(?: de monstros)? SN%AD'), function (m) { return { 'resRace:all': sg(m[1]) * num(m[2]) }; }],
    [rx('Resistência (?:a|à|as|às) raças? (.+?) SN%AD'), function (m) { var r = list(m[1], RACE); return r && many(r.map(function (x) { return 'resRace:' + x; }), sg(m[2]) * num(m[3])); }],
    [rx('Resistência a personagens SN%AD'), function (m) { return many(['resRace:Humano', 'resRace:Doram'], sg(m[1]) * num(m[2])); }],
    [rx('Resistência a monstros chefes SN%AD'), function (m) { return { resBoss: sg(m[1]) * num(m[2]) }; }],
    [rx('Resistência a danos? físicos? (?:à|a) distância SN%AD'), function (m) { return { resRanged: sg(m[1]) * num(m[2]) }; }],
    [rx('Reduz em N% o dano recebido (?:de|por) (?:monstros d[ao]s? (?:raça|tipo) )?(.+?)'), function (m) { var r = list(m[2], RACE); return r && many(r.map(function (x) { return 'resRace:' + x; }), num(m[1])); }],
    // atributos e valores planos/percentuais genéricos ("ATQ +10", "HP máx. +5%", "P.ATQ e S.ATQM +2")
    [rx('(?:\\[Grau [A-Z]\\] )?(.+?) SN(%)?AD'), function (m) {
      var names = m[1].toLowerCase().replace(/\.$/, '').replace(/máx\./, 'máx').split(/\s+e\s+/), tb = m[4] ? PCT : FLAT, out = {};
      for (var i = 0; i < names.length; i++) { var k = tb[names[i].trim()]; if (!k) return null; out[k] = sg(m[2]) * num(m[3]); }
      return out;
    }]
  ];
  function clause(s) {
    s = s.trim().replace(/\.+$/, '').replace(/\s+/g, ' ');
    if (!s) return {};
    for (var i = 0; i < RULES.length; i++) { var m = s.match(RULES[i][0]); if (m) { var o = RULES[i][1](m); if (o) return o; } }
    return null;
  }
  function norm(t) {
    return String(t).replace(/[–−]/g, '-').replace(/\bMATK\b/g, 'ATQM').replace(/\bATK\b/g, 'ATQ').replace(/\s*\+\s*(?=\d)/g, ' +').replace(/ -\s+(?=\d)/g, ' -')
      .replace(/\s+/g, ' ').trim();
  }
  // condição no início da linha
  function prefix(t) {
    var m = t.match(/^(?:Se o nível de base for (\d+) ou superior|Quando o nível de base for mais de (\d+)),\s*(.*)$/i);
    if (m) return { c: { min: 'base', v: m[1] ? +m[1] : +m[2] + 1 }, t: m[3] };
    m = t.match(/^(?:Ao refinar para|Se refinado em) \+(\d+)(?: ou mais)?,\s*(.*)$/i);
    if (m) return { c: { r: +m[1] }, t: m[2] };
    m = t.match(/^\[Grau ([A-D])\]\s*(.*)$/i);
    if (m) { var q = prefix(m[2]); return { c: cmerge(q.c, { grade: GR[m[1].toUpperCase()] }), t: q.t }; }
    m = t.match(/^Ao equipar junto com (.+?),\s*(.*)$/i);
    if (m && NAMES[nkey(m[1])]) return { c: { set: [[m[1]]] }, t: m[2] };
    return { c: null, t: t };
  }
  var GR = { D: 1, C: 2, B: 3, A: 4 };
  // junta duas condições (todas precisam valer); null se as chaves conflitam
  function cmerge(a, b) {
    if (!a) return b; if (!b) return a;
    var o = {}, k; for (k in a) o[k] = a[k];
    for (k in b) { if (k in o && JSON.stringify(o[k]) !== JSON.stringify(b[k])) return null; o[k] = b[k]; }
    return o;
  }
  function parse(t) {
    var p = prefix(norm(t)), body = p.t.replace(/[.;,]+$/, '');
    if (!body) return null;
    var parts = body.split(/\.\s+|,\s+(?![^(]*\))|;\s*/), s = {}, any = false;
    for (var i = 0; i < parts.length; i++) {
      var o = clause(parts[i]); if (!o) return null;
      Object.keys(o).forEach(function (k) { s[k] = (s[k] || 0) + o[k]; any = true; });
    }
    return any ? { c: p.c, s: s } : null;
  }
  // cabeçalhos de condição ("Se refinado em +15 ou mais:") que o gerador deixou como texto
  function header(t) {
    t = norm(t); var m;
    if ((m = t.match(/^(?:Se refinad[oa] em|Refinad[oa] em|Ao refinar para|No refino|A partir do refino) \+(\d+)(?: ou mais)?:$/i))) return { r: +m[1] };
    if ((m = t.match(/^(?:Nv\. base|Se o nível de base for|A partir do nível de base) (\d+)(?: ou (?:superior|mais))?:$/i))) return { min: 'base', v: +m[1] };
    // grau
    if ((m = t.match(/^Grau ([A-D]) ou (?:mais|superior):$/i))) return { grade: GR[m[1].toUpperCase()] };
    if ((m = t.match(/^Grau ([A-D]) e refino \+(\d+) ou mais:$/i))) return { grade: GR[m[1].toUpperCase()], r: +m[2] };
    if ((m = t.match(/^Arma (?:com )?Grau ([A-D]) ou (?:mais|superior):$/i))) return { gradeW: GR[m[1].toUpperCase()] };
    // soma dos refinos (do conjunto)
    if ((m = t.match(/^Soma dos refinos(?: do conjunto)? \+?(\d+) ou mais:$/i))) return { sset: +m[1] };
    if ((m = t.match(/^Soma dos refinos das armas \+?(\d+) ou mais:$/i))) return { sum: 'Arma e Escudo', r: +m[1] };
    if ((m = t.match(/^Soma dos refinos d[aeo]s? (.+?) \+?(\d+) ou mais:$/i))) {
      var sl = m[1].replace(/\s*,\s*/g, ' e ').replace(/\b(?:d[aeo]s?) /g, '');
      if (sl.split(/ e /).every(function (x) { return /Armadura|Batina|Manto|Capa|Botas?|Calçado|Arma|Escudo|Elmo|J[oó]ia/i.test(x); })) return { sum: sl, r: +m[2] };
      return null;
    }
    if ((m = t.match(/^A cada refino de cada peça(?: do conjunto)?(?: \(?até o (\+)?(\d+)\)?)?:$/i))) {
      var o = { everySet: 1 }; if (m[2]) { if (m[1]) o.pcap = +m[2]; else o.cap = +m[2]; } return o;
    }
    if (/^A cada refino d[ao] .+ e d[ao] .+:$/i.test(t)) return { everySet: 1 };
    if ((m = t.match(/^(?:A )?cada (?:vez que a )?soma dos refinos(?: das peças)? (?:for|forem) (\d+)(?: ou mais)?:$/i))) return { everySum: +m[1] };
    return null;
  }
  // condição de um cabeçalho aplicada às linhas abaixo: a condição antiga delas é resto do gerador,
  // exceto o conjunto, que continua valendo
  function under(c, hc) {
    if (!hc) return c;
    var o = {}, k; if (c && c.set) o.set = c.set;
    for (k in hc) o[k] = hc[k];
    if (c && c.grade && !o.grade) o.grade = c.grade;
    return o;
  }
  // Conjuntos sem peças ({set:[]}): o gerador deixou os nomes das peças como texto logo após "Conjunto".
  // Reconstrói os grupos ("A ou B" = mesmo grupo); se não achar nenhuma peça, o engine trata como inativo.
  function nkey(s) { return String(s || '').toLowerCase().replace(/\s*\[\d+\]\s*$/, '').replace(/^carta\s+/, '').replace(/[\[\]]/g, '').trim(); }
  var NAMES = {};
  [Y.items, Y.citems].forEach(function (L) { (L || []).forEach(function (it) { NAMES[nkey(it.n)] = 1; }); });
  // lista única de itens (o mesmo objeto pode estar em items e citems: processar uma vez só)
  var ALL = [], seenIt = typeof Set === "function" ? new Set() : null;
  [Y.items, Y.citems, Y.gitems].forEach(function (L) { (L || []).forEach(function (it) { if (seenIt) { if (seenIt.has(it)) return; seenIt.add(it); } ALL.push(it); }); });
  var setFix = 0;
  [ALL].forEach(function (L) {
    (L || []).forEach(function (it) {
      var groups = null, open = null, block = [];
      function flush() { if (groups && groups.length) block.forEach(function (c) { c.set = groups; }); if (groups && groups.length) setFix++; groups = null; open = null; block = []; }
      (it.fx || []).forEach(function (f) {
        var es = f.c && f.c.set && !f.c.set.length;
        if (!es) { flush(); return; }
        var t = !f.s && f.t ? f.t.trim() : '';
        var br = t.match(/^((?:\[[^\]]+\](?: ou)? ?)+)(?: e)?$/), names = null, cont = false;
        if (br) { names = br[1].match(/\[([^\]]+)\]/g).map(function (x) { return x.slice(1, -1); }); cont = / ou ?$/.test(br[1]); }
        else if (t) { var nm = t.replace(/ ou$/, ''); if (NAMES[nkey(nm)]) { names = [nm]; cont = / ou$/.test(t); } }
        if (names && (!groups || block.length === groups.__n)) {
          if (!groups) { groups = []; groups.__n = 0; }
          if (open) open.push.apply(open, names); else { open = names.slice(); groups.push(open); }
          if (!cont) open = null;
          block.push(f.c); groups.__n = block.length;
          return;
        }
        if (names && groups) { flush(); groups = []; groups.__n = 0; open = names.slice(); groups.push(open); if (!cont) open = null; block.push(f.c); groups.__n = block.length; return; }
        if (!groups) { groups = []; groups.__n = -1; }
        block.push(f.c);
      });
      flush();
    });
  });
  // nomes de peça cortados pelo gerador ("Peixeira [3")
  [ALL].forEach(function (L) {
    (L || []).forEach(function (it) {
      (it.fx || []).forEach(function (f) {
        if (f.c && f.c.set) f.c.set.forEach(function (g) { for (var i = 0; i < g.length; i++) if (typeof g[i] === 'string') g[i] = g[i].replace(/\s*\[\d*$/, ''); });
      });
    });
  });
  var hits = 0;
  [ALL].forEach(function (L) {
    (L || []).forEach(function (it) {
      var hc = null, hkey = null; // hc: condição do cabeçalho; 'block' = cabeçalho desconhecido (não converter o que vem abaixo)
      var lastSet = null, fxs = it.fx || [];
      fxs.forEach(function (f, ix) {
        var ck = JSON.stringify(f.c || null);
        if (f.c && f.c.set && f.c.set.length) lastSet = f.c.set;
        if (hkey !== null && ck !== hkey) { hc = null; hkey = null; }
        if (!f.s && f.t && /:\s*$/.test(f.t)) {
          hc = header(f.t) || 'block'; hkey = ck;
          // "Arma Grau X" e somas de conjunto valem dentro do conjunto anterior (o gerador perdeu a condição)
          if (hc !== 'block' && lastSet && !(f.c && f.c.set) && (hc.gradeW || hc.sset != null || hc.everySet || hc.everySum)) hc.set = lastSet;
          return;
        }
        if (hc === 'block') return;
        if (f.s) { if (hc) f.c = under(f.c, hc); return; }
        if (!f.t || (f.c && f.c.proc)) return;
        var r = parse(f.t); if (!r) return;
        // o gerador às vezes deixa o texto E o valor já convertido na linha seguinte: não contar duas vezes
        var nx = fxs[ix + 1];
        if (nx && nx.s && JSON.stringify(nx.s) === JSON.stringify(r.s) && JSON.stringify(nx.c || null) === ck) return;
        var base = hc ? under(f.c, hc) : f.c, nc = r.c;
        if (nc) {
          // "[Grau X]" sozinho soma à condição atual; outra condição de texto só entra se a linha não tiver nenhuma
          var onlyGrade = Object.keys(nc).every(function (k) { return k === 'grade'; });
          if (onlyGrade && !hc) base = base && base.set ? { set: base.set } : null; // a condição antiga é resto do gerador
          if (onlyGrade || !base || (base.set && !hc)) nc = cmerge(base, nc); else if (base && !hc) return; else nc = cmerge(base, nc);
          if (!nc) return;
        } else nc = base;
        f.c = nc; f.s = r.s; f.src = f.t; delete f.t; hits++;
      });
    });
  });
  // marca os itens com efeito por grau (o editor mostra o seletor de grau só neles)
  [ALL].forEach(function (L) {
    (L || []).forEach(function (it) {
      (it.fx || []).forEach(function (f) {
        if (f.c && f.c.grade) it.grade = true;
        if (f.c && f.c.gradeW) it.gradeW = true;
        if (!f.c && f.t && /^\[Grau [A-D]\]/.test(f.t)) it.grade = true;
      });
    });
  });
  Y.fxParsed = hits;
  Y.fxParse = parse; // exposto para testes
})();
