import { describe, expect, it } from 'vitest';
import { SPOTS } from '../src/data/spellSpots.js';
import { OUTDOOR_ART } from '../src/graphics/outdoorArt.js';
import { interact } from '../src/logic/interaction.js';
import { isWalkable } from '../src/logic/map.js';
import { applySpots, openSpot, spotInReach } from '../src/logic/spellSpots.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { mapFor } from '../src/logic/world.js';
import { MAPS } from '../src/data/maps.js';
import { WILDS_ENTRY } from '../src/data/wilds.js';
import { FOREST_ENTRY } from '../src/data/forest.js';
import { createCore } from '../src/systems/CoreSystem.js';
import { reachable } from './helpers.js';

const AFFINITIES = ['sombras', 'luz', 'chamas', 'gelo', 'relampago', 'vento'];
const ENTRY = { wilds: WILDS_ENTRY, forest: FOREST_ENTRY };
const story = createStoryState();
const core = { ...createCore(), stage: 'corrompido' };
const near = (at, x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at.has(`${x + dx},${y + dy}`));
const open = (s, spot) => openSpot(s, core, spot).story;

describe('lugares que respondem à afinidade', () => {
  it('cada afinidade tem um lugar nos Campos e outro na Floresta', () => {
    for (const map of ['wilds', 'forest']) expect(SPOTS.filter((s) => s.map === map).map((s) => s.affinity).sort()).toEqual([...AFFINITIES].sort());
  });

  it.each(SPOTS.map((s) => [s.id, s]))('%s está livre, à vista de quem anda e sem fechar caminho', (_, spot) => {
    const raw = MAPS[spot.map];
    const map = applySpots(spot.map, raw, story, spot.affinity);
    const at = reachable(map, ENTRY[spot.map]);
    const before = reachable(raw, ENTRY[spot.map]);
    // tudo o que importa no mapa continua alcançável
    for (const thing of [...raw.objects.filter((o) => o.interact || o.enemy), ...raw.npcs]) {
      if (near(before, thing.x, thing.y)) expect([thing.x, thing.y, near(at, thing.x, thing.y)]).toEqual([thing.x, thing.y, true]);
    }
    for (const door of raw.doors) if (before.has(`${door.x},${door.y}`)) expect(at.has(`${door.x},${door.y}`)).toBe(true);
    for (const o of map.objects.filter((o) => o.spot === spot.id)) {
      expect(OUTDOOR_ART[o.type]).toBeTruthy();
    }
    if (spot.affinity !== 'gelo') expect([0, 1].some((dx) => near(at, spot.x + dx, spot.y))).toBe(true);
  });

  it('o rio prende a caixa numa ilha até o gelo fazer a ponte', () => {
    for (const spot of SPOTS.filter((s) => s.affinity === 'gelo')) {
      const [cx, cy] = spot.stash;
      const closed = applySpots(spot.map, MAPS[spot.map], story, spot.affinity);
      expect(near(reachable(closed, ENTRY[spot.map]), cx, cy)).toBe(false);
      const frozen = applySpots(spot.map, MAPS[spot.map], open(story, spot), spot.affinity);
      expect(near(reachable(frozen, ENTRY[spot.map]), cx, cy)).toBe(true);
      expect(isWalkable(frozen, ...spot.water[0].slice(0, 2))).toBe(true);
      expect(isWalkable(closed, ...spot.water[0].slice(0, 2))).toBe(false);
    }
  });

  it('só a afinidade certa, e de perto, abre', () => {
    const spot = SPOTS.find((s) => s.map === 'wilds' && s.affinity === 'chamas');
    const hero = { x: spot.x, y: spot.y + 2 };
    expect(spotInReach('wilds', story, 'chamas', hero)?.id).toBe(spot.id);
    expect(spotInReach('wilds', story, 'gelo', hero)).toBeNull();
    expect(spotInReach('wilds', story, 'chamas', { x: spot.x, y: spot.y + 9 })).toBeNull();
    expect(spotInReach('wilds', open(story, spot), 'chamas', hero)).toBeNull();
  });

  it('abrir rende Ícor, some do mapa e fica guardado', () => {
    const spot = SPOTS.find((s) => s.map === 'wilds' && s.affinity === 'sombras');
    const got = openSpot(story, core, spot);
    expect(got.core.rawEnergy).toBeGreaterThan(core.rawEnergy);
    expect(got.lines.length).toBeGreaterThan(0);
    expect(mapFor('wilds', got.story, spot.affinity).objects.some((o) => o.spot === spot.id)).toBe(false);
    expect(mapFor('wilds', story, spot.affinity).objects.some((o) => o.spot === spot.id)).toBe(true);
  });

  it('olhar de perto explica o que poderia abrir', () => {
    const spot = SPOTS.find((s) => s.map === 'wilds' && s.affinity === 'luz');
    const result = interact(mapFor('wilds', story, spot.affinity), { x: spot.x, y: spot.y + 1, facing: 'up' }, story);
    expect(result.lines[0].text).toContain('breu');
    expect(result.effect).toBe('trySpot');
  });
});
