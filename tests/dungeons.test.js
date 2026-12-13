import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps.js';
import { GENERATED, FALL_BACK } from '../src/data/dungeons.js';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { SAGA_INTERACTIONS } from '../src/data/saga.js';
import { ENEMIES } from '../src/data/enemies.js';
import { foeFor } from '../src/data/foes.js';
import { bellGate, BELLS } from '../src/logic/saga.js';
import { reachable, floorCells } from '../src/logic/dungeon.js';
import { isWalkable } from '../src/logic/map.js';
import { mapFor } from '../src/logic/world.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { REGION_ART, regionTile } from '../src/graphics/regionArt.js';
import { INDOOR_ART } from '../src/graphics/indoorArt.js';
import { OUTDOOR_ART } from '../src/graphics/outdoorArt.js';
import { RIFT_ART } from '../src/graphics/riftArt.js';
import { WILDS_ART } from '../src/graphics/wildsArt.js';
import { awakenCore } from '../src/systems/CoreSystem.js';
import { BOSS_ICOR } from '../src/logic/icor.js';

const ART = { ...INDOOR_ART, ...OUTDOOR_ART, ...RIFT_ART, ...WILDS_ART };
const story = (extra = {}) => ({ ...createStoryState(), riftOpened: true, plazaDefended: true, nobilisBack: true, seen: ['beat:claudio'], ...extra });
const core = (stage) => ({ ...awakenCore(0), stage });
const ids = Object.keys(GENERATED);

describe('masmorras e zonas da fenda', () => {
  it('são muitas e grandes', () => {
    expect(ids.length).toBeGreaterThanOrEqual(16);
    const tiles = ids.reduce((sum, id) => sum + MAPS[id].width * MAPS[id].height, 0);
    expect(tiles).toBeGreaterThan(30000);
  });

  it('todo tile e todo objeto têm pintura', () => {
    for (const id of ids) {
      const map = MAPS[id];
      map.rows.forEach((row, y) => [...row].forEach((_, x) => expect(REGION_ART[regionTile(map, x, y)], `${id} ${x},${y}`).toBeDefined()));
      // quem dorme no chão é pintado em graphics/aftermathTextures.js
      for (const o of map.objects) if (!o.monster && !o.type.startsWith('fallen-')) expect(ART[o.type], `${id}: ${o.type}`).toBeDefined();
    }
  });

  it('da entrada se chega a toda passagem, memória, sino e resgate, com os objetos no caminho', () => {
    for (const id of ids) {
      const map = MAPS[id];
      const seen = reachable(map.rows, [map.entry.x, map.entry.y], (t, x, y) => isWalkable(map, x, y));
      const near = (o) => [[0, 1], [0, -1], [1, 0], [-1, 0], [(o.w ?? 1), 0]].some(([dx, dy]) => seen.has(`${o.x + dx},${o.y + dy}`));
      for (const o of map.objects.filter((p) => p.interact || p.monster)) expect(near(o), `${id}: ${o.id ?? o.interact}`).toBe(true);
      expect(floorCells(map.rows, (t, x, y) => isWalkable(map, x, y)).every(([x, y]) => seen.has(`${x},${y}`)), id).toBe(true);
    }
  });

  it('toda passagem tem par e leva a um tile livre', () => {
    for (const map of Object.values(MAPS)) {
      for (const o of map.objects.filter((p) => p.interact === 'passage')) {
        expect(o.to, o.id).toBeDefined();
        expect(isWalkable(MAPS[o.to.mapId], o.to.x, o.to.y), o.id).toBe(true);
      }
    }
  });

  it('dos Campos se chega à fenda que leva ao Bosque de Vidro', () => {
    const wilds = MAPS.wilds;
    const gate = wilds.objects.find((o) => o.id === 'pass-wilds-glass');
    const seen = reachable(wilds.rows, [62, 31], (t, x, y) => isWalkable(wilds, x, y));
    expect(seen.has(`${gate.x},${gate.y + 1}`)).toBe(true);
  });

  it('cada ala do sino tem a sua memória, e o selo só abre com as três', () => {
    for (const id of BELLS) {
      const all = [id, `${id}-2`, `${id}-3`].flatMap((m) => MAPS[m].objects.map((o) => o.interact));
      for (const i of [0, 1, 2]) expect(all, `${id} ${i}`).toContain(`memory-${id}-${i}`);
      expect(all).toContain(`bell-${id}`);
      const bell = SAGA_INTERACTIONS[`bell-${id}`];
      expect(bell(story()).effect).toBeUndefined();
      const remembered = story({ seen: [0, 1, 2].map((i) => `memory-${id}-${i}`) });
      expect(bell(remembered).effect).toBe('bellBoss');
      const memory = SAGA_INTERACTIONS[`memory-${id}-1`](story());
      expect(memory.set.seen).toContain(`memory-${id}-1`);
    }
  });

  it('o guardião tranca a descida e, derrubado, some e paga Ícor', () => {
    for (const id of BELLS) {
      const pass = MAPS[`${id}-2`].objects.find((o) => o.id === `pass-${id}-2-next`);
      expect(INTERACTIONS.passage(story(), pass).effect).toBeUndefined();
      const down = story({ seen: [`guardiao-${id}-down`] });
      expect(INTERACTIONS.passage(down, pass).effect).toBe('passage');
      expect(mapFor(`${id}-2`, down).objects.some((o) => o.id === `guardiao-${id}`)).toBe(false);
      expect(BOSS_ICOR[`guardiao-${id}`]).toBeGreaterThan(0);
    }
  });

  it('todo guardião luta na arena com corpo próprio e fala antes', () => {
    for (const id of ['hospital', 'metro', 'dam', 'drowned', 'glass', 'ruins', 'ash', 'cathedral']) {
      const enemy = ENEMIES[`guardiao-${id}`];
      expect(enemy, id).toBeDefined();
      expect(enemy.intro.length).toBeGreaterThan(0);
      expect(foeFor(enemy).art).not.toBe('errante');
    }
    expect(ENEMIES['guardiao-cathedral'].drops).toEqual([{ item: 'coracao-supremo', chance: 1 }]);
  });

  it('gente levada e Ecos pegos somem do mapa', () => {
    const map = MAPS['hospital-2'];
    const echo = map.objects.find((o) => o.interact === 'lostEcho');
    const person = map.objects.find((o) => o.interact === 'rescue');
    const after = mapFor('hospital-2', story({ seen: [echo.id, person.id] }));
    expect(after.objects.some((o) => o.id === echo.id || o.id === person.id)).toBe(false);
  });

  it('perder lá dentro leva à praça ou aos Campos', () => {
    expect(FALL_BACK('metro-3')).toBe('square');
    expect(FALL_BACK('ash-2')).toBe('wilds');
    expect(FALL_BACK('street')).toBeNull();
  });
});

