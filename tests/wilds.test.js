import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies.js';
import { MAPS } from '../src/data/maps.js';
import { createStoryState, passThrough } from '../src/logic/StoryState.js';
import { doorAt, isWalkable } from '../src/logic/map.js';
import { mapFor } from '../src/logic/world.js';
import { reachable } from './helpers.js';

const wilds = MAPS.wilds;
const spawns = wilds.objects.filter((o) => o.enemy);
const entry = MAPS.street.doors.find((d) => d.targetMap === 'wilds');
const start = { x: entry.targetX, y: entry.targetY };
const elderDoor = wilds.doors.find((d) => d.targetMap === 'elderhouse');
const story = { ...createStoryState(), riftOpened: true, dayTwo: true };

describe('the open fields', () => {
  it('is a large open map with room to explore', () => {
    expect(wilds.width).toBeGreaterThanOrEqual(60);
    expect(wilds.height).toBeGreaterThanOrEqual(40);
    expect(wilds.rows.every((row) => row.length === wilds.width)).toBe(true);
  });

  it('opens to the city only after the first night, and comes back to it', () => {
    expect(entry.requires).toContain('dayTwo');
    expect(MAPS.street.doors.filter((d) => d.targetMap === 'wilds').length).toBeGreaterThanOrEqual(3);
    const back = wilds.doors.filter((d) => d.targetMap === 'street');
    expect(back.length).toBeGreaterThanOrEqual(3);
    for (const door of back) {
      expect(isWalkable(MAPS.street, door.targetX, door.targetY)).toBe(true);
      expect(doorAt(MAPS.street, door.targetX, door.targetY)).toBeNull();
    }
  });

  it('keeps every enemy reachable, and the old man too, with all of them standing', () => {
    const tiles = reachable(wilds, start);
    expect(tiles).toContain(`${elderDoor.x},${elderDoor.y}`);
    for (const spawn of spawns) {
      const near = [[0, 1], [0, -1], [1, 0], [-1, 0], [2, 0], [-1, 0]].some(([dx, dy]) => tiles.has(`${spawn.x + dx},${spawn.y + dy}`));
      expect(near, spawn.id).toBe(true);
    }
  });

  it('places only known enemies on free ground, never on a door', () => {
    expect(spawns.length).toBeGreaterThanOrEqual(10);
    for (const spawn of spawns) {
      expect(Object.keys(ENEMIES), spawn.id).toContain(spawn.enemy);
      expect(doorAt(wilds, spawn.x, spawn.y)).toBeNull();
      expect(wilds.rows[spawn.y][spawn.x]).not.toBe('#');
    }
    expect(new Set(spawns.map((s) => s.id)).size).toBe(spawns.length);
  });

  it('gets more dangerous toward the rift, and has the hard side quest far from the path', () => {
    const tier = (x) => Math.max(...spawns.filter((s) => Math.abs(s.x - x) < 8).map((s) => ENEMIES[s.enemy].atk), 0);
    expect(tier(14)).toBeGreaterThan(tier(56));
    const elite = spawns.find((s) => s.enemy === 'sombra-ancestral');
    expect(elite.once).toBe(true);
    expect(elite.x).toBeLessThan(wilds.width / 3);
  });

  it('has no hunters yet: only shadows roam the fields', () => {
    expect(spawns.every((s) => ENEMIES[s.enemy].kind === 'shadow')).toBe(true);
  });

  it('keeps shadows rare: few of them, far apart', () => {
    const roaming = spawns.filter((s) => !s.guard && s.enemy !== 'sombra-ancestral');
    expect(roaming.length).toBeLessThanOrEqual(9);
    for (const a of spawns) for (const b of spawns) if (a !== b) expect(Math.hypot(a.x - b.x, a.y - b.y), `${a.id}/${b.id}`).toBeGreaterThanOrEqual(6);
  });

  it('hides the three Echoes of the rift behind guards, away from the trail start', () => {
    const echoes = wilds.objects.filter((o) => /^echo[123]$/.test(o.interact ?? ''));
    expect(echoes.length).toBe(3);
    for (const echo of echoes) {
      const guard = spawns.find((s) => s.guard === echo.interact);
      expect(guard, echo.interact).toBeTruthy();
      expect(Math.hypot(guard.x - echo.x, guard.y - echo.y)).toBeLessThanOrEqual(4);
      expect(echo.x).toBeLessThan(wilds.width - 12);
    }
  });

  it('lets the player step toward every sign', () => {
    const tiles = reachable(wilds, start);
    for (const sign of wilds.objects.filter((o) => o.interact)) {
      const touch = [...tiles].some((key) => {
        const [x, y] = key.split(',').map(Number);
        return [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => {
          const [nx, ny] = [x + dx, y + dy];
          return nx >= sign.x && nx < sign.x + (sign.w ?? 1) && ny >= sign.y && ny < sign.y + (sign.h ?? 1);
        });
      });
      expect(touch, sign.interact).toBe(true);
    }
  });
});

