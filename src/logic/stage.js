// Onde fica quem vem falar numa cena (sem Phaser): ninguém conversa gritando do outro lado da praça.
import { isWalkable } from './map.js';

const SIDES = [[1, 0], [-1, 0], [0, -1], [0, 1]];
export const ENTRY_STEPS = 5; // quantos passos antes do lugar quem não estava na tela aparece

const towards = (from, to) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
};

// Para cada um, um lugar junto do herói (os mais próximos primeiro) e o caminho a pé até ele.
// `taken` são os tiles já ocupados por quem veio antes. Portas não são lugar de parar.
export function stagePlan(map, hero, count, taken = []) {
  const open = { ...map, doors: [], npcs: [] };
  const key = (p) => `${p.x},${p.y}`;
  const came = new Map([[key(hero), { at: hero, steps: 0, from: null }]]);
  const queue = [came.get(key(hero))];
  for (let i = 0; i < queue.length; i++) {
    const here = queue[i];
    if (here.steps > 6) continue;
    for (const [dx, dy] of SIDES) {
      const at = { x: here.at.x + dx, y: here.at.y + dy };
      if (came.has(key(at)) || !isWalkable(open, at.x, at.y)) continue;
      const node = { at, steps: here.steps + 1, from: here };
      came.set(key(at), node);
      queue.push(node);
    }
  }
  const used = new Set(taken.map(key));
  const spots = queue.slice(1).filter((n) => !used.has(key(n.at))).slice(0, count);
  return spots.map((spot) => {
    // entra por um tile alcançável que passa por este lugar, até ENTRY_STEPS mais longe
    let far = spot;
    for (const node of queue) {
      if (node.steps > spot.steps + ENTRY_STEPS || node.steps <= far.steps) continue;
      for (let p = node.from; p; p = p.from) if (p === spot) { far = node; break; }
    }
    const path = [];
    for (let p = far; p !== spot; p = p.from) path.push(p.from.at);
    return { ...spot.at, facing: towards(spot.at, hero), from: far.at, path };
  });
}
