import { describe, expect, it } from 'vitest';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { MAPS } from '../src/data/maps.js';
import { AFTER_RIFT_SPOT } from '../src/data/aftermath.js';
import { completeEvent, createStoryState, objectiveFor, openRift, passThrough } from '../src/logic/StoryState.js';
import { covers, doorAt, isWalkable } from '../src/logic/map.js';
import { DIRECTIONS } from '../src/logic/player.js';
import { mapFor, pendingEvent } from '../src/logic/world.js';

const morning = { ...createStoryState(), isDressed: true, talkedToMom: true, hasAteBreakfast: true, isSeated: true };
const rift = openRift(morning);
const regrouped = completeEvent(rift, 'regroup');
const allSeen = ['ambush-1', 'ambush-2', 'ambush-3', 'boss'].reduce(completeEvent, regrouped);
const awake = { ...allSeen, coreAwakened: true };

const reach = (map, from, goal) => {
  const seen = new Set([`${from.x},${from.y}`]);
  const queue = [from];
  while (queue.length) {
    const { x, y } = queue.shift();
    if (goal(x, y)) return true;
    for (const { dx, dy } of Object.values(DIRECTIONS)) {
      const next = { x: x + dx, y: y + dy };
      const key = `${next.x},${next.y}`;
      if (seen.has(key) || !isWalkable(map, next.x, next.y)) continue;
      seen.add(key);
      queue.push(next);
    }
  }
  return false;
};
const arrival = MAPS.classroom.doors[0];
const hallEntry = { x: arrival.targetX, y: arrival.targetY };
const exits = (map) => map.doors.filter((d) => d.targetMap === 'street');
const toExit = (map) => reach(map, hallEntry, (x, y) => exits(map).some((d) => d.x === x && d.y === y));

describe('story after the rift', () => {
  it('starts with the world untouched', () => {
    expect(createStoryState()).toMatchObject({ riftOpened: false, coreAwakened: false, escapedSchool: false, seen: [] });
    expect(mapFor('classroom', morning)).toBe(MAPS.classroom);
  });

  it('opens the rift and stands the player up', () => {
    expect(rift).toMatchObject({ riftOpened: true, isSeated: false });
  });

  it('records each event once without mutating', () => {
    const twice = completeEvent(completeEvent(rift, 'regroup'), 'regroup');
    expect(twice.seen).toEqual(['regroup']);
    expect(rift.seen).toEqual([]);
  });

  it('marks the escape only when leaving the school with an awakened core', () => {
    const door = exits(MAPS.hall)[0];
    expect(passThrough(awake, 'hall', door).escapedSchool).toBe(true);
    expect(passThrough(allSeen, 'hall', door).escapedSchool).toBe(false);
    expect(passThrough(awake, 'classroom', MAPS.classroom.doors[0]).escapedSchool).toBe(false);
  });

  it('gives a new goal at each point of the escape', () => {
    expect(objectiveFor(rift, 'classroom')).toBe('');
    const goals = [
      objectiveFor(regrouped, 'classroom'),
      objectiveFor(regrouped, 'hall'),
      objectiveFor(awake, 'hall'),
    ];
    expect(new Set(goals).size).toBe(3);
    expect(goals.every(Boolean)).toBe(true);
    expect(objectiveFor({ ...awake, escapedSchool: true }, 'street')).toBe('');
  });
});

describe('the classroom after the rift', () => {
  const room = mapFor('classroom', rift);

  it('leaves only Zack and Emy standing, with others on the floor', () => {
    expect(room.npcs.map((n) => n.id).sort()).toEqual(['emy', 'zack']);
    expect(room.objects.some((o) => o.type.startsWith('mate-'))).toBe(false);
    expect(room.objects.filter((o) => o.type.startsWith('fallen-')).length).toBeGreaterThanOrEqual(4);
  });

  it('no longer lets the player sit down again', () => {
    for (const thing of room.objects.filter((o) => o.interact)) {
      expect(thing.interact).toBe('fallen');
      expect(Object.keys(INTERACTIONS)).toContain('fallen');
    }
  });

  it('starts the regroup talk by itself, once', () => {
    expect(pendingEvent(room, AFTER_RIFT_SPOT, rift)?.type).toBe('regroup');
    expect(pendingEvent(mapFor('classroom', regrouped), AFTER_RIFT_SPOT, regrouped)).toBeNull();
    expect(mapFor('classroom', regrouped).npcs).toEqual([]);
  });

  it('keeps a way from the window to the door', () => {
    expect(isWalkable(room, AFTER_RIFT_SPOT.x, AFTER_RIFT_SPOT.y)).toBe(true);
    const door = room.doors[0];
    expect(reach(mapFor('classroom', regrouped), AFTER_RIFT_SPOT, (x, y) => x === door.x && y === door.y)).toBe(true);
  });
});

describe('the escape through the hall', () => {
  it('has no monsters until they show up', () => {
    expect(mapFor('hall', regrouped).objects.filter((o) => o.monster)).toEqual([]);
  });

  it('springs three ambushes and then the big one on the way to the exit', () => {
    let story = regrouped;
    const order = [];
    for (let x = hallEntry.x; x >= 5; x--) {
      const event = pendingEvent(mapFor('hall', story), { x, y: 4 }, story);
      if (!event) continue;
      order.push(event.id);
      story = completeEvent(story, event.id);
      const monster = mapFor('hall', story).objects.find((o) => o.monster === event.id);
      // surge à frente, nunca em cima do grupo
      expect(monster.x).toBeLessThan(x - 1);
    }
    expect(order).toEqual(['ambush-1', 'ambush-2', 'ambush-3', 'boss']);
  });

  it('lets the player advance past the small ones', () => {
    const story = ['ambush-1', 'ambush-2', 'ambush-3'].reduce(completeEvent, regrouped);
    expect(toExit(mapFor('hall', story))).toBe(true);
  });

  it('is sealed by the big one until the core awakens', () => {
    expect(toExit(mapFor('hall', allSeen))).toBe(false);
    expect(toExit(mapFor('hall', awake))).toBe(true);
  });

  it('cannot reach the exit without crossing the big one trigger', () => {
    const map = mapFor('hall', regrouped);
    const boss = map.events.find((e) => e.id === 'boss');
    const walled = { ...map, objects: [...map.objects, { ...boss.area }] };
    expect(toExit(walled)).toBe(false);
    expect(covers(boss.area, hallEntry.x, hallEntry.y)).toBe(false);
    expect(doorAt(map, hallEntry.x, hallEntry.y)).toBeNull();
  });
});

describe('the street after the rift', () => {
  it('shuts the school and keeps only the way home, and the group talks on arrival once', () => {
    const escaped = { ...awake, escapedSchool: true };
    const street = mapFor('street', escaped);
    expect(street.doors.map((d) => d.targetMap)).toEqual(['kitchen']);
    expect(pendingEvent(street, { x: 34, y: 6 }, escaped)).toMatchObject({ id: 'finale', type: 'chat' });
    expect(pendingEvent(street, { x: 34, y: 6 }, completeEvent(escaped, 'finale'))?.id).not.toBe('finale');
  });
});
