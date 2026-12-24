window.YGG = window.YGG || {};
/* Correções manuais por cima dos dados gerados (wiki e cliente do jogo).
   Fica num arquivo próprio para não se perder quando items.js / citems.js / caos.js forem gerados de novo.
   Cada entrada substitui só os campos indicados do item (null apaga o campo). */
(function (Y) {
  // 19/12/2026: https://yggidle.online/atualizacoes/patch-notes-19-12
  // Ambos mantêm o ATQM; a redução agora é em segundos, não em porcentagem.
  var fenrir = [4556, 1281471];
  (Y.items || []).forEach(function (it) {
    if (fenrir.indexOf(it.id) === -1) return;
    it.fx = [
      { c: null, s: { matk: 50 } },
      { c: null, s: { castFixSec: -1 } },
      { c: { every: 1 }, s: { matk: 5 } }
    ];
    if (it.f) it.f = it.f.replace(/(Tempo de conjura\u00e7\u00e3o fixo\s*)-70\s*%/gi, '$1-1 segundo');
  });

  // Evento do Guardião: https://yggidle.online/natal e notas de 02/12 e 04/12.
  (Y.items || []).forEach(function (it) {
    if (it.id === 1282130) {
      it.cf = 1; // Confirmado no catálogo oficial do evento.
      it.fx = [
        {c:{event:'natal2026'}, s:{expPct:5, expCaos:5, dmgBoth:5}},
        {c:{event:'natal2026'}, t:'SP recuperado com Morango +100% (consumo por uso não simulado).'}
      ];
      it.f = 'Enquanto o evento está ativo, aumenta em 5% a EXP, a EXP do Caos e o dano físico e mágico. Morango recupera o dobro de SP. Após o evento, não concede bônus.';
      it.origin = 'Recompensa rara do Guardião das Almas. Fora do evento, continua equipável como visual.';
    } else if (it.id === 400758 || it.id === 400759) {
      it.cf = 1; // Confirmado no catálogo oficial do evento.
      it.sl = 1;
      it.fx = (it.fx || []).filter(function (f) {
        return !(f.c && f.c.set && f.c.set.some(function(g) { return g.indexOf('Ovo de Antônio') !== -1; }));
      }).map(function (f) {
        if (f.t === 'EXP recebida de monstros +3%.') return {c:f.c,s:{expPct:3}};
        if (it.id === 400759 && f.t === 'Conjuração fixa -0,3 segundos adicional.') return {c:f.c,s:{castFixSec:-0.3}};
        return f;
      });
      it.fx.push({c:{petId:1282129},t:'Ao causar dano físico ou mágico, 2% de chance de converter 5% do dano em HP e SP (proc não simulado).'});
      var comum = 'A cada 3 refinos: +3% de EXP de monstros. A partir de +15: −10% de pós-conjuração. ';
      var magico = 'A cada 2 refinos: +15 ATQM. No +7: −15% de conjuração variável e −0,2 s de fixa. No +9: +20% de dano mágico de todas as propriedades. No +11: +20% de dano mágico contra todos os tamanhos. No +13: reduz a conjuração fixa em mais 0,3 s. ';
      var fisico = 'A cada 2 refinos: +15 ATQ. No +7: +10 CRIT e +10 de acerto perfeito. No +9: +15% de dano físico corpo a corpo e à distância. No +11: +20% de dano físico contra todos os tamanhos. No +13: −0,5 s de conjuração fixa e −10% de variável. ';
      it.f = comum + (it.id === 400759 ? magico : fisico) + 'Com Antônio em Lealdade Alta, há 2% de chance, por golpe físico ou mágico, de recuperar ao mesmo tempo HP e SP, cada um em 5% do dano causado.';
      it.origin = 'Recompensa épica do Guardião das Almas. Aceito pelo Combinador Midgardiano, não pelo Cubo Dimensional.';
    }
  });
  // Complemento ao ovo do cliente; separado dos dados gerados dos pets.
  Y.petPatch = Object.assign({}, Y.petPatch, {1282129:{
    origin:'Guardião das Almas: 1% de chance base por Antonio derrotado, para quem mais causou dano nele.',
    t:[
      'HP máx. e SP máx. +10%.',
      'Dano físico e mágico contra todas as raças +5%.',
      'Dano físico: 10% de chance de usar Provocar Nv. 10 em si.',
      'Dano mágico: 10% de chance de usar Enlouquecedor Nv. 5 em si.',
      'Professor T. e Feiticeiro T.: fora da Yggball, qualquer golpe tem 10% de chance de ativar Amplificação Mística Nv. 10 em vez de Provocar ou Enlouquecedor.',
      'Com Rifle do Inverno Eterno: fora da Yggball, qualquer golpe tem 10% de chance de ativar Enlouquecedor Nv. 5 no lugar dos demais efeitos.',
      'Na Yggball, a ativação do efeito do Antônio segue a regra especial da montaria.',
      'Com um Gorro Felino: 2% de chance de recuperar HP e SP em 5% do dano causado.',
      'As ativações por chance estão descritas, mas não entram na simulação.'
    ],
    fx:[
      {c:null,s:{hpPct:10,spPct:10,'dmgRace:*:Phys':5,'dmgRace:*:Magic':5}}
    ]
  }});
  var FIS = 'Ao realizar ataques físicos, básicos ou de habilidade';
  function proc(t) { return { c: { proc: FIS }, t: t }; }

  // ---------- itens (atualização do YggIdle de 25/11/2026) ----------
  // Labirinto da Neblina: https://yggidle.online/wiki/itens/1280419/bau-da-neblina
  var naghtFx = [{ c: null, s: { 'dmgAtkEle:Fantasma:Magic': 30 } }];
  var neblinaItems = [
    // https://yggidle.online/wiki/itens/400000/cancao
    { id: 400000, n: 'Canção', c: 'a', s: 'headB', lv: 120, wt: 10, j: 'Transclasses e evoluções', fx: [
      { c: null, s: { dmgBoth: 1 } },
      { c: { set: [['Pingente da Harmonia']] }, s: { castVar: -10 } },
      { c: { set: [['Pingente do Caos']] }, s: { critDmg: 10 } },
      { c: { set: [['Pingente do Redemoinho']] }, s: { critDmg: 10, castVar: -10 } }
    ] },
    // https://yggidle.online/wiki/itens/4457/carta-naght-sieger
    { id: 4457, n: 'Carta Naght Sieger', c: 'k', s: 'body', k: 2, wt: 1, fx: naghtFx }
  ];
  var knownIds = new Set((Y.items || []).map(function (it) { return it.id; }));
  neblinaItems.forEach(function (it) { if (!knownIds.has(it.id)) Y.items.push(it); });

  var P = {
    // Cliente v120 e notas de 23/12: efeitos determinísticos separados de autocasts.
    13035: {"f":"Adaga afiada feita por habilidosos artesãos da Guilda dos Mercenários.\nCrítico +10.\nDano crítico +10%.\nDano físico corpo a corpo +10%.\nRefino +11 ou mais:\nDano físico corpo a corpo +10%.\nRefino +13 ou mais:\nAo realizar ataques físicos:\n5% de chance de autoconjurar [Manejo Perfeito] nv. 1, com recarga de 59 s.\nRefino +15 ou mais:\nDano crítico +30%.\nDano de ataque básico +100%.\nHabilita [Passo Sombrio] nv. 5.\nNo Sombrio (profundidade 1 a 3), dano físico +50%. Não vale com Runa da Ascensão encaixada.\nAo usar [Passo Sombrio]:\n20% de chance de autoconjurar [Lâminas Retalhadoras] nv. 2, ou no nível aprendido.\nNo Sombrio (profundidade 1 a 3), chance de autoconjurar [Lâminas Retalhadoras] de 50%. Não vale com Runa da Ascensão encaixada.\nTipo: Adaga\nATQ: 130 ATQM: 0\nPeso: 60\nNível da arma: 3\nNível necessário: 70\nClasses: Algozes e evoluções","fx":[{"c":null,"s":{"crit":10}},{"c":null,"s":{"critDmg":10}},{"c":null,"s":{"dmgMelee":10}},{"c":{"r":11},"s":{"dmgMelee":10}},{"c":{"r":13,"proc":"Ao realizar ataques físicos"},"t":"5% de chance de autoconjurar Manejo Perfeito nv. 1, recarga de 59 s."},{"c":{"r":15},"s":{"critDmg":30}},{"c":{"r":15},"s":{"basicPct":100}},{"c":{"r":15},"t":"Habilita [Passo Sombrio] nv. 5."},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"dmgPhys":50}},{"c":{"r":15,"proc":"Ao usar Passo Sombrio"},"t":"Lâminas Retalhadoras nv. 2 (ou aprendido): 20%; 50% em Sombrio 1–3 sem Runa da Ascensão."}]},
    // Cliente v114 e ajustes 18–19/12; manter após regerar os dados.
    1280623: { fx: [{"c":{"every":2},"s":{"matk":10}},{"c":{"every":3},"s":{"aspdPct":2}},{"c":{"every":4},"s":{"dmgAtkEle:Água:Magic":10}},{"c":{"r":7},"s":{"perfHit":30}},{"c":{"r":7},"s":{"matkPct":5}},{"c":{"r":9},"s":{"dmgSize:all:Magic":10}},{"c":{"r":11,"proc":"Ao realizar ataques físicos a distância"},"t":"5% de chance de conjurar [Amplificação Mística] nt. 10 em si mesmo por 15 segundos."},{"c":{"r":13,"proc":"Ao realizar ataques físicos a distância"},"t":"10% de chance de autoconjurar [Zero Absoluto] nv. 4."},{"c":{"r":15},"s":{"dmgAtkEle:Água:Magic":15}},{"c":{"r":15},"s":{"ignMdef:all":20}},{"c":{"set":[["Projétil Glacial","Cartucheira de Draupnir"]]},"s":{"skill:Esquife de Gelo":20}},{"c":{"set":[["Projétil Glacial","Cartucheira de Draupnir"]],"proc":"Ao realizar ataques físicos a distância"},"t":"20% de chance de autoconjurar [Esquife de Gelo] nv. 4."},{"c":{"set":[["Projétil Glacial","Cartucheira de Draupnir"]],"proc":"Ao realizar ataques físicos a distância"},"t":"5% de chance de autoconjurar [Grande Floco de Neve] nv. 5."}] },
    28240: { fx: [{"c":{"every":2},"s":{"aspdPct":1}},{"c":{"every":3},"s":{"dmgRanged":5}},{"c":{"every":4},"s":{"skill:Ferir Alvo":25}},{"c":{"r":7},"s":{"aspdPct":10}},{"c":{"r":9},"s":{"dmgRanged":10}},{"c":{"r":11},"s":{"castVar":-15}},{"c":{"r":11},"s":{"skill:Ferir Alvo":30}},{"c":{"r":13},"s":{"dmgSize:all:Phys":15}},{"c":{"r":13},"s":{"cooldownSk:Ferir Alvo":-0.35}},{"c":{"r":15},"s":{"skill:Ferir Alvo":50}},{"c":{"r":15},"s":{"areaSk:Ferir Alvo":9}},{"c":{"set":[["Caubói de Kiwawa"]],"every":2},"s":{"dmgRanged":5}},{"c":{"set":[["Caubói de Kiwawa"]],"sset":30},"s":{"skill:Ferir Alvo":50}}] },
    28241: { fx: [{"c":{"every":1},"s":{"crit":1}},{"c":{"every":2},"s":{"weaponAtkPct":2}},{"c":{"every":3},"s":{"dmgRanged":10}},{"c":{"every":4},"s":{"critDmg":10}},{"c":{"r":7},"s":{"aspdPct":10}},{"c":{"r":9},"s":{"dmgRanged":10}},{"c":{"r":11,"proc":"Ao realizar ataques físicos a distância"},"t":"10% de chance de autoconjurar [Mina do Justiceiro] nv. 10."},{"c":{"r":13},"s":{"dmgSize:all:Phys":15}},{"c":{"r":15,"proc":"Ao realizar ataques físicos a distância"},"t":"10% de chance de autoconjurar [Rajada Certeira] nv. 10."},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"skill:Rajada Certeira":100}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"t":"A chance de lançar Rajada Certeira sobe para 35%."}] },
    28243: { fx: [{"c":null,"t":"Habilita [Lançar Míssil] nv. 5."},{"c":{"every":1},"s":{"weaponAtkPct":1}},{"c":{"every":3},"s":{"dmgRanged":5}},{"c":{"every":4},"s":{"skill:Lançar Míssil":20}},{"c":{"r":7},"s":{"skill:Lançar Míssil":50}},{"c":{"r":9},"s":{"dmgRanged":10}},{"c":{"r":11},"t":"Habilita [Lançar Míssil] nv. 10."},{"c":{"r":11},"s":{"cooldownSk:Lançar Míssil":-0.5}},{"c":{"r":13},"s":{"afterCast":-15}},{"c":{"r":13},"t":"Contra alvo Fantasma, [Lançar Míssil] também usa a propriedade Fantasma."},{"c":{"r":15},"s":{"dmgSize:all:Phys":15}},{"c":{"r":15},"s":{"castVar":-10}}] },
    16088: { fx: [{"c":{"every":1},"s":{"dmgRanged":1}},{"c":{"every":2},"s":{"atk":5}},{"c":{"every":4},"s":{"castVar":-2}},{"c":{"every":5},"s":{"skill:Esporo Explosivo":5}},{"c":{"r":7},"s":{"castVar":-15}},{"c":{"r":9},"s":{"dmgSize:all:Phys":10}},{"c":{"r":11},"t":"Habilita [Esporo Explosivo] nv. 10."},{"c":{"r":13},"s":{"areaSk:Esporo Explosivo":49}},{"c":{"r":15},"s":{"dmgRanged":15}},{"c":{"r":15},"s":{"afterCast":-10}}] },
    // 1181/1185: a entrada alternativa do cliente perdia ATQ e nível da arma.
    1181: { a: 250, wl: 4 },
    1185: { a: 275, wl: 4 },
    4457: { fx: naghtFx, noStack: 'naght-sieger' },
    1281725: { card: 4457, fx: naghtFx, noStack: 'naght-sieger' },
    300266: { s: 'body', noStack: 'espadachim-anonima', fx: [
      { c: null, s: { hpPct: 15 } },
      { c: { set: [['Carta Espadachim Egnigem']], job: 'Espadachim' }, s: { dmgRanged: 10, dmgMelee: 10 } },
      { c: { set: [['Carta Espadachim Egnigem']], job: 'Espadachim', everySlot: 'body', every: 2 }, s: { hpPct: 2, dmgRanged: 2, dmgMelee: 2 } },
      { c: { set: [['Carta Espadachim Egnigem']], job: 'Espadachim', everySlot: 'shoes', every: 2 }, s: { hpPct: 2, dmgRanged: 2, dmgMelee: 2 } }
    ] },
    1281726: { noStack: 'espadachim-anonima' },
    1280228: { noStack: 'dragao-purpura' },
    1281727: { noStack: 'dragao-purpura' },
    15100: { fx: [{ c: null, t: 'Armadura encantada permanentemente com a propriedade Água.' }] },
    15101: { fx: [{ c: null, t: 'Armadura encantada permanentemente com a propriedade Terra.' }] },

    // Bíblia da Promessa (Volume 2) (11/12/2026): bônus por refino só para Sumo Sacerdote
    2162: { fx: [{ c: null, t: 'Poder de cura +5%.' }, { c: null, t: 'Concede [Poder de Odin] nv. 2 enquanto equipado.' },
      { c: { every: 2, job: 'Sumo Sacerdote' }, s: { hpPct: 1 } }, { c: { every: 3, job: 'Sumo Sacerdote' }, s: { def: 5, mdef: 5 } },
      { c: { every: 4, job: 'Sumo Sacerdote' }, t: 'Dano físico e mágico recebido -2% (Sumo Sacerdote).' },
      { c: { r: 7, proc: 'Ao sofrer ataques físicos' }, t: '5% de chance de autoconjurar [Curar] nv. 4 ou no nível aprendido, se for maior.' },
      { c: { r: 9 }, s: { aspdPct: 10 } }, { c: { r: 11 }, s: { atk: 25, matk: 25 } },
      { c: { r: 13, proc: 'Ao realizar ataques físicos ou mágicos' }, t: '7% de chance de ativar o efeito de [Kyrie Eleison] nv. 10 por 10 segundos.' },
      { c: { r: 15 }, s: { dmgMelee: 10, 'dmgEle:Sagrado:Magic': 10 } },
      { c: { r: 15, set: [['Martelo de Rossi']] }, t: 'Se usada por Sumo Sacerdote com [Martelo de Rossi] equipado: concede [Pancada Corporal] nv. 4, sem exigir esferas espirituais.' }] },
    // ---------- atualização do YggIdle de 08/12 e 11/12/2026 (rebalanceamento): efeitos pela descrição do cliente ----------
    // Erde
    16000: { fx: [{"c": null, "s": {"skill:Terror Ácido": 20, "skill:Fogo Grego": 20}}, {"c": null, "s": {"sp": 50}}, {"c": null, "s": {"healPct": 10}}, {"c": {"r": 4}, "s": {"atk": 10}}, {"c": {"r": 7}, "s": {"dmgRanged": 15}}, {"c": {"r": 9}, "t": "[Terror Ácido] acerta 3 golpes, cada um com o dano inteiro."}, {"c": {"r": 11}, "t": "[Terror Ácido] acerta 4 golpes, cada um com o dano inteiro."}, {"c": {"r": 11}, "t": "[Terror Ácido] atinge uma área de 5x5 em volta do alvo."}, {"c": {"r": 13}, "s": {"skill:Terror Ácido": 30, "skill:Fogo Grego": 30}}, {"c": {"r": 15}, "s": {"dmgRanged": 10}}, {"c": {"r": 15}, "s": {"skill:Terror Ácido": 10, "skill:Fogo Grego": 10}}] },
    // Cajado Mental
    1654: { fx: [{"c": null, "s": {"castVar": -30}}, {"c": {"proc": "Ao desequipar"}, "t": "Drena 100 de HP."}, {"c": {"every": 1, "from": 4}, "s": {"hpPct": 2}}, {"c": {"every": 1, "from": 4}, "s": {"skill:Onda Psíquica": 4, "skill:Implosão Tóxica": 4, "skill:Pó de Diamante": 4}}, {"c": {"r": 7}, "s": {"hpPct": 10}}, {"c": {"r": 7}, "s": {"dmgRace:*:Magic": 10}}, {"c": {"r": 11}, "s": {"afterCast": -10}}, {"c": {"r": 11}, "t": "Recarga de [Implosão Tóxica] -1,5 segundo."}, {"c": {"r": 13}, "s": {"dmgMagic": 50}}, {"c": {"r": 15}, "s": {"castVar": -30}}, {"c": {"r": 15}, "s": {"castFixSec": -0.5}}, {"c": {"r": 15}, "s": {"matk": 60}}, {"c": {"r": 15}, "t": "Recarga de [Pó de Diamante] -4,7 segundos."}] },
    // Viola
    32108: { fx: [{"c": null, "s": {"castVar": -10}}, {"c": {"every": 1}, "s": {"dmgRanged": 3}}, {"c": {"every": 3}, "s": {"critDmg": 3}}, {"c": {"r": 7}, "s": {"skill:Vulcão de Flechas": 30}}, {"c": {"r": 7}, "s": {"skill:Temporal de Flechas": 20}}, {"c": {"r": 9}, "s": {"skill:Temporal de Flechas": 30}}, {"c": {"r": 9}, "s": {"skill:Vulcão de Flechas": 20}}, {"c": {"r": 11}, "t": "Recarga de [Temporal de Flechas] -2 segundos."}, {"c": {"r": 11}, "s": {"dmgRanged": 10}}, {"c": {"r": 11}, "t": "A recarga de [Temporal de Flechas] nunca fica abaixo de 1 segundo."}, {"c": {"r": 13}, "t": "A cada nível aprendido de [Lições de Música]:"}, {"c": {"r": 13}, "s": {"skill:Temporal de Flechas": 1, "skill:Vulcão de Flechas": 1}}, {"c": {"r": 13}, "t": "5% do dano crítico é convertido em dano físico contra todos os elementos."}, {"c": {"r": 15}, "t": "Recarga de [Temporal de Flechas] -2 segundos adicional."}, {"c": {"r": 15}, "t": "[Vulcão de Flechas] pode causar dano crítico."}, {"c": {"r": 15}, "t": "[Vulcão de Flechas] tem 50% de chance de conjurar [Temporal de Flechas] no nível aprendido."}, {"c": {"r": 15}, "t": "Com a Ascensão Yang do Menestrel (nó I), vale a chance da Ascensão no lugar desta."}] },
    // Caranguejo Malangdo [1]
    18107: { fx: [{"c": null, "s": {"crit": 5}}, {"c": {"every": 2}, "s": {"dmgRanged": 2}}, {"c": {"r": 7}, "s": {"aspdPct": 10}}, {"c": {"r": 9}, "s": {"castVar": -20}}, {"c": {"r": 11}, "s": {"afterCast": -10}}, {"c": {"r": 13}, "s": {"critDmg": 50}}, {"c": {"r": 13}, "t": "Recarga de [Tiro Preciso] -0,1 segundo."}, {"c": {"r": 15}, "t": "Concede [Ilimitar] nv. 4."}] },
    // Caranguejo Malangdo
    1280803: { fx: [{"c": null, "s": {"crit": 5}}, {"c": {"every": 2}, "s": {"dmgRanged": 2}}, {"c": {"r": 7}, "s": {"aspdPct": 10}}, {"c": {"r": 9}, "s": {"castVar": -20}}, {"c": {"r": 11}, "s": {"afterCast": -10}}, {"c": {"r": 13}, "s": {"critDmg": 50}}, {"c": {"r": 13}, "t": "Recarga de [Tiro Preciso] -0,1 segundo."}, {"c": {"r": 15}, "t": "Concede [Ilimitar] nv. 4."}] },
    // Crepúsculo do Deserto
    13034: {"f":"Adaga afiada feita por habilidosos artesãos da Guilda dos Mercenários.\nConjunto\n[Tempestade de Areia]\nCrítico +15.\nVelocidade de ataque +10%.\nDano físico corpo a corpo +10%.\nAo realizar ataques básicos:\n20% de chance de autoconjurar [Impacto Meteoro] no nível aprendido.\nCrepúsculo do Deserto com refino +15 ou mais:\nNo Sombrio (profundidade 1 a 3), chance de autoconjurar [Impacto Meteoro] de 50%. Não vale com Runa da Ascensão encaixada.\nAo realizar ataques físicos corpo a corpo:\n10% de chance de ativar Velocidade de ataque +100% por 7 segundos.\nRefino +11 ou mais:\nDano contra monstros Grandes +30%.\nRefino +13 ou mais:\nCrítico +15.\nRefino +15 ou mais:\nDano crítico +50%.\nDano de ataque básico +100%.\nNo Sombrio (profundidade 1 a 3), dano de [Impacto Meteoro] +50% e dano contra monstros Pequenos e Médios +15%. Não vale com Runa da Ascensão encaixada.\nTipo: Adaga\nATQ: 130 ATQM: 0\nPeso: 60\nNível da arma: 3\nNível necessário: 70\nClasses: Algoz e evoluções","fx":[{"c":{"set":[["Tempestade de Areia"]]},"s":{"crit":15}},{"c":{"set":[["Tempestade de Areia"]]},"s":{"aspdPct":10}},{"c":{"set":[["Tempestade de Areia"]]},"s":{"dmgMelee":10}},{"c":{"set":[["Tempestade de Areia"]],"proc":"Ao realizar ataques básicos"},"t":"Impacto Meteoro no nível aprendido: 20% em ataques básicos; 50% em Sombrio 1–3 com Crepúsculo +15 e sem Runa da Ascensão."},{"c":{"proc":"Ao realizar ataques físicos corpo a corpo"},"t":"10% de chance de ativar velocidade de ataque +100% por 7 s."},{"c":{"r":11},"s":{"dmgSize:Grande:Phys":30}},{"c":{"r":13},"s":{"crit":15}},{"c":{"r":15},"s":{"critDmg":50}},{"c":{"r":15},"s":{"basicPct":100}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"skill:Impacto Meteoro":50}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"dmgSize:Pequeno:Phys":15}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"dmgSize:Médio:Phys":15}}]},
    // Crepúsculo do Deserto [4]
    28704: {"f":"Adaga afiada feita por habilidosos artesãos da Guilda dos Mercenários.\nConjunto\n[Tempestade de Areia]\nCrítico +15.\nVelocidade de ataque +10%.\nDano físico corpo a corpo +10%.\nAo realizar ataques básicos:\n20% de chance de autoconjurar [Impacto Meteoro] no nível aprendido.\nCrepúsculo do Deserto com refino +15 ou mais:\nNo Sombrio (profundidade 1 a 3), chance de autoconjurar [Impacto Meteoro] de 50%. Não vale com Runa da Ascensão encaixada.\nAo realizar ataques físicos corpo a corpo:\n10% de chance de ativar Velocidade de ataque +100% por 7 segundos.\nRefino +11 ou mais:\nDano contra monstros Grandes +30%.\nRefino +13 ou mais:\nCrítico +15.\nRefino +15 ou mais:\nDano crítico +50%.\nDano de ataque básico +100%.\nNo Sombrio (profundidade 1 a 3), dano de [Impacto Meteoro] +50% e dano contra monstros Pequenos e Médios +15%. Não vale com Runa da Ascensão encaixada.\nTipo: Adaga\nATQ: 130 ATQM: 0\nPeso: 60\nNível da arma: 3\nNível necessário: 70\nClasses: Algoz e evoluções","fx":[{"c":{"set":[["Tempestade de Areia"]]},"s":{"crit":15}},{"c":{"set":[["Tempestade de Areia"]]},"s":{"aspdPct":10}},{"c":{"set":[["Tempestade de Areia"]]},"s":{"dmgMelee":10}},{"c":{"set":[["Tempestade de Areia"]],"proc":"Ao realizar ataques básicos"},"t":"Impacto Meteoro no nível aprendido: 20% em ataques básicos; 50% em Sombrio 1–3 com Crepúsculo +15 e sem Runa da Ascensão."},{"c":{"proc":"Ao realizar ataques físicos corpo a corpo"},"t":"10% de chance de ativar velocidade de ataque +100% por 7 s."},{"c":{"r":11},"s":{"dmgSize:Grande:Phys":30}},{"c":{"r":13},"s":{"crit":15}},{"c":{"r":15},"s":{"critDmg":50}},{"c":{"r":15},"s":{"basicPct":100}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"skill:Impacto Meteoro":50}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"dmgSize:Pequeno:Phys":15}},{"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"dmgSize:Médio:Phys":15}}]},
    // Arenque
    1198: { fx: [{"c": {"perSkill": "Rapidez com Duas Mãos", "n": 1}, "t": "velocidade de ataque +2%."}, {"c": {"perSkill": "Rapidez com Duas Mãos", "n": 1}, "s": {"crit": 20}}, {"c": {"r": 7}, "s": {"atk": 50}}, {"c": {"r": 9}, "s": {"crit": 15}}, {"c": {"r": 9}, "s": {"dmgSize:all:Phys": 20}}, {"c": {"r": 11}, "s": {"critDmg": 40}}, {"c": {"r": 13, "proc": "Ao realizar ataques físicos"}, "t": "12,5% de chance de autoconjurar [Onda de Choque] nv. 3."}, {"c": {"r": 15, "proc": "Ao realizar ataques físicos"}, "t": "20% de chance de autoconjurar [Impacto Flamejante] nv. 5."}] },
    // Katar do Algoz [1]
    1280604: { fx: [{"c": null, "s": {"critDouble": 1}}, {"c": null, "s": {"crit": 10}}, {"c": {"perSkill": "Perícia com Katar", "n": 2}, "s": {"dmgMelee": 1}}, {"c": {"r": 7}, "s": {"crit": 10}}, {"c": {"r": 9}, "s": {"aspdPct": 10}}, {"c": {"r": 11}, "s": {"afterCast": -20}}, {"c": {"r": 13}, "s": {"critDmg": 10}}, {"c": {"r": 15}, "t": "Concede [Lâminas Retalhadoras] nv. 5."}] },
    // Katar do Algoz
    1280805: { fx: [{"c": null, "s": {"critDouble": 1}}, {"c": null, "s": {"crit": 10}}, {"c": {"perSkill": "Perícia com Katar", "n": 2}, "s": {"dmgMelee": 1}}, {"c": {"r": 7}, "s": {"crit": 10}}, {"c": {"r": 9}, "s": {"aspdPct": 10}}, {"c": {"r": 11}, "s": {"afterCast": -20}}, {"c": {"r": 13}, "s": {"critDmg": 10}}, {"c": {"r": 15}, "t": "Concede [Lâminas Retalhadoras] nv. 5."}] },
    // Estaca de Ymir
    1280743: { fx: [{"c": {"proc": "Ao realizar ataques físicos"}, "t": "5% de chance de ativar um [efeito] por 5 segundos."}, {"c": {"proc": "Ao realizar ataques físicos"}, "t": "Regenera 2.500 de HP e 50 de SP por segundo."}, {"c": {"every": 2}, "s": {"atk": 10}}, {"c": {"every": 3}, "s": {"skill:Trindade": 5}}, {"c": {"r": 7}, "s": {"afterCast": -10}}, {"c": {"r": 7}, "s": {"skill:Trindade": 15}}, {"c": {"r": 9}, "s": {"castVar": -20}}, {"c": {"r": 11}, "s": {"dmgMelee": 15}}, {"c": {"r": 13}, "s": {"aspdPct": 15}}, {"c": {"r": 15}, "t": "[Trindade] atinge uma área de 5x5 em volta do alvo."}, {"c": {"r": 15}, "t": "Habilita [Prestígio Divino] nv. 5 enquanto equipado."}] },
    // Botas Veteranas
    22129: { fx: [{"c": null, "s": {"hpPct": 3, "spPct": 3}}, {"c": null, "t": "Dano recebido de monstros da raça Humanoide -3%."}, {"c": {"perSkill": "Lâmina de Aura", "n": 1, "set": [["Espada Veterana"]]}, "s": {"skill:Impacto de Tyr": 10}}, {"c": {"perSkill": "Lâmina de Aura", "n": 1, "set": [["Espada Veterana"]]}, "s": {"crit": 2}}, {"c": {"perSkill": "Lâmina de Aura", "n": 1, "set": [["Espada Veterana"]]}, "t": "A cada refino da bota, até +10:"}, {"c": {"perSkill": "Lâmina de Aura", "n": 1, "set": [["Espada Veterana"]]}, "s": {"skill:Impacto de Tyr": 5}}, {"c": {"perSkill": "Lâmina de Aura", "n": 1, "set": [["Espada Veterana"]]}, "s": {"critDmg": 2}}, {"c": {"set": [["Machado Veterano"]]}, "t": "ATQ +10 a cada habilidade de Forja a partir do nível 1."}, {"c": {"set": [["Machado Veterano"]]}, "t": "Habilidades de Forja:"}, {"c": {"set": [["Machado Veterano"]]}, "t": "Forjar Adaga, Forjar Espada, Forjar Espada de Duas Mãos, Forjar Soqueira, Forjar Lança, Forjar Machado e Forjar Maça."}, {"c": {"perSkill": "Resistência ao Fogo", "n": 1, "set": [["Machado Veterano"]]}, "t": "Recarga de [Fúria do Furacão] -0,2 segundos."}, {"c": {"rx": "machado e da bota somando", "r": 30, "set": [["Machado Veterano"]]}, "s": {"skill:Fúria do Furacão": 150}}, {"c": {"perSkill": "Gemini Lumen", "n": 1, "set": [["Martelo Veterano"]]}, "s": {"aspdPct": 1}}, {"c": {"perSkill": "Perícia com Maça", "n": 1, "set": [["Martelo Veterano"]]}, "s": {"ignDef:all": 3, "ignMdef:all": 3}}, {"c": {"perSkill": "Perícia com Maça", "n": 1, "set": [["Martelo Veterano"]]}, "t": "CRIT +3 em oponentes da raça Humanoide, Demônio e Morto-Vivo."}, {"c": {"perSkill": "Perícia com Maça", "n": 1, "set": [["Martelo Veterano"]]}, "s": {"dmgEle:Sagrado:Magic": 2}}] },
    // Adaga Negra [1]
    13061: { f: "Uma adaga serrilhada forjada na Guilda dos Arruaceiros.\nHabilita [Ofensiva Fatal] nv. 5.\nA cada refino:\nAGI +1.\nA cada 2 refinos:\nDano físico contra todas as raças +2%.\nA cada 3 refinos:\nATQ +15.\nA cada 4 refinos:\nDano de [Ofensiva Fatal] +10%.\nRefino +7 ou mais:\nAGI +10.\nDano de [Ataque Surpresa] +50%.\nRefino +9 ou mais:\nATQ +30.\nDano físico contra todos os tamanhos +15%.\nRefino +11 ou mais:\nVelocidade de ataque +10%.\nDano de [Apunhalar] +50%.\nRefino +13 ou mais:\nDano de [Ofensiva Fatal] +20%.\nHabilita [Ofensiva Fatal] nv. 10.\nPós-conjuração -10%.\nRefino +15 ou mais:\nATQ da arma +58.\nDano de [Ofensiva Fatal] +30%.\nNo Sombrio (profundidade 1 a 3), dano de [Ofensiva Fatal], [Apunhalar] e [Ataque Surpresa] +100%. Não vale com Runa da Ascensão encaixada.\nSai do Presente do Amdarais.\nTipo: Adaga\nATQ: 142 ATQM: 0\nPeso: 60\nNível da arma: 4\nNível necessário: 130\nClasses: Stalkers e evoluções", fx: [{"c": null, "t": "Habilita [Ofensiva Fatal] nv. 5."}, {"c": {"every": 1}, "s": {"agi": 1}}, {"c": {"every": 2}, "s": {"dmgRace:*:Phys": 2}}, {"c": {"every": 3}, "s": {"atk": 15}}, {"c": {"every": 4}, "s": {"skill:Ofensiva Fatal": 10}}, {"c": {"r": 7}, "s": {"agi": 10, "skill:Ataque Surpresa": 50}}, {"c": {"r": 9}, "s": {"atk": 30, "dmgSize:all:Phys": 15}}, {"c": {"r": 11}, "s": {"aspdPct": 10, "skill:Apunhalar": 50}}, {"c": {"r": 13}, "t": "Habilita [Ofensiva Fatal] nv. 10.", "s": {"skill:Ofensiva Fatal": 20, "afterCast": -10}}, {"c": {"r": 15}, "s": {"weaponAtkFlat": 58, "skill:Ofensiva Fatal": 30}}, {"c": {"r": 15, "zone2": "sombrio", "lowDepthNoAsc": 1}, "s": {"skill:Ofensiva Fatal": 100, "skill:Apunhalar": 100, "skill:Ataque Surpresa": 100}}] },
    1280815: { f: "Uma adaga serrilhada forjada na Guilda dos Arruaceiros.\nHabilita [Ofensiva Fatal] nv. 5.\nA cada refino:\nAGI +1.\nA cada 2 refinos:\nDano físico contra todas as raças +2%.\nA cada 3 refinos:\nATQ +15.\nA cada 4 refinos:\nDano de [Ofensiva Fatal] +10%.\nRefino +7 ou mais:\nAGI +10.\nDano de [Ataque Surpresa] +50%.\nRefino +9 ou mais:\nATQ +30.\nDano físico contra todos os tamanhos +15%.\nRefino +11 ou mais:\nVelocidade de ataque +10%.\nDano de [Apunhalar] +50%.\nRefino +13 ou mais:\nDano de [Ofensiva Fatal] +20%.\nHabilita [Ofensiva Fatal] nv. 10.\nPós-conjuração -10%.\nRefino +15 ou mais:\nATQ da arma +58.\nDano de [Ofensiva Fatal] +30%.\nNo Sombrio (profundidade 1 a 3), dano de [Ofensiva Fatal], [Apunhalar] e [Ataque Surpresa] +100%. Não vale com Runa da Ascensão encaixada.\nSai do Presente do Amdarais.\nTipo: Adaga\nATQ: 142 ATQM: 0\nPeso: 60\nNível da arma: 4\nNível necessário: 130\nClasses: Stalkers e evoluções", fx: [{"c": null, "t": "Habilita [Ofensiva Fatal] nv. 5."}, {"c": {"every": 1}, "s": {"agi": 1}}, {"c": {"every": 2}, "s": {"dmgRace:*:Phys": 2}}, {"c": {"every": 3}, "s": {"atk": 15}}, {"c": {"every": 4}, "s": {"skill:Ofensiva Fatal": 10}}, {"c": {"r": 7}, "s": {"agi": 10, "skill:Ataque Surpresa": 50}}, {"c": {"r": 9}, "s": {"atk": 30, "dmgSize:all:Phys": 15}}, {"c": {"r": 11}, "s": {"aspdPct": 10, "skill:Apunhalar": 50}}, {"c": {"r": 13}, "t": "Habilita [Ofensiva Fatal] nv. 10.", "s": {"skill:Ofensiva Fatal": 20, "afterCast": -10}}, {"c": {"r": 15}, "s": {"weaponAtkFlat": 58, "skill:Ofensiva Fatal": 30}}, {"c": {"r": 15, "zone2": "sombrio", "lowDepthNoAsc": 1}, "s": {"skill:Ofensiva Fatal": 100, "skill:Apunhalar": 100, "skill:Ataque Surpresa": 100}}] },
    // ---------- atualização do YggIdle de 02/12/2026 ----------
    // Martelo de Rossi (wiki, 04/12/2026): procs de +7/+11 com o refino certo, Taxa crítica +15 e ataque básico em área no +9,
    // e os efeitos de +13 e +15 que a coleta perdia (vinham depois de "Fontes de obtenção" na página)
    // Martelo de Rossi (08/12/2026): 3 slots, bônus por refino, chances de +9/+11 em 50% e Golpe Titânico em área
    1280436: { sl: 3, n: 'Martelo de Rossi [3]', fx: [{ c: null, s: { dmgPhys: 7 } }, { c: null, s: { aspdPct: 5 } },
      { c: { every: 1 }, s: { atk: 5 } }, { c: { every: 2 }, s: { hpPct: 1 } }, { c: { every: 3 }, s: { dmgMelee: 1 } },
      { c: { r: 7, proc: 'Ao realizar ataques físicos' }, t: '3% de chance de conjurar Aspersio nível 5 em você por 5 minutos, gastando 1 Gema Azul da mochila.' },
      { c: { r: 7, proc: 'Ao realizar ataques físicos' }, t: 'Com a Lágrima de Mimir na mochila, não gasta nada.' },
      { c: { r: 7, proc: 'Ao realizar ataques físicos' }, t: 'Sem Gema Azul nem Lágrima de Mimir, ou com Aspersio já ativo, nada acontece.' },
      { c: { r: 9 }, s: { crit: 15 } },
      { c: { r: 9 }, s: { basicArea: 25, basicChain: 50 } },
      { c: { r: 9 }, t: 'Os efeitos do martelo também disparam em cada inimigo atingido pela área.' },
      { c: { r: 9 }, t: 'Reação em cadeia: cada inimigo atingido pela área tem 50% de chance de espalhar o golpe de novo, 5x5 em volta dele, com dano cheio. A cadeia não tem limite de saltos, mas cada inimigo é atingido uma vez só.' },
      { c: { r: 11, proc: 'Ao realizar ataques físicos' }, t: '50% de chance de mudar a propriedade do alvo para Maldito nível 1 por 5 segundos (vale em chefes).' },
      { c: { r: 11, proc: 'Ao realizar ataques básicos' }, t: '50% de chance de conjurar Golpe Titânico em você; ele é gasto no próximo golpe físico (ataque básico ou habilidade).' },
      { c: { r: 11, proc: 'Ao realizar ataques básicos' }, t: 'O Golpe Titânico gasto atinge também os inimigos em 5x5 ao redor do alvo.' },
      { c: { r: 13 }, t: 'Alcance do ataque básico de 5 células (continua corpo a corpo).' },
      { c: { r: 13 }, s: { 'dmgSize:all:Phys': 15 } },
      { c: { r: 15 }, s: { critDmg: 50 } },
      { c: { r: 15, proc: 'Ao realizar ataques físicos' }, t: '20% de chance de conjurar Oratio nível 10.' }] },
    // Pente Vermelho: "Taxa de Crítico + 6" vinha só como texto
    5444: { fx: [{ c: null, s: { crit: 6 } }] },
    // Carta Cabra Macho (normal e Selada): agora na Capa; o bônus por refino usa o refino da Capa (até +10)
    27175: { s: 'cloak', fx: [{ c: null, s: { 'resEle:Neutro': 10 } }, { c: { every: 1, cap: 10 }, s: { hpPct: 1, 'resEle:Neutro': 2 } }] },
    1280205: { s: 'cloak', fx: [{ c: null, s: { 'resEle:Neutro': 5 } }, { c: { every: 1, cap: 10 }, s: { 'resEle:Neutro': 1 } }] },
    // Anel do Vulcão reformulado
    2957: { sl: 1, j: null, fx: [{ c: null, s: { atk: 20 } }, { c: null, s: { allStats: 5 } }, { c: null, s: { 'resEle:Fogo': 10 } },
      proc('9% de chance de autoconjurar [Bolas de Fogo] nv. 10.'), proc('3% de chance de autoconjurar [Zen] nv. 1.'),
      proc('3% de chance de autoconjurar [Gloria Domini] nv. 5.'), proc('2% de chance de autoconjurar [Lâminas Destruidoras] nv. 5.'),
      proc('1% de chance de autoconjurar [Fúria Interior] nv. 1.'),
      // conjunto dos anéis (substitui os efeitos antigos)
      { c: { set: [['Anel da Vibração']] }, t: 'Conjunto com Anel da Vibração, ao realizar ataques físicos (básicos ou de habilidade): 5% de chance de autoconjurar [Brandir Machado] nv. 5.' },
      { c: { set: [['Anel da Vibração']] }, t: 'Conjunto com Anel da Vibração, ao realizar ataques físicos (básicos ou de habilidade): 2% de chance de autoconjurar [Lex Aeterna] nv. 1.' },
      { c: { set: [['Anel da Vibração']] }, t: 'Conjunto com Anel da Vibração, ao realizar ataques físicos (básicos ou de habilidade): 2% de chance de autoconjurar [Campo Gravitacional] nv. 5.' }] },
    // Anel da Vibração: DEF 2 → 0; agora ativa ao atacar (antes: ao receber ataques)
    2958: { sl: 1, j: null, d: 0, fx: [{ c: null, s: { matk: 20 } }, { c: null, s: { allStats: 5 } }, { c: null, s: { mdef: 2 } },
      proc('5% de chance de autoconjurar [Fúria da Terra] nv. 5.'), proc('3% de chance de autoconjurar [Curar] nv. 10.'),
      proc('2% de chance de autoconjurar [Explosão Tóxica] nv. 10.'), proc('2% de chance de autoconjurar [Assumptio] nv. 3.'),
      proc('1% de chance de autoconjurar [Destino nas Cartas] nv. 5. Por este anel, Sono e Incêndio também funcionam em chefes.')] },
    // Carta General Tartaruga Selada: o autoconjurar agora também vale para habilidades físicas
    4494: { fx: [{ c: null, s: { dmgPhys: 10 } }, { c: { r: 15 }, s: { dmgPhys: 5 } }, proc('1,5% de chance de autoconjurar [Impacto Explosivo] nv. 10.')] },
    // Carta Geodoliant: só no Acessório Direito; 7% de Onda Psíquica nv. 2 (conjunto com Ungoliant igual)
    300006: { only: 'accR', fx: [proc('7% de chance de autoconjurar [Onda Psíquica] nv. 2.'), { c: { set: [['Carta Ungoliant']] }, s: { 'dmgEle:Neutro:Magic': 30 } }] },
    // Faísca Pigritia: como no cliente (ATQM 180, Odaliscas e evoluções, proc só no +13, ignora DEFM e não DEF)
    580005: { ma: 180, j: 'Odaliscas e evoluções', fx: [{ c: { every: 2 }, s: { matk: 10 } }, { c: { every: 3 }, s: { dmgMagic: 5 } },
      { c: { every: 5 }, s: { 'skill:Ressonância': 20 } }, { c: { r: 7 }, s: { aspdPct: 10 } }, { c: { r: 9 }, s: { 'dmgSize:all:Magic': 15 } },
      { c: { r: 11 }, s: { afterCast: -10 } }, { c: { r: 11 }, t: 'Habilita [Ressonância] nv. 5.' },
      { c: { proc: 'Refino +13 ou mais, ao realizar ataques mágicos' }, t: '10% de chance de conjurar [Amplificação Mística] nv. 10 em você (ATQM +50% por 60 segundos).' },
      { c: { r: 15 }, s: { 'skill:Ressonância': 20 } }, { c: { r: 15 }, s: { 'ignMdef:all': 20 } }] },
    // Carta General das Almas: descrição corrigida
    1280217: { fx: [{ c: { proc: 'Ao usar Kaupe' }, t: '10% de chance de dano mágico +20% por 5 segundos.' }] },
    // Carta Ascensão de LHZ: RES, MRES e Talentos só no Inferno
    1280202: { fx: [{ c: null, s: { hpPct: 10 } }, { c: null, s: { spPct: 10 } }, { c: null, s: { dmgBoth: 5 } },
      { c: { zone2: 'inferno', zone: 'Só no Inferno' }, s: { res: 10 } }, { c: { zone2: 'inferno', zone: 'Só no Inferno' }, s: { mres: 10 } }, { c: { zone2: 'inferno', zone: 'Só no Inferno' }, s: { allTraits: 10 } }] },
    // Shuriken Explosiva e Shuriken do Caçador de Casadas: agora de uma mão (permitem escudo)
    1280737: { th: null },
    650056: { th: null, fx: [{"c": {"every": 2}, "s": {"atk": 10}}, {"c": {"every": 3}, "s": {"dmgRanged": 3}}, {"c": {"every": 4}, "s": {"skill:Arremessar Huuma": 25, "skill:Turbilhão de Pétalas": 25}}, {"c": {"r": 7}, "s": {"castVar": -10}}, {"c": {"r": 7}, "s": {"skill:Arremessar Huuma": 50, "skill:Turbilhão de Pétalas": 50}}, {"c": {"r": 9}, "s": {"aspdPct": 10}}, {"c": {"r": 11}, "s": {"cooldownSk:Turbilhão de Pétalas": -0.5}, "t": "Recarga de [Turbilhão de Pétalas] -0,5s."}, {"c": {"r": 11}, "s": {"afterCast": -10}}, {"c": {"r": 13}, "s": {"dmgSize:all:Phys": 10}}, {"c": {"r": 15}, "t": "Habilita [Distorção Crescente] nv. 5."}, {"c": {"r": 15}, "s": {"ignDef:all": 20}}, {"c": {"r": 15}, "s": {"cooldownSk:Turbilhão de Pétalas": -0.5}, "t": "Recarga de [Turbilhão de Pétalas] -0,5s."}] }
  };
  // Preserve os demais efeitos já existentes.
  // Propriedades das munições, conferidas na descrição oficial do cliente v114.
  var ammo114 = {"13200":"Neutro","13201":"Sagrado","13202":"Neutro","13203":"Fogo","13204":"Vento","13205":"Veneno","13206":"Sombrio","13207":"Água","13215":"Neutro","13216":"Fogo","13217":"Água","13218":"Vento","13219":"Terra","13221":"Sagrado","13222":"Neutro","13228":"Fogo","13229":"Vento","13230":"Água","13231":"Veneno","13232":"Sombrio","13250":"Neutro","13251":"Neutro","13252":"Neutro","13253":"Neutro","13254":"Neutro","13255":"Água","13256":"Terra","13257":"Vento","13258":"Fogo","13259":"Veneno","1750":"Neutro","1751":"Sagrado","1752":"Fogo","1753":"Neutro","1754":"Água","1755":"Vento","1756":"Terra","1757":"Fantasma","1758":"Neutro","1759":"Água","1760":"Neutro","1761":"Neutro","1762":"Veneno","1763":"Veneno","1764":"Neutro","1765":"Neutro","1767":"Sombrio","1768":"Neutro","1769":"Neutro","1770":"Neutro","1771":"Neutro","1772":"Sagrado","1773":"Neutro","1774":"Neutro","1766":"Sagrado","1775":"Neutro","1776":"Neutro","13208":"Neutro","13210":"Neutro","13211":"Neutro","13212":"Neutro","13213":"Neutro","13214":"Neutro","13220":"Sagrado","13223":"Fogo","13224":"Vento","13225":"Veneno","13226":"Sombrio","13227":"Água","13295":"Neutro","18005":"Água","18006":"Vento","18007":"Terra","18008":"Fogo","18009":"Veneno","1220001":"Neutro","1220002":"Fantasma","1220003":"Sombrio","1220004":"Sagrado"};
  var extras114 = {
    16000: {c:{r:15, zone2:'sombrio', lowDepthNoAsc:1}, s:{'skill:Terror Ácido':200}},
    540122: {c:{r:15, zone2:'sombrio', lowDepthNoAsc:1}, s:{'skill:Calor Solar':100}}
  };
  (Y.items || []).forEach(function (it) {
    if (it.c === "m" && ammo114[it.id]) it.ele = ammo114[it.id];
    if (extras114[it.id]) {
      var fx = (P[it.id] || it).fx || [];
      if (P[it.id]) P[it.id].fx = fx.concat(extras114[it.id]);
      else it.fx = fx.concat(extras114[it.id]);
    }
    if (it.id === 540109) {
      it.f = "Esse livro guarda o segredo das 5 mil páginas, escrito por um taekwon solitário que não pôde virar um mestre.\nA cada 2 refinos:\nATQ +10.\nA cada 3 refinos:\nVelocidade de ataque +2%.\nA cada 4 refinos:\nDano de [Chute do Tornado], [Patada Voadora], [Rasteira] e [Contrachute] +10%.\nRefino +7 ou mais:\n20% de chance de conjurar [Golpe Titânico] a cada acerto do [Chute do Tornado], [Patada Voadora], [Rasteira] e [Contrachute]; 15% nos outros golpes físicos.\nO [Golpe Titânico] é gasto no próximo golpe físico, ataque normal ou habilidade.\nRanker Taekwon:\nO [Golpe Titânico] atinge também os inimigos em 5x5 ao redor do alvo.\nRefino +9 ou mais:\n100% de chance de converter 1% do dano físico causado em HP.\nRefino +11 ou mais:\nDano físico contra todos os tamanhos +15%.\nRefino +13 ou mais:\nHP e SP máx. +20%.\nRecarga de [Chute Aéreo] -0,5s.\nRefino +15 ou mais:\nDano de [Chute do Tornado], [Patada Voadora], [Rasteira] e [Contrachute] +30%.\nRecarga de [Chute Aéreo] -0,5s.\nNo Sombrio (profundidade 1 a 3), dano de [Chute do Tornado], [Patada Voadora], [Rasteira] e [Contrachute] +120%. Não vale com Runa da Ascensão encaixada.\nEquipar este livro impede usar a Corrida, que exige mãos vazias, e tira o bônus de ATQ dela nos ataques e nos chutes, como qualquer arma.\nTipo: Livro\nATQ: 50 ATQM: 50\nPeso: 300\nNível da arma: 4\nNível necessário: 100\nClasses: Taekwon";
      it.fx = (it.fx || []).filter(function(f){ return !f.t || f.t.indexOf("No Sombrio (profundidade 1 a 3), dano de [Chute do Tornado]") < 0; }).concat({"c":{"r":15,"zone2":"sombrio","lowDepthNoAsc":1},"s":{"skill:Chute do Tornado":120,"skill:Patada Voadora":120,"skill:Rasteira":120,"skill:Contrachute":120}});
    }
    if (it.id === 2055) it.f = "Um bastão enorme com energia mística.\nA cada 2 refinos:\nATQM +5.\nA cada 3 refinos:\nDano mágico de propriedade Fantasma +20%.\nRefino +7 ou mais:\nDano mágico de propriedade Fantasma +10%.\nRefino +9 ou mais:\nPós-conjuração -10%.\nRefino +11 ou mais:\nDano de [Espíritos Anciões] +200%; cada espírito atinge uma área de 5x5 em volta do alvo.\nRefino +13 ou mais:\nAo realizar ataques mágicos de propriedade Fantasma, 20% de chance de conjurar [Telecinesia] nv. 2.\nRefino +15 ou mais:\nDano de [Espíritos Anciões] +150%.\nIgnora 20% da DEFM de todas as raças.\nNo Sombrio (profundidade 1 a 3), ao usar [Espíritos Anciões], 50% de chance de autoconjurar [Vulcão Napalm] nv. 5 no alvo, com +100% de dano. Não vale com Runa da Ascensão encaixada.\nSai do Presente do Amdarais.\nTipo: Cajado de Duas Mãos\nATQ: 100 ATQM: 250\nNota: Indestrutível em batalha\nPeso: 120\nNível da arma: 4\nNível necessário: 100\nClasses: Arquimagos e evoluções";
    if (it.id === 2374) it.j = (it.j || '') + ', Ninja, Kagerou, Oboro';
    if (it.id === 1865) it.fx = (it.fx || []).map(function (f) {
      return f.t ? Object.assign({}, f, {t: f.t.replace(/ \(não vale com a Runa (?:Ying|Yang) da Ascensão\)/g, '')}) : f;
    });
  });
  (Y.items || []).forEach(function (it) {
    var p = P[it.id]; if (!p) return;
    Object.keys(p).forEach(function (k) { if (p[k] === null) delete it[k]; else it[k] = p[k]; });
  });

  // Patch 23/12; IDs dos dois itens confirmados no ItemTable.js oficial.
  [[1654, 1280818, 'Cajado Mental [2]', 'Professores e evoluções'],
   [1231, 1280819, 'Bazerald [2]', 'Espadachins, Magos, Arqueiros, Mercadores, Gatunos, Espiritualistas, Ninjas e evoluções']].forEach(function (v) {
    var source = Y.items.find(function (it) { return it.id === v[0]; });
    if (!source) return;
    var existing = Y.items.find(function (it) { return it.id === v[1]; });
    var variant = Object.assign({}, source, existing, { id: v[1], n: v[2], j: v[3], sl: 2, fx: source.fx });
    if (existing) Object.assign(existing, variant); else Y.items.push(variant);
  });
  (Y.items || []).forEach(function (it) {
    if ([1231, 1280819, 580005, 13074].indexOf(it.id) !== -1) it.affixPool = 'caster';
    if (it.id >= 29148 && it.id <= 29153) it.onlyItem = 22101;
  });

  // Na Foice, o requisito +10 dos três autocasts é da arma do conjunto, não do manto.
  (Y.items || []).forEach(function (it) {
    if (it.id !== 480683) return;
    (it.fx || []).forEach(function (f) {
      if (f.c && f.c.r === 10 && f.c.set && f.c.set.some(function (part) {
        return part.some(function (name) { return name.indexOf('Espada do Selo ') === 0; });
      })) {
        f.c = Object.assign({}, f.c, { rx: 'Arma', proc: 'Ao realizar ataques físicos' });
      }
    });
  });

  // Classe da carta para as gemas (0 normal, 1 miniboss, 2 MVP). A geração só reconhecia o nome exato do monstro,
  // então variantes (Selada, Espacial, Sombrio...) e grafias diferentes ficavam como normais.
  var KC = {
    2: [1280203, 1280204, 1280205, 27212, 4504, 4503, 4498, 4481, 4487, 4602, 4635, 27383, 4134, 4483, 27104, 4144, 4647, 4236, 4495, 4652,
      4342, 4403, 27126, 300195, 4143, 4492, 4650, 4493, 4651, 27294, 4496, 4535, 4536, 4648, 27113, 300151, 300021, 4399,
      4671, 4680, 4681, 4682],
    1: [4395, 4396, 4397, 4398, 4645, 27165, 27339]
  };
  var KM = {};
  Object.keys(KC).forEach(function (k) { KC[k].forEach(function (id) { KM[id] = +k; }); });
  (Y.items || []).forEach(function (it) {
    if (it.id in KM && it.c === 'k') it.k = KM[it.id];
    if (/^Batina Angelical/.test(it.n) && !it.sl) it.sl = 1; // Batina Angelical (todas as versões): 1 slot de carta
  });
  // chefes que não estão no banco de monstros do YggIdle (nome da carta sem "Carta ")
  var KN = {
    2: ['Besouro-Ladrão Dourado', 'Lorde Seyren', 'Algoz Eremes', 'Mestre-ferreiro Howard', 'Sumo Sacerdotisa Margaretha', 'Arquimaga Kathryne',
      'Atirador de Elite Cecil', 'Egnigem Cenia [Chefe]', 'Shura Chen', 'Trovador Alphoccio', 'Sicário Eremes', 'Arcebispa Margaretha',
      'Sentinela Cecil', 'Mecânico Howard', 'Arcana Kathryne', 'Cavaleiro Rúnico Seyren', 'Musa Trentini', 'Entweihen Crothen', 'Leak',
      'Rainha Scaraba Dourada', 'Bijou', 'Bangungot', 'Bakonawa', 'Buwaya', 'Ceifador Ankou', 'Morroc Ferido'],
    1: ['Libélula', 'Lobo Errante', 'Sapo-Cururu', 'Vocal', 'Líder Cobold', 'Líder Goblin', 'Barão Coruja', 'Duque Coruja', 'Cavaleiro do Abismo',
      'Gato de Nove Caudas', 'Esqueleto General', 'Zumbi Mestre', 'Dragão Mutante', 'Ilusão das Trevas', 'Grifo', 'Executor', 'Cavaleiro Sanguinário']
  };
  var KB = {};
  Object.keys(KN).forEach(function (k) { KN[k].forEach(function (n) { KB[n] = +k; }); });
  var cardBase = function (n) { return n.replace(/^Carta /i, '').replace(/ selad[ao]$/i, '').toLowerCase(); };
  var CARDS = (Y.items || []).filter(function (it) { return it.c === 'k'; }), SEAL = {};
  CARDS.forEach(function (it) { var n = it.n.replace(/^Carta /, ''); if (!it.k && KB[n]) it.k = KB[n]; });
  // carta Selada só existe para chefes: a selada e a comum do mesmo monstro vão para a gema de miniboss/MVP
  CARDS.forEach(function (it) { if (/ selad[ao]$/i.test(it.n)) SEAL[cardBase(it.n)] = Math.max(SEAL[cardBase(it.n)] || 0, it.k || 0); });
  CARDS.forEach(function (it) { var b0 = cardBase(it.n); if (b0 in SEAL && !/ selad[ao]$/i.test(it.n) && it.k) SEAL[b0] = Math.max(SEAL[b0], it.k); });
  CARDS.forEach(function (it) {
    var b0 = cardBase(it.n), sealed = / selad[ao]$/i.test(it.n);
    if (b0 in SEAL && !it.k && (sealed || b0 !== 'egnigem cenia')) it.k = SEAL[b0] || 2; // a Egnigem Cenia comum é monstro normal; o chefe é a [Chefe]
  });

  // ---------- habilidades que faltavam no catálogo (concedidas pela Ascensão da Cigana) ----------
  var SKD = Y.skd = Y.skd || {};
  SKD.WM_LESSON = SKD.WM_LESSON || { n: 'Domínio Musical', i: 2412, t: 'Passiva', d: 'Aumenta o SP máx. e a regeneração de SP a cada 10 segundos enquanto imóvel.', c: ['SP máx.', 'Regen. de SP'],
    l: [['+30', '6'], ['+60', '9'], ['+90', '12'], ['+120', '15'], ['+150', '18'], ['+180', '21'], ['+200', '24'], ['+240', '27'], ['+270', '30'], ['+300', '33']], sp: '0' };
  SKD.WA_SWING_DANCE = SKD.WA_SWING_DANCE || { n: 'Ritmo Contagiante', i: 2350, t: 'Suporte', d: 'Apenas Chicotes.\nAumenta a velocidade de ataque, movimento e reduz o tempo de conjuração fixa. Dura 180 segundos e afeta membros do grupo em 31x31 células ao redor da usuária. O bônus é afetado por [Domínio Musical].', c: ['Vel. Atq.', 'Conj. fixa'],
    l: [['+5%', '-6%'], ['+10%', '-12%'], ['+15%', '-18%'], ['+20%', '-24%'], ['+25%', '-30%']] };
  // Destino nas Cartas reformulado (Menestrel e Cigana, inclusive pelos itens)
  if (SKD.CG_TAROTCARD) SKD.CG_TAROTCARD.d = 'Sorteia 1 de 14 cartas de tarô no alvo: Os Enamorados, A Papisa, O Louco, O Mago, A Força, O Sol, A Temperança, O Carro, O Enforcado, A Morte, A Estrela, A Torre, A Roda da Fortuna e O Diabo.\n' +
    'Só uma carta fica ativa por vez: uma nova só sai quando o efeito da anterior termina.\n' +
    'Ativado pela Ascensão da Cigana ou pelo Anel da Vibração, também aplica Sono e Incêndio em chefes (manual ou por outros itens, não).';

  // ---------- Árvore do Caos: Ascensão Ying da Cigana, Nós I a IV liberados ----------
  var CA = Y.caos;
  if (CA) {
    CA.mec = CA.mec || {};
    CA.mec[900] = ['TEXTO', '{texto}', ''];
    // Ascensão, itens alterados (mecânica 16) e textos das mecânicas: vêm da interface do jogo em data/arvores.js (YGG.caosX)
  }
})(window.YGG);
