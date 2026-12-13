import { SQUARE_NPCS } from './chapterMaps.js';
import { FOOD_NEEDED, foodCount, MEDICINE_NEEDED, medicineCount, RESCUE_NEEDED, rescuedCount } from './chapter4.js';
import { nightsLeft } from '../logic/moons.js';
import { stoneStage } from '../logic/stone.js';
import { cropStage, shelterLevel } from '../logic/shelterGrowth.js';

// Nobilis espera na praça, de pé diante do relógio, antes de o herói chegar a falar.
const NOBILIS_NPC = { id: 'nobilis', x: 17, y: 7, facing: 'left', interact: 'nobilisSquare' };

// Quem a praça acolhe depois do resgate. A Lia só vem se o herói passou pelo Posto.
function squareSurvivors(story) {
  if (!story.ch4Rescued) return [];
  return [
    { id: 'marta', x: 7, y: 14, facing: 'down', interact: 'martaSquare' },
    { id: 'caio', x: 7, y: 17, facing: 'left', interact: 'caioSquare', scale: 0.82 },
    { id: 'alvaro', x: 19, y: 17, facing: 'up', interact: 'alvaroSquare' },
    ...(story.ch4Med && story.choices?.insulina ? [{ id: 'lia', x: 19, y: 16, facing: 'up', interact: 'liaSquare', scale: 0.78 }] : []),
  ];
}

const nobilisHere = (story) => (story.ch4Rescued && !story.ch4Done) || (story.ch4Done && !story.nobilisBack && nightsLeft(story) === 0);

// O mundo depois da fenda: variações dos mapas da manhã.
// Cada função recebe o mapa original e o estado narrativo.

// Onde o protagonista volta a si, ao lado da carteira da janela.
export const AFTER_RIFT_SPOT = { x: 11, y: 5, facing: 'left' };

// Tira a conversa de um objeto; `table` troca por outra, pelo tipo do objeto.
const reword = (objects, table = {}) =>
  objects.map(({ interact, ...object }) => (table[object.type] ? { ...object, interact: table[object.type] } : object));
const quiet = ({ interact, ...object }) => object;

const fallen = (who, x, y) => ({ type: `fallen-${who}`, x, y, w: 2, interact: 'fallen' });
const area = (w) => ({ x: 1, y: 0, w, h: 15 });

const FALLEN = [
  fallen('teacher', 4, 3),
  fallen('mate-a', 4, 6),
  fallen('mate-b', 1, 2),
  fallen('mate-c', 10, 2),
  fallen('mate-b', 10, 9),
];

const SURVIVORS = [
  { id: 'zack', x: 10, y: 5, facing: 'right' },
  { id: 'emy', x: 11, y: 6, facing: 'up' },
];

// Cada Distorcido surge quando o grupo entra na área, sempre alguns passos à frente.
const westOf = (x) => ({ x: 1, y: 2, w: x, h: 6 });
const AMBUSHES = [
  { id: 'ambush-1', type: 'ambush', area: westOf(14), monster: { x: 12, y: 6 }, lines: 'FIRST_AMBUSH' },
  { id: 'ambush-2', type: 'ambush', area: westOf(12), monster: { x: 10, y: 3 } },
  { id: 'ambush-3', type: 'ambush', area: westOf(10), monster: { x: 8, y: 5 } },
];
// O grande fecha os dois tiles na frente da saída.
const BOSS = {
  id: 'boss', type: 'boss', area: westOf(7), monster: { x: 3, y: 7, w: 2, big: true },
  level: 0, cornered: 'CORNERED', after: 'ESCAPED', energy: 0,
  trick: { title: 'Segure o extintor', hint: 'Segure E para firmar a mira. Solte antes de passar.', fail: 'O jato passou longe. De novo.' },
};

