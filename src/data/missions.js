// O mural da praça: o que cada morador pede (dados puros). As regras estão em logic/missions.js.
//
// Passos (`steps`):
//   hunt:  derrubar `count` sombras (`enemy`, ou qualquer uma) depois de aceitar
//   seen:  um acontecimento já visto (`id`)
//   many:  quantos acontecimentos começam com `prefix` (resgates, Ecos, memórias, guardiões), no total
//   visit: pisar no mapa `map`
//   stock: a praça ter `count` de `kind` guardado (comida, remédio, sucata)
//   bells: quantos sinos já tocam
// `opens(story)`: quando aparece no mural; `after`: a parte anterior da mesma pessoa; `who`: quem pede (morre? some).
// `late`: só abre depois do Energizado (fora da conta do núcleo sem farm).
const narra = (text) => ({ text });
const eu = (text) => ({ speaker: 'Você', text });
const by = (speaker) => (text) => ({ speaker, text });
const helena = by('Dra. Helena');
const orlando = by('Orlando');
const bia = by('Bia');
const tomas = by('Seu Tomás');
const davi = by('Davi');
const marta = by('Marta');
const caio = by('Caio');
const alvaro = by('Seu Álvaro');
const lia = by('Lia');
const emy = by('Emy');
const zack = by('Zack');

const after = (id) => (story) => story.missions?.claimed?.includes(id);
const bells = (story) => story.bells?.length ?? 0;

