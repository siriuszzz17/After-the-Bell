import { describe, expect, it } from 'vitest';
import { square } from '../src/data/chapterMaps.js';
import { CHATS, ROUTINES } from '../src/data/shelterLife.js';
import { isWalkable } from '../src/logic/map.js';
import { findPath } from '../src/logic/routine.js';
import { cropStage, shelterLevel } from '../src/logic/shelterGrowth.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { mapFor } from '../src/logic/world.js';

const base = { ...createStoryState(), riftOpened: true, plazaOpen: true };
const STEPS = [{}, { towerDone: true }, { ch4Open: true }, { ch4Rescued: true }, { ch4Done: true, nobilisBack: true }];
const stories = STEPS.map((_, i) => Object.assign({ ...base }, ...STEPS.slice(0, i + 1)));

describe('o abrigo cresce', () => {
  it('ganha coisas a cada passo da história', () => {
    const counts = stories.map((story, level) => {
      expect(shelterLevel(story)).toBe(level);
      return mapFor('square', story).objects.length;
    });
    for (let i = 1; i < counts.length; i++) expect(counts[i]).toBeGreaterThan(counts[i - 1]);
  });

  it('a horta cresce com os dias e volta a ser plantada', () => {
    const on = (day) => cropStage({ ...base, survival: { ...base.survival, day } }, 0);
    expect(new Set([0, 1, 2, 3, 4].map(on))).toEqual(new Set([0, 1, 2, 3]));
  });

  it('o Davi vem morar na praça', () => {
    expect(mapFor('square', stories[2]).npcs.map((n) => n.id)).toContain('davi');
    expect(mapFor('zackhouse', stories[2]).npcs.map((n) => n.id)).not.toContain('davi');
  });

  it('cada lugar de rotina é alcançável por quem vai até ele', () => {
    for (const [level, story] of stories.entries()) {
      const map = mapFor('square', story);
      const open = { ...map, npcs: [], doors: [] };
      for (const npc of map.npcs) {
        for (const spot of (ROUTINES[npc.id] ?? []).filter((s) => s.level <= level)) {
          const path = findPath((x, y) => isWalkable(open, x, y), npc, spot);
          expect(path, `nível ${level}: ${npc.id} até ${spot.x},${spot.y}`).not.toBeNull();
        }
      }
    }
  });

  it('todo morador tem o que fazer e algo a dizer', () => {
    const full = { ...stories[4], ch4Med: true, choices: { insulina: 'lia' } };
    for (const npc of mapFor('square', full).npcs) {
      expect(ROUTINES[npc.id]?.length, npc.id).toBeGreaterThan(2);
      expect(CHATS[npc.id]?.length, npc.id).toBeGreaterThan(0);
    }
  });

  it('a praça é maior que antes', () => {
    expect(square.width).toBeGreaterThanOrEqual(44);
    expect(square.height).toBeGreaterThanOrEqual(34);
  });
});

describe('o caminho de um morador', () => {
  it('contorna o que bloqueia e devolve null quando não há passagem', () => {
    const wall = (x, y) => x >= 0 && y >= 0 && x < 5 && y < 5 && !(x === 2 && y < 4);
    const path = findPath(wall, { x: 0, y: 0 }, { x: 4, y: 0 });
    expect(path.at(-1)).toEqual({ x: 4, y: 0 });
    expect(path.every((p) => wall(p.x, p.y))).toBe(true);
    expect(findPath((x, y) => wall(x, y) && x !== 2, { x: 0, y: 0 }, { x: 4, y: 0 })).toBeNull();
  });
});
