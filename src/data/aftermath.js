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
  level: 0, cornered: 'CORNERED', after: 'AWAKENED', energy: 25,
};

// A rua: conversas pelo caminho, um vigia e o guardião parado diante da porta de casa.
const SENTINEL = { id: 'street-sentinel', type: 'ambush', area: area(24), monster: { x: 22, y: 6 }, lines: 'STREET_SENTINEL' };
const GUARDIAN = {
  id: 'guardian', type: 'boss', area: area(12), monster: { x: 4, y: 6, w: 2, big: true },
  level: 1, cornered: 'GUARDIAN_CORNERED', after: 'AFTER_GUARDIAN', energy: 30,
};
const STREET_EVENTS = [
  { id: 'finale', type: 'chat', lines: 'FINALE' },
  { id: 'street-look', type: 'chat', area: area(30), lines: 'STREET_LOOK' },
  SENTINEL,
  { id: 'street-cross', type: 'chat', area: area(21), lines: 'STREET_CROSS' },
  GUARDIAN,
];
const PEOPLE = [fallen('adult-a', 10, 8), fallen('adult-b', 27, 9), fallen('mate-b', 31, 7)];

// Onde cada pessoa fica na sala de estar durante a noite.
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

export const AFTERMATH = {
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
    const here = [SENTINEL, GUARDIAN].filter((e) => story.seen.includes(e.id));
    const standing = (e) => e.id !== 'guardian' || !story.seen.includes('guardian-down');
    return {
      ...base,
      objects: [
        ...reword(base.objects, { mailbox: 'mailboxAfter', bench: 'benchAfter', 'school-sign': 'signAfter' }),
        ...PEOPLE,
        ...here.filter(standing).map(monsterObject),
      ],
      doors: base.doors.filter((d) => d.targetMap === 'kitchen' || (story.dayTwo && d.targetMap === 'wilds')),
      events: STREET_EVENTS,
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

  livingroom: (base, story) => {
    const lying = story.carriedMom;
    const objects = base.objects.map((o) => {
      if (o.type === 'sofa' && lying) return { ...o, type: 'sofa-mom', interact: 'sofaMom' };
      return o.type === 'tv' && story.night ? { ...o, type: 'tv-static' } : o;
    });
    return {
      ...base,
      objects: story.night ? [...objects, ...SLEEPING_BAGS] : objects,
      npcs: story.night ? NIGHT_FRIENDS : [],
      events: [
        ...(lying ? [{ id: 'settle', type: 'settle' }] : []),
        ...(story.night ? [{ id: 'night-start', type: 'chat', lines: 'NIGHT_START' }] : []),
      ],
    };
  },
};
