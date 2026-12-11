import { describe, expect, it } from 'vitest';
import { headOf } from '../src/scenes/aftermathFx.js';

describe('sleep wisps', () => {
  it('finds the head of anyone lying down, and nothing else', () => {
    expect(headOf({ type: 'fallen-mate-a', x: 4, y: 6, w: 2 }, 32)).toEqual({ x: 4 * 32 + 12, y: 6 * 32 + 12 });
    expect(headOf({ type: 'sofa-mom', x: 1, y: 2, w: 3 }, 32)).not.toBeNull();
    expect(headOf({ type: 'bed-nina', x: 8, y: 2, w: 2, h: 3 }, 32)).not.toBeNull();
    expect(headOf({ type: 'table', x: 1, y: 1 }, 32)).toBeNull();
  });
});
