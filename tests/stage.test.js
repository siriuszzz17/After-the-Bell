import { describe, expect, it } from 'vitest';
import { stagePlan } from '../src/logic/stage.js';
import { createMap, isWalkable } from '../src/logic/map.js';

const room = createMap({ floor: 'hall', wall: 'wallpaper-green', rows: ['############', ...Array(6).fill('#..........#'), '############'], objects: [{ type: 'desk', x: 4, y: 3, w: 1 }] });
const hero = { x: 3, y: 3, facing: 'down' };

describe('quem fala vem até o herói', () => {
  const plan = stagePlan(room, hero, 3);
  it('para junto dele, em tiles livres e diferentes', () => {
    expect(plan).toHaveLength(3);
    expect(new Set(plan.map((p) => `${p.x},${p.y}`)).size).toBe(3);
    for (const p of plan) {
      expect(Math.abs(p.x - hero.x) + Math.abs(p.y - hero.y)).toBeLessThanOrEqual(2);
      expect(isWalkable(room, p.x, p.y)).toBe(true);
    }
  });
  it('chega a pé: um tile por passo, sem atravessar móvel', () => {
    for (const p of plan) {
      let at = p.from;
      for (const step of p.path) {
        expect(Math.abs(step.x - at.x) + Math.abs(step.y - at.y)).toBe(1);
        expect(isWalkable(room, step.x, step.y)).toBe(true);
        at = step;
      }
      expect(at).toEqual({ x: p.x, y: p.y });
    }
  });
});
