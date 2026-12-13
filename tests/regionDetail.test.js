import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps.js';
import { GENERATED } from '../src/data/dungeons.js';
import { dungeonExit } from '../src/logic/dungeonExit.js';
import { BELLS } from '../src/logic/saga.js';
import { REGION_ART } from '../src/graphics/regionArt.js';
import { regionLayers } from '../src/graphics/regionLayers.js';
import { surface } from '../src/graphics/sculpt.js';

const PLACES = [...BELLS, ...Object.keys(GENERATED)];
const THEMES = [...new Set(PLACES.map((id) => MAPS[id].theme))];
const painted = (key) => {
  const [w, h, fn] = REGION_ART[key];
  const s = surface(w, h);
  fn(s);
  return s.px;
};

describe('ambientação das áreas fundas', () => {
  it('cada tema tem chão variado, detalhes e enfeites de parede', () => {
    for (const theme of THEMES) {
      const keys = Object.keys(REGION_ART).filter((k) => k.startsWith(`rg-${theme}-`));
      const of = (kind) => keys.filter((k) => new RegExp(`-${kind}-\\d+$`).test(k));
      expect(of('floor').length, theme).toBeGreaterThanOrEqual(4);
      expect(of('decal').length, theme).toBeGreaterThanOrEqual(6);
      expect(of('wall').length, theme).toBeGreaterThanOrEqual(3);
      expect(of('big').length, theme).toBeGreaterThanOrEqual(1);
      for (const key of keys) {
        const px = painted(key);
        expect(px.some((c) => c >= 0), key).toBe(true);
        expect(new Set(px).size, `${key} é de uma cor só`).toBeGreaterThan(3);
      }
    }
  });

  it('o desenho de cada mapa sai igual sempre e só usa imagens que existem', () => {
    for (const id of PLACES) {
      const plan = regionLayers(MAPS[id]);
      expect(JSON.stringify(plan)).toBe(JSON.stringify(regionLayers(MAPS[id])));
      for (const { key } of plan.images) expect(REGION_ART[key], `${id}: ${key}`).toBeDefined();
      expect(plan.images.filter((i) => i.key.includes('-decal-')).length, id).toBeGreaterThan(20);
      // parede enfeitada onde há parede; onde é água ou vazio em volta, o que boia
      expect(plan.images.filter((i) => /-(wall|float)-/.test(i.key)).length, id).toBeGreaterThan(4);
      expect(plan.shades.length, id).toBeGreaterThan(20);
    }
  });

  it('detalhe de chão só em chão', () => {
    for (const id of PLACES) {
      const map = MAPS[id];
      for (const { key, x, y } of regionLayers(map).images.filter((i) => /-(decal|big)-/.test(i.key))) {
        const [w, h] = REGION_ART[key];
        for (let ty = y / 32; ty < (y + h) / 32; ty++) for (let tx = x / 32; tx < (x + w) / 32; tx++) expect('.,', `${id} ${tx},${ty}`).toContain(map.rows[ty][tx]);
      }
    }
  });
});

describe('sair de uma área funda', () => {
  it('das alas volta à praça, das zonas da fenda aos Campos, de fora não há atalho', () => {
    for (const id of PLACES) expect(dungeonExit(id), id).toBeTruthy();
    expect(dungeonExit('ruins-2').mapId).toBe('wilds');
    expect(dungeonExit('hospital-3').mapId).toBe('square');
    expect(dungeonExit('street')).toBeNull();
    for (const id of PLACES) {
      const { mapId, x, y } = dungeonExit(id);
      expect('#~', id).not.toContain(MAPS[mapId].rows[y][x]);
    }
  });
});
