import { describe, expect, it } from 'vitest';
import { CHAPTER_INTERACTIONS, CHAPTER_TALKS, PENDULUM_AFFINITY, SQUARE_ARRIVE } from '../src/data/chapter.js';
import { INTERACTIONS, TALKS } from '../src/data/dialogues.js';
import { BUST_OF, BUSTS } from '../src/graphics/bustArt.js';
import { CHARACTERS } from '../src/graphics/TextureGenerator.js';
import { VOICES } from '../src/audio/recipes.js';
import { MAPS } from '../src/data/maps.js';
import { tryStep } from '../src/logic/interaction.js';
import { createStoryState, objectiveFor } from '../src/logic/StoryState.js';
import { awakenCore } from '../src/systems/CoreSystem.js';
import { mapFor, pendingEvent } from '../src/logic/world.js';
import { AFFINITIES } from '../src/systems/CoreSystem.js';
import { readFileSync } from 'node:fs';

const base = { ...createStoryState(), riftOpened: true, dayTwo: true, metElder: true, homeward: true };
const seen = (...ids) => ({ ...base, seen: ids });
const at = (x, y) => ({ x, y, facing: 'down' });

describe('the way home', () => {
  it('does not open the friends doors before the reunion', () => {
    const street = mapFor('street', base);
    expect(street.doors.some((d) => ['zackhouse', 'emyhouse', 'square'].includes(d.targetMap))).toBe(false);
    expect(street.events.some((e) => e.id === 'street-return')).toBe(true);
  });

  it('puts Zack and Emy waiting in the living room, and the reunion fires on entering', () => {
    const room = mapFor('livingroom', base);
    expect(room.npcs.map((n) => n.id)).toEqual(['zack', 'emy']);
    expect(pendingEvent(room, at(6, 8), base)?.id).toBe('reunion');
    const after = { ...base, reunited: true };
    expect(mapFor('livingroom', after).npcs).toEqual([]);
    expect(pendingEvent(mapFor('livingroom', after), at(6, 8), after)).toBeNull();
  });

  it('only fires the return talk until the reunion', () => {
    const earlier = ['finale', 'street-look', 'street-sentinel', 'street-cross', 'guardian'];
    const back = { ...base, seen: earlier };
    expect(pendingEvent(mapFor('street', back), at(1, 7), back)?.id).toBe('street-return');
    const done = { ...back, reunited: true };
    expect(pendingEvent(mapFor('street', done), at(1, 7), done)).toBeNull();
  });
});

describe('the chapter doors', () => {
  const reunited = { ...base, reunited: true };
  it('open the two houses after the reunion, and the square only after both visits', () => {
    const street = mapFor('street', reunited);
    const targets = street.doors.map((d) => d.targetMap);
    expect(targets).toEqual(expect.arrayContaining(['zackhouse', 'emyhouse', 'square']));
    const toSquare = street.doors.find((d) => d.targetMap === 'square');
    const step = tryStep({ ...street, doors: [toSquare] }, at(toSquare.x, toSquare.y - 1), 'down', reunited);
    expect(step.lines).toBeTruthy();
    const open = tryStep({ ...street, doors: [toSquare] }, at(toSquare.x, toSquare.y - 1), 'down', { ...reunited, plazaOpen: true });
    expect(open.door?.targetMap).toBe('square');
  });

  it('blocks the visits before the reunion with a hint, in the morning too', () => {
    const door = MAPS.street.doors.find((d) => d.targetMap === 'zackhouse');
    expect(door.requires).toEqual(['reunited']);
    expect(tryStep({ ...MAPS.street, doors: [door] }, at(door.x, door.y - 1), 'down', createStoryState()).lines).toBeTruthy();
  });
});

