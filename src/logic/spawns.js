// Farm de sombras: onde cada sombra comum nasce. Cada uma sorteia um tile perto da casa dela (a posição
// desenhada no mapa), então a zona perigosa continua perigosa. Cada tile pertence à casa mais próxima,
// por isso duas sombras nunca caem no mesmo lugar, e renascer uma não mexe nas outras. Sem Phaser.
import { SPOTS } from '../data/spellSpots.js';
import { covers, doorAt, isWalkable } from './map.js';

export const ROAM_RADIUS = 9; // quanto a sombra pode se afastar da casa
export const DOOR_CLEAR = 5; // nada nasce em cima de quem acabou de entrar
export const RESPAWN_CLEAR = 8; // nem renasce à vista do herói
export const RESPAWN_MS = [30000, 60000];

const OPEN_MAPS = new Set(['wilds', 'forest']);

// Sombra de farm: comum, das patrulhas ou dos mapas abertos. Guardião, elite e vilão são `once`.
export const isFarm = (mapId, o) => Boolean(o.enemy) && !o.once && (o.patrol === true || OPEN_MAPS.has(mapId));

const distance = (ax, ay, bx, by) => Math.max(Math.abs(ax - bx), Math.abs(ay - by));

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

// Copa de árvore e telhado são desenhados acima do próprio tile: quem nasce ali aparece dentro deles.
const hidden = (map, x, y) => map.objects.some((o) => /^(tree|house|school-|clock)/.test(o.type) && (covers(o, x, y + 1) || covers(o, x, y + 2)));

// Os tiles onde uma sombra pode nascer: alcançáveis, abertos dos quatro lados, longe de portas e de gente.
function openTiles(mapId, map) {
  const bare = { ...map, objects: map.objects.filter((o) => !o.enemy) };
  const ways = [...map.doors, ...bare.objects.filter((o) => o.type === 'passage'), ...(map.entry ? [map.entry] : [])];
  const seen = new Set();
  const queue = [];
  const visit = (x, y) => {
    const key = `${x},${y}`;
    if (seen.has(key) || !isWalkable(bare, x, y)) return;
    seen.add(key);
    queue.push({ x, y });
  };
  const around = ({ x, y }) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]];
  for (const way of ways) for (const [x, y] of [[way.x, way.y], ...around(way)]) visit(x, y);
  for (let i = 0; i < queue.length; i++) for (const [x, y] of around(queue[i])) visit(x, y);

  const spells = SPOTS.filter((s) => s.map === mapId);
  const nearSpell = (x, y) => spells.some((s) => distance(s.x, s.y, x, y) <= 3
    // o rio, o canto do outro lado e a caixa presa
    || (s.water && x >= 50 && y <= 11));
  return queue.filter(({ x, y }) => !doorAt(map, x, y)
    && around({ x, y }).every(([ax, ay]) => isWalkable(bare, ax, ay))
    && ways.every((w) => distance(w.x, w.y, x, y) >= DOOR_CLEAR)
    && !bare.npcs.some((n) => distance(n.x, n.y, x, y) < 3)
    && !hidden(bare, x, y)
    && !nearSpell(x, y));
}

const cache = new Map(); // o desenho do mapa não muda no meio do jogo: calcula uma vez

function territories(mapId, map) {
  const homes = map.objects.filter((o) => isFarm(mapId, o));
  const key = `${mapId}:${map.objects.length}:${map.npcs.length}`;
  if (!cache.has(key)) {
    const own = new Map(homes.map((o) => [o.id, []]));
    for (const tile of openTiles(mapId, map)) {
      let best = null;
      let reach = ROAM_RADIUS + 1;
      for (const home of homes) {
        const d = distance(home.x, home.y, tile.x, tile.y);
        if (d < reach) [best, reach] = [home, d];
      }
      if (best) own.get(best.id).push(tile);
    }
    cache.set(key, own);
  }
  return cache.get(key);
}

// O mapa com as sombras de farm no lugar sorteado. `story.roam` muda a cada entrada no mapa;
// `story.lives[id]` muda quando aquela sombra renasce.
export function scatter(mapId, map, story) {
  if (!map.objects.some((o) => isFarm(mapId, o))) return map;
  const own = territories(mapId, map);
  return {
    ...map,
    objects: map.objects.map((o) => {
      const tiles = isFarm(mapId, o) && own.get(o.id);
      if (!tiles?.length) return o;
      const { x, y } = tiles[hash(`${o.id}:${story.roam ?? 0}:${story.lives?.[o.id] ?? 0}`) % tiles.length];
      return { ...o, x, y };
    }),
  };
}

// A história depois que a sombra `id` renasce, em outro lugar.
export function reborn(story, id) {
  return { ...story, defeated: story.defeated.filter((d) => d !== id), lives: { ...story.lives, [id]: (story.lives?.[id] ?? 0) + 1 } };
}
