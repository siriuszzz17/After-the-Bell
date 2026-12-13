import { describe, expect, it } from 'vitest';
import { REGIONS, SAGA_INTERACTIONS } from '../src/data/saga.js';
import { MAPS } from '../src/data/maps.js';
import { partyFollows } from '../src/logic/followers.js';
import { BELLS } from '../src/logic/saga.js';
import { INDOOR_ART } from '../src/graphics/indoorArt.js';
import { OUTDOOR_ART } from '../src/graphics/outdoorArt.js';
import { RIFT_ART } from '../src/graphics/riftArt.js';
import { REGION_ART, regionTile } from '../src/graphics/regionArt.js';
import { createStoryState } from '../src/logic/StoryState.js';

const ART = { ...INDOOR_ART, ...OUTDOOR_ART, ...RIFT_ART };

describe('regiões dos sinos', () => {
  it('cada uma tem a própria planta', () => {
    expect(new Set(BELLS.map((id) => MAPS[id].rows.join('\n'))).size).toBe(BELLS.length);
  });

  it('todo tile é desenhado: nada bloqueia sem aparecer', () => {
    for (const id of BELLS) {
      const map = MAPS[id];
      map.rows.forEach((row, y) => [...row].forEach((_, x) => {
        expect(REGION_ART[regionTile(map, x, y)], `${id} ${x},${y}`).toBeDefined();
      }));
    }
  });

  it('todo objeto tem pintura', () => {
    for (const id of BELLS) {
      for (const o of MAPS[id].objects) if (!o.monster) expect(ART[o.type], `${id}: ${o.type}`).toBeDefined();
    }
  });

  it('o herói vai sozinho: ninguém segue nem fala lá dentro', () => {
    const story = { ...createStoryState(), reunited: true, farmOpen: true, ch4Rescued: true, ch4Open: true, nobilisBack: true };
    const lines = BELLS.flatMap((id) => [
      ...REGIONS[id].arrive,
      ...REGIONS[id].restored,
      ...[0, 1, 2].flatMap((i) => SAGA_INTERACTIONS[`memory-${id}-${i}`](story).lines),
    ]);
    expect(lines.filter((l) => l.speaker === 'Zack' || l.speaker === 'Emy')).toEqual([]);
    for (const id of BELLS) expect(partyFollows(story, id), id).toBe(false);
    expect(partyFollows(story, 'bellhall')).toBe(true);
    expect(partyFollows(story, 'square')).toBe(true);
  });
});
