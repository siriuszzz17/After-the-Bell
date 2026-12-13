import { AFTER_RIFT_SPOT } from '../data/aftermath.js';
import { MAPS } from '../data/maps.js';
import { createStoryState } from '../logic/StoryState.js';
import { ECHOES } from '../logic/quests.js';
import { WILDS_ENTRY } from '../data/wilds.js';
import { awakenCore, CORE_STAGES } from '../systems/CoreSystem.js';

const ready = { ...createStoryState(), isDressed: true, talkedToMom: true, hasAteBreakfast: true };

const after = { ...ready, riftOpened: true };
const fleeing = { ...after, seen: ['regroup'] };
// Trechos depois da fenda: cada um com a história que ele supõe.
const AFTER = {
  fenda: { data: { mapId: 'classroom', ...AFTER_RIFT_SPOT }, story: after },
  fuga: { data: { mapId: 'hall', x: 15, y: 2, facing: 'down' }, story: fleeing },
  despertar: {
    data: { mapId: 'hall', x: 8, y: 4, facing: 'left' },
    story: { ...fleeing, seen: ['regroup', 'ambush-1', 'ambush-2', 'ambush-3'] },
  },
};

// Depois da escola: o núcleo já despertou e o grupo está na rua.
const school = ['regroup', 'ambush-1', 'ambush-2', 'ambush-3', 'boss'];
const home = { ...after, coreAwakened: true, escapedSchool: true, seen: school };
const core = awakenCore(55);
const walk = ['finale', 'street-look', 'street-sentinel', 'street-cross'];
const mother = { ...home, seen: [...school, ...walk, 'guardian', 'guardian-down'] };
const night = {
  ...mother, foundMom: true, carriedMom: true, night: true,
  seen: [...mother.seen, 'home-arrive', 'settle'],
};
Object.assign(AFTER, {
  volta: { data: { mapId: 'street', x: 34, y: 6, facing: 'down' }, story: home, core },
  guardiao: {
    data: { mapId: 'street', x: 14, y: 8, facing: 'left' },
    story: { ...home, seen: [...school, ...walk] },
    core,
  },
  casa: { data: { mapId: 'kitchen', x: 7, y: 9, facing: 'up' }, story: mother, core },
  noite: { data: { mapId: 'livingroom', x: 6, y: 8, facing: 'up' }, story: night, core },
});

// O segundo dia: a mãe no sofá, os Campos da Fenda abertos.
const dayTwo = { ...night, night: false, meditated: true, dayTwo: true, seen: [...night.seen, 'night-start'] };
Object.assign(AFTER, {
  // a manhã do segundo dia, antes da investigação
  manha: { data: { mapId: 'livingroom', x: 6, y: 8, facing: 'up' }, story: dayTwo, core },
  campos: { data: { mapId: 'wilds', ...WILDS_ENTRY, facing: 'left' }, story: dayTwo, core },
  velho: { data: { mapId: 'elderhouse', x: 4, y: 6, facing: 'up' }, story: { ...dayTwo, seen: [...dayTwo.seen, 'treino-onda', ...ECHOES] }, core: awakenCore(330) },
  espelho: { data: { mapId: 'bedroom', x: 7, y: 3, facing: 'up' }, story: ready, core },
});

// O capítulo 2: do velho de volta à cidade, casas dos amigos, praça e torre.
const echoes = { ...dayTwo, metElder: true, seen: [...dayTwo.seen, 'treino-onda', ...ECHOES] };
const trained = { ...echoes, seen: [...echoes.seen, 'licao-afinidade', 'licao-espada', 'licao-controle'] };
const homeward = { ...trained, homeward: true };
const neutral = { ...awakenCore(55), stage: 'neutro', affinity: 'chamas' };
const reunited = { ...homeward, reunited: true, seen: [...homeward.seen, 'street-return', 'reunion'] };
const plaza = { ...reunited, zackVisited: true, emyVisited: true, plazaOpen: true, seen: [...reunited.seen, 'davi-meet', 'nina-room', 'nina-notebook', 'emy-confession'] };
Object.assign(AFTER, {
  treino: { data: { mapId: 'elderhouse', x: 4, y: 6, facing: 'up' }, story: echoes, core: { ...awakenCore(55), stage: 'corrompido' } },
  afinidade: { data: { mapId: 'elderhouse', x: 4, y: 5, facing: 'up' }, story: echoes, core: { ...awakenCore(55), stage: 'corrompido' } },
  espada: { data: { mapId: 'elderhouse', x: 4, y: 5, facing: 'up' }, story: { ...echoes, seen: [...echoes.seen, 'licao-afinidade'] }, core: { ...awakenCore(55), stage: 'corrompido', affinity: 'gelo' } },
  ritual2: { data: { mapId: 'elderhouse', x: 4, y: 6, facing: 'up' }, story: trained, core: { ...awakenCore(55), stage: 'corrompido', affinity: 'chamas' } },
  retorno: { data: { mapId: 'wilds', ...WILDS_ENTRY, facing: 'left' }, story: homeward, core: neutral },
  reencontro: { data: { mapId: 'kitchen', x: 7, y: 9, facing: 'up' }, story: homeward, core: neutral },
  casazack: { data: { mapId: 'street', x: 12, y: 6, facing: 'up' }, story: reunited, core: neutral },
  casaemy: { data: { mapId: 'street', x: 25, y: 6, facing: 'up' }, story: { ...reunited, zackVisited: true, seen: [...reunited.seen, 'davi-meet'] }, core: neutral },
  praca: { data: { mapId: 'street', x: 16, y: 13, facing: 'down' }, story: plaza, core: neutral },
  torre: { data: { mapId: 'square', x: 13, y: 6, facing: 'up' }, story: { ...plaza, seen: [...plaza.seen, 'square-arrive'] }, core: neutral },
  farm: { data: { mapId: 'wilds', ...WILDS_ENTRY, facing: 'left' }, story: { ...plaza, towerDone: true, farmOpen: true }, core: neutral },
});

