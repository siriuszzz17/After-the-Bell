// Lugares que só uma afinidade abre. Nenhum trava a história: são achados de quem volta a explorar.
// x, y: canto do obstáculo (2x1). No gelo, `water` são retângulos [x, y, largura, altura] de rio e
// `stash` é a caixa presa do outro lado.
const narra = (text) => ({ text });

// O rio corta o canto de cima, à direita, dos dois mapas.
const river = (map) => ({
  id: `${map}-gelo`, map, affinity: 'gelo', x: 54, y: 10, water: [[52, 0, 2, 10], [54, 8, 10, 2]], stash: [59, 3],
});
const spot = (map, affinity, x, y) => ({ id: `${map}-${affinity}`, map, affinity, x, y });

export const SPOTS = [
  river('wilds'),
  spot('wilds', 'luz', 43, 24),
  spot('wilds', 'sombras', 26, 11),
  spot('wilds', 'chamas', 56, 35),
  spot('wilds', 'relampago', 52, 27),
  spot('wilds', 'vento', 38, 31),
  river('forest'),
  spot('forest', 'luz', 26, 25),
  spot('forest', 'sombras', 39, 26),
  spot('forest', 'chamas', 8, 19),
  spot('forest', 'relampago', 44, 26),
  spot('forest', 'vento', 12, 27),
];

// hint: ao olhar; open: ao abrir; icor: antes da eficiência do núcleo; supplies: vai para o abrigo, se já existir.
export const SPOT_KINDS = {
  gelo: {
    hint: 'O rio corre fundo e não dá pé. Do outro lado há uma caixa. Só um frio de verdade faria uma ponte.',
    open: ['O frio sai da sua mão e a água para. O rio vira caminho.'],
  },
  luz: {
    art: 'spell-dark', icor: 160, supplies: { medicine: 1 },
    hint: 'Um breu parado, que o dia não atravessa. Alguma coisa brilha lá dentro.',
    open: ['A luz entra no breu e ele se desmancha.', 'No chão, um frasco e o resto de um Ícor esquecido.'],
  },
  sombras: {
    art: 'spell-growth', icor: 320,
    hint: 'Um nódulo de Ícor, pulsando no chão. Uma sombra conseguiria bebê-lo.',
    open: ['A sua sombra se estica, morde o nódulo e puxa até ele murchar.'],
  },
  chamas: {
    art: 'spell-bramble', icor: 120, supplies: { food: 2 },
    hint: 'Espinhos secos, trançados em volta de uma mochila. Fogo daria conta.',
    open: ['Os espinhos estalam e viram cinza.', 'Na mochila, latas amassadas e um pouco de Ícor.'],
  },
  relampago: {
    art: 'spell-locker', icor: 120, supplies: { scrap: 3 },
    hint: 'Um armário de metal com tranca elétrica, sem energia nenhuma.',
    open: ['A faísca salta para a tranca. Ela zumbe, acende e solta.', 'Dentro, peças boas e um pouco de Ícor.'],
  },
  vento: {
    art: 'spell-leaves', icor: 140, supplies: { food: 1, scrap: 1 },
    hint: 'Um monte de cinza e folhas cobre alguma coisa. Um vento forte limparia.',
    open: ['O vento leva a cinza embora.', 'Embaixo, uma sacola que alguém não voltou para buscar.'],
  },
};

export const STASH = { icor: 220, supplies: { food: 2, medicine: 1 }, open: ['A caixa está seca. Guardaram com cuidado, e não voltaram.'] };

export const SPOT_INTERACTIONS = {
  ...Object.fromEntries(Object.entries(SPOT_KINDS).map(([affinity, kind]) => [
    `spot_${affinity}`, () => ({ lines: [narra(kind.hint)], effect: 'trySpot' }),
  ])),
  spotStash: () => ({ lines: [narra('Uma caixa fechada.')], effect: 'openStash' }),
};