// A rua: conversas pelo caminho, um vigia e o guardião parado diante da porta de casa.
const SENTINEL = { id: 'street-sentinel', type: 'ambush', area: area(24), monster: { x: 22, y: 6 }, lines: 'STREET_SENTINEL' };
const GUARDIAN = {
  id: 'guardian', type: 'boss', area: area(12), monster: { x: 4, y: 6, w: 2, big: true },
  level: 1, cornered: 'GUARDIAN_CORNERED', after: 'GUARDIAN_GONE', energy: 0,
  trick: { title: 'Espere a hora de correr', hint: 'Segure E para aguentar firme. Solte antes de se mexer.', fail: 'Cedo demais! Volte para trás do carro.', walksAway: true },
};
const STREET_EVENTS = [
  { id: 'finale', type: 'chat', lines: 'FINALE' },
  { id: 'street-look', type: 'chat', area: area(30), lines: 'STREET_LOOK' },
  SENTINEL,
  { id: 'street-cross', type: 'chat', area: area(21), lines: 'STREET_CROSS' },
  GUARDIAN,
];
// O capítulo da volta: portas novas na rua, o gato e as caixas de correio dos amigos.
const RETURN_EVENT = { id: 'street-return', type: 'chat', lines: 'STREET_RETURN', when: (s) => s.homeward && !s.reunited };
// As portas do capítulo já existem na rua; elas só abrem depois do reencontro.
const CHAPTER_TARGETS = ['zackhouse', 'emyhouse', 'square'];
const CHAPTER_STREET = [
  { type: 'cat', x: 27, y: 10, interact: 'cat' },
  { type: 'mailbox', x: 11, y: 6, interact: 'zackSign' },
  { type: 'mailbox', x: 24, y: 6, interact: 'emySign' },
  { type: 'school-sign', x: 14, y: 13, w: 2, interact: 'plazaSign' },
];
const PEOPLE = [fallen('adult-a', 10, 8), fallen('adult-b', 27, 9), fallen('mate-b', 31, 7)];

// Onde cada pessoa fica na sala de estar durante a noite.
// Zack e Emy esperando na sala quando o herói volta dos Campos.
const REUNION_FRIENDS = [
  { id: 'zack', x: 4, y: 5, facing: 'right' },
  { id: 'emy', x: 9, y: 5, facing: 'left' },
];
const NIGHT_FRIENDS = [
  { id: 'zack', x: 3, y: 5, facing: 'right', interact: 'zackNight' },
  { id: 'emy', x: 9, y: 5, facing: 'left', interact: 'emyNight' },
];
const SLEEPING_BAGS = [
  { type: 'sleeping-bag-a', x: 3, y: 6, w: 2, solid: false },
  { type: 'sleeping-bag-b', x: 8, y: 6, w: 2, solid: false },
  { type: 'sleeping-bag-c', x: 5, y: 6, w: 2, interact: 'bags' },
];

const monsterObject = ({ id, monster: { big, ...spot } }) => ({
  type: big ? 'distorted-big' : 'distorted',
  monster: id,
  ...spot,
});

// Quem mora na praça: vem até o herói quando há conversa de grupo.
const CROWD = ['tomas', 'helena', 'orlando', 'bia'];

// Lugares em volta da pedra, pela frente e pelos lados: atrás dela ninguém apareceria.
const AROUND_STONE = [
  ...[11, 12, 13, 14, 15, 16].map((x) => [x, 16, 'up']),
  [10, 15, 'right'], [10, 13, 'right'], [17, 14, 'left'], [17, 15, 'left'],
];
// O irmão do Zack vem para a praça quando ela vira abrigo.
const DAVI_IN_SQUARE = { id: 'davi', x: 8, y: 16, facing: 'left', interact: 'daviTalk', scale: 0.82 };

// O que já existe no abrigo, com a pedra e a horta no estado de hoje.
function squareObjects(base, story) {
  const level = shelterLevel(story);
  return base.objects.filter((o) => (o.level ?? 0) <= level).map((o) => {
    if (o.id === 'bell-stone') return { ...o, type: `stone-${stoneStage(story)}`, solid: stoneStage(story) > 0 };
    return o.id?.startsWith('plot-') ? { ...o, type: `plot-${cropStage(story, Number(o.id.slice(5)))}` } : o;
  });
}
const EVERYONE = [...CROWD, 'marta', 'caio', 'alvaro', 'lia', 'davi'];

// No final bom, a mãe está de pé na sala.
const MOM_AWAKE = { id: 'mom', x: 3, y: 4, facing: 'down', interact: 'momEnding' };

const seenAll = (story, ...ids) => ids.every((id) => story.seen.includes(id));

