import { describe, expect, it } from 'vitest';
import { terrainField, touches } from '../src/logic/terrain.js';
import { paintTerrain } from '../src/graphics/wildsArt.js';
import { OUTDOOR_ART } from '../src/graphics/outdoorArt.js';
import { RIFT_ART } from '../src/graphics/riftArt.js';
import { surface } from '../src/graphics/sculpt.js';
import { wilds } from '../src/data/wilds.js';

const render = (key) => {
  const [w, h, paint] = OUTDOOR_ART[key];
  const s = surface(w, h);
  paint(s);
  return s;
};

describe('terreno de contorno suave', () => {
  const rows = ['ggggg', 'ggggg', 'ggdgg', 'ggggg', 'ggggg'];
  it('um tile sozinho vira uma mancha redonda: o meio entra, a quina fica de fora', () => {
    const field = terrainField(rows, 'd');
    expect(field(80, 80)).toBeGreaterThan(0.45);
    expect(field(65, 65)).toBeLessThan(0.45);
    expect(touches(rows, 'd', 0, 0, 1)).toBe(false);
    expect(touches(rows, 'd', 1, 1, 1)).toBe(true);
  });
  it('dois blocos vizinhos casam na emenda, e o que não é terreno fica vazio', () => {
    for (const kind of ['d', 'c']) {
      const map = rows.map((row) => row.replaceAll('d', kind));
      const field = terrainField(map, kind);
      const paint = (ox, w) => {
        const s = surface(w, 160);
        paintTerrain(s, kind, field, ox, 0);
        return s;
      };
      const whole = paint(0, 160);
      const right = paint(80, 80);
      for (let y = 0; y < 160; y += 7) expect(right.px[y * 80]).toBe(whole.px[y * 160 + 80]);
      expect(whole.px[0]).toBe(-1);
      expect(whole.px[80 * 160 + 80]).toBeGreaterThanOrEqual(0);
    }
  });
});

describe('os Campos em resolução cheia', () => {
  it('todo objeto parado tem pintura própria, e o arco fica com o vão sobre as portas', () => {
    for (const o of wilds.objects) {
      if (o.monster || o.type === 'path') continue;
      expect(OUTDOOR_ART[o.type] ?? RIFT_ART[o.type], o.type).toBeDefined();
    }
    const arch = wilds.objects.find((o) => o.type === 'bell-arch');
    const doors = wilds.doors.filter((d) => d.targetMap === 'bellhall').map((d) => d.x);
    expect(arch.x + OUTDOOR_ART['bell-arch'][0] / 64).toBe((doors[0] + doors[1] + 1) / 2);
  });
});