describe('the houses and the square', () => {
  it('meet Davi, read the notebook and then confess', () => {
    expect(pendingEvent(mapFor('zackhouse', base), at(6, 8), base)?.id).toBe('davi-meet');
    const room = mapFor('emyhouse', base);
    expect(pendingEvent(room, at(5, 7), base)?.id).toBe('nina-room');
    const afterRoom = seen('nina-room');
    expect(pendingEvent(room, at(5, 7), afterRoom)).toBeNull();
    const read = seen('nina-room', 'nina-notebook');
    expect(pendingEvent(room, at(5, 7), read)?.id).toBe('emy-confession');
  });

  it('shows only Seu Tomás in the square until the tower is done, then the whole shelter', () => {
    expect(mapFor('square', base).npcs.map((n) => n.id)).toEqual(['tomas']);
    expect(mapFor('square', { ...base, towerDone: true }).npcs.map((n) => n.id)).toEqual(['tomas', 'helena', 'orlando', 'bia']);
  });

  it('arrives in the square, then wakes it once the tower is freed', () => {
    // Nada dispara sozinho na chegada: a conversa com o Seu Tomás só começa quando o jogador fala com ele.
    expect(pendingEvent(mapFor('square', base), at(3, 1), base)).toBeNull();
    const talk = CHAPTER_INTERACTIONS.tomasTalk(base);
    expect(talk.lines).toBe(SQUARE_ARRIVE);
    expect(talk.set.seen).toContain('square-arrive');
    const done = { ...base, towerDone: true, seen: ['square-arrive'] };
    expect(pendingEvent(mapFor('square', done), at(13, 6), done)?.id).toBe('square-awake');
  });

  it('frees the pendulum for good', () => {
    const tower = (story) => mapFor('clocktower', story).objects.find((o) => o.interact === 'pendulum').type;
    expect(tower(base)).toBe('pendulum');
    expect(tower({ ...base, towerDone: true })).toBe('pendulum-free');
  });

  it('has a pendulum line for every affinity and for none', () => {
    for (const id of [...AFFINITIES, 'none']) expect(PENDULUM_AFFINITY[id], id).toBeDefined();
  });
});

describe('the writing of the chapter', () => {
  const all = new Set();
  const collect = (list) => list.forEach((line) => line.speaker && all.add(line.speaker));
  Object.values(CHAPTER_TALKS).forEach(collect);

  it('registers every chapter talk by name', () => {
    for (const name of Object.keys(CHAPTER_TALKS)) expect(TALKS[name], name).toBe(CHAPTER_TALKS[name]);
  });

  it('gives each speaker a portrait and a voice', () => {
    for (const speaker of all) {
      expect(BUST_OF[speaker], speaker).toBeDefined();
      expect(BUSTS[BUST_OF[speaker]], speaker).toBeDefined();
      expect(VOICES[speaker], speaker).toBeDefined();
    }
  });

  it('has a sprite look for every new person on the map', () => {
    for (const id of ['davi', 'tomas', 'helena', 'orlando', 'bia']) expect(CHARACTERS[id], id).toBeDefined();
    for (const map of [MAPS.zackhouse, MAPS.square]) for (const n of map.npcs) expect(CHARACTERS[n.id], n.id).toBeDefined();
  });

  it('calls only event handlers that exist', () => {
    // Os scripts importam Phaser, então só olhamos o texto deles em busca do método.
    const source = ['chapterScript', 'chapter4Script', 'finalScript', 'escapeScript', 'sagaScript'].map((f) => readFileSync(`src/scenes/${f}.js`, 'utf8')).join('\n');
    const events = ['zackhouse', 'emyhouse', 'square', 'clocktower', 'livingroom'].flatMap((id) => mapFor(id, { ...base, reunited: true }).events ?? []);
    for (const event of events.filter((e) => e.then)) expect(source, event.id).toMatch(new RegExp(`\\n  ${event.then}\\(`));
    for (const event of events.filter((e) => e.lines)) expect(TALKS[event.lines], event.id).toBeDefined();
  });

  it('makes every interaction of the chapter return lines', () => {
    for (const name of ['cat', 'zackMom', 'ninaBed', 'pendulum', 'towerBell', 'tomasTalk', 'biaTalk', 'fountain']) {
      expect(INTERACTIONS[name](base).lines.length, name).toBeGreaterThan(0);
    }
  });
});

describe('objetivo da visita à Emy', () => {
  const core = awakenCore(55);
  const base = { ...createStoryState(), riftOpened: true, dayTwo: true, metElder: true, homeward: true, reunited: true, zackVisited: true };
  it('guia até o caderno e depois à conversa dentro da casa', () => {
    expect(objectiveFor(base, 'street', core)).toBe('Visite a casa da Emy');
    expect(objectiveFor(base, 'emyhouse', core)).toBe('Procure o caderno da Vó Nina');
    expect(objectiveFor({ ...base, seen: ['nina-notebook'] }, 'emyhouse', core)).toBe('Converse com a Emy');
  });
});