export const AFTERMATH = {
  zackhouse: (base, story) => ({
    ...base,
    npcs: story.ch4Open ? [] : base.npcs,
    events: [{ id: 'davi-meet', type: 'chat', gather: ['davi'], lines: 'DAVI_MEET', set: { zackVisited: true }, then: 'visitDone' }],
  }),

  emyhouse: (base) => ({
    ...base,
    events: [
      { id: 'nina-room', type: 'chat', lines: 'NINA_ROOM' },
      { id: 'emy-confession', type: 'chat', lines: 'EMY_CONFESSION', set: { emyVisited: true }, then: 'visitDone', when: (s) => seenAll(s, 'nina-notebook') },
    ],
  }),

  clocktower: (base, story) => ({
    ...base,
    objects: base.objects.map((o) => (o.type === 'pendulum' && story.towerDone ? { ...o, type: 'pendulum-free' } : o)),
    events: [{ id: 'tower-enter', type: 'chat', lines: 'TOWER_ENTER' }],
  }),

  square: (base, story) => ({
    ...base,
    objects: squareObjects(base, story),
    npcs: [...(story.towerDone ? SQUARE_NPCS.awake : SQUARE_NPCS.asleep), ...squareSurvivors(story), ...(story.ch4Open ? [DAVI_IN_SQUARE] : []), ...(nobilisHere(story) ? [NOBILIS_NPC] : [])],
    events: [
      { id: 'stone-risen', type: 'stoneRise', lines: 'STONE_RISEN', gather: EVERYONE, spots: AROUND_STONE, when: (s) => s.nobilisBack },
      { id: 'square-awake', type: 'chat', gather: CROWD, lines: 'SQUARE_AWAKE', then: 'squarePlan', when: (s) => s.towerDone },
      { id: 'school-call', type: 'chat', gather: CROWD, lines: 'SCHOOL_CALL', set: { schoolOpen: true }, when: (s) => s.farmOpen && !s.schoolOpen },
      { id: 'nobilis-sight', type: 'chat', lines: 'NOBILIS_SIGHT', when: (s) => s.ch4Rescued && !s.ch4Done },
      { id: 'nobilis-back-sight', type: 'chat', lines: 'NOBILIS_BACK_SIGHT', when: (s) => s.ch4Done && !s.nobilisBack && nightsLeft(s) === 0 },
      { id: 'tomas-map-ask', type: 'chat', gather: ['tomas'], lines: 'TOMAS_MAP_ASK', when: (s) => (s.bells?.length ?? 0) >= 1 && !s.seen.includes('tomas-map') },
      { id: 'badalo-ask', type: 'chat', lines: 'BADALO_ASK', when: (s) => (s.bells?.length ?? 0) === 3 && !s.seen.includes('guardiao-ruins-down') },
      { id: 'betrayal', type: 'chat', lines: 'BETRAYAL_CALL', then: 'betrayal', when: (s) => (s.bells?.length ?? 0) === 4 && !s.awakened },
      { id: 'square-defend', type: 'chat', gather: CROWD, lines: 'DEFEND_START', then: 'defendSquare', when: (s) => s.roofDone && !s.plazaDefended },
    ],
  }),

  schoolroof: (base, story) => ({
    ...base,
    objects: base.objects.filter((o) => !(o.type === 'crystal-cyan' && story.roofDone)),
    npcs: story.roofDone ? [] : base.npcs,
    events: [{ id: 'roof-arrive', type: 'chat', lines: 'ROOF_ARRIVE' }],
  }),

  classroom: (base, story) => ({
    ...base,
    objects: [...base.objects.filter((o) => !o.type.startsWith('mate-')).map(quiet), ...FALLEN],
    npcs: story.seen.includes('regroup') ? [] : SURVIVORS,
    events: [{ id: 'regroup', type: 'regroup' }],
  }),

  hall: (base, story) => {
    const here = [...AMBUSHES, ...(story.coreAwakened ? [] : [BOSS])].filter((e) => story.seen.includes(e.id));
    return {
      ...base,
      objects: [...base.objects.map(quiet), ...here.map(monsterObject)],
      events: [...AMBUSHES, BOSS],
    };
  },

  street: (base, story) => {
    // Na volta (capítulo 2) o vigia já se foi.
    const here = [SENTINEL, GUARDIAN].filter((e) => story.seen.includes(e.id) && !(e === SENTINEL && story.homeward));
    const standing = (e) => e.id !== 'guardian' || !story.seen.includes('guardian-down');
    return {
      ...base,
      objects: [
        // Na manhã da investigação, a casa azul inteira responde: é a da vizinha.
        ...reword(base.objects, { mailbox: 'mailboxAfter', bench: 'benchAfter', 'school-sign': 'signAfter' })
          .map((o) => (o.type === 'house-blue' && story.dayTwo && !story.metElder ? { ...o, interact: 'neighbor' } : o)),
        ...PEOPLE,
        ...here.filter(standing).map(monsterObject),
        ...(story.homeward ? CHAPTER_STREET : []),
      ],
      doors: [
        ...base.doors.filter(
          (d) => d.targetMap === 'kitchen' || (story.dayTwo && d.targetMap === 'wilds') || (story.reunited && CHAPTER_TARGETS.includes(d.targetMap)),
        ).map((d) => (d.targetMap === 'wilds' && !story.metElder ? { ...d, requires: [...(d.requires ?? []), 'heardOfElder'] } : d)),
        // Capítulo 3: a porta da escola agora leva ao telhado.
        ...(story.schoolOpen
          ? base.doors.filter((d) => d.targetMap === 'hall').map((d, i) => ({ ...d, targetMap: 'schoolroof', targetX: 6 + i, targetY: 8, facingDirection: 'up' }))
          : []),
      ],
      events: [
        ...STREET_EVENTS, RETURN_EVENT,
        { id: 'first-try', type: 'chat', area: area(9), lines: 'FIRST_TRY', when: (s) => s.heardOfElder && !s.metElder },
      ],
    };
  },

  bedroom: (base) => ({
    ...base,
    objects: reword(base.objects, { bed: 'bedAfter', desk: 'deskAfter', wardrobe: 'wardrobeAfter', mirror: 'mirrorAfter' }),
  }),

  kitchen: (base, story) => ({
    ...base,
    objects: [
      ...reword(base.objects, { table: 'tableAfter', stove: 'stoveAfter', fridge: 'fridge' }),
      ...(story.carriedMom ? [] : [{ type: 'fallen-mom', x: 9, y: 4, w: 2, interact: 'momFallen' }]),
    ],
    npcs: [],
    events: [{ id: 'home-arrive', type: 'chat', lines: 'HOME_ARRIVE' }],
  }),

  wilds: (base) => ({ ...base, events: [{ id: 'wilds-arrive', type: 'chat', lines: 'WILDS_ARRIVE', when: (s) => s.dayTwo && !s.metElder }] }),

  // Capítulo 4: Zack e Emy comentam cada lugar novo.
  avenue: (base) => ({ ...base, events: [{ id: 'avenue-arrive', type: 'chat', lines: 'AVENUE_ARRIVE', when: (s) => s.ch4Open }] }),
  bellhall: (base, story) => ({
    ...base,
    npcs: story.ending ? [] : base.npcs,
    events: [{ id: 'bell-enter', type: 'chat', lines: 'BELL_ENTER', when: (s) => !s.ending }],
  }),
  market: (base) => ({ ...base, events: [{ id: 'market-arrive', type: 'chat', lines: 'MARKET_ARRIVE', when: (s) => s.ch4Open }] }),
  clinic: (base) => ({ ...base, events: [{ id: 'clinic-arrive', type: 'chat', lines: 'CLINIC_ARRIVE', when: (s) => s.ch4Food }] }),

  livingroom: (base, story) => {
    const lying = story.carriedMom && !story.ending; // depois de qualquer final ela já saiu do sofá
    const objects = base.objects.map((o) => {
      if (o.type === 'sofa' && lying) return { ...o, type: 'sofa-mom', interact: 'sofaMom' };
      return o.type === 'tv' && story.night ? { ...o, type: 'tv-static' } : o;
    });
    return {
      ...base,
      objects: story.night ? [...objects, ...SLEEPING_BAGS] : objects,
      npcs: story.night ? NIGHT_FRIENDS : story.homeward && !story.reunited ? REUNION_FRIENDS : ['selar', 'lacos', 'manha', 'abrir', 'cozinha'].includes(story.ending) ? [MOM_AWAKE] : [],
      events: [
        { id: 'reunion', type: 'chat', gather: ['zack', 'emy'], lines: 'REUNION', then: 'reunite', when: (s) => s.homeward && !s.reunited },
        ...(lying ? [{ id: 'settle', type: 'settle' }] : []),
        ...(story.night ? [{ id: 'night-start', type: 'chat', lines: 'NIGHT_START' }] : []),
      ],
    };
  },
};
