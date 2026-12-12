import { describe, expect, it } from 'vitest';
import { generateCrack, riftOutline, shatter, visibleSegments } from '../src/logic/crack.js';

const options = { seed: 7, start: [360, 0], end: [300, 320] };
const crack = generateCrack(options);

describe('generateCrack', () => {
  it('is the same on every run for the same seed', () => {
    expect(generateCrack(options)).toEqual(crack);
    expect(generateCrack({ ...options, seed: 8 })).not.toEqual(crack);
  });

  it('runs from the start point to the end point', () => {
    const trunk = crack.filter((s) => s.depth === 0);
    expect(trunk[0].from).toEqual(options.start);
    expect(trunk.at(-1).to).toEqual(options.end);
  });

  it('grows every branch out of a point that already exists', () => {
    const seen = new Set([`${options.start}`]);
    for (const segment of [...crack].sort((a, b) => a.at - b.at)) {
      expect(seen).toContain(`${segment.from}`);
      seen.add(`${segment.to}`);
    }
    expect(crack.some((s) => s.depth > 0)).toBe(true);
  });

  it('keeps appearance times between 0 and 1', () => {
    expect(crack.every((s) => s.at >= 0 && s.at < s.until && s.until <= 1)).toBe(true);
  });
});

describe('visibleSegments', () => {
  it('shows nothing at 0 and everything at 1', () => {
    expect(visibleSegments(crack, 0)).toEqual([]);
    expect(visibleSegments(crack, 1).map((s) => s.to)).toEqual(crack.map((s) => s.to));
  });

  it('draws the segment at the growing tip only partway', () => {
    const [first] = crack;
    const half = visibleSegments(crack, (first.at + first.until) / 2)[0];
    expect(half.to[1]).toBeCloseTo((first.from[1] + first.to[1]) / 2);
  });
});

describe('a fenda aberta e o vidro trincado', () => {
  const trunk = crack.filter((s) => s.depth === 0);
  it('o contorno acompanha o tronco e afina nas pontas', () => {
    const shape = riftOutline(trunk, 60);
    const n = trunk.length + 1;
    expect(shape).toHaveLength(n * 2);
    const widthAt = (i) => Math.hypot(shape[i].x - shape.at(-1 - i).x, shape[i].y - shape.at(-1 - i).y);
    expect(widthAt(0)).toBeLessThan(2);
    expect(widthAt(Math.floor(n / 2))).toBeGreaterThan(60);
    expect(riftOutline(trunk, 60)).toEqual(shape);
  });
  it('o estilhaço tem raios saindo do impacto e anéis entre eles, sempre iguais', () => {
    const web = shatter({ seed: 3, center: [100, 100], radius: 80, rays: 9, rings: 3 });
    expect(web.rays).toHaveLength(9);
    expect(web.rings).toHaveLength(3);
    for (const ray of web.rays) expect(ray[0]).toEqual([100, 100]);
    expect(shatter({ seed: 3, center: [100, 100], radius: 80, rays: 9, rings: 3 })).toEqual(web);
  });
});
