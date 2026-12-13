import { describe, expect, it } from 'vitest';
import { createFrame, PALETTES } from '../src/graphics/cinemaArt.js';
import { ballIntro, ballOutro, forgeShots, paintShots, shotAt } from '../src/graphics/shots.js';
import { paintGather, paintSneak, paintSpray } from '../src/graphics/gameArt.js';
import { createGather } from '../src/logic/gather.js';
import { createSneak, createSpray } from '../src/logic/tricks.js';
import { BUSTS } from '../src/graphics/bustArt.js';
import { AFFINITIES } from '../src/systems/CoreSystem.js';

const art = (affinity) => ({ look: BUSTS.hero, affinity, sleeve: 'uniforme', calm: false });
const paint = (shots, time) => {
  const frame = createFrame();
  paintShots(frame, createFrame(), shots, time);
  return frame.data;
};
const differ = (a, b) => a.some((v, i) => Math.abs(v - b[i]) > 8);

describe('cutscenes de Ícor', () => {
  it('cada afinidade tem paleta, espada com nome e forja que se move do começo ao fim', () => {
    for (const affinity of AFFINITIES) {
      expect(PALETTES[affinity]).toHaveLength(4);
      const shots = forgeShots(art(affinity));
      expect(shots.at(-1).title).toMatch(/^Espada de /);
      let start = 0;
      for (const shot of shots) {
        expect(differ(paint(shots, start + 0.45), paint(shots, start + 1.9))).toBe(true);
        start += Number.isFinite(shot.seconds) ? shot.seconds : 0;
      }
    }
  }, 30000);

  it('a canalização tem abertura e desfecho opacos, também sem afinidade', () => {
    for (const shots of [ballIntro(art(null)), ballOutro(art(null))]) {
      expect(paint(shots, 0.5).every((v, i) => i % 4 !== 3 || v === 255)).toBe(true);
    }
  });

  it('os três minijogos pintam quadros opacos', () => {
    for (const [create, draw] of [[createGather, paintGather], [createSpray, paintSpray], [createSneak, paintSneak]]) {
      const frame = createFrame();
      draw(frame, create(), art(null));
      expect(frame.data.every((v, i) => i % 4 !== 3 || v === 255)).toBe(true);
    }
  });

  it('o relógio anda pelos planos e para no último', () => {
    const shots = [{ seconds: 1 }, { seconds: 2 }, { seconds: Infinity }];
    expect(shotAt(shots, 0.5).index).toBe(0);
    expect(shotAt(shots, 1.5)).toMatchObject({ index: 1, local: 0.5 });
    expect(shotAt(shots, 99).index).toBe(2);
  });
});
