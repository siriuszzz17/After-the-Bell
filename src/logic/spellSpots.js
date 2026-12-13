// Os lugares de afinidade no mapa e o que acontece quando um deles abre. Sem Phaser.
import { SPOT_KINDS, SPOTS, STASH } from '../data/spellSpots.js';
import { absorbEnergy, yieldOf } from '../systems/CoreSystem.js';
import { completeEvent } from './StoryState.js';
import { covers } from './map.js';

export const SPOT_REACH = 3;
const DECOR = new Set(['tree', 'rock', 'flowers']);
const opened = (story, id) => story.seen.includes(`spell-${id}`);
const stashTaken = (story, id) => story.seen.includes(`stash-${id}`);

const tilesOf = (spot) => spot.water
  ? spot.water.flatMap(([x, y, w, h]) => Array.from({ length: w * h }, (_, i) => ({ x: x + (i % w), y: y + Math.floor(i / w) })))
  : [{ x: spot.x, y: spot.y }, { x: spot.x + 1, y: spot.y }];

// O mapa com os lugares: rio (ou gelo), obstáculos e caixas. O mato some de cima deles.
// Só existe na tela o lugar da afinidade do herói.
export function applySpots(mapId, map, story, affinity) {
  const here = SPOTS.filter((s) => s.map === mapId && s.affinity === affinity);
  if (!here.length) return map;
  const rows = map.rows.map((row) => [...row]);
  const extras = [];
  const clear = [];
  for (const spot of here) {
    if (spot.water) {
      for (const { x, y } of tilesOf(spot)) rows[y][x] = opened(story, spot.id) ? 'i' : 'w';
      const [x, y] = spot.stash;
      clear.push(...tilesOf(spot), { x, y }, { x, y: y + 1 });
      // a placa na margem, ao alcance de quem vem de baixo
      extras.push({ type: 'school-sign', x: spot.x, y: spot.y, w: 2, interact: `spot_${spot.affinity}`, spot: spot.id });
      if (!stashTaken(story, spot.id)) extras.push({ type: 'spell-stash', x, y, interact: 'spotStash', spot: spot.id });
      clear.push({ x: spot.x, y: spot.y }, { x: spot.x + 1, y: spot.y });
    } else {
      clear.push(...tilesOf(spot), ...[0, 1].flatMap((dx) => [{ x: spot.x + dx, y: spot.y + 1 }, { x: spot.x + dx, y: spot.y - 1 }]));
      if (!opened(story, spot.id)) {
        extras.push({ type: SPOT_KINDS[spot.affinity].art, x: spot.x, y: spot.y, w: 2, interact: `spot_${spot.affinity}`, spot: spot.id });
      }
    }
  }
  const covered = (o) => DECOR.has(o.type) && clear.some((t) => covers(o, t.x, t.y));
  return { ...map, rows: rows.map((row) => row.join('')), objects: [...map.objects.filter((o) => !covered(o)), ...extras] };
}

// O lugar fechado desta afinidade que o herói alcança daqui, ou null.
export function spotInReach(mapId, story, affinity, hero) {
  return SPOTS.find((s) => s.map === mapId && s.affinity === affinity && !opened(story, s.id)
    && tilesOf(s).some((t) => Math.hypot(t.x - hero.x, t.y - hero.y) <= SPOT_REACH)) ?? null;
}

function reward(story, core, { icor = 0, supplies, open }) {
  const gained = icor ? yieldOf(core, icor) : 0;
  let next = story;
  if (supplies && story.survival) {
    const survival = { ...story.survival };
    for (const [kind, n] of Object.entries(supplies)) survival[kind] += n;
    next = { ...story, survival };
  }
  const lines = open.map((text) => ({ text }));
  if (gained) lines.push({ text: `+${gained} de Ícor.` });
  if (next !== story) lines.push({ text: 'O que dá para carregar vai para o abrigo.' });
  return { story: next, core: gained ? absorbEnergy(core, gained) : core, lines };
}

export function openSpot(story, core, spot) {
  const got = reward(story, core, SPOT_KINDS[spot.affinity]);
  return { ...got, story: completeEvent(got.story, `spell-${spot.id}`) };
}

export function openStash(story, core, id) {
  const got = reward(story, core, STASH);
  return { ...got, story: completeEvent(got.story, `stash-${id}`) };
}