// O capítulo 3: a escola, o telhado e a defesa da praça.
const farmStory = { ...plaza, towerDone: true, farmOpen: true, seen: [...plaza.seen, 'square-arrive', 'square-awake'] };
const roof = { ...farmStory, schoolOpen: true, seen: [...farmStory.seen, 'school-call'] };
Object.assign(AFTER, {
  chamado: { data: { mapId: 'square', x: 14, y: 7, facing: 'down' }, story: farmStory, core: neutral },
  telhado: { data: { mapId: 'schoolroof', x: 6, y: 8, facing: 'up' }, story: roof, core: neutral },
  defesa: {
    data: { mapId: 'square', x: 14, y: 7, facing: 'down' },
    story: { ...roof, roofDone: true, seen: [...roof.seen, 'roof-arrive'] },
    core: { ...neutral, items: { 'cristal-ciano': 1 } },
  },
});

// O capítulo 4: a Avenida, o Mercado, o Posto, a Floresta e Nobilis.
const ids = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);
const ch4 = { ...roof, roofDone: true, plazaDefended: true, ch4Open: true, seen: [...roof.seen, 'roof-arrive', 'square-defended', 'ch4-call'] };
const ch4Food = { ...ch4, ch4Food: true, seen: [...ch4.seen, ...ids('food-', 5), 'ch4-food'] };
const ch4Med = { ...ch4Food, ch4Med: true, seen: [...ch4Food.seen, ...ids('med-', 3), 'ch4-med'] };
const ch4Rescued = { ...ch4Med, seen: [...ch4Med.seen, ...ids('rescue-', 3)] };
Object.assign(AFTER, {
  avenida: { data: { mapId: 'avenue', x: 3, y: 8, facing: 'right' }, story: ch4, core: neutral },
  mercado: { data: { mapId: 'market', x: 7, y: 8, facing: 'up' }, story: ch4, core: neutral },
  posto: { data: { mapId: 'clinic', x: 6, y: 8, facing: 'up' }, story: ch4Food, core: neutral },
  floresta: { data: { mapId: 'forest', x: 2, y: 23, facing: 'right' }, story: ch4Med, core: neutral },
  acampamento: { data: { mapId: 'forest', x: 49, y: 24, facing: 'right' }, story: ch4Med, core: neutral },
  nobilis: { data: { mapId: 'square', x: 14, y: 7, facing: 'down' }, story: { ...ch4Rescued, ch4Rescued: true }, core: neutral },
  lia: { data: { mapId: 'clinic', x: 10, y: 5, facing: 'down' }, story: { ...ch4Food, seen: [...ch4Food.seen, 'med-fridge'] }, core: neutral },
  mae: { data: { mapId: 'livingroom', x: 6, y: 8, facing: 'up' }, story: { ...ch4Rescued, ch4Rescued: true, ch4Done: true, carriedMom: true, seen: [...ch4Rescued.seen, 'ch4-nobilis', 'finale'] }, core: neutral },
  // Parte 2: o Salão do Sino (núcleo Puro, para caber na porta)
  salao: { data: { mapId: 'bellhall', x: 7, y: 11, facing: 'up' }, story: { ...ch4Rescued, ch4Rescued: true, ch4Done: true, momWoke: true, nobilisBack: true, choices: { cartao: 'mostrar', insulina: 'lia', bolinha: 'prometer' }, seen: [...ch4Rescued.seen, 'ch4-nobilis', 'nobilis-back'] }, core: { ...neutral, stage: 'puro' } },
  arco: { data: { mapId: 'wilds', x: 2, y: 6, facing: 'up' }, story: { ...ch4Rescued, ch4Rescued: true, ch4Done: true, momWoke: true, nobilisBack: true, seen: [...ch4Rescued.seen, 'ch4-nobilis', 'nobilis-back'] }, core: { ...neutral, stage: 'puro' } },
  nobilisvolta: { data: { mapId: 'square', x: 14, y: 7, facing: 'down' }, story: { ...ch4Rescued, ch4Rescued: true, ch4Done: true, momWoke: true, moonBase: 0, kills: { 'sombra-fraca': 18 }, seen: [...ch4Rescued.seen, 'ch4-nobilis'] }, core: neutral },
});

