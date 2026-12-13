import { describe, expect, it } from 'vitest';
import { square } from '../src/data/chapterMaps.js';
import { STONE_INTERACTIONS } from '../src/data/stone.js';
import { OUTDOOR_ART } from '../src/graphics/outdoorArt.js';
import { surface } from '../src/graphics/sculpt.js';
import { covers, isWalkable } from '../src/logic/map.js';
import { stoneStage } from '../src/logic/stone.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { mapFor, pendingEvent } from '../src/logic/world.js';

const base = { ...createStoryState(), riftOpened: true, plazaOpen: true };
const stoneOf = (story) => mapFor('square', story).objects.find((o) => o.id === 'bell-stone');

describe('a pedra da praça', () => {
  it('sai do chão conforme a história anda e só fica inteira quando Nobilis volta', () => {
    const steps = [{}, { towerDone: true }, { ch4Open: true }, { ch4Done: true }, { nobilisBack: true }];
    let story = base;
    steps.forEach((step, stage) => {
      story = { ...story, ...step };
      expect(stoneStage(story)).toBe(stage);
      expect(stoneOf(story).type).toBe(`stone-${stage}`);
    });
  });

  it('toma o lugar do quadro: abre o abrigo a partir do capítulo 4', () => {
    expect(square.objects.some((o) => o.interact === 'shelterBoard')).toBe(false);
    expect(STONE_INTERACTIONS.bellStone(base).effect).toBeUndefined();
    expect(STONE_INTERACTIONS.bellStone({ ...base, ch4Open: true }).effect).toBe('openShelter');
  });

  it('junta todos em volta quando termina de sair, uma vez só', () => {
    const story = { ...base, towerDone: true, ch4Open: true, ch4Done: true, nobilisBack: true, seen: ['square-arrive', 'square-awake'] };
    const event = pendingEvent(mapFor('square', story), { x: 11, y: 13 }, story);
    expect(event?.id).toBe('stone-risen');
    expect(pendingEvent(mapFor('square', story), { x: 11, y: 13 }, { ...story, seen: [...story.seen, 'stone-risen'] })?.id).not.toBe('stone-risen');
    const map = mapFor('square', story);
    for (const [x, y] of event.spots) {
      expect(isWalkable({ ...map, npcs: [] }, x, y), `${x},${y}`).toBe(true);
    }
    expect(event.spots.length).toBeGreaterThanOrEqual(event.gather.length);
  });

  it('cada estágio tem pedra e veios pintados, e sobe mais que o anterior', () => {
    const area = (key) => {
      const [w, h, paint] = OUTDOOR_ART[key];
      const s = surface(w, h);
      paint(s);
      return s.px.filter((c) => c >= 0).length;
    };
    const height = (key) => {
      const [w, h, paint] = OUTDOOR_ART[key];
      const s = surface(w, h);
      paint(s);
      return h - Math.floor(s.px.findIndex((c) => c >= 0) / w);
    };
    for (let i = 0; i < 5; i++) expect(area(`stone-veins-${i}`)).toBeGreaterThan(0);
    for (let i = 1; i < 5; i++) expect(height(`stone-${i}`)).toBeGreaterThan(height(`stone-${i - 1}`));
  });

  it('nada na praça se sobrepõe', () => {
    const solid = square.objects.filter((o) => o.solid !== false);
    const hit = [];
    for (let y = 0; y < square.height; y++) {
      for (let x = 0; x < square.width; x++) {
        const here = solid.filter((o) => covers(o, x, y));
        if (here.length > 1) hit.push(`${x},${y}: ${here.map((o) => o.type)}`);
      }
    }
    expect(hit).toEqual([]);
  });
});
