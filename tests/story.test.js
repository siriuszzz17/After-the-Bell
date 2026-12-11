import { describe, expect, it } from 'vitest';
import { createStoryState, objectiveFor } from '../src/logic/StoryState.js';
import { interact, targetOf, tryStep } from '../src/logic/interaction.js';
import { createMap } from '../src/logic/map.js';

const map = createMap({
  rows: ['#####', '#...#', '#...#', '#####'],
  objects: [
    { type: 'wardrobe', x: 1, y: 1, interact: 'wardrobe' },
    { type: 'table', x: 3, y: 1, interact: 'table' },
  ],
  npcs: [{ id: 'mom', x: 2, y: 1, interact: 'mom' }],
  doors: [
    { x: 2, y: 3, targetMap: 'x', targetX: 1, targetY: 1, facingDirection: 'down', requires: ['isDressed'] },
  ],
});

const facing = (x, y, direction) => ({ x, y, facing: direction });
const fresh = createStoryState();
const dressed = { ...fresh, isDressed: true };
const talked = { ...dressed, talkedToMom: true };
const fed = { ...talked, hasAteBreakfast: true };

describe('targetOf', () => {
  it('finds what the player is facing', () => {
    expect(targetOf(map, facing(1, 2, 'up'))?.interact).toBe('wardrobe');
    expect(targetOf(map, facing(2, 2, 'up'))?.interact).toBe('mom');
    expect(targetOf(map, facing(1, 2, 'left'))).toBeNull();
  });
});

describe('interact', () => {
  it('does nothing when facing nothing', () => {
    expect(interact(map, facing(1, 2, 'left'), fresh)).toBeNull();
  });

  it('dresses the player at the wardrobe, once', () => {
    const first = interact(map, facing(1, 2, 'up'), fresh);
    expect(first.story.isDressed).toBe(true);
    const again = interact(map, facing(1, 2, 'up'), first.story);
    expect(again.story).toEqual(first.story);
    expect(again.lines).not.toEqual(first.lines);
  });

  it('records the talk with mom', () => {
    expect(interact(map, facing(2, 2, 'up'), dressed).story.talkedToMom).toBe(true);
  });

  it('keeps breakfast for after saying good morning', () => {
    const early = interact(map, facing(3, 2, 'up'), dressed);
    expect(early.story.hasAteBreakfast).toBe(false);
    expect(early.lines.length).toBeGreaterThan(0);
    expect(interact(map, facing(3, 2, 'up'), talked).story.hasAteBreakfast).toBe(true);
  });

  it('never mutates the story it receives', () => {
    interact(map, facing(1, 2, 'up'), fresh);
    expect(fresh.isDressed).toBe(false);
  });
});

describe('tryStep', () => {
  it('stops at a locked door, turns to it and gives a hint', () => {
    const result = tryStep(map, facing(2, 2, 'left'), 'down', fresh);
    expect(result.player).toEqual(facing(2, 2, 'down'));
    expect(result.moved).toBe(false);
    expect(result.door).toBeNull();
    expect(result.lines.length).toBeGreaterThan(0);
  });

  it('walks into the door once the requirement is met', () => {
    const result = tryStep(map, facing(2, 2, 'down'), 'down', dressed);
    expect(result.moved).toBe(true);
    expect(result.door.targetMap).toBe('x');
    expect(result.lines).toBeNull();
  });

  it('is a plain move elsewhere', () => {
    const result = tryStep(map, facing(2, 2, 'down'), 'left', fresh);
    expect(result).toMatchObject({ moved: true, door: null, lines: null });
  });
});

describe('objectiveFor', () => {
  it('follows the morning in order', () => {
    const objectives = [fresh, dressed, talked, fed].map((story) => objectiveFor(story, 'kitchen'));
    expect(new Set(objectives).size).toBe(4);
    expect(objectives.every(Boolean)).toBe(true);
  });

  it('changes with the place once the player is on the way to school', () => {
    const objectives = ['kitchen', 'street', 'hall', 'classroom'].map((id) => objectiveFor(fed, id));
    expect(new Set(objectives).size).toBe(4);
  });

  it('is empty once seated', () => {
    expect(objectiveFor({ ...fed, isSeated: true }, 'classroom')).toBe('');
  });
});

describe('the window desk', () => {
  const room = createMap({
    rows: ['...'],
    objects: [
      { type: 'school-desk', x: 0, y: 0, interact: 'windowDesk' },
      { type: 'school-desk', x: 2, y: 0, interact: 'otherDesk' },
    ],
  });

  it('seats the player', () => {
    const result = interact(room, facing(1, 0, 'left'), fed);
    expect(result.effect).toBe('sit');
    expect(result.story.isSeated).toBe(true);
  });

  it('is the only desk that does', () => {
    const result = interact(room, facing(1, 0, 'right'), fed);
    expect(result.effect).toBeUndefined();
    expect(result.story.isSeated).toBe(false);
  });
});
