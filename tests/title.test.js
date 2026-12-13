import { describe, expect, it } from 'vitest';
import { paintBell } from '../src/graphics/bellArt.js';
import { CAPE_FRAMES, paintCape } from '../src/graphics/capeArt.js';
import { createSaveSlots, describeSave, restore, SAVE_KEY, snapshot, SLOT_COUNT } from '../src/logic/saveGame.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { back, confirm, createMenu, latestSlot, mainItems, move, side } from '../src/logic/titleMenu.js';
import { boltPath } from '../src/logic/storm.js';

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k), data };
};
const save = (now) => snapshot({ story: createStoryState(), core: null, where: { mapId: 'bedroom', x: 3, y: 3, facing: 'down' }, now });

describe('save slots', () => {
  it('keeps three independent saves, the first under the old key', () => {
    const storage = memory();
    const slots = createSaveSlots(storage);
    expect(SLOT_COUNT).toBe(3);
    slots.write(save(10));
    slots.use(2);
    slots.write(save(20));
    expect(storage.data.has(SAVE_KEY)).toBe(true);
    expect(slots.list().map((s) => s?.savedAt ?? null)).toEqual([10, null, 20]);
    slots.erase(0);
    expect(slots.list()[0]).toBeNull();
    expect(slots.read().savedAt).toBe(20);
  });

  it('ignores a slot number that does not exist', () => {
    const slots = createSaveSlots(memory());
    slots.use(7);
    expect(slots.slot).toBe(0);
  });
});

describe('title menu', () => {
  const full = [{ savedAt: 5 }, null, { savedAt: 9 }];
  const none = [null, null, null];

  it('offers continue and load only when something is saved', () => {
    expect(mainItems(none)).toEqual(['new']);
    expect(mainItems(full)).toEqual(['continue', 'new', 'load']);
  });

  it('continues the most recent save', () => {
    expect(latestSlot(full)).toBe(2);
    expect(confirm(createMenu(), full)).toEqual({ type: 'play', slot: 2 });
  });

  it('starts at once in an empty slot and asks before overwriting one', () => {
    const menu = createMenu();
    move(menu, 1, full);
    expect(confirm(menu, full)).toBeNull();
    expect(menu.screen).toBe('new');
    move(menu, 1, full);
    expect(confirm(menu, full)).toEqual({ type: 'start', slot: 1 });
    move(menu, -1, full);
    expect(confirm(menu, full)).toMatchObject({ type: 'warn' });
    expect(confirm(menu, full)).toEqual({ type: 'start', slot: 0 });
  });

  it('erases only after a second press, and moving cancels it', () => {
    const menu = createMenu();
    move(menu, 2, full);
    confirm(menu, full);
    expect(menu.screen).toBe('load');
    side(menu, 1, full);
    expect(confirm(menu, full)).toMatchObject({ type: 'warn' });
    move(menu, 1, full);
    move(menu, -1, full);
    side(menu, 1, full);
    expect(confirm(menu, full)).toMatchObject({ type: 'warn' });
    expect(confirm(menu, full)).toEqual({ type: 'erase', slot: 0 });
  });

  it('does nothing on an empty slot when loading, and goes back', () => {
    const menu = createMenu();
    move(menu, 2, full);
    confirm(menu, full);
    move(menu, 1, full);
    expect(confirm(menu, full)).toBeNull();
    move(menu, 2, full); // Voltar
    confirm(menu, full);
    expect(menu.screen).toBe('main');
    move(menu, 1, full);
    confirm(menu, full);
    back(menu);
    expect(menu.screen).toBe('main');
  });
});

describe('lightning', () => {
  it('is the same for the same seed, goes down and stays inside the sky', () => {
    const bolt = boltPath(3, 200, 320);
    expect(bolt).toEqual(boltPath(3, 200, 320));
    const [main, ...branches] = bolt;
    expect(main[0][1]).toBe(0);
    expect(main.at(-1)[1]).toBe(320);
    expect(branches.length).toBeGreaterThan(0);
    for (const [x, y] of bolt.flat()) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(200);
      expect(y).toBeLessThanOrEqual(320);
    }
  });
});

describe('slot card', () => {
  it('keeps the date of the save after loading it', () => {
    expect(describeSave(restore(save(1234))).savedAt).toBe(1234);
  });
});

describe('title art', () => {
  it('loops the cape without repeating a frame early', () => {
    const [first, half, again] = [0, CAPE_FRAMES / 2, CAPE_FRAMES].map((f) => paintCape(f).px);
    expect(half).not.toEqual(first);
    expect(again).toEqual(first);
  });

  it('paints the bell at the logo and icon sizes', () => {
    for (const size of [24, 128]) expect(paintBell(size).px.filter((c) => c >= 0).length).toBeGreaterThan(size * size * 0.2);
  });
});