export const MISSIONS = {
  // ---------- Orlando: a cozinha e o fogo ----------
  lenha: {
    giver: 'Orlando', title: 'Lenha para o fogo', opens: (s) => s.farmOpen,
    steps: [{ kind: 'hunt', enemy: 'sombra-fraca', count: 8, label: 'Afastar Sombras Errantes da trilha' }],
    reward: { icor: 350, scrap: 2 },
    ask: [orlando('{preocupado}A lenha fica na beira da trilha, e as errantes ficam em cima dela.'), orlando('{serio}Espanta umas oito. Eu busco o resto.')],
    done: [orlando('{serio}Deu para buscar lenha para quatro noites. {triste}Ninguém dorme com frio hoje.')],
  },
  'lenha-2': {
    giver: 'Orlando', title: 'O fogão da praça', opens: (s) => s.ch4Open, after: 'lenha',
    steps: [{ kind: 'hunt', enemy: 'sombra-densa', count: 6, label: 'Derrubar Sombras Densas' }, { kind: 'stock', what: 'scrap', count: 4, label: 'Sucata guardada na praça' }],
    reward: { icor: 650, food: 2 },
    ask: [orlando('{serio}Quero montar um fogão de verdade. Preciso de chapa, e a chapa está no caminho das densas.')],
    done: [orlando('{sorriso}Fogão de lata, mas é fogão. {serio}A comida rende mais assim.')],
  },
  'lenha-3': {
    giver: 'Orlando', title: 'Os que guardam as portas', opens: (s) => s.nobilisBack, after: 'lenha-2',
    steps: [{ kind: 'many', prefix: 'guardiao-', count: 4, label: 'Guardiões derrubados' }],
    reward: { icor: 1400, food: 3, scrap: 3 },
    ask: [orlando('{preocupado}Quem volta dos lugares fundos fala de coisas grandes que guardam passagens.'), orlando('{serio}Enquanto elas estiverem de pé, ninguém daqui vai além da praça.')],
    done: [orlando('{triste}Quatro. {serio}Eu cozinho para você de graça até o fim do mundo. {preocupado}Que já é este.')],
  },

  // ---------- Bia: desenhos e vidro ----------
  vidro: {
    giver: 'Bia', title: 'As árvores que tilintam', opens: (s) => s.plazaDefended,
    steps: [{ kind: 'visit', map: 'glass-2', label: 'Chegar ao coração do Bosque de Vidro' }, { kind: 'many', prefix: 'echo-', count: 2, label: 'Ecos Perdidos encontrados' }],
    reward: { icor: 500 },
    ask: [bia('{preocupado}Eu sonhei com um bosque de vidro, a oeste, depois da fenda. {medo}Sonhei três noites seguidas.'), bia('{serio}Vai lá ver se é de verdade. E traz os cacos que brilham.')],
    done: [bia('{triste}Era de verdade. {preocupado}Então os meus outros sonhos também são.')],
  },
  'vidro-2': {
    giver: 'Bia', title: 'O jardineiro', opens: (s) => s.plazaDefended, after: 'vidro',
    steps: [{ kind: 'seen', id: 'guardiao-glass-down', label: 'Derrubar o Jardineiro de Vidro' }],
    reward: { icor: 400, food: 2 },
    ask: [bia('{medo}No sonho tem alguém que poda as árvores. {serio}Ele me vê dormindo.')],
    done: [bia('{triste}Dormi a noite inteira. {serio}Obrigada.')],
  },

  // ---------- Dra. Helena: remédio e quem dorme ----------
  febre: {
    giver: 'Dra. Helena', title: 'Remédio para a febre', opens: (s) => s.ch4Open,
    steps: [{ kind: 'stock', what: 'medicine', count: 3, label: 'Remédio guardado na praça' }],
    reward: { icor: 500, food: 1 },
    ask: [helena('{preocupado}A febre volta toda noite em alguém. {serio}Preciso de três caixas guardadas, não de uma por vez.')],
    done: [helena('{serio}Três caixas. {triste}Isso compra uma semana. Talvez.')],
  },
  'febre-2': {
    giver: 'Dra. Helena', title: 'Os que dormem', opens: (s) => s.nobilisBack, after: 'febre',
    steps: [{ kind: 'many', prefix: 'rescue-', count: 6, label: 'Pessoas trazidas para perto da Pedra' }],
    reward: { icor: 1100, medicine: 2 },
    ask: [helena('{serio}Perto da Pedra, os fios de quem dorme ficam mais fracos. {preocupado}Traga quem você encontrar caído lá fora.')],
    done: [helena('{triste}Seis. Nenhum acordou. {serio}Mas nenhum piorou. Aqui isso é uma vitória.')],
  },

  // ---------- Seu Tomás: relógios e sinos ----------
  relogios: {
    giver: 'Seu Tomás', title: 'O mapa dos sinos', opens: (s) => bells(s) >= 1,
    steps: [{ kind: 'seen', id: 'tomas-map', label: 'Pegar o mapa na casa do Seu Tomás' }],
    reward: { icor: 300 },
    ask: [tomas('{preocupado}A casa de esquina, no Bairro Norte. {serio}O arame da porta, pode cortar.')],
    done: [tomas('{triste}Eu desenhei isso com a mão firme. {preocupado}Hoje não consigo nem dar corda num relógio.')],
  },
  'relogios-2': {
    giver: 'Seu Tomás', title: 'A estação que não existe', opens: (s) => bells(s) >= 1, after: 'relogios',
    steps: [{ kind: 'visit', map: 'metro-3', label: 'Chegar à estação escondida do metrô' }],
    reward: { icor: 700 },
    ask: [tomas('{serio}No mapa tem uma estação que nunca foi inaugurada. {preocupado}Eu ajudei a fechar. Não lembro por quê.')],
    done: [tomas('{triste}Um sino no teto. {serio}Agora eu lembro por quê.')],
  },

  // ---------- Davi: os vizinhos ----------
  vizinhos: {
    giver: 'Davi', title: 'Os vizinhos do Bairro Norte', opens: (s) => s.ch4Open,
    steps: [{ kind: 'visit', map: 'north', label: 'Ir ao Bairro Norte' }, { kind: 'many', prefix: 'rescue-north', count: 2, label: 'Vizinhos trazidos' }],
    reward: { icor: 600, food: 2 },
    ask: [davi('{preocupado}A dona Zezé e o seu Rui moravam no Bairro Norte. {triste}Eles me davam bala escondido.'), davi('{serio}Traz eles para cá. Mesmo dormindo.')],
    done: [davi('{triste}Eles estão dormindo igual ao meu irmão ficou. {serio}Mas estão aqui.')],
  },

  // ---------- os resgatados da mata ----------
  carapacas: {
    giver: 'Seu Álvaro', who: 'alvaro', title: 'Casco duro', opens: (s) => s.ch4Rescued,
    steps: [{ kind: 'hunt', enemy: 'sombra-carapaca', count: 6, label: 'Derrubar Sombras Carapaça' }],
    reward: { icor: 800, scrap: 3 },
    ask: [alvaro('{serio}Aquelas de casca só caem com jeito. {preocupado}Aprende o jeito antes que elas aprendam o seu.')],
    done: [alvaro('{serio}Seis. Agora você bate onde a casca abre. {triste}Eu levei quarenta anos para aprender isso com gente.')],
  },
  anel: {
    giver: 'Marta', who: 'marta', title: 'O anel do marido', opens: (s) => s.ch4Rescued && bells(s) >= 2,
    steps: [{ kind: 'visit', map: 'drowned-2', label: 'Procurar nas ruas de trás do Bairro Afogado' }],
    reward: { icor: 900, food: 3 },
    ask: [marta('{triste}A gente morava no bairro de baixo antes da água. {preocupado}O anel dele ficou na gaveta da cozinha.'), marta('{serio}Não precisa trazer. Só me diz se a casa ainda está de pé.')],
    done: [eu('{triste}A casa está de pé. A mesa está posta.'), marta('{choro}Então ele chegou a jantar. {triste}Obrigada.')],
  },
  cacos: {
    giver: 'Caio', who: 'caio', title: 'Os cacos que brilham', opens: (s) => s.ch4Rescued,
    steps: [{ kind: 'many', prefix: 'echo-', count: 8, label: 'Ecos Perdidos encontrados' }],
    reward: { icor: 1000 },
    ask: [caio('{preocupado}Você acha uns cacos que brilham lá fora? {serio}A Bia diz que são lembranças de quem foi embora.'), caio('{triste}Eu quero ver se tem uma do Bolinha.')],
    done: [caio('{triste}Nenhum era do Bolinha. {serio}Mas tinha um cachorro. Era quase.')],
  },
  despensa: {
    giver: 'Lia', who: 'lia', title: 'A despensa', opens: (s) => s.ch4Rescued,
    steps: [{ kind: 'stock', what: 'food', count: 8, label: 'Comida guardada na praça' }],
    reward: { icor: 550, medicine: 1 },
    ask: [lia('{preocupado}Eu contei. Com o que tem, a praça come três dias. {serio}Quero oito porções guardadas antes do próximo ataque.')],
    done: [lia('{serio}Oito. {triste}Eu conto toda noite, sabia? Para dormir.')],
  },

  // ---------- Emy e Zack ----------
  caderno: {
    giver: 'Emy', title: 'O caderno da Vó Nina', opens: (s) => s.nobilisBack,
    steps: [{ kind: 'many', prefix: 'memory-', count: 10, label: 'Memórias lembradas' }],
    reward: { icor: 1300 },
    ask: [emy('{serio}Cada memória que você traz bate com uma página do caderno. {preocupado}Falta muita página.'), emy('{triste}Eu quero saber o que ela fez para sobreviver. Mesmo que seja feio.')],
    done: [emy('{triste}Ela não foi uma heroína. {serio}Foi uma pessoa com medo que não fugiu. {choro}É pior. É melhor.')],
  },
  ruinas: {
    giver: 'Emy', title: 'A cidade do outro lado', opens: (s) => s.nobilisBack, after: 'caderno',
    steps: [{ kind: 'visit', map: 'ruins-2', label: 'Chegar à torre caída das Ruínas Suspensas' }, { kind: 'seen', id: 'memory-ruins-1', label: 'Lembrar o que a torre guarda' }],
    reward: { icor: 1000, medicine: 1 },
    ask: [emy('{preocupado}A minha avó desenhou uma torre deitada no nada. {serio}Embaixo escreveu: "lá fizeram os sinos".')],
    done: [emy('{susto}Fizeram os sinos do outro lado. {preocupado}Então alguém de lá tentou fechar a porta antes da gente.')],
  },
  irmao: {
    giver: 'Zack', title: 'Onde vão as memórias', opens: (s) => bells(s) >= 2 && !s.awakened,
    steps: [{ kind: 'visit', map: 'ash-2', label: 'Chegar ao fundo do Mar de Cinzas' }, { kind: 'seen', id: 'memory-ash-1', label: 'Ver o que os três antigos viram ali' }],
    reward: { icor: 1200 },
    ask: [zack('{preocupado}Dizem que o que a fenda come vira cinza num lugar a oeste. {triste}Eu quero saber se tem cinza do Davi lá.'), zack('{serio}Vai sem mim. Eu não ia aguentar ver.')],
    done: [eu('{serio}Não tinha nada do Davi. {preocupado}Tinha os três antigos, sentados na beira.'), zack('{triste}...Ainda bem. {preocupado}Né?')],
  },
  catedral: {
    giver: 'Emy', title: 'O molde', opens: (s) => s.awakened, late: true,
    steps: [{ kind: 'seen', id: 'guardiao-cathedral-down', label: 'Derrubar o Primeiro Sineiro' }],
    reward: { icor: 2000 },
    ask: [emy('{preocupado}Você mudou. {serio}Se vai ficar assim, que pelo menos sirva para alguma coisa.'), emy('{triste}No fim do caderno tem uma catedral. Ninguém voltou de lá.')],
    done: [emy('{triste}Você voltou. {serio}Isso conta.')],
  },
};

export const MISSION_INTERACTIONS = {
  missionBoard: () => ({ lines: [narra('Bilhetes de quem ficou na praça, presos com prego. Uns pedem ajuda. Outros só pedem que alguém leia.')], effect: 'openBoard' }),
};

// Quem morreu na praça não pede mais nada (logic/survival.js, PEOPLE).
export const isGiverAlive = (mission, story) => !mission.who || !story.survival?.dead?.includes(mission.who);
