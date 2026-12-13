import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps.js';
import { heroPose, hipHeight, spring } from '../src/logic/heroPose.js';

const find = (map, type) => MAPS[map].objects.find((o) => o.type === type);

describe('os sinos ficam junto das suas marcas', () => {
  it('no telhado, a sombra queimada está logo abaixo do sino', () => {
    const [bell, scorch] = [find('schoolroof', 'tower-bell'), find('schoolroof', 'bell-scorch')];
    expect([scorch.x, scorch.y]).toEqual([bell.x, bell.y + bell.h]);
  });
  it('nas alas, o círculo está logo abaixo do sino e toca o mesmo sino', () => {
    for (const id of ['hospital', 'metro', 'dam', 'drowned']) {
      const [bell, seal] = [find(`${id}-3`, 'tower-bell'), find(`${id}-3`, 'seal-mark')];
      expect([bell.w, bell.h], id).toEqual([2, 2]);
      expect([seal.x, seal.y, seal.w, seal.h], id).toEqual([bell.x, bell.y + 2, 2, 2]);
      expect(seal.interact, id).toBe(bell.interact);
      const rows = MAPS[`${id}-3`].rows;
      for (let y = bell.y - 1; y <= seal.y + 1; y++) for (let x = bell.x - 1; x <= bell.x + 2; x++) expect('#~', `${id} ${x},${y}`).not.toContain(rows[y][x]);
    }
  });
});

describe('o herói pisa no chão', () => {
  const base = { moving: false, air: false, vy: 0, dash: 0, attack: null, cast: 0, hurt: 0, flip: 0, land: 0, time: 0, stride: 0 };
  it('a altura do quadril é a da perna mais esticada: joelho dobrado abaixa o corpo', () => {
    expect(hipHeight({ legF: [0, 0], legB: [0, 0] })).toBeCloseTo(25.5);
    expect(hipHeight(heroPose({ ...base, land: 0.14 }))).toBeLessThan(hipHeight(heroPose(base)));
  });
  it('a mola passa um pouco do alvo e assenta nele', () => {
    let [x, v, max] = [0, 0, 0];
    for (let i = 0; i < 90; i++) { [x, v] = spring(x, v, 1, 1 / 60); max = Math.max(max, x); }
    expect(max).toBeGreaterThan(1.02);
    expect(x).toBeCloseTo(1, 2);
  });
});