describe('a ordem dos sinos', () => {
  it('os dois primeiros: hospital e metrô; o segundo pede o mapa do Seu Tomás', () => {
    expect(bellGate(story(), core('neutro'), 'hospital')).toBeNull();
    expect(bellGate(story(), core('neutro'), 'metro')).toBeNull();
    expect(bellGate(story({ bells: ['hospital'] }), core('neutro'), 'metro')).toMatch(/mapa/i);
    expect(bellGate(story({ bells: ['hospital'], seen: ['tomas-map'] }), core('neutro'), 'metro')).toBeNull();
  });
  it('represa e bairro pedem núcleo Energizado; o último sino pede o badalo das Ruínas', () => {
    const two = story({ bells: ['hospital', 'metro'], seen: ['tomas-map'] });
    expect(bellGate(two, core('neutro'), 'dam')).toMatch(/Energizado/);
    expect(bellGate(two, core('energizado'), 'dam')).toBeNull();
    const three = { ...two, bells: ['hospital', 'metro', 'dam'] };
    expect(bellGate(three, core('energizado'), 'drowned')).toMatch(/badalo/i);
    expect(bellGate({ ...three, seen: [...three.seen, 'guardiao-ruins-down'] }, core('energizado'), 'drowned')).toBeNull();
  });
});

describe('sozinho lá dentro', () => {
  it('Zack e Emy não entram nas alas dos sinos nem nas zonas da fenda', async () => {
    const { partyFollows } = await import('../src/logic/followers.js');
    const s = story({ reunited: true, ch4Open: true, ch4Rescued: true });
    for (const id of ids) expect(partyFollows(s, id), id).toBe(false);
    expect(partyFollows(s, 'bellhall')).toBe(true);
  });
});
