import { describe, expect, it } from 'vitest';
import { CHAPTER_TALKS } from '../src/data/chapter.js';
import { INTERACTIONS, TALKS } from '../src/data/dialogues.js';
import { MAPS } from '../src/data/maps.js';
import { targetOf } from '../src/logic/interaction.js';
import { arcOf, shouldAutosave } from '../src/logic/arcs.js';
import { objectiveFor, createStoryState } from '../src/logic/StoryState.js';
import { mapFor, pendingEvent } from '../src/logic/world.js';
import { restore, snapshot } from '../src/logic/saveGame.js';
import { createCore } from '../src/systems/CoreSystem.js';

const QUESTS_DONE = { kills: { 'sombra-fraca': 99, 'sombra-densa': 99, 'sombra-ancestral': 1 }, seen: ['recado-orlando', 'recado-bia', 'recado-helena'] };
const farm = { ...createStoryState(), riftOpened: true, dayTwo: true, metElder: true, homeward: true, reunited: true, plazaOpen: true, towerDone: true, farmOpen: true };
const at = (x, y) => ({ x, y, facing: 'down' });
const neutral = { ...createCore(), stage: 'neutro' };

describe('chapter 3: the roof', () => {
  it('calls the hero in the square once the farm is open, and only once', () => {
    const square = mapFor('square', farm);
    expect(pendingEvent(square, at(14, 7), { ...farm, seen: ['square-arrive', 'square-awake'] })?.id).toBe('school-call');
    const open = { ...farm, schoolOpen: true, seen: ['square-arrive', 'square-awake', 'school-call'] };
    expect(pendingEvent(mapFor('square', open), at(14, 7), open)).toBeNull();
  });

  it('turns the school door into the way to the roof only after the call', () => {
    const before = mapFor('street', farm).doors.map((d) => d.targetMap);
    expect(before).not.toContain('schoolroof');
    const open = { ...farm, schoolOpen: true };
    const doors = mapFor('street', open).doors.filter((d) => d.targetMap === 'schoolroof');
    expect(doors).toHaveLength(2);
    expect(mapFor('street', open).doors.some((d) => d.targetMap === 'hall')).toBe(false);
  });

  it('puts the crystal on the roof until it is taken', () => {
    const open = { ...farm, schoolOpen: true };
    expect(mapFor('schoolroof', open).objects.some((o) => o.type === 'crystal-cyan')).toBe(true);
    const taken = { ...open, roofDone: true };
    expect(mapFor('schoolroof', taken).objects.some((o) => o.type === 'crystal-cyan')).toBe(false);
    expect(mapFor('schoolroof', taken).npcs).toEqual([]);
  });

  it('starts the defense when the hero is back in the square with the crystal', () => {
    const back = { ...farm, schoolOpen: true, roofDone: true, seen: ['square-arrive', 'square-awake', 'school-call'] };
    expect(pendingEvent(mapFor('square', back), at(14, 7), back)?.id).toBe('square-defend');
    const won = { ...back, plazaDefended: true };
    expect(pendingEvent(mapFor('square', won), at(14, 7), won)?.id).toBe('ch4-call');
  });

  it('has every line and interaction the chapter calls by name', () => {
    for (const key of ['SCHOOL_CALL', 'ROOF_ARRIVE', 'DEFEND_START']) expect(TALKS[key]?.length).toBeGreaterThan(0);
    expect(Object.keys(CHAPTER_TALKS)).toEqual(expect.arrayContaining(['SCHOOL_CALL', 'ROOF_ARRIVE', 'DEFEND_START']));
    for (const key of ['roofCrystal', 'roofBell', 'roofScorch', 'roofVent', 'zackRoof', 'emyRoof']) expect(INTERACTIONS[key]).toBeTypeOf('function');
    expect(INTERACTIONS.roofCrystal(farm).effect).toBe('takeCrystal');
    expect(MAPS.schoolroof.doors.every((d) => d.targetMap === 'street')).toBe(true);
  });

  it('guides the player through the chapter', () => {
    expect(objectiveFor(farm, 'street', neutral)).toMatch(/praça/i);
    expect(objectiveFor({ ...farm, schoolOpen: true }, 'street', neutral)).toMatch(/telhado/);
    expect(objectiveFor({ ...farm, schoolOpen: true, roofDone: true }, 'square', neutral)).toMatch(/Defenda/);
    expect(objectiveFor({ ...farm, schoolOpen: true, roofDone: true, plazaDefended: true, ch4Done: true, momWoke: true, nobilisBack: true, ...QUESTS_DONE }, 'wilds', neutral)).toMatch(/Ícor/);
  });

  it('adds arcs that autosave, and old saves load without the new fields', () => {
    expect(arcOf({ ...farm, schoolOpen: true }, neutral).id).toBe('escola');
    expect(arcOf({ ...farm, schoolOpen: true, roofDone: true }, neutral).id).toBe('telhado');
    expect(arcOf({ ...farm, schoolOpen: true, roofDone: true, plazaDefended: true }, neutral).id).toBe('defesa');
    expect(shouldAutosave('farm', { ...farm, schoolOpen: true }, neutral)).toBe(true);
    const old = snapshot({ story: farm, core: neutral, where: { mapId: 'square', x: 14, y: 7, facing: 'down' } });
    delete old.story.schoolOpen;
    expect(restore(old).story.schoolOpen).toBe(false);
  });
});

describe('o cristal do telhado', () => {
  it('pode ser examinado de frente, mesmo sobre a marca queimada do sino', () => {
    const roof = MAPS.schoolroof;
    const target = targetOf(roof, { x: 6, y: 6, facing: 'up' });
    expect(target?.interact).toBe('roofCrystal');
  });
});
