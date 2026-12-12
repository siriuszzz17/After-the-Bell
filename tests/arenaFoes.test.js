import { describe, expect, it } from 'vitest';
import { createArena, step } from '../src/logic/arena.js';
import { ENEMIES, innerShadow } from '../src/data/enemies.js';
import { foeFor } from '../src/data/foes.js';
import { FOE_ART } from '../src/graphics/foeArt.js';
import { BOSS_ART, paintPart } from '../src/graphics/bossArt.js';

const all = [...Object.values(ENEMIES), innerShadow('corrompido')];
const fight = (enemy, extra = {}) => createArena({ boss: foeFor(enemy), stage: 'quebrado', affinity: null, ...extra });
const slashOnce = (s) => {
  const near = { ...s, boss: { ...s.boss, x: s.hero.x + 40, y: s.hero.y - 22, rest: 99 } };
  return near.boss.hp - step(near, { attack: true }, 1 / 60).state.boss.hp;
};

describe('toda sombra luta na arena', () => {
  it('tem corpo pintado, ataques e tamanho próprios', () => {
    for (const enemy of all) {
      const foe = foeFor(enemy);
      const art = FOE_ART[foe.art] ?? BOSS_ART[foe.art];
      expect(art, enemy.name).toBeDefined();
      expect(foe.hp, enemy.name).toBeGreaterThan(0);
      expect(foe.phases[0].length, enemy.name).toBeGreaterThan(0);
      for (const part of art.parts) expect(paintPart(part).px.some((c) => c >= 0), `${foe.art} ${part.id}`).toBe(true);
    }
  });
  it('as fracas são menores que os chefes e a Amarrada quase não fere', () => {
    expect(foeFor(ENEMIES['sombra-fraca']).r).toBeLessThan(40);
    expect(foeFor(ENEMIES['sombra-treino']).dmg).toBeLessThan(foeFor(ENEMIES['sombra-fraca']).dmg);
  });
  it('Nobilis continua com o corpo de chefe', () => {
    expect(foeFor(ENEMIES['nobilis-1']).art).toBe('nobilis1');
  });
  it('sem afinidade não há técnica: só o golpe aprendido no treino', () => {
    const s = fight(ENEMIES['sombra-treino']);
    expect(s.skills).toEqual([]);
    expect(step(s, { skill: 0 }, 1 / 60).state.hero.focus).toBe(s.hero.focus);
  });
  it('a carapaça engole metade do golpe comum', () => {
    const open = slashOnce(fight(ENEMIES['sombra-densa']));
    expect(slashOnce(fight(ENEMIES['sombra-carapaca']))).toBe(Math.round(open / 2));
  });
  it('um golpe do chão alcança a sombra que flutua baixo', () => {
    const s = fight(ENEMIES['sombra-fraca']);
    expect(s.boss.low).toBeGreaterThanOrEqual(370);
  });
});
