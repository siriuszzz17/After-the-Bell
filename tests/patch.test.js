import { describe, expect, it } from 'vitest';
import { BUSTS } from '../src/graphics/bustArt.js';
import { drawBust, drawSprite } from '../src/graphics/charArt.js';
import { heroParts } from '../src/graphics/heroArt.js';

const PLATE = '#9c352c';
const has = (g) => g.cells.includes(PLATE);
const pure = { pure: true, patch: true, hair: '#ecebf4', shirt: '#262032', trim: '#8a1f2c', pants: '#17131f', shoes: '#0e0b14', skin: '#f1cfc0' };

describe('eyepatch of the awakened hero', () => {
  it('covers one eye in every view that shows it', () => {
    expect(has(drawSprite(pure, 'down', 0))).toBe(true);
    expect(has(drawSprite(pure, 'right', 0))).toBe(true); // o lado coberto
    expect(has(drawSprite(pure, 'left', 0))).toBe(false); // o lado do olho vermelho
    expect(has(drawSprite(pure, 'up', 0))).toBe(false);
  });

  it('stays on the dialogue bust with any face', () => {
    for (const face of ['neutro', 'dor', 'raiva']) expect(has(drawBust(BUSTS['hero-pure'], face))).toBe(true);
    expect(has(drawBust(BUSTS.hero))).toBe(false);
  });

  it('is on the arena head only after awakening', () => {
    const paint = (isPure) => {
      const { head } = heroParts(isPure);
      const s = { w: head.w * 2, h: head.h * 2, k: 2, px: new Int32Array(head.w * head.h * 4).fill(-1) };
      head.paint(s);
      return s.px.includes(0x9c352c);
    };
    expect(paint(true)).toBe(true);
    expect(paint(false)).toBe(false);
  });
});
