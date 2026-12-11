import { AFTER_RIFT_SPOT } from '../data/aftermath.js';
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
  campos: { data: { mapId: 'wilds', ...WILDS_ENTRY, facing: 'left' }, story: dayTwo, core },
  velho: { data: { mapId: 'elderhouse', x: 4, y: 6, facing: 'up' }, story: { ...dayTwo, seen: [...dayTwo.seen, ...ECHOES] }, core: awakenCore(330) },
  espelho: { data: { mapId: 'bedroom', x: 7, y: 3, facing: 'up' }, story: ready, core },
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
