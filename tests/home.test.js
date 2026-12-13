import { describe, expect, it } from 'vitest';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { MAPS } from '../src/data/maps.js';
import { completeEvent, createStoryState, objectiveFor } from '../src/logic/StoryState.js';
import { interact, targetOf } from '../src/logic/interaction.js';
import { mapFor, pendingEvent } from '../src/logic/world.js';
import { reachable } from './helpers.js';

const school = ['regroup', 'ambush-1', 'ambush-2', 'ambush-3', 'boss'];
const escaped = {
  ...createStoryState(),
  isDressed: true, talkedToMom: true, hasAteBreakfast: true,
  riftOpened: true, coreAwakened: true, escapedSchool: true, seen: school,
};
const walkedHome = { ...escaped, seen: [...school, 'finale', 'street-look', 'street-sentinel', 'street-cross', 'guardian', 'guardian-down'] };
const inKitchen = { ...walkedHome, seen: [...walkedHome.seen, 'home-arrive'] };
const found = { ...inKitchen, foundMom: true };
const carried = { ...found, carriedMom: true };
const settled = { ...carried, seen: [...carried.seen, 'settle'] };
const night = { ...settled, night: true };
const talked = { ...night, talkedZack: true, talkedEmy: true };

const facing = (x, y, direction) => ({ x, y, facing: direction });
const arrival = MAPS.hall.doors.find((d) => d.targetMap === 'street');
const start = { x: arrival.targetX, y: arrival.targetY };

describe('the walk home', () => {
  it('has the group talk, a sentinel and the guardian along the way, in order', () => {
    let story = escaped;
    const order = [];
    for (let x = start.x; x >= 5; x--) {
      const event = pendingEvent(mapFor('street', story), { x, y: 8 }, story);
      if (!event) continue;
      order.push(event.id);
      story = completeEvent(story, event.id);
      const monster = mapFor('street', story).objects.find((o) => o.monster === event.id);
      if (monster) expect(monster.x).toBeLessThan(x - 1);
    }
    expect(order).toEqual(['finale', 'street-look', 'street-sentinel', 'street-cross', 'guardian']);
  });

  it('is sealed at the front door by the guardian until it falls', () => {
    const home = MAPS.street.doors.find((d) => d.targetMap === 'kitchen');
    const goal = `${home.x},${home.y}`;
    const guarded = { ...escaped, seen: [...escaped.seen, 'finale', 'guardian'] };
    expect(reachable(mapFor('street', guarded), start)).not.toContain(goal);
    expect(reachable(mapFor('street', walkedHome), start)).toContain(goal);
  });

  it('keeps the way from the school to the guardian free of the small ones', () => {
    const sentinel = { ...escaped, seen: [...escaped.seen, 'street-sentinel'] };
    const tiles = reachable(mapFor('street', sentinel), start);
    expect(tiles).toContain('13,8');
    expect(tiles).toContain('5,6');
  });

  it('keeps people lying on the street as scenery to look at', () => {
    const lying = mapFor('street', escaped).objects.filter((o) => o.type.startsWith('fallen-'));
    expect(lying.length).toBeGreaterThanOrEqual(3);
  });
});

describe('the house after the rift', () => {
  it('finds the mother on the floor, and the scene starts by itself', () => {
    const kitchen = mapFor('kitchen', walkedHome);
    expect(kitchen.npcs).toEqual([]);
    expect(kitchen.objects.some((o) => o.type === 'fallen-mom')).toBe(true);
    expect(pendingEvent(kitchen, { x: 7, y: 9 }, walkedHome)?.id).toBe('home-arrive');
    expect(pendingEvent(mapFor('kitchen', inKitchen), { x: 7, y: 9 }, inKitchen)).toBeNull();
  });

  it('asks for help first and carries the mother only afterwards', () => {
    const kitchen = mapFor('kitchen', inKitchen);
    const mom = kitchen.objects.find((o) => o.type === 'fallen-mom');
    const first = interact(kitchen, facing(mom.x, mom.y + 1, 'up'), inKitchen);
    expect(first.effect).toBeUndefined();
    expect(first.story).toMatchObject({ foundMom: true, carriedMom: false });
    const second = interact(kitchen, facing(mom.x, mom.y + 1, 'up'), first.story);
    expect(second.effect).toBe('carry');
    expect(second.story.carriedMom).toBe(true);
  });

  it('moves the mother to the sofa once carried', () => {
    expect(mapFor('kitchen', carried).objects.some((o) => o.type === 'fallen-mom')).toBe(false);
    expect(mapFor('livingroom', found).objects.some((o) => o.type === 'sofa-mom')).toBe(false);
    expect(mapFor('livingroom', carried).objects.some((o) => o.type === 'sofa-mom')).toBe(true);
  });

  it('connects the kitchen and the living room both ways', () => {
    const toLiving = MAPS.kitchen.doors.find((d) => d.targetMap === 'livingroom');
    const back = MAPS.livingroom.doors.find((d) => d.targetMap === 'kitchen');
    expect(toLiving).toBeDefined();
    expect(back).toBeDefined();
  });

  it('reaches the living room from the kitchen with the mother lying there', () => {
    const kitchen = mapFor('kitchen', found);
    const door = kitchen.doors.find((d) => d.targetMap === 'livingroom');
    expect(reachable(kitchen, { x: 7, y: 9 })).toContain(`${door.x},${door.y}`);
  });
});