describe('the early fields', () => {
  it('are free of shadows until the farm opens', () => {
    const early = mapFor('wilds', { ...story, metElder: true });
    expect(early.objects.some((o) => o.enemy)).toBe(false);
    expect(early.objects.filter((o) => o.type === 'echo-stone').length).toBe(3);
    const late = mapFor('wilds', { ...story, farmOpen: true });
    expect(late.objects.filter((o) => o.enemy).length).toBe(spawns.length);
  });
});

describe('defeated enemies', () => {
  const open = { ...story, farmOpen: true };
  it('disappear from the map, and come back after leaving the city again', () => {
    const first = spawns[0];
    const down = { ...open, defeated: [first.id] };
    expect(mapFor('wilds', down).objects.some((o) => o.id === first.id)).toBe(false);
    expect(mapFor('wilds', open).objects.some((o) => o.id === first.id)).toBe(true);
    const out = passThrough(down, 'street', entry);
    expect(out.defeated).toEqual([]);
    expect(passThrough(down, 'elderhouse', { targetMap: 'wilds' }).defeated).toEqual([first.id]);
  });

  it('never bring the ancestral shadow back once it fell', () => {
    const elite = spawns.find((s) => s.enemy === 'sombra-ancestral');
    const fallen = { ...story, farmOpen: true, seen: [`${elite.id}-down`] };
    expect(mapFor('wilds', fallen).objects.some((o) => o.id === elite.id)).toBe(false);
    expect(mapFor('wilds', passThrough(fallen, 'street', entry)).objects.some((o) => o.id === elite.id)).toBe(false);
  });
});

describe('the old man house', () => {
  it('has the old man waiting and a way out', () => {
    const house = MAPS.elderhouse;
    expect(house.npcs.map((n) => n.interact)).toEqual(['elder']);
    expect(house.doors[0].targetMap).toBe('wilds');
    const door = house.doors[0];
    expect(isWalkable(wilds, door.targetX, door.targetY)).toBe(true);
    expect(wilds.doors.some((d) => d.targetMap === 'elderhouse' && d.targetX === 4)).toBe(true);
  });
});

describe('the city on the second day', () => {
  const rift = { ...createStoryState(), riftOpened: true, seen: ['finale'] };

  it('keeps the west exit shut until the second day', () => {
    expect(mapFor('street', rift).doors.some((d) => d.targetMap === 'wilds')).toBe(false);
    expect(mapFor('street', { ...rift, dayTwo: true }).doors.filter((d) => d.targetMap === 'wilds').length).toBe(3);
  });

  it('leaves the friends at home, and the living room without the night camp', () => {
    const living = mapFor('livingroom', { ...rift, dayTwo: true, carriedMom: true, night: false });
    expect(living.npcs).toEqual([]);
    expect(living.objects.some((o) => o.type.startsWith('sleeping-bag'))).toBe(false);
  });
});
