import { describe, expect, it } from 'vitest';
import { fallenArt, INDOOR_ART } from '../src/graphics/indoorArt.js';
import { OUTDOOR_ART } from '../src/graphics/outdoorArt.js';
import { RIFT_ART } from '../src/graphics/riftArt.js';
import { surface } from '../src/graphics/sculpt.js';
import { MAPS } from '../src/data/maps.js';
import { isWalkable } from '../src/logic/map.js';

const ART = { ...INDOOR_ART, ...OUTDOOR_ART, ...RIFT_ART };
const render = (key) => {
  const [w, h, paint] = ART[key];
  const s = surface(w, h);
  paint(s);
  return s;
};

describe('arte dos mapas em resolução cheia', () => {
  it('todo objeto e todo chão dos mapas de cidade e das casas tem pintura própria', () => {
    const maps = ['bedroom', 'kitchen', 'livingroom', 'street', 'hall', 'classroom', 'square', 'avenue', 'market', 'clinic', 'zackhouse', 'emyhouse', 'clocktower', 'north'];
    for (const id of maps) {
      const map = MAPS[id];
      for (const o of map.objects) {
        if (o.monster || /^(mate-|fallen-|sunbeam)/.test(o.type)) continue; // gente e luz são pintadas em outro lugar
        expect(ART[o.type], `${id}: ${o.type}`).toBeDefined();
      }
      if (map.outdoor) for (const t of new Set(map.rows.join(''))) if (t !== 'd' && t !== 'c') expect(ART[`ground-${t}`], `${id}: chão ${t}`).toBeDefined();
    }
  });
  it('cada pintura tem volume: não é chapada', () => {
    for (const key of Object.keys(ART)) {
      const s = render(key);
      const colors = new Set(s.px.filter((c) => c >= 0));
      expect(colors.size, key).toBeGreaterThan(5);
    }
  });
  it('os chãos cobrem o tile inteiro', () => {
    for (const key of Object.keys(ART).filter((k) => k.startsWith('ground-') || (k.startsWith('floor-') && k !== 'floor-lamp'))) {
      expect(render(key).px.every((c) => c >= 0), key).toBe(true);
    }
  });
});

describe('a estrada', () => {
  const road = (map, x, y) => ['r', 'z', 'y'].includes(map.rows[y]?.[x]);
  // anda só pelo asfalto a partir de um ponto e devolve aonde chega
  const reach = (map, [sx, sy]) => {
    const seen = new Set([`${sx},${sy}`]);
    const queue = [[sx, sy]];
    while (queue.length) {
      const [x, y] = queue.pop();
      for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        if (road(map, nx, ny) && !seen.has(`${nx},${ny}`)) {
          seen.add(`${nx},${ny}`);
          queue.push([nx, ny]);
        }
      }
    }
    return seen;
  };
  it('entra na praça pelo norte e sai pelo leste, sem interrupção', () => {
    const gates = MAPS.street.doors.filter((d) => d.targetMap === 'square');
    const exits = MAPS.square.doors.filter((d) => d.targetMap === 'avenue');
    for (const gate of gates) {
      expect(road(MAPS.street, gate.x, gate.y)).toBe(true);
      const seen = reach(MAPS.square, [gate.targetX, gate.targetY]);
      for (const exit of exits) expect(seen.has(`${exit.x},${exit.y}`), `porta ${exit.x},${exit.y}`).toBe(true);
    }
  });
  it('continua pela Avenida até a trilha da floresta, e dá para andar nela', () => {
    for (const entry of MAPS.square.doors.filter((d) => d.targetMap === 'avenue')) {
      const seen = reach(MAPS.avenue, [entry.targetX, entry.targetY]);
      expect([...seen].some((k) => Number(k.split(',')[0]) >= 50)).toBe(true);
      expect(isWalkable(MAPS.avenue, entry.targetX, entry.targetY)).toBe(true);
    }
  });
});

describe('quem caiu', () => {
  it('é pintado com volume a partir da roupa de cada um', () => {
    const s = surface(64, 32);
    fallenArt({ hair: '#7a3b2a', shirt: '#d98c4a', trim: '#f2e3c6', pants: '#51607a', shoes: '#33232b', long: true })(s);
    expect(new Set(s.px.filter((c) => c >= 0)).size).toBeGreaterThan(20);
    expect(s.px[17 * 64 + 13]).toBeGreaterThanOrEqual(0); // a cabeça continua à esquerda, onde nascem os fiapos
  });
});
