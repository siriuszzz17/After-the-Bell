import { describe, expect, it } from 'vitest';
import { BOSSES } from '../src/data/bosses.js';
import { BOSS_ART } from '../src/graphics/bossArt.js';
import { ellipse, form, MATERIALS, surface } from '../src/graphics/sculpt.js';
import { createArena, FLOOR, step } from '../src/logic/arena.js';

const painted = (s) => s.px.reduce((n, c) => n + (c >= 0 ? 1 : 0), 0);
const render = (part) => {
  const s = surface(part.w, part.h);
  part.paint(s);
  return s;
};

describe('escultura', () => {
  it('dá volume: vários tons, e a luz vem do alto à esquerda', () => {
    const s = surface(40, 40);
    form(s, ellipse(20, 20, 16, 16), MATERIALS.stone, { bevel: 12 });
    expect(new Set(s.px.filter((c) => c >= 0)).size).toBeGreaterThan(4);
    const light = (x, y) => {
      const c = s.px[y * 40 + x];
      return (c >> 16) + ((c >> 8) & 255) + (c & 255);
    };
    const block = (x0, y0) => [0, 1, 2, 3].reduce((n, i) => n + light(x0 + (i % 2), y0 + (i >> 1)), 0);
    expect(block(11, 11)).toBeGreaterThan(block(27, 27));
  });
});

describe('chefes', () => {
  it('cada um tem um corpo próprio, em partes, todas pintadas', () => {
    for (const id of Object.keys(BOSSES)) {
      const art = BOSS_ART[id];
      expect(art, id).toBeDefined();
      expect(art.parts.length, id).toBeGreaterThanOrEqual(5);
      for (const part of art.parts) expect(painted(render(part)), `${id}/${part.id}`).toBeGreaterThan(30);
      expect(art.parts.some((p) => p.glows?.length), id).toBe(true);
    }
  });
  it('são enormes e detalhados, e crescem com a concentração de Ícor', () => {
    const size = (id) => BOSS_ART[id].parts.reduce((n, p) => n + painted(render(p)), 0);
    const byPower = Object.entries(BOSSES).sort((a, b) => a[1].power - b[1].power);
    for (const [id] of byPower) expect(size(id), id).toBeGreaterThan(5000);
    const average = (p) => {
      const ids = byPower.filter(([, b]) => b.power === p).map(([id]) => id);
      return ids.reduce((n, id) => n + size(id), 0) / ids.length;
    };
    const tiers = [...new Set(byPower.map(([, b]) => b.power))];
    for (let i = 1; i < tiers.length; i++) expect(average(tiers[i])).toBeGreaterThan(average(tiers[i - 1]));
  });
  it('o alvo cresce com o corpo, e todos podem ser alcançados do chão', () => {
    for (const [id, boss] of Object.entries(BOSSES)) {
      expect(boss.r, id).toBe(36 + boss.power * 5);
      let s = createArena({ boss, stage: 'puro' });
      expect(s.boss.y, id).toBe(boss.home);
      for (let t = 0; t < 8; t += 1 / 60) {
        s = step(s, {}, 1 / 60).state;
        expect(s.boss.y, id).toBeLessThanOrEqual(boss.low);
        expect(boss.low, id).toBeLessThanOrEqual(FLOOR - boss.r);
      }
    }
  });
});
