// Changelog do YggPlanner — a primeira entrada é sempre a versão atual.
// Regra: grande mudança → 0.(x+1).0 · hotfix estrutural → 0.x.(y+1) · hotfix leve (texto, imagem, bug leve) → mesmo número + "-hf1", "-hf2"…
// O primeiro número só muda no lançamento final (1.0.0).
window.YGG = window.YGG || {};
YGG.changelog = [
  {
    v: '0.4.8-hf2', d: '2026-12-24', t: 'Itens e recompensas de Natal',
    g: [
      ['Equipamentos e mascote', [
        'Gorros Felinos Poderoso e Mágico com encaixe de carta, refinos e descrição do conjunto com Antônio.',
        'Gorro de Natal com os bônus de evento, estimados até 06/01 pelo calendário oficial, e visual preservado depois.',
        'Ovo de Antônio com bônus de Lealdade Alta. Ativações por chance são descritas, mas não entram no cálculo.'
      ]],
      ['Recompensas', [
        'Equipamentos → Comum tem uma seção com os prêmios do Guardião das Almas por raridade e o drop do Ovo. Prêmios que não são equipamentos ficam como referência.'
      ]]
    ]
  },
  {
    v: '0.4.8-hf1', d: '2026-12-22', t: 'Pontos de atributo e rascunhos locais',
    g: [
      ['Atributos', [
        'O custo de atributos segue o cliente até 130, sem faixa estimada.',
        'Super Aprendiz, Justiceiro e Ninja mantêm os 52 pontos da origem Aprendiz T. Aprendiz e a linha Taekwon têm opção de origem normal para personagens antigos.',
        'A lista de steps mostra os pontos extras do próprio step.'
      ]],
      ['Rascunhos', [
        'Nome e instrução de um step voltam ao reabrir ou recarregar a página. O Guia também recupera resumo e comentários de mapa em edição.',
        'Rascunhos de steps ficam neste navegador e só entram no Link e no Exportar depois de salvar o step.'
      ]]
    ]
  },
  {
    v: '0.4.8', d: '2026-12-22', t: 'Rebalanceamento de dezembro e Labirinto da Neblina',
    g: [
      ['Dados do jogo', [
        'Catálogo, descrições de habilidades, gemas e árvores regenerados a partir do cliente. A referência da Árvore do Caos passou da v92 para a v114.',
        'Carta e Gema Fenrir: 1 segundo a menos de conjuração fixa, mantendo o ATQM.'
      ]],
      ['Classes e equipamentos', [
        'Sumo Sacerdote: multiplicadores de Judex e Adoramus atualizados; tempo e SP de Judex alinhados ao cliente.',
        'Mestre: parcela de HP/SP e conjuração de Garra de Tigre, Combo Rápido, Cólera do Dragão e dados da Ascensão.',
        'Justiceiro e Criador: Ferir Alvo, Lançar Míssil, Disparo Espalhado, Esporo Explosivo e equipamentos atualizados. Efeitos condicionais do Sombrio pedem a profundidade no cenário.',
        'O simulador não reproduz todos os estados temporários, posições em área ou efeitos aleatórios do jogo.'
      ]],
      ['Labirinto da Neblina', [
        'Adicionadas Canção e Carta Naght Sieger; o efeito da Gema Naght Sieger não acumula com a carta.',
        'Corrigidos ATQ e nível de arma de Tae Goo Lyeon e Terror Violeta, a descrição dos peitorais e a condição dos autocasts da Foice.'
      ]]
    ]
  },
  {
    v: '0.4.7', d: '2026-12-15', t: 'Steps em etapas, nome do step e gemas do jogo',
    g: [
      ['Steps', [
        'A janela do step agora vai em etapas: Nome, Nível e classe, Mapa, Atributos, Habilidades, Equipamentos e Instrução e revisão, com Voltar/Próximo e atalho para qualquer etapa.',
        'O step pode ter um nome (ex.: “Começo em Prontera”), que aparece na barra de steps, no guia e nos seletores. Duplo clique no step ativo da barra ou no título dele no guia renomeia.',
        'Na etapa Equipamentos, “Montar na aba Equipamentos” guarda a janela; o botão “↩ Continuar o Step” na barra volta para onde você parou.',
        'Na etapa Atributos, Shift + clique muda 10 pontos de uma vez.'
      ]],
      ['Gemas', [
        'Os encaixes de gema usam as Gemas do jogo (719), com os efeitos da própria gema, no lugar da carta. O comando @item3 sai com o número da gema.',
        'Builds antigas com a carta no encaixe de gema são convertidas sozinhas.'
      ]],
      ['Dados', [
        'Bíblia da Promessa (Volume 2) com os bônus de 11/12 (os de refino só para Sumo Sacerdote).',
        'Atualização de 13/12: Ascensão do Ninja, Turbilhão de Pétalas e Adaga Ninja.'
      ]]
    ]
  },
  {
    v: '0.4.6', d: '2026-12-12', t: 'Comando @item3 e rebalanceamento de 08/12 e 11/12',
    g: [
      ['Comandos do jogo', [
        'O comando @itemopcao foi trocado pelo @item3, que copia o item completo: refino, raridade, tier, até 4 linhas e os 4 encaixes (cartas, gemas e o encantamento de batina, sempre no 2º encaixe).'
      ]],
      ['Classes', [
        'Ascensão Ying e Yang atualizadas pelo jogo para Lorde, Sumo Sacerdote, Arquimago, Mestre-Ferreiro, Atirador de Elite, Algoz, Paladino, Professor, Desordeiro, Menestrel, Cigana, Taekwon, Mestre Taekwon, Espiritualista, Justiceiro e Ninja.',
        'Descrições e fórmulas das habilidades atualizadas (Luz da Criação, Tempestade de Flechas, Adoramus, Esporo Explosivo, Explosão Solar, Proteção de Platina, Furor e outras).'
      ]],
      ['Equipamentos', [
        'Rebalanceados: Adaga Negra, Martelo de Rossi (3 slots), Erde, Cajado Mental, Viola, Adaga Ninja, Shuriken do Caçador de Casadas, Arenque, Caranguejo Malangdo, Katar do Algoz, Estaca de Ymir, Crepúsculo do Deserto e Botas Veteranas.',
        'Armas: só 2 cartas iguais dão efeito, somando as duas mãos; a 3ª fica encaixada sem bônus.'
      ]],
      ['Mascotes', [
        'Flor do Luar e Thanatos passam a ativar com qualquer ataque físico; Antonio com o texto novo do Feiticeiro e do conjunto com Gorro Felino.'
      ]]
    ]
  },
  {
    v: '0.4.5', d: '2026-12-07', t: 'Mascotes de MVP reformulados e dados do jogo atualizados',
    g: [
      ['Mascotes', [
        'Os 15 mascotes de MVP reformulados na atualização de 04/12 estão com os efeitos novos na Lealdade Alta: Rei Poring, Orc Lord, Eddga, Osiris, Dracula, Doppelganger, Stormy Knight, Lady Tanee, Boitata, Gorynych, Hatii, Ktullanux, Egnigem Cenia, Detardeurus e Drake.',
        'Novo mascote: Antonio (evento de Natal), com HP e SP máx. +10% e dano contra todas as raças +5%.',
        'Efeitos de conjunto dos mascotes agora contam só com a peça equipada: o Eddga dá HP máx. +35% só com a Carta Eddga; o Antonio mostra o conjunto com os Gorros Felinos.'
      ]],
      ['Dados do jogo', [
        'Descrições e efeitos de itens e cartas conferidos com o cliente atual do jogo (textos novos, posição das cartas e acessórios que só equipam de um lado).',
        'Habilidades, árvores de habilidades, Bênçãos de Freya, Influência de Marabô e Árvore do Caos conferidas: sem mudanças em relação ao jogo.'
      ]]
    ]
  },
  {
    v: '0.4.4', d: '2026-12-06', t: 'Reset e troca de classe nos steps; comparador de níveis no guia',
    g: [
      ['Reset e troca de classe', [
        'A janela do step ganhou “Reset no início do step” para atributos e para habilidades, com botões para zerar e redistribuir (as habilidades de missão ficam).',
        'Com reset marcado, o step mostra a nova distribuição a partir do zero, e o guia nível a nível recomeça do zero no início do step.',
        'Troca de classe e resets aparecem como marcos na lista de steps, no guia, na régua de níveis e no gráfico da jornada (▲ e ↺).',
        'Um step que baixa pontos de um atributo ou habilidade sem reset marcado ganha um aviso (“baixa pontos sem reset”).',
        'As diferenças entre steps mostram também as habilidades que desceram.'
      ]],
      ['Comparador no guia', [
        'Novo quadro “Diferenças” no card Nível do guia: compara o nível escolhido com o nível anterior, com o início do step ou com o fim do step anterior (ou com um nível qualquer).',
        'Cada atributo aparece com antes → depois e a diferença em verde ou vermelho; as habilidades aparecem com ícone, separadas entre as que sobem e as que descem.',
        'A dica ao passar o mouse na régua mostra antes → depois, ícones das habilidades, valores negativos em vermelho e os marcos do nível.'
      ]]
    ]
  },
  {
    v: '0.4.3', d: '2026-12-06', t: 'Novo layout da aba Guia',
    g: [
      ['Guia', [
        'Habilidades por nível agora fica na coluna do meio, logo abaixo de Atributos por nível.',
        'O gráfico da jornada passou para o fim da página.'
      ]]
    ]
  },
  {
    v: '0.4.2', d: '2026-12-06', t: 'Tempo por step, celular, tour de primeiro uso e base do projeto reorganizada',
    g: [
      ['Tempo estimado', [
        'Cada step com mapa mostra o tempo estimado para ir do nível inicial ao final, pela simulação contra os monstros do mapa (com a build do step) e pela EXP de cada nível. A lista de steps mostra também o tempo da jornada inteira.',
        'A tabela de EXP do YggIdle não é pública: o planner usa a do rAthena Renewal. O campo “EXP ×” (lista de steps) ajusta para as taxas do servidor, eventos e VIP.',
        'A avaliação do mapa na janela do step mostra a EXP por hora e o tempo do step.'
      ]],
      ['Celular', [
        'Layout ajustado para telas pequenas: janelas em tela cheia, tabelas com rolagem lateral, barras que quebram linha e árvore compacta em 4 colunas.',
        'Arrastar o dedo na régua de nível mostra as diferenças do nível (no celular não há “passar o mouse”).',
        'A árvore da janela do step ganhou o modo “− tirar pontos”, para descer níveis sem botão direito.'
      ]],
      ['Primeiro uso', [
        'Tour curto na primeira visita: classe, guia nível a nível, steps, gráfico da jornada, abas do step ativo e desfazer. “Como usar” no rodapé abre de novo.'
      ]],
      ['Bastidores', [
        'O código da interface foi dividido em arquivos por assunto (src/app), juntados por tools/build_app.py. Nada muda para quem usa.',
        'Testes do motor (tests/run.js): pontos de atributo conferidos com o servidor, custo de atributo, integridade dos dados e retratos de status e dano de builds de exemplo.',
        'Um comando para regenerar todos os dados (tools/regen.py) e a data dos dados no rodapé.'
      ]]
    ]
  },
  {
    v: '0.4.1', d: '2026-12-06', t: 'Nível de classe, árvore e avaliação do mapa no step, gráfico da jornada, comparar e desfazer',
    g: [
      ['Nível de classe', [
        'Cada step tem a classe em que o personagem está (aba da árvore) e o nível de classe. Os pontos de habilidade agora vêm do nível de classe (1 por nível), e não mais de uma estimativa pelo nível de base. Os pontos de uma classe também sobem as abas das classes anteriores, como no jogo.',
        'Distribuir mais habilidades do que o nível de classe dá faz o nível de classe subir sozinho (e a classe, quando a aba acaba). Ajuste no ✎ do step. Builds antigas ganham um nível de classe estimado.'
      ]],
      ['Janela do step', [
        'Árvore de habilidades compacta dentro da janela: clique sobe (levando os pré-requisitos), botão direito desce, Shift vai ao máximo.',
        'Avaliação do mapa com a build do step: cada monstro principal é simulado (tempo para matar, dano recebido, golpes para cair, EXP pelo nível), com EXP base por hora estimada e aviso de mapa forte ou fraco demais.'
      ]],
      ['Guia', [
        'Gráfico da jornada: uma linha por atributo do Nv 1 ao 175, com os limites dos steps, as trocas de classe e os mapas. Passar o mouse mostra as diferenças do nível; clicar leva o nível do guia até ali.'
      ]],
      ['Comparar', [
        '“⇄ Comparar” mostra dois steps, ou builds salvas na biblioteca, lado a lado: atributos, status e, com um alvo na aba Simulação, DPS, tempo para matar e EXP por hora.'
      ]],
      ['Desfazer', [
        'Botões ↶ e ↷ no topo e atalhos Ctrl+Z / Ctrl+Y (ou Ctrl+Shift+Z) desfazem e refazem as mudanças na build. Dentro de campos de texto, o Ctrl+Z continua sendo o do campo.'
      ]]
    ]
  },
  {
    v: '0.4.0', d: '2026-12-06', t: 'Steps e Etapas viram uma coisa só',
    g: [
      ['Steps', [
        'As Etapas (Início, Meio e Fim do Jogo) e os Steps do guia viraram um sistema único. Cada step é uma build completa numa faixa de nível: atributos, equipamentos, habilidades, buffs e pet, mais mapa e instrução.',
        'A barra de Etapas das abas Status, Equipamentos, Habilidades e Simulação virou a barra de steps: clique num step para abrir. O que você muda nas abas vale para o step ativo.',
        '“＋ Step” cria um step no fim da jornada começando como cópia do step ativo. Na janela você define faixa de nível, mapa e instrução; “Cancelar” descarta o step novo.',
        'A Árvore do Caos agora é ligada ou desligada por step (✎ do step), no lugar de valer só no Fim do Jogo.',
        'Comparar status, comparar na simulação e “Copiar para…” passam a usar os steps.',
        'Pontos de atributo ou de habilidade sobrando não impedem mais salvar o step (dá para guardar pontos); o aviso continua na janela.',
        'Builds antigas são convertidas sozinhas: cada etapa preenchida vira um step, junto com os steps que já existiam, sem perder nada. Links antigos continuam abrindo.'
      ]]
    ]
  },
  {
    v: '0.3.8', d: '2026-12-06', t: 'Árvores iguais às do jogo, nível que sobe sozinho e diferenças por nível no guia',
    g: [
      ['Árvores de habilidades', [
        'Todas as abas seguem a janela de habilidades do jogo: mesmas habilidades e mesma posição. Entraram as que faltavam (ex.: Perícia com Maça no Noviço) e as que estavam na aba errada mudaram de lugar.'
      ]],
      ['Status e steps', [
        'Os pontos de atributo nunca ficam negativos: pedir mais pontos do que o nível dá sobe o nível da build até caber. O nível também não desce abaixo do que os atributos distribuídos pedem.',
        'Na janela do step, o “Nv até” sobe sozinho até caber os pontos de atributo e os pontos de habilidade de cada aba. Os atributos também podem ser ajustados ali com − e +.'
      ]],
      ['Guia', [
        'Passar o mouse na régua “Nível do guia” mostra o que foi distribuído naquele nível em relação ao anterior: atributos e habilidades, pelos seus steps ou pela ordem sugerida do guia.'
      ]]
    ]
  },
  {
    v: '0.3.7', d: '2026-12-05', t: 'Steps completos, guia seguindo os steps e loot dos monstros',
    g: [
      ['Steps', [
        'Para salvar um step agora é preciso gastar todos os pontos de atributo do nível final, gastar os pontos de habilidade liberados até esse nível, escolher o mapa e escrever uma instrução. O botão mostra o que falta e só libera quando está tudo certo.',
        'Pontos de habilidade por nível: cada aba libera os pontos ao longo da faixa de níveis dela no guia (editável em Guia > Editar guia).'
      ]],
      ['Guia', [
        'O nível do guia acompanha o nível da build e vai para o nível final do step ao salvar ou carregar um step.',
        'A rota de mapas se monta sozinha a partir dos steps: cada step com mapa entra na rota com a faixa de nível e a instrução dele.',
        '“Atributos por nível” agora segue os seus steps (o step que cobre o nível do guia) ou, sem steps, os atributos da aba Status. A ordem sugerida do guia padrão virou uma referência recolhida, editável, com “Copiar da aba Status”.',
        'Nos mapas, os monstros ficam sempre em ordem de quantidade, depois EXP base, depois EXP no nível do guia.',
        'Passar o mouse num monstro mostra a tabela de drops (loot), com a chance de cada item, lida da wiki do YggIdle.'
      ]]
    ]
  },
  {
    v: '0.3.6', d: '2026-12-05', t: 'Bênçãos de Freya e Influência de Marabô dentro da build',
    g: [
      ['Árvores', [
        'A aba “Árvore do Caos” da build virou “Árvores”, com três abas: Árvore do Caos, Bênçãos de Freya e Influência de Marabô. Freya e Marabô agora são marcadas direto na build, no mesmo mapa da página Árvores, com o resumo do que a marcação dá e o custo.',
        'A marcação de Freya e Marabô fica na build e vai junto no Salvar, no Exportar e no Link. “Usar preset” traz um preset da conta para a build e “Salvar como preset” leva a marcação da build para os presets da conta.',
        'A página Árvores do topo continua guardando a marcação da conta e os presets, separada das builds. As resistências da Influência de Marabô entram nos status no Inferno e no Abismo.'
      ]]
    ]
  },
  {
    v: '0.3.5', d: '2026-12-05', t: 'Steps de evolução: monte a jornada em passos',
    g: [
      ['Guia', [
        'Novo card “Meus steps de evolução” no topo da aba Guia: distribua atributos (aba Status) e habilidades (aba Habilidades), escolha a faixa de nível e o mapa e clique em “＋ Adicionar step”. A configuração fica salva como Step 1, Step 2, Step 3…',
        'Ao adicionar, o planner calcula os pontos de atributo disponíveis no nível final do step e mostra quantos sobram ou faltam, além dos pontos usados em cada aba de habilidades.',
        'Cada step mostra a faixa de nível, o mapa, os atributos, o que mudou desde o step anterior (+5 FOR, Golpe Fulminante 3→10…) e uma nota. Dá para carregar o step na build, editar, mudar a ordem e remover.',
        'O botão “＋ Step” também aparece na barra das abas Status, Equipamentos, Habilidades e Simulação. Os steps vão junto no Exportar e no Link.'
      ]]
    ]
  },
  {
    v: '0.3.4', d: '2026-12-05', t: 'Busca de mapa por monstro, autoconjurações na simulação e habilidades das 3ª classes',
    g: [
      ['Guia', [
        'A busca de mapas agora acha o mapa pelo nome do monstro: digite “Poring” e aparecem os mapas onde ele nasce, com o nível e a quantidade de cada monstro encontrado. O nome exato vem primeiro, e acentos não importam.'
      ]],
      ['Simulação', [
        'Autoconjurações de equipamentos e cartas (“5% de chance de autoconjurar [X] nv. 3” ao realizar ataques físicos, mágicos, à distância ou corpo a corpo, ou ao usar uma habilidade) agora entram no dano esperado e na simulação.',
        'Todas as autoconjurações de dano da Ascensão entram na conta, e não só as do ataque básico: ao usar magia (Vituperatum do Sumo Sacerdote), a cada golpe de uma habilidade (Investida de Worg pelo Ataque Aéreo), ao causar dano com uma habilidade e em qualquer ataque ou habilidade (Garra Sombria do Algoz).',
        'Na tabela de dano esperado, cada autoconjuração mostra o gatilho (“por magia usada”, “por uso de X”…) e o DPS quando o ciclo do gatilho é conhecido.'
      ]],
      ['Habilidades', [
        '423 habilidades das 3ª classes e classes expandidas (Cavaleiro Rúnico, Guardião Real, Arcano, Feiticeiro, Sentinela, Trovador, Musa, Arcebispo, Shura, Mecânico, Bioquímico, Sicário, Renegado, Super Aprendiz Expandido, Imperador Estelar, Ceifador de Almas, Insurgente, Kagerou, Oboro e Invocador) entraram no catálogo do planner, com nome, ícone, descrição do cliente do jogo e tabela por nível.'
      ]],
      ['Fórmulas', [
        'O card de fórmulas das habilidades ganhou as 3ª classes: filtre por classe ou por “Todas as 3ª classes”. As de dano mostram a fórmula tirada da tabela do cliente (ex.: Onda de Choque = 1.050% + 150% × Nv do ATQ).'
      ]]
    ]
  },
  {
    v: '0.3.3', d: '2026-12-05', t: 'Bênçãos de Freya numa página só e textos da Ascensão corrigidos',
    g: [
      ['Árvores', [
        'As Bênçãos da Manipulação, do Poder e da Fartura agora ficam juntas numa página só das Bênçãos de Freya, lado a lado no mesmo mapa, com o nome e a contagem de cada uma.'
      ]],
      ['Árvore do Caos', [
        'A Ascensão de todas as classes agora vem da versão atual do jogo: 19 níveis tinham mudado (Lorde, Sumo Sacerdote, Arquimago, Atirador de Elite, Paladino, Professor, Desordeiro, Menestrel, Cigana, Justiceiro e Ninja, entre outros).',
        'Os textos da Ascensão são montados como no jogo. Habilidades sem nome viraram nomes ("habilidade #5072" agora é Vituperatum; também Chakra do Vigor, Sombras da Superaprendiz, Conhecimento do Tempo, Kage Bunshin no Jutsu e Contrato das Sombras). "Ao usar …magia" agora é "Ao usar uma magia de dano". A área de Luz Divina mostra "5x5, 5 golpes" (antes "5x55"). Elementos, itens e runas aparecem pelo nome. A habilidade citada em textos como os do Punho Arcano e do Kage Bunshin agora é a certa.',
        'A redução de conjuração fixa da Ascensão aparece em segundos ("-0,5 s Conjuração fixa", antes "+500"), e "Imune a ser empurrado" não mostra mais "+1".'
      ]]
    ]
  },
  {
    v: '0.3.2', d: '2026-12-04', t: 'Martelo de Rossi completo, ataque básico em área e Ascensão Ying do Sumo Sacerdote',
    g: [
      ['Itens', [
        'Martelo de Rossi: a Taxa crítica +15 do +9 agora soma, e entraram os efeitos de +13 (alcance de 5 células) e +15 (Dano crítico +50% e 20% de chance de Oratio), que faltavam. Os procs de +7 e +11 passaram a pedir o refino certo.'
      ]],
      ['Simulação', [
        'Ataque básico em área: com o Martelo de Rossi +9, cada ataque básico acerta até 25 monstros (5x5), e a reação em cadeia (10% por inimigo atingido) espalha o golpe para os que ficaram de fora.',
        'Habilidades lançadas sozinhas a cada ataque básico, como o Golpe Fulminante nível 10 (10%) da Ascensão Ying II do Sumo Sacerdote, entram na tabela de dano e na simulação.'
      ]],
      ['Árvore do Caos', [
        'Os nós de Ascensão que alteram um item (como a Ying IV do Sumo Sacerdote e a Yang IV da Penitência) mostram o texto do jogo no lugar de "…: …".',
        'Ying IV do Sumo Sacerdote: o ATQ +7% a mais com o Martelo de Rossi soma no cálculo.'
      ]]
    ]
  },
  {
    v: '0.3.1', d: '2026-12-04', t: 'Descrições e efeitos de cartas e equipamentos pelo cliente do jogo',
    g: [
      ['Itens', [
        'Cerca de 480 cartas e equipamentos que apareciam sem descrição agora mostram o texto do jogo, lido das tabelas atuais do cliente.',
        '78 cartas que não tinham efeito nenhum (ex.: Entweihen Crothen, Bakonawa, Bangungot e as cartas Espaciais) agora somam seus bônus na build. Outras 101 cartas ganharam os bônus que faltavam, como linhas com vários bônus ("ATQ +20. HP Máx. -1%.") e conjuntos que a wiki não trazia.',
        'As 21 cartas da wiki com nome em inglês (Ice Gangu Card e outras) agora têm nome, descrição e efeitos em português.',
        'Restam 27 cartas sem efeito numérico porque o efeito delas não é um bônus de atributo (propriedade da armadura, chance de status, detectar monstros escondidos etc.). A descrição delas aparece normalmente.'
      ]]
    ]
  },
  {
    v: '0.3.0', d: '2026-12-04', t: 'Página Árvores, metas da build e janela de habilidades como no jogo',
    g: [
      ['Árvores', [
        'Nova página Árvores, ao lado de Minhas builds: planeje a Árvore do Caos, as Bênçãos de Freya e a Influência de Marabô da sua conta, veja o que a marcação custa (Zeny e Experiência do Caos) e o que dá, e guarde presets com nome (até 50 por árvore). Só simulação: nada é comprado no jogo.',
        'Bênçãos de Freya (Manipulação, Poder e Fartura, 187 nós) e Influência de Marabô (373 nós), lidas da interface do jogo, com as mesmas regras: entrada, vizinho marcado, nós exigidos, o último nó que pede a bênção inteira e os chefes em pares exclusivos. Clicar num nó bloqueado marca o caminho mais curto até ele; desmarcar tira junto o que ficar solto.',
        'Dá para copiar a marcação de uma build (a atual ou uma salva) para um preset e, depois de perguntar, usar um preset numa build. As resistências da Influência de Marabô entram nos status da build no Inferno e no Abismo.'
      ]],
      ['Atributos', [
        'Os atributos agora vão até 130. Acima de 120 o jogo cobra entre 32 e 36 pontos por ponto, então o contador mostra a faixa (por exemplo, "3500 a 3540 de 3330 pontos · estimativa") e o aviso de pontos a mais só aparece quando nem o menor valor cabe.'
      ]],
      ['Equipamentos', [
        'Comparador de atributos na lista de itens: passe o mouse num item (ou toque em ⇄) para ver FOR a SOR, ATQ, ATQM, HP, SP, DEF, precisão, esquiva, crítico, ASPD e conjuração com ele no lugar do equipado.',
        'Cada linha de bônus de uma peça pode ter uma prioridade: Ideal nesta peça, ou Somar em várias peças, ligada a uma meta da build (por exemplo, 90% de resistência a Neutro). A aba Equipamentos mostra quanto as peças já somam em cada meta e quais contribuem.',
        'Linha que não sai originalmente no equipamento fica em roxo, com o aviso de que só é possível obtê-la combinando ou usando pedra dimensional.',
        'A janela de equipamento tem o Pet ao lado dos outros slots e um quadro Como usar que fica fechado depois de fechado.'
      ]],
      ['Habilidades', [
        'O que falta para uma habilidade (pré-requisito, pontos ou a aba anterior) só é avisado, nunca impede: a habilidade ganha um "!" e os pontos disponíveis podem ficar negativos, em vermelho. Ctrl+clique ainda preenche os pré-requisitos.',
        'As linhas acendem quando as duas pontas têm nível (laranja quando a habilidade tem nível mas o pré-requisito não chegou ao exigido), e a janela ganhou Redefinir e Confirmar.'
      ]]
    ]
  },
  {
    v: '0.2.22-hf1', d: '2026-12-03', t: 'Gemas de carta sem bônus de conjunto',
    g: [
      ['Correções', [
        'Carta encaixada como gema mantém os efeitos próprios, mas perde os efeitos de conjunto (combo com outro item ou carta), como no jogo. Antes o combo da gema contava se a outra peça estivesse equipada. A gema também não conta como peça para o conjunto de outros itens.'
      ]]
    ]
  },
  {
    v: '0.2.22', d: '2026-12-03', t: 'Itens da atualização de 02/12 e correções pelo cliente do jogo',
    g: [
      ['Itens novos', [
        'Itens da atualização de 02/12: Foice da Malícia, Carta Dragão Púrpura e [Visual] Gorro de Natal, além das descrições novas de cerca de 70 equipamentos e cartas (ex.: Asas de Arcanjo Caído, Espinho Violeta, Gorro Felino Poderoso e Mágico, Placas Heroicas, Carta Buwaya, Carta Bijou, Carta Fofinho, Carta Malícia e Carta Ceifador Ankou).',
        '17 cartas de acessório que não apareciam no planner, como Carta Noviços do Caos, Carta Monarca Lich, Carta Lorde das Trevas, Carta Bomi, Carta Gigantes e Carta Aranha Mecânica.'
      ]],
      ['Correções pelo cliente', [
        'Slots de carta conferidos com a tabela do servidor: 2.133 equipamentos que apareciam sem slot agora têm os espaços certos (ex.: Adaga Ninja com 2 slots).',
        'ATQM, DEFM, DEF, nível necessário e nível da arma de 80 itens corrigidos pela descrição do jogo (ex.: Adaga Ninja com ATQM 250).',
        'Conjuntos que faltavam em 30 itens agora contam (ex.: Adaga Ninja + Bazerald, Carta Caídos, Botas Veteranas, Luvas Felpudas, Carta Raposa Raivosa e Carta Arqueiro Cruel).',
        'Categoria das cartas (normal, miniboss ou MVP) conferida com as gemas do jogo, o que define o encaixe de gema certo.'
      ]],
      ['Cálculo', [
        'Bônus de conjunto com outra condição (Nv. base, refino, a cada N refinos ou atributos) agora respeitam essa condição. Antes valiam sempre que o conjunto estava equipado.',
        'Efeitos de "chance de ativar um efeito" e "Durante a transformação" não contam mais como bônus fixos.'
      ]]
    ]
  },
  {
    v: '0.2.21', d: '2026-12-01', t: 'Soma dos refinos, grau e conjuração fixa',
    g: [
      ['Equipamentos', [
        'Novo campo Grau (D, C, B ou A) no editor dos equipamentos que têm efeito por grau. Os efeitos "Grau X ou mais:" e "[Grau X]" agora contam nas estatísticas conforme o grau escolhido. Na arma, o campo aparece quando outro item pede "Arma com Grau X ou mais".',
        'Soma dos refinos dos conjuntos: "Soma dos refinos N ou mais", "A cada refino de cada peça (do conjunto)", "A cada vez que a soma dos refinos for N" e "Soma dos refinos de Bota, Capa e Armadura" passam a somar o refino das peças equipadas do conjunto, com os limites "até o N" quando existem.'
      ]],
      ['Conjuração fixa', [
        'Conjuração fixa em segundos com "+" ou "-" e sem sinal ("Conjuração fixa 0,5 segundos" conta como redução), "Conjuração fixa e variável -N%" e "reduz conjuração fixa em N s" agora entram nas estatísticas.',
        'Bônus de conjuração fixa e variável de uma habilidade específica (ex.: "Conjuração fixa de [Ressonância] -0,5 segundos", "Conjuração fixa e variável de [Oratio] -N%") passam a valer no tempo de conjuração dessa habilidade na simulação.'
      ]],
      ['Correções', [
        'Linhas que o wiki traz duas vezes (texto e valor) não são mais somadas em dobro.',
        'Itens que aparecem em duas listas de dados eram processados duas vezes pelo leitor de efeitos.',
        'Mais efeitos reconhecidos: MHP, P.ATK, S.MATK, POW/STA/SPL/CON, RES/MRES, C.RATE, "Atraso após habilidade", "Dano mágico de todas as propriedades" e "dano de [habilidade]" sem colchetes.'
      ]]
    ]
  },
  {
    v: '0.2.20', d: '2026-12-01', t: 'Efeitos que não contavam nas estatísticas e tetos dos bônus',
    g: [
      ['Correções', [
        'A redução de pós-conjuração da Carta Kiel-D-01 (-30%) e da Carta Kiel Selada (-15%, e -5% a mais no +15) agora entra nas estatísticas.',
        'Cerca de 1.300 linhas de efeito de equipamentos e cartas que só apareciam como texto agora contam nas estatísticas: pós-conjuração, conjuração variável e fixa, ATQ/ATQM, atributos, HP/SP, velocidade de ataque, dano de habilidades, EXP, drop, regeneração, cura recebida e resistências a raça, tamanho e propriedade. Inclui as condições de nível de base ("Se o nível de base for N ou superior") e de refino ("Ao refinar para +N").',
        'Linhas logo abaixo de um cabeçalho de condição que o planner não entende (ex.: "Grau C ou mais:") continuam só como nota, para não contar bônus que talvez não estejam ativos.',
        'Bônus de conjunto em que a lista de peças vinha vazia eram somados sempre. Agora as peças são reconhecidas pelo nome; quando não dá para identificar o conjunto, o bônus não é somado.'
      ]],
      ['Estatísticas', [
        'Bônus acima do teto mostram o valor máximo e o excedente entre ( ). Passe o mouse para ver o teto e quanto está sobrando na build.',
        'Tetos: redução de pós-conjuração, de conjuração variável, de conjuração fixa e de custo de SP 100%; velocidade de ataque 100%; chance de crítico 100; precisão perfeita 100%; ignorar DEF/DEF Mágica 100%; resistência a propriedade 90% (somando a resistência a todos os elementos); resistência a raça e a tamanho 100%; penetração 50%; ASPD no limite configurado (padrão 193).'
      ]]
    ]
  },
  {
    v: '0.2.19', d: '2026-12-01', t: 'Mais habilidades de 4ª classe',
    g: [
      ['Habilidades', [
        'Novas: Fúria do Furacão (VIT x 2 e fator de FOR+VIT, 6 golpes), Lâminas Devastadoras e Zona Gravitacional, com as porcentagens do cliente. Nas duas últimas o planner considera Físico Autodidata e Mágico Autodidata no nível 10, e a Lâminas Devastadoras não inclui o aumento de 50% contra alvos abaixo de 50% de HP.',
        'Não entram por serem procs, buffs ou sequências de outras habilidades: Invocação do Abismo, Gemini Lumen, Punho Arcano, Disparo Selvagem, Distorção Crescente e Combo Rápido.'
      ]]
    ]
  },
  {
    v: '0.2.18', d: '2026-12-01', t: 'Assalto do Falcão e mais habilidades',
    g: [
      ['Habilidades', [
        'Novo: Assalto do Falcão (Atirador de Elite), com a fórmula da iRO Wiki: depende de AGI, DES, nível de base e dos níveis de Ataque Aéreo e Corvo de Aço (o planner considera 5 e 10).',
        'Novos: Pétalas de Huuma (150% x nível + FOR + 100% x Arremessar Huuma 5, x nível de base / 100) e Kunai Explosiva (Perícia com Shuriken x (50 + DES/4) x nível x 0,4). Na Kunai Explosiva ainda não entram o bônus por Nível de Classe nem o ATQ da kunai.'
      ]]
    ]
  },
  {
    v: '0.2.17', d: '2026-11-30', t: 'Garra de Tigre e mais habilidades de 3ª e 4ª classe',
    g: [
      ['Habilidades', [
        'Nova habilidade Garra de Tigre (SR_TIGERCANNON), com a fórmula completa: parte do HP e do SP máximos, dano fixo irredutível (Nv × 240 + nível do alvo × 40) e opção de combo após Ruína (÷2 × 4/3 e Nv × 500). Fonte: iRO Wiki e rAthena. O YggIdle reduziu a parte de HP/SP sem divulgar o valor, então o resultado é uma estimativa máxima.',
        'Novas habilidades concedidas por itens/Ascensão: Garra Sombria, Lâminas de Loki, Explosão Solar, Investida de Worg, Lança Canhão, Golpe Poderoso, Tiro Triplo e Chuva Severa, com as porcentagens do cliente (incluindo a soma de FOR, DES e AGI).'
      ]],
      ['Simulação', [
        'Nova opção "Garra de Tigre em combo" nas configurações da simulação.'
      ]]
    ]
  },
  {
    v: '0.2.16', d: '2026-11-28', t: 'Pets, aviso de opção fora da pool e Árvore do Caos só no Fim do Jogo',
    g: [
      ['Etapas', [
        'Os bônus da Árvore do Caos (nós, Ascensão e Joias do Caos) só valem na etapa Fim do Jogo. Em Início e Meio do Jogo eles não entram nos status da janela da direita nem na simulação.',
        'Nessas etapas, o quanto a árvore somaria aparece entre parênteses, em vermelho, ao lado de cada valor; passe o mouse para ver a explicação.',
        'A aba Árvore do Caos avisa quando a etapa atual não é Fim do Jogo, com um botão para ir até ela.'
      ]],
      ['Simulação', [
        'Novo seletor Build, ao lado de Simular: escolha qual etapa (Início, Meio do Jogo ou Fim do Jogo) entra na simulação sem trocar a etapa que você está editando. O resultado mostra qual build foi simulada.'
      ]],
      ['Pets', [
        'Nova aba Pets em Equipamentos, com os 61 mascotes do jogo, busca por nome ou bônus e o bônus de cada um.',
        'O pet equipado sempre conta com o bônus da Lealdade Alta, nos status e na simulação. Cada etapa guarda o seu pet.',
        'Abelha-Rainha: "anula a penalidade de tamanho da arma" entra no cálculo de dano.'
      ]],
      ['Bônus aleatórios', [
        'O editor de linhas agora lista também as opções que o item não sorteia no jogo (ex.: Pós-conjuração fora do elmo do meio, armadura e acessório). Elas aparecem em laranja, marcadas como fora da pool, com uma dica avisando que o Copiar comando vai falhar no jogo com essa linha. O aviso também aparece no comando.',
        'Correção: a Pós-conjuração não aparecia nos acessórios.'
      ]],
      ['Correções', [
        'Monstros Pequenos usavam o ajuste de tamanho da arma de Médio no cálculo de dano.'
      ]]
    ]
  },
  {
    v: '0.2.15-hf1', d: '2026-11-28', t: 'Comando dos equipamentos sombrios',
    g: [
      ['Equipamentos', [
        'Os equipamentos sombrios ganharam o botão Copiar comando no editor do slot, e o botão Comandos do jogo também aparece no modo Sombrio, com a lista dos itens sombrios equipados.',
        'Refino e linhas próprias do item sombrio não vêm pelo comando (aviso na lista).'
      ]]
    ]
  },
  {
    v: '0.2.15', d: '2026-11-28', t: 'Habilidades de vários golpes e fórmulas das habilidades',
    g: [
      ['Simulação', [
        'Habilidades de vários golpes agora contam o dano de todos os golpes: o % do jogo vale para cada golpe, em vez de ser dividido entre eles (Judex 3 golpes, Adoramus 10, Brandir Lança 3, Impacto de Tyr, Perfurar, Lanças de Fogo e outras).',
        'Revisão das habilidades do planner com os textos do jogo: % por nível, número de golpes, elemento e nível máximo corrigidos em mais de 40 habilidades.',
        'Novas regras: dano × nível de base / 100 onde o jogo usa, golpes conforme a arma (Impacto de Tyr, Ofensiva Fatal) ou o tamanho do alvo (Perfurar), dano dobrado com lança (Crux Divinum), bônus de FOR (Disparo Perfurante) e de DES/AGI (Rajada Certeira, Tiro Espalhado).',
        'A dica da habilidade mostra a fórmula “por golpe × N golpes” quando o % vale para cada golpe.',
        'O campo “Repetições (Monte Carlo)” passou a se chamar só Repetições.'
      ]],
      ['Fórmulas', [
        'Novo card Fórmulas das habilidades: todas as habilidades das árvores do jogo, com busca (português, inglês ou código) e filtros por classe e por tipo (físico, mágico, suporte).',
        'Cada habilidade de dano mostra a fórmula, os golpes, o elemento e o valor com a sua build; ao abrir, aparecem a descrição do YggIdle e a tabela por nível.'
      ]]
    ]
  },
  {
    v: '0.2.14', d: '2026-11-27', t: 'Comandos do jogo (@itemopcao)',
    g: [
      ['Equipamentos', [
        'Novo botão Comandos do jogo, abaixo da janela de equipamentos: gera um comando @itemopcao por item equipado, com a raridade e os bônus aleatórios do planner, para criar os itens no servidor de testes do Evento de Tutores.',
        'Como o chat aceita um comando por mensagem, o botão Copiar próximo copia um de cada vez e marca o que já foi copiado. Cada comando também tem o próprio botão Copiar.',
        'O editor de cada slot ganhou o botão Copiar comando, só para aquele item.',
        'Avisos na lista: Lendário e Mítico saem como Épico (teto do evento); Épico aceita até 3 linhas; linha repetida ou que não existe no comando fica de fora; refino, cartas, gemas e encantamentos não vêm pelo comando.'
      ]]
    ]
  },
  {
    v: '0.2.13-hf1', d: '2026-11-26', t: 'ID do item visível',
    g: [
      ['Equipamentos', [
        'O ID do item aparece ao lado do nome na pesquisa de itens e cartas, nos slots da aba Equipamentos e no editor do slot.',
        'A pesquisa de itens também aceita o ID (ex.: digite 2107).'
      ]]
    ]
  },
  {
    v: '0.2.13', d: '2026-11-26', t: 'Link curto e seguro, duas armas e shurikens de uma mão',
    g: [
      ['Link da build', [
        'O botão Link agora encurta o link automaticamente (da.gd, com spoo.me de reserva) e mostra numa janela com botão Copiar. Se o encurtador estiver fora do ar, fica o link longo.',
        'Corrigido: em alguns navegadores (Safari antigo, navegadores dentro de apps) ou com link cortado ao copiar, a página abria em branco/vazia. Agora o link é lido mesmo nesses navegadores e, se estiver incompleto, aparece um aviso e abre a build salva.',
        'Depois de carregar a build do link, o link sai da barra de endereço: recarregar a página não apaga mais as alterações feitas depois.'
      ]],
      ['Equipamentos', [
        'Shuriken Explosiva e Shuriken do Caçador de Casadas agora são armas de uma mão e permitem escudo.',
        'Duas armas: Ninja (com Perícia com a Mão Esquerda) usa uma adaga em cada mão; Algoz usa adaga, espada ou machado de uma mão na mão esquerda. A arma vai no slot do escudo, que passa a se chamar Mão esquerda e aceita cartas de arma.',
        'O ataque básico acerta com as duas mãos: Ninja direita 80–120% e esquerda 60–100%; Algoz direita 50% + 10%/nível e esquerda 30% + 10%/nível das perícias. As habilidades usam só a mão direita.',
        'Arma da mão esquerda sem a perícia ou com arma incompatível na direita fica marcada como inativa e não entra no cálculo.'
      ]]
    ]
  },
  {
    v: '0.2.12', d: '2026-11-26', t: 'Visual no avatar, rotação por nível e gemas de chefe',
    g: [
      ['Equipamentos', [
        'O avatar da aba Equipamentos mostra o que está vestido na cabeça (topo, meio e baixo) e na capa. Se houver item na aba Visual, ele aparece no lugar do equipamento comum (borda dourada).',
        'Não há imagem do item vestido no personagem, então aparece o ícone do item na posição do corpo.',
        'Batina Angelical (todas as versões) agora tem 1 slot de carta.'
      ]],
      ['Cartas e gemas', [
        'Cerca de 110 cartas de MVP e miniboss estavam marcadas como cartas comuns e apareciam na gema normal (ex.: Faraó, Flor do Luar, Bafomé, Drácula, Osíris, Orc Herói, Besouro-Ladrão Dourado e as versões Seladas, Espaciais e do Pesadelo). Agora só aparecem na gema de miniboss/MVP.',
        'Gema que não cabe mais no slot fica fora do cálculo.'
      ]],
      ['Simulação', [
        'A rotação só aceita habilidades aprendidas na Árvore de Habilidades, adicionadas em Extra ou concedidas por equipamento/consumível. As que deixarem de estar aprendidas ficam acinzentadas e fora da simulação.',
        'Cada habilidade da rotação tem nível (até o aprendido) e recarga de uso: o intervalo mínimo entre dois usos.',
        'A rotação automática usa só as habilidades aprendidas, no nível aprendido.'
      ]]
    ]
  },
  {
    v: '0.2.11-hf3', d: '2026-11-25', t: 'Ignorar defesa e dano por alvo',
    g: [
      ['Equipamentos', [
        'Cerca de 500 efeitos “Ignora X% da DEF/DEFM” estavam gravados num formato que a simulação não lia. Agora seguem o texto do item: DEF ou DEFM, monstros normais, chefes, todas as raças ou só uma raça (ex.: Matadora de Dragão ignora a DEF da raça Dragão; Carta Arquimaga Kathryne ignora a DEFM de normais; Cajado Perfurador ignora DEFM).',
        'Outros 190 efeitos “Ignora +X% ...” que apareciam só como texto passaram a contar.',
        'Cerca de 660 efeitos de dano contra alvo escritos de outro jeito (“oponentes de propriedade Água”, “os tamanhos Pequeno e Médio”, “a raça Demônio”, “todas as raças de monstros”, “dano mágico de propriedade Neutro e Sagrado”...) agora contam como dano contra raça, propriedade, tamanho, normais/chefes ou propriedade do ataque.',
        'Dano contra personagens (JxJ) e contra grupos de monstros pelo nome (Goblins, Orcs, Golems...) continua só no texto.'
      ]],
      ['Status', [
        'A seção “Ignora defesa” mostra também os bônus por raça.'
      ]]
    ]
  },
  {
    v: '0.2.11-hf2', d: '2026-11-25', t: 'Habilidades concedidas na simulação',
    g: [
      ['Simulação', [
        'Ressonância (Faísca Pigritia) agora entra na rotação, com 1.000% a 2.200% do ATQM multiplicado pelo nível de base, em área.',
        'Outras 22 habilidades concedidas por equipamentos ou pela Árvore do Caos ganharam modelo de dano e também entram na rotação: Meteoro Escarlate, Onda Psíquica, Corrente Elétrica, Luz da Criação, Eswhoo, Brisa Cortante, Congelamento, Esfera d’Água, Lâminas Retalhadoras, Ofensiva Fatal, Esporo Explosivo, Lançar Míssil, Disparo de Esferas Espirituais, Chute Aéreo, Arremessar Tomahawk, Passo Sombrio, Sombra do Templário, Tornado de Carrinho, Planta Infernal, Trindade, Rush Strike e Triple Laser.',
        'Habilidades das árvores que não tinham modelo agora estão na simulação da própria classe: Congelamento e Esfera d’Água (Bruxo), Brisa Cortante (Ninja), Chute Aéreo (Taekwon).',
        'Bônus de equipamento “Dano de [habilidade] +X%” passam a contar no dano simulado de todas as habilidades (antes só apareciam na ficha).',
        'Habilidades cujo dano depende do nível de base (Ressonância, Meteoro Escarlate, Lâminas Retalhadoras...) agora levam isso em conta.',
        'Habilidades concedidas que não causam dano (Teleporte, Furto, buffs, recalls...) seguem só na aba Extra.'
      ]],
      ['Equipamentos', [
        'Faísca Pigritia corrigida pelo cliente do jogo: ATQM 180, “Odaliscas e evoluções”, Amplificação Mística só no refino +13, “Dano mágico de todas as propriedades +5%” e “Ignora 20% da DEFM” (antes contava como DEF física).'
      ]]
    ]
  },
  {
    v: '0.2.11-hf1', d: '2026-11-25', t: 'Filtro de classe dos equipamentos',
    g: [
      ['Equipamentos', [
        'O filtro “Somente usáveis pela classe” lia mal a lista de classes de muitos itens e os escondia. Agora entende classes separadas por “/” (“Bardo / Dançarina”), “e evoluções”, nomes no plural (“Espadachins”, “Arqueiros”), “Apenas…” e “Todas as classes, exceto…”. Cerca de 640 itens voltaram a aparecer para as classes certas.',
        'Por isso a Faísca Pigritia (que concede Ressonância) não aparecia para Bardo/Dançarina e a habilidade nunca chegava à aba Extra. O mesmo acontecia com Tentáculo Afiado, Cruz Impiedosa, Lâmina dos Céus, Lâmina do Infinito, Lâmina Sagrada, Certeira Ilusional, Katar do Algoz, os Manuais (Ninja, Justiceiro, Taekwon), as Vestes de Ghostring/Angeling e as armas Ancestral/Primordial, entre outros.',
        'Itens só de “Aprendiz” não aparecem mais para todas as classes, e “Todas as classes, exceto Aprendiz” deixou de valer para o Aprendiz.',
        'Itens restritos a classes 3 e 4 (Arcebispo, Feiticeiro, Guardião Real...) seguem fora do filtro, porque o planner vai até as transcendentais.'
      ]]
    ]
  },
  {
    v: '0.2.11', d: '2026-11-25', t: 'Habilidades concedidas por equipamentos',
    g: [
      ['Habilidades', [
        'Equipamentos, cartas e consumíveis que concedem uma habilidade agora a mostram sozinhos na aba Extra. O planner passou a reconhecer cerca de 290 desses efeitos, antes eram menos de 200: textos como “Permite o uso da habilidade Teleporte em nível 1”, “Habilita [Identificar Item] e [Sentido Sobrenatural] nv. 1” e “Concede [Consagração] nv. 5”.',
        'Habilidades de fora das árvores das classes (Teleporte, Bloqueio, Poder de Odin, Consagração, Para Prontera...) usam o nome do cliente do jogo.',
        'Autoconjuração (“chance de autoconjurar…”) não conta: a habilidade não fica disponível para usar.'
      ]],
      ['Simulação', [
        'Na rotação, as habilidades concedidas aparecem num grupo próprio, com o nível e o item de origem.',
        'O nível segue o item. Ao tirar o equipamento, a habilidade sai da rotação.'
      ]]
    ]
  },
  {
    v: '0.2.10', d: '2026-11-25', t: 'Simulação: redução de dano e elemento da arma',
    g: [
      ['Simulação', [
        'A redução de dano recebido agora entra na simulação: Chefes (Miniboss e MVP), Monstros, Física, Caos e Matilha. Antes só valia a de monstros comuns, e contra chefes nenhuma.',
        'O Def. crítico do jogador não reduz mais o crítico dele mesmo; a tabela “Dano esperado” e o Resultado agora batem.',
        'O ataque básico de builds à distância passa a usar o bônus de dano à distância, não o de corpo a corpo.',
        'Novo campo “Elemento da arma” no cenário (arma elemental, Endow): vale para o ataque básico e habilidades sem elemento próprio.'
      ]]
    ]
  },
  {
    v: '0.2.9-hf1', d: '2026-11-25', t: 'Condições escritas por extenso e acessórios de um lado só',
    g: [
      ['Equipamentos', [
        'No editor do item, os efeitos marcados como “(condicional)” agora mostram a condição como no jogo, por exemplo: “Refino +7 ou mais”, “A cada 18 de FOR base”, “Conjunto com Botas de Diabolus”, “Ao realizar ataques físicos”, “A cada nível de [Rapidez com Duas Mãos]” e “Só no Inferno”.',
        'Acessórios que o jogo só deixa usar de um lado agora aparecem apenas nesse lado. Exemplos: Máscara de Oni (esquerdo), Luvas de atributo (direito), Brincos Sombrios (direito) e Colares Sombrios (esquerdo). São 294 acessórios (130 comuns e 164 sombrios), com o lado lido do cliente do jogo.',
        'O editor do item mostra em qual lado ele vai, por exemplo “só no Acessório (E)”.',
        'Builds salvas com o acessório do lado errado: o item passa para o lado certo se ele estiver livre. Se não estiver, o item sai da build. Enquanto estiver do lado errado, ele não conta no cálculo.'
      ]],
      ['Cartas', [
        'Cartas de acessório de um lado só agora encaixam apenas nesse lado, tanto como carta quanto como gema. Exemplos: Búfalo Bandido e Raydric Maldito (esquerdo), Búfalo Pistoleiro e Arqueiro Maldito (direito). São 15 cartas, e a Geodoliant continua só no Acessório Direito, como na atualização de 25/11.'
      ]]
    ]
  },
  {
    v: '0.2.9', d: '2026-11-25', t: 'Efeitos atuais ao passar o mouse no equipamento',
    g: [
      ['Equipamentos', [
        'Ao passar o mouse num item da aba Equipamentos, o quadro agora lista os efeitos que ele concede neste momento: bônus padrão, de refino e de conjunto, cada carta (com o nome), gemas, encantamentos e os bônus aleatórios com os valores sorteados.',
        'Cada bônus tem a cor da sua origem (padrão, refino, conjunto, carta, gema, encantamento, destino e aleatório), com uma legenda no fim do quadro.',
        'Só aparece o que está ativo: bônus de refino já contam o refino atual e efeitos de conjunto só entram quando o combo está completo.',
        'O espaço de carta não aparece mais duplicado no nome (antes saía “Espada [3] [3]”).'
      ]]
    ]
  },
  {
    v: '0.2.8', d: '2026-11-25', t: 'Atualização do YggIdle: Cabra Macho na Capa, anéis novos e Ascensão Ying da Cigana',
    g: [
      ['Equipamentos', [
        'Anel do Vulcão e Anel da Vibração reformulados: novos atributos e autoconjurações ao realizar ataques físicos, 1 espaço de carta e uso por todas as classes. A DEF do Anel da Vibração passou de 2 para 0.',
        'Conjunto dos dois anéis com os novos efeitos: Brandir Machado nv. 5 (5%), Lex Aeterna nv. 1 (2%) e Campo Gravitacional nv. 5 (2%).',
        'A Capa agora aceita gemas: 1 normal e 1 de miniboss/MVP (das Sementes do Herói, da Magia e dos Deuses).'
      ]],
      ['Cartas', [
        'Cabra Macho (normal e Selada) agora vai na Capa, e o bônus por refino usa o refino da Capa.',
        'General Tartaruga Selada: dano físico +10% (+15% no refino +15), e o Impacto Explosivo também sai em habilidades físicas.',
        'Geodoliant só no Acessório Direito, com 7% de Onda Psíquica nv. 2. O conjunto com Ungoliant continua igual.',
        'General das Almas: ao usar Kaupe, 10% de chance de dano mágico +20% por 5 segundos.',
        'Ascensão de LHZ: RES, MRES e Talentos +10 só contam no Inferno.'
      ]],
      ['Árvore do Caos', [
        'Ascensão Ying da Cigana com os Nós I a IV: Domínio Musical nv. 10; Ritmo Contagiante nv. 5 e −15% de custo de SP; 5% de chance de Destino nas Cartas em habilidades mágicas; HP +15% e SP +10%.',
        'Efeitos que reduzem o custo de SP agora aparecem com sinal de menos.'
      ]],
      ['Habilidades', [
        'Destino nas Cartas com as 14 cartas novas e a regra de uma carta ativa por vez. Pela Ascensão da Cigana ou pelo Anel da Vibração, Sono e Incêndio também funcionam em chefes.'
      ]]
    ]
  },
  {
    v: '0.2.7-hf1', d: '2026-11-24', t: 'Comparar etapas, link ainda menor e mapa do Caos no toque',
    g: [
      ['Etapas', [
        'Novo quadro “Comparar etapas” na barra lateral: mostra nível, HP, SP, ATQ, DEF, precisão, esquiva, crítico e velocidade de ataque da etapa atual e quanto mudou em relação a outra etapa.',
        'Botão “Copiar para…” na barra de etapas: copia só o que você marcar (nível e atributos, equipamentos, habilidades e buffs) para outra etapa.'
      ]],
      ['Simulação', [
        'A barra de etapas também aparece na Simulação, e o novo botão “Comparar etapas” roda o mesmo alvo e a mesma rotação com cada etapa preenchida, mostrando DPS e tempo para matar lado a lado.'
      ]],
      ['Link', [
        'O link ficou mais uns 12% menor (nomes de campo curtos e bônus aleatórios compactados). Links das versões anteriores continuam abrindo.'
      ]],
      ['Árvore do Caos', [
        'No celular, um dedo arrasta o mapa e dois dedos aproximam ou afastam.'
      ]],
      ['Desempenho', [
        'A primeira abertura baixa cerca de metade dos dados de itens do cliente: as descrições dos itens agora carregam logo depois que a tela aparece.'
      ]]
    ]
  },
  {
    v: '0.2.7', d: '2026-11-24', t: 'Etapas de progressão, link curto e correções nas árvores',
    g: [
      ['Etapas', [
        'Novas abas Início · Meio do Jogo · Fim do Jogo em Status, Equipamentos e Habilidades. Cada etapa guarda seu próprio nível, atributos, traços, equipamentos e habilidades; classe, Árvore do Caos e consumíveis são comuns às três.',
        'Uma etapa vazia começa como cópia da etapa em que você estava. Builds antigas abrem em Fim do Jogo.'
      ]],
      ['Link', [
        'O link de compartilhamento ficou bem mais curto (cerca de 4 a 5 vezes menor): só vai o que difere do padrão, comprimido. Links antigos continuam abrindo.',
        'Ao copiar, o aviso mostra quantos caracteres o link tem.'
      ]],
      ['Habilidades', [
        'Depois de gastar os 49 pontos da 1ª classe, os pontos da classe seguinte também podem ir para a árvore da 1ª classe, como no jogo.'
      ]],
      ['Árvore do Caos', [
        'Clicar ou arrastar sobre os nós grandes não trava mais o mapa nem o deixa preso ao mouse.'
      ]]
    ]
  },
  {
    v: '0.2.6', d: '2026-11-24', t: 'Equipamentos reorganizados e troca Comum/Sombrio/Visual',
    g: [
      ['Equipamentos', [
        'Novo seletor Comum · Sombrio · Visual no topo do quadro de Equipamentos. O Sombrio e o Visual usam o mesmo quadro dos equipamentos comuns, com cada slot na posição do equivalente comum (ex.: Sombrio: calçado no lugar do Calçado). O quadro separado “Sombrio e Visual” saiu.',
        'Slots em pares: Elmo superior e Elmo médio · Elmo inferior e Armadura · Arma e Escudo · Manto e Calçado · Acessório (D) e Acessório (E).',
        'O modo escolhido fica salvo no navegador.'
      ]]
    ]
  },
  {
    v: '0.2.5-hf1', d: '2026-11-24', t: 'Cartas e gemas só no slot de origem',
    g: [
      ['Equipamentos', [
        'Gemas de carta agora só aceitam cartas do próprio slot: carta de armadura só na Armadura, de calçado só no Calçado, de acessório só no Acessório e de cabeça só no Elmo médio. Antes a gema aceitava carta de qualquer um desses slots.',
        'A gema normal só aceita carta normal e a gema de miniboss/MVP só aceita carta de miniboss ou MVP, sempre do mesmo slot.',
        'Builds salvas ou importadas com carta ou gema no slot errado têm o encaixe esvaziado ao abrir, e esses encaixes não contam mais no cálculo.',
        'Gemas não ativam mais combos de cartas, como já dizia a dica do editor. Antes uma carta usada como gema completava o conjunto.'
      ]]
    ]
  },
  {
    v: '0.2.5', d: '2026-11-24', t: 'Bênçãos da Batina Angelical',
    g: [
      ['Equipamentos', [
        'Bênçãos de FOR, AGI, VIT, DES, INT e SOR: encantamento que vai na própria Batina Angelical, escolhido no editor da armadura (campo “Encantamento”). Cada uma dá +10 no atributo, DEF +25, DEFM +3 e um bônus próprio (ex.: Bênção de FOR: dano físico +10%).',
        'A Bênção do mesmo atributo da Batina ativa o conjunto (ex.: Bênção de FOR na Batina Angelical FOR: dano físico +5% e +12% contra todas as raças). Numa armadura que não é Batina Angelical a Bênção não conta.'
      ]],
      ['Cálculo', [
        'Itens do cliente com bônus “contra todas as raças”, “contra todos os tamanhos”, “contra oponentes de todas as propriedades”, “de todas as propriedades” e “contra monstros Normais e Chefes” passam a contar no dano. Antes ficavam só no texto.'
      ]]
    ]
  },
  {
    v: '0.2.4', d: '2026-11-24', t: 'Joias do Caos e itens próprios do YggIdle',
    g: [
      ['Árvore do Caos', [
        'Quadro novo “Joias do Caos” na aba Árvore do Caos: 2 encaixes para Joias de Yggdrasil (Guardião: HP e SP +15%; Sombra: corpo a corpo +15%; Instinto: à distância +15%; Mágica: dano mágico +15%), que podem ser iguais.',
        'Cada Joia de Yggdrasil tem raridade e até 3 linhas de bônus do Lapidário, com a mesma lista e os mesmos valores da Joia do Destino. Cada encaixe só abre depois de comprar um Encaixe de Joia na árvore.',
        'Joia Ying Yang no Encaixe Ying Yang (depois da Fúria do Legado): +10 nos 6 traços. O efeito escondido, revelado no Abismo, não entra no cálculo.',
        'RES, MRES, Ignorar RES, P.ATQ, S.ATQM e traços das joias só contam no Sombrio, no Inferno e no Abismo, como no jogo.'
      ]],
      ['Itens', [
        'Anel do Mercador (acessório alugado, Desconto e Superfaturamento nível 10) incluído; ficava de fora porque a descrição não traz o tipo do item.',
        'Os demais itens próprios do YggIdle que não estão no planner não são equipamento nem dão bônus de combate: caixas, ovos, runas, chaves, gemas de cópia de carta e itens de mochila da Rifa (Lágrima de Mímir, Brasa de Surtur e afins).'
      ]]
    ]
  },
  {
    v: '0.2.3', d: '2026-11-24', t: 'Bônus aleatórios, Sombrio/Visual e itens do cliente',
    g: [
      ['Bônus aleatórios', [
        'Faixas de todos os bônus refeitas com os valores base do servidor do YggIdle. Antes o planner usava como base o valor que a wiki mostra para o Tier 4 e ainda multiplicava pelo tier, e os números passavam do limite do jogo. Exemplo: Ataque numa armadura Épica no Tier 4 ia até 91; agora vai de 19 a 38, como no jogo.',
        'Valor final = base da raridade × multiplicador do tier do mapa (T1 ×1, T2 ×2, T3 ×2,2, T4 ×2,4), arredondado. Builds salvas têm os bônus trazidos para dentro da faixa correta sozinhos.',
        'Precisão Perfeita passa a crescer com o tier do mapa, como no servidor.',
        'Tier 5 desabilitado no seletor (ainda não existe no YggIdle); equipamentos salvos em T5 passam para T4.'
      ]],
      ['Sombrio e Visual', [
        'Janela nova “Sombrio e Visual” na aba Equipamentos: 6 slots de equipamento sombrio (arma, escudo, armadura, calçado e dois acessórios) e 4 visuais (topo, meio, baixo e capa).',
        'Joia do Destino (Sombra · escudo) com refino até +15, bônus por refino (+7, +10, +12, +15) e bônus aleatórios próprios: a raridade sobe com o refino (Incomum no +10, Rara no +12, Épica no +15), cada raridade libera 1 linha e todas as linhas ficam com o valor da raridade atual.',
        'Conjunto Batina Angelical + Joia do Destino funcionando: bônus do conjunto e o bônus extra quando a soma dos refinos da Batina e da Joia chega a 30.'
      ]],
      ['Itens', [
        'Descrição do equipamento mais clara e um pouco maior no tooltip, para ler melhor.',
        '6.920 equipamentos e cartas do cliente do jogo que faltavam na wiki, entre eles as Batinas Angelicais (FOR, AGI, VIT, DES, INT e SOR), a Joia do Destino, equipamentos sombrios e visuais.',
        'Itens próprios do YggIdle lidos do cliente aparecem sempre, com a etiqueta verde “YggIdle · cliente”. Os que só estão no cliente (podem não existir no servidor) ficam com a etiqueta “só no cliente” e só aparecem marcando “Incluir itens que só estão no cliente do jogo” no seletor; nos slots Sombrio e Visual essa opção já vem marcada.'
      ]]
    ]
  },
  {
    v: '0.2.2', d: '2026-11-24', t: 'Hotfix dos pontos de atributo',
    g: [
      ['Atributos', ['Pontos de atributo iguais aos do YggIdle: o total por nível segue a tabela do servidor do jogo (3.330 pontos no nível 175 para as classes T, conferido num personagem real), e o custo para subir um atributo acima de 100 ficou certo (ex.: de 109 para 110 custa 20 pontos, e não 12).']]
    ]
  },
  {
    v: '0.2.1', d: '2026-11-24', t: 'Revisão de habilidades e visual',
    g: [
      ['Habilidades', [
        'Clicar numa habilidade avançada preenche sozinho os pré-requisitos (se houver pontos).',
        'Árvores revisadas com as páginas oficiais de classes do YggIdle: só ficam as habilidades que a wiki diz que passam a ser da classe.',
        'Saíram da árvore (vêm só de item ou Ascensão, aba Extra): Adoramus, Oratio, Perícia em Runas, Meteoro Escarlate, Ilimitar, Combo Rápido, Garra de Tigre, Esporo Explosivo, Farmacologia Especial e Distorção Crescente.',
        'Requisitos corrigidos: Judex (Esconjurar 1), Temporal de Flechas (Menestrel: Flecha Melódica 5; Cigana: Estilingada 5), Punho Arcano (Desejo Arcano 4, até o nível 10), Dragão Ascendente (Invocar Esfera Espiritual 5) e Disparo Triplo sem requisito.',
        'Judex com os valores do YggIdle: nível máximo 5, 1.320% a 3.000% de ATQM, área 5x5, alcance 11 e SP 23 / 29 / 34 / 38 / 42.',
        'Dados do cliente oficial do jogo (jogo.yggidle.com.br): o custo de SP por nível de todas as habilidades segue o jogo, inclusive na simulação. Corrigidos Judex, Disparo Perfurante (7 a 12), Perfurar em Espiral (9 a 15), Arremesso de Machado (20 a 28), Rajada Certeira (12 a 30), Frenesi (150), Destruidor de Almas (60), Disparo de Esferas Espirituais (10), Brisa Cortante (25), Dança do Ventre (35 a 47), Crux Magnum (78 no Nv 7) e Passo Etéreo (1).',
        'Tooltip mostra a descrição oficial do YggIdle, tirada do cliente do jogo, quando ela existe (133 habilidades).',
        'Disparo Perfurante aproveita só 50% do bônus de dano crítico no acerto crítico, como no jogo.',
        'Tooltip mostra primeiro “Como funciona no YggIdle”; a descrição e a tabela do bRO ficam marcadas como originais. Valores próprios do YggIdle para Adoramus, Disparo Perfurante e Perfurar em Espiral.'
      ]],
      ['Classes', [
        'As 1ª classes são as “T” (transcendentais): começam no nível 1 com 100 pontos de atributo e +25% de HP e SP.',
        'Guia do Sumo Sacerdote refeito em torno do Judex.'
      ]],
      ['Guia', ['Anotações pessoais ficam salvas no guia e vão junto no Link e no Exportar, para quem receber a build ler. As anotações antigas, guardadas só no navegador, são migradas sozinhas.']],
      ['Visual', ['Logo nova do Planner em SVG no cabeçalho (selo com a Yggdrasil e estrela-guia), no lugar do texto “YggPlanner”, e ícone da aba com o mesmo selo.']],
      ['Celular', ['Versão para celular e tablet corrigida, em pé e deitado: a página não passa mais da largura da tela, as abas rolam para o lado, o cabeçalho fica compacto, tabelas largas rolam dentro do próprio quadro e as janelas cabem na tela mesmo com o celular deitado.']],
      ['Estatísticas', ['Painel lateral com o mesmo visual do resto do app; categorias abrem e fecham clicando no título, sem caixa escura por trás.']],
      ['Mapas', [
        'Custo de entrada a partir do T3, com e sem VIP (T3: 125k VIP / 250k sem VIP; T4: 250k VIP / 500k sem VIP), na rota de mapas do guia, no seletor, na ampliação do mapa e na simulação.',
        'Rota de mapas do guia começa vazia e é dividida pelas etapas das missões de liberação de tier: Nv 1–31 (T1), 32–64 (missão do T2), 65–98 (missão do T3) e 99–175 (missão do T4). Cada etapa tem “+ Adicionar” e cada mapa tem “✕ Remover”, em destaque.',
        'O nível mínimo e máximo de cada mapa é livre (1 a 175) e fica direto no card, sem limite pela etapa.',
        'Os níveis 32, 65 e 99 (missões que liberam o tier seguinte) aparecem marcados na régua de nível; mapa colocado antes da missão do seu tier ganha um aviso.',
        'O seletor de mapas mostra primeiro os sugeridos para a etapa e, abaixo, todos os outros, que também podem ser adicionados.',
        'O “!” do comentário fica ao lado do nome do mapa, e não mais em cima da imagem.',
        'EXP por diferença de nível: cada monstro mostra quanto % da EXP o personagem recebe no nível do guia, e o card mostra a média do mapa. Até 2 níveis acima ou 5 abaixo: 100%; 3 a 9 acima: 102% a 120%; 10 a 14 acima: 40%; 15 acima: 20%; 16 ou mais acima: 5%; abaixo: 95% (6–10), 90% (11–15), 85% (16–20), 60% (21–25), 35% (26–30) e 10% (31 ou mais).',
        'Mapas T5 aparecem como bloqueados (ainda não existem no YggIdle) e não podem ser adicionados ao guia.',
        'No seletor, mapas cujos monstros estão 9 ou mais níveis abaixo do nível do guia ficam em cinza com a tag “Não recomendado” e a % de EXP que o personagem recebe. Eles continuam podendo ser adicionados.'
      ]],
      ['Tutores', [
        'Aba nova “Tutores” com as builds recomendadas pelos tutores de cada classe, em cards com o sprite do personagem, rótulos (Farm, Chefe, Iniciante…), resumo, tutor e data.',
        'A build principal de cada classe fica fixada no topo com o selo “★ Principal”.',
        'Cada card mostra em que versão do planner a build foi montada e avisa quando ela pode estar desatualizada.',
        'Filtros por classe atual ou todas as classes, por rótulo e busca por título, classe ou tutor.',
        'Perfil do tutor com descrição, links (Twitch, Discord…) e todas as builds dele.',
        '“Abrir no planner” carrega a build inteira (com guia e anotações); “Link” copia o link dela.',
        '“Enviar minha build” gera um bloco pronto, com a build atual, para o tutor mandar para revisão. Sem login: as builds entram por curadoria.',
        'O Guia avisa quando existe build de tutor para a classe.'
      ]],
      ['Itens', ['370 itens sem descrição na wiki ganharam a descrição oficial em português do cliente do jogo.']],
      ['Rodapé', ['O nome Rizakh já leva para a Twitch; saiu o endereço entre parênteses.']],
      ['Simulação', ['Cenário novo: céu e chão no tom de cada zona, miniatura do mapa, sombras, barras de HP/SP e dano flutuante.']]
    ]
  },
  {
    v: '0.2.0', d: '2026-11-24', t: 'Painel de estatísticas completo',
    g: [
      ['Estatísticas', [
        'Painel no formato do ALT+A do jogo: ATQ, ATQ Mágico, P.ATQ, S.ATQM, DEF, DEF Mágica, RES, MRES, Precisão, Esquiva, Esquiva Perfeita, Crítico e Vel. de Ataque.',
        'Novas seções: Ignora defesa (com excedente acima de 100%), Dano, Defesa e utilidade, Experiência e drop e Atributos de bônus.',
        'Todos os bônus aparecem com nome e valor legíveis (substitui a lista “Todos os bônus somados”, que não mostrava valores úteis).',
        'Estatísticas e Traços de 4ª classe podem ser minimizados; o planner lembra o que ficou fechado.',
        'Chave ON/OFF de Sombrio, Inferno e Abismo direto no painel de traços.'
      ]],
      ['Classes', [
        'Removidos o Aprendiz e as 2ª classes comuns, que não existem no YggIdle; builds salvas com elas migram para a transcendental.',
        'Seletor em três fileiras: primeiras classes, transcendentais e expandidas por último.'
      ]],
      ['Consumíveis', [
        'Todos os 378 consumíveis da wiki listados, separados por categoria com contagem.',
        'Mais efeitos reconhecidos: EXP, drop, EXP do Caos, regeneração e velocidade de movimento.'
      ]],
      ['Árvore do Caos', ['EXP, drop, Sacola de Zeny, regeneração e resistências a status agora aparecem no painel de estatísticas.']],
      ['Geral', ['Builds novas começam no nível 175 (nível máximo).']]
    ]
  },
  {
    v: '0.1.0', d: '2026-11-24', t: 'Versão inicial',
    g: [
      ['Build', [
        'Classes do YggIdle com atributos, talentos (4ª classe) e progressão ponto a ponto por nível.',
        'Equipamentos com refino, cartas, encantamentos e bônus de conjunto.',
        'Salvar, exportar, importar e compartilhar builds por link.'
      ]],
      ['Habilidades', [
        'Árvore real de pré-requisitos com ligações e nível exigido.',
        'Tooltip completo: descrição, SP, conjuração, recarga, alcance, tabela nível a nível e dano contra o monstro simulado.',
        'Progressão de habilidades por nível no guia, com aplicar/copiar da árvore.',
        'Aba Extra com habilidades concedidas por itens, cartas, pergaminhos e Ascensão.'
      ]],
      ['Sistemas', [
        'Consumíveis com ícones, descrições e efeitos originais somados às estatísticas.',
        'Árvore do Caos completa: mapa, custos, grupos exclusivos, lado Yang/Ying e Ascensão por classe.',
        'Fórmulas do jogo com valores da build e destaque das alteradas no YggIdle.'
      ]],
      ['Simulação', [
        'Cenário com fundo do mapa, personagem e monstro.',
        'Painel de estatísticas no estilo ALT+A.',
        'Dano esperado por golpe, crítico, uso, ciclo, DPS e usos para matar.'
      ]]
    ]
  }
];
