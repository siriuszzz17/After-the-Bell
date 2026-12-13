import { describe, expect, it } from 'vitest';
import { BOSSES } from '../src/data/bosses.js';
import { ENEMIES } from '../src/data/enemies.js';
import { foeFor } from '../src/data/foes.js';
import { paintLedge, paintScene, SCENES } from '../src/graphics/arenaBackdrop.js';

const themes = [...new Set([
  ...Object.values(BOSSES).map((b) => b.theme),
  ...Object.values(ENEMIES).filter((e) => e.name !== 'Nobilis').map((e) => foeFor(e).theme),
])];

describe('cenários da arena', () => {
  it('todo chefe e inimigo aponta para um cenário que existe', () => {
    for (const theme of themes) expect(SCENES[theme], theme).toBeDefined();
  });

  it('a Sentinela da Mata luta na floresta', () => {
    expect(foeFor(ENEMIES['sentinela-da-mata']).theme).toBe('forest');
  });

  it('cada cenário tem fundo próprio e plataforma onde se pisa', () => {
    const seen = new Set();
    for (const theme of Object.keys(SCENES)) {
      const { wall } = paintScene(theme);
      expect(wall.px.every((c) => c >= 0), theme).toBe(true);
      seen.add(wall.px.join());
      expect(paintLedge(theme).px.slice(69 * 2, 69 * 5).some((c) => c >= 0), theme).toBe(true);
    }
    expect(seen.size).toBe(Object.keys(SCENES).length);
  }, 60000);
});