// A saga: os sinos, a traição, o cativeiro e o despertar.
const parte2 = AFTER.salao.story;
const allBells = ['hospital', 'metro', 'dam', 'drowned'];
Object.assign(AFTER, {
  sinos: { data: { mapId: 'square', x: 10, y: 14, facing: 'right' }, story: { ...parte2, seen: [...parte2.seen, 'square-arrive', 'square-awake', 'school-call', 'square-defend'] }, core: { ...neutral, stage: 'energizado' } },
  hospital: { data: { mapId: 'hospital', x: 14, y: 17, facing: 'up' }, story: parte2, core: { ...neutral, stage: 'energizado' } },
  pedra: { data: { mapId: 'square', x: 10, y: 14, facing: 'right' }, story: { ...parte2, seen: [...parte2.seen, 'square-arrive', 'square-awake', 'school-call', 'square-defend'] }, core: { ...neutral, stage: 'energizado' } },
  traicao: { data: { mapId: 'square', x: 14, y: 7, facing: 'down' }, story: { ...parte2, bells: allBells, seen: [...parte2.seen, 'square-arrive', 'square-awake', 'school-call', 'square-defend', 'stone-risen'] }, core: { ...neutral, stage: 'energizado' } },
  desperto: { data: { mapId: 'bellhall', x: 7, y: 11, facing: 'up' }, story: { ...parte2, bells: allBells, awakened: true }, core: { ...neutral, stage: 'puro' } },
});

// O mundo grande: entra-se pela passagem de cada lugar (data/dungeons.js).
const atEntry = (mapId) => ({ mapId, ...MAPS[mapId].entry, facing: 'down' });
const inSquare = [...parte2.seen, 'square-arrive', 'square-awake', 'school-call', 'square-defend', 'stone-risen'];
const energized = { ...neutral, stage: 'energizado' };
Object.assign(AFTER, {
  alas: { data: atEntry('hospital-2'), story: parte2, core: energized },
  sino: { data: atEntry('hospital-3'), story: { ...parte2, seen: [...parte2.seen, 'memory-hospital-0', 'memory-hospital-1', 'guardiao-hospital-down'] }, core: energized },
  norte: { data: { mapId: 'north', x: 35, y: 46, facing: 'up' }, story: { ...parte2, bells: ['hospital'], seen: inSquare }, core: energized },
  mural: { data: { mapId: 'square', x: 27, y: 7, facing: 'up' }, story: { ...parte2, seen: inSquare }, core: energized },
  bosque: { data: atEntry('glass'), story: parte2, core: energized },
  ruinas: { data: atEntry('ruins'), story: parte2, core: energized },
  cinzas: { data: atEntry('ash'), story: { ...parte2, bells: ['hospital', 'metro'] }, core: energized },
  catedral: { data: atEntry('cathedral'), story: { ...parte2, bells: allBells, awakened: true }, core: { ...neutral, stage: 'puro' } },
});

// A história nova (data/story): Vigias, Ato 7 e a travessia.
const atSquare = { mapId: 'square', x: 14, y: 7, facing: 'down' };
const before = { ...parte2, seen: inSquare };
Object.assign(AFTER, {
  vigias: { data: atSquare, story: before, core: energized },
  marta: { data: atSquare, story: { ...before, seen: [...inSquare, 'beat:vigias', 'beat:quarteirao'] }, core: energized },
  vazio: { data: atSquare, story: { ...parte2, bells: allBells, awakened: true, seen: inSquare }, core: { ...neutral, stage: 'puro' } },
  vila: { data: { mapId: 'vila', x: 9, y: 12, facing: 'up' }, story: { ...parte2, bells: allBells, awakened: true, seen: inSquare }, core: { ...neutral, stage: 'puro' } },
});

const SPOTS = {
  rua: { mapId: 'street', x: 4, y: 6, facing: 'down' },
  escola: { mapId: 'hall', x: 3, y: 7, facing: 'up' },
  sala: { mapId: 'classroom', x: 2, y: 9, facing: 'up' },
};

export function devStart(search) {
  const params = new URLSearchParams(search);
  const name = params.get('cena');
  if (name === 'janela') return { scene: 'cutscene', story: { ...ready, isSeated: true } };
  if (AFTER[name]) {
    // ?nucleo=puro troca a classe do núcleo, para ver a aparência e o HUD de cada uma.
    const stage = params.get('nucleo');
    const base = AFTER[name];
    const core = CORE_STAGES.includes(stage) ? { ...(base.core ?? awakenCore(300)), stage } : base.core;
    return { scene: 'map', ...base, core };
  }
  return SPOTS[name] ? { scene: 'map', data: SPOTS[name], story: ready } : null;
}