describe('the evening and the night', () => {
  it('settles the mother and then lets the night fall, once', () => {
    expect(pendingEvent(mapFor('livingroom', carried), { x: 3, y: 3 }, carried)?.type).toBe('settle');
    expect(pendingEvent(mapFor('livingroom', settled), { x: 3, y: 3 }, settled)).toBeNull();
    expect(pendingEvent(mapFor('livingroom', found), { x: 3, y: 3 }, found)).toBeNull();
  });

  it('has the friends waiting in the living room at night, and the sleeping bags', () => {
    const room = mapFor('livingroom', night);
    expect(room.npcs.map((n) => n.id).sort()).toEqual(['emy', 'zack']);
    expect(room.objects.filter((o) => o.type.startsWith('sleeping-bag')).length).toBe(3);
    expect(pendingEvent(room, { x: 6, y: 8 }, night)?.id).toBe('night-start');
    expect(mapFor('livingroom', settled).npcs).toEqual([]);
  });

  it('lets the player reach everyone and everything in the room at night', () => {
    const room = mapFor('livingroom', night);
    const tiles = reachable(room, { x: 6, y: 8 });
    for (const thing of [...room.npcs, ...room.objects].filter((t) => t.interact)) {
      const touchable = [...tiles].some((key) => {
        const [x, y] = key.split(',').map(Number);
        return [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => {
          const [nx, ny] = [x + dx, y + dy];
          return nx >= thing.x && nx < thing.x + (thing.w ?? 1) && ny >= thing.y && ny < thing.y + (thing.h ?? 1);
        });
      });
      expect(touchable, thing.interact).toBe(true);
    }
  });

  it('records each talk with the friends, and they say something different afterwards', () => {
    const room = mapFor('livingroom', night);
    const zack = room.npcs.find((n) => n.id === 'zack');
    const first = interact(room, facing(zack.x + 1, zack.y, 'left'), night);
    expect(first.story.talkedZack).toBe(true);
    const again = interact(room, facing(zack.x + 1, zack.y, 'left'), first.story);
    expect(again.lines).not.toEqual(first.lines);
    expect(again.story.talkedZack).toBe(true);
  });

  it('only starts the vigil after talking to both', () => {
    const room = mapFor('livingroom', night);
    const bags = room.objects.find((o) => o.interact === 'bags');
    const where = facing(bags.x, bags.y - 1, 'down');
    expect(targetOf(room, where)).toBe(bags);
    expect(interact(room, where, night).effect).toBeUndefined();
    const partial = { ...night, talkedZack: true };
    expect(interact(room, where, partial).effect).toBeUndefined();
    expect(interact(room, where, talked).effect).toBe('vigil');
  });
});

describe('goals through the house', () => {
  it('follows the evening in order', () => {
    const goals = [escaped, walkedHome, inKitchen, found, night, talked].map((s) => objectiveFor(s, 'street'));
    const withFinale = objectiveFor({ ...escaped, seen: [...school, 'finale'] }, 'street');
    expect(withFinale).not.toBe('');
    expect(objectiveFor(carried, 'livingroom')).toBe('');
    expect(objectiveFor({ ...talked, meditated: true }, 'livingroom')).toBe('');
    expect(new Set([withFinale, objectiveFor(inKitchen, 'kitchen'), objectiveFor(found, 'kitchen'),
      objectiveFor(night, 'livingroom'), objectiveFor(talked, 'livingroom')]).size).toBe(5);
    expect(goals).toHaveLength(6);
  });
});

describe('every after-the-rift map speaks only lines that exist', () => {
  const stories = [escaped, walkedHome, inKitchen, found, carried, settled, night, talked];
  it('names existing interactions', () => {
    for (const id of Object.keys(MAPS)) {
      for (const story of stories) {
        const map = mapFor(id, story);
        for (const thing of [...map.objects, ...map.npcs].filter((t) => t.interact)) {
          expect(Object.keys(INTERACTIONS), `${id}:${thing.interact}`).toContain(thing.interact);
          expect(INTERACTIONS[thing.interact](story, thing).lines.length).toBeGreaterThan(0);
        }
      }
    }
  });
});
