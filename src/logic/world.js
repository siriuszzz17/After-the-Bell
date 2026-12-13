import { AFTERMATH } from '../data/aftermath.js';
import { CITY_INTERACTIONS } from '../data/chapter4.js';
import { MAPS } from '../data/maps.js';
import { VILLAINS } from '../data/villains.js';
import { covers } from './map.js';
import { scatter } from './spawns.js';
import { applySpots } from './spellSpots.js';

// Vilões que já entraram na história e moram neste mapa.
export function villainObjects(villains, mapId, story) {
  return villains
    .filter((v) => v.map === mapId && v.when(story))
    .map((v) => ({ ...v.look, id: v.id, enemy: v.id, x: v.x, y: v.y, once: true }));
}

// Os Campos da Fenda: no começo não há sombras (os dois primeiros refinos são de graça); elas só voltam
// quando a farm abre (`farmOpen`). Quem já caiu some; a elite nunca volta; os vilões chegam com a história.
function wildsFor(base, story) {
  const gone = (o) => o.enemy && (!story.farmOpen || story.defeated?.includes(o.id) || (o.once && story.seen.includes(`${o.id}-down`)));
  const map = scatter('wilds', base, story);
  return {
    ...map,
    objects: [
      // os Ecos só se mostram a quem já ouviu o velho
      ...map.objects.filter((o) => !gone(o) && (o.type !== 'echo-stone' || story.metElder)),
      ...villainObjects(VILLAINS, 'wilds', story).filter((o) => !story.seen.includes(`${o.id}-down`)),
    ],
  };
}

// A Floresta: a Sentinela não volta (`once`); as outras renascem (logic/spawns.js), e os sobreviventes já levados à praça saem da mata.
function forestFor(base, story) {
  const map = scatter('forest', base, story);
  const gone = (o) => o.enemy && ((o.once && story.seen.includes(`${o.id}-down`)) || story.defeated?.includes(o.id));
  return {
    ...map,
    objects: map.objects.filter((o) => !gone(o)),
    npcs: story.ch4Rescued ? [] : base.npcs,
    events: [{ id: 'forest-arrive', type: 'chat', lines: 'FOREST_ARRIVE', when: (s) => s.ch4Med }],
  };
}

// As patrulhas da cidade: só existem quando a história pede (`needs`) e as que caíram nesta visita não voltam.
function withPatrols(map, story) {
  if (!map.objects.some((o) => o.patrol)) return map;
  const gone = (o) => o.patrol && (!story[o.needs] || story.defeated?.includes(o.id));
  return { ...map, objects: map.objects.filter((o) => !gone(o)) };
}

// Já saqueado? Achados do capítulo 4 ficam em `seen`; entulho e caixas, em `searched` (volta a cada noite).
// Casa saqueada continua de pé.
export function looted(o, story) {
  if (!o.interact || o.type.startsWith('house')) return false;
  const found = CITY_INTERACTIONS[o.interact]?.loot;
  if (found) return story.seen.includes(found);
  const spot = o.interact === 'loot' ? o.id : /^spot\d+$/.test(o.interact) ? o.interact : null;
  return !!spot && !!story.survival?.searched?.includes(spot);
}

// Só o que está solto no chão some com o saque. Móvel fica; o que tinha nas prateleiras é que some.
const LOOSE = new Set(['rubble', 'crate']);
const EMPTIED = new Set(['shelf-food', 'med-cabinet', 'cart']);
export const lootedType = (type) => (LOOSE.has(type) ? null : EMPTIED.has(type) ? `${type}-empty` : type);

// O que já foi: saques, guardiões derrubados (`once`), gente levada à praça e Ecos Perdidos pegos (`goneIf`).
function taken(map, story) {
  const emptied = (o) => looted(o, story) && lootedType(o.type);
  const gone = (o) => (looted(o, story) && !lootedType(o.type)) || (o.goneIf && story.seen.includes(o.goneIf)) || (o.once && o.enemy && story.seen.includes(`${o.id}-down`));
  if (!map.objects.some((o) => gone(o) || emptied(o))) return map;
  return { ...map, objects: map.objects.filter((o) => !gone(o)).map((o) => (emptied(o) ? { ...o, type: lootedType(o.type) } : o)) };
}

// O mapa como ele está agora, de acordo com a história.
export function mapFor(mapId, story, affinity = null) {
  if (mapId === 'wilds') return applySpots(mapId, wildsFor(MAPS.wilds, story), story, affinity);
  if (mapId === 'forest') return applySpots(mapId, forestFor(MAPS.forest, story), story, affinity);
  const change = story.riftOpened && AFTERMATH[mapId];
  const base = scatter(mapId, change ? change(MAPS[mapId], story) : MAPS[mapId], story);
  const map = taken(withPatrols(base, story), story);
  // Quem não passou da noite não está mais lá.
  const dead = story.survival?.dead;
  return dead?.length ? { ...map, npcs: map.npcs.filter((n) => !dead.includes(n.id)) } : map;
}

// Próximo acontecimento que dispara onde o jogador está. Sem área, dispara ao entrar.
export function pendingEvent(map, player, story) {
  const ready = (e) => !story.seen.includes(e.id) && (!e.when || e.when(story)) && (!e.area || covers(e.area, player.x, player.y));
  return map.events?.find(ready) ?? null;
}
