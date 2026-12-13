import { describe, expect, it } from 'vitest';
import { carve, floorCells, reachable, freeSpots } from '../src/logic/dungeon.js';

const WALK = (t) => t !== '#' && t !== '~';

describe('gerador de masmorras', () => {
  it('sai igual com a mesma semente e diferente com outra', () => {
    const a = carve({ width: 48, height: 36, seed: 7, rooms: 9 });
    expect(carve({ width: 48, height: 36, seed: 7, rooms: 9 }).rows).toEqual(a.rows);
    expect(carve({ width: 48, height: 36, seed: 8, rooms: 9 }).rows).not.toEqual(a.rows);
  });

  it('tem o tamanho pedido, borda fechada e as salas pedidas', () => {
    const { rows, rooms } = carve({ width: 50, height: 40, seed: 3, rooms: 10 });
    expect(rows).toHaveLength(40);
    expect(rows.every((r) => r.length === 50)).toBe(true);
    expect(rows[0]).toBe('#'.repeat(50));
    expect(rows[39]).toBe('#'.repeat(50));
    expect(rooms.length).toBeGreaterThanOrEqual(8);
  });

  it('todo chão se alcança a partir da primeira sala, mesmo com poças', () => {
    for (const seed of [1, 2, 3, 4, 5, 11, 42]) {
      const { rows, rooms } = carve({ width: 56, height: 40, seed, rooms: 11, pools: 4 });
      const start = rooms[0];
      const seen = reachable(rows, [start.cx, start.cy], WALK);
      expect(floorCells(rows, WALK).every(([x, y]) => seen.has(`${x},${y}`)), `semente ${seed}`).toBe(true);
    }
  });

  it('a primeira sala fica de um lado e a última do outro', () => {
    const { rooms } = carve({ width: 60, height: 30, seed: 5, rooms: 9, axis: 'x' });
    expect(rooms[0].cx).toBeLessThan(rooms[rooms.length - 1].cx);
  });

  it('acha lugares livres que não cortam o caminho', () => {
    const { rows, rooms } = carve({ width: 48, height: 36, seed: 9, rooms: 8 });
    const spots = freeSpots(rows, 12, 9, [[rooms[0].cx, rooms[0].cy]]);
    expect(spots).toHaveLength(12);
    const blocked = new Set(spots.map(([x, y]) => `${x},${y}`));
    const seen = reachable(rows, [rooms[0].cx, rooms[0].cy], (t, x, y) => WALK(t) && !blocked.has(`${x},${y}`));
    const open = floorCells(rows, WALK).filter(([x, y]) => !blocked.has(`${x},${y}`));
    expect(open.every(([x, y]) => seen.has(`${x},${y}`))).toBe(true);
  });
});
