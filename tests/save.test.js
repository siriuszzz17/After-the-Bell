import { describe, expect, it } from 'vitest';
import { createSaveStore, describeSave, restore, snapshot, SAVE_VERSION } from '../src/logic/saveGame.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { awakenCore, createCore } from '../src/systems/CoreSystem.js';

const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: (k) => data.delete(k), data };
};
const where = { mapId: 'street', x: 12, y: 8, facing: 'left' };
const story = { ...createStoryState(), isDressed: true, riftOpened: true, seen: ['regroup', 'eco-1'] };
const core = { ...awakenCore(120), items: { 'selo-cinza': 1 } };

describe('what gets saved', () => {
  it('holds the story, the core and where the player stands', () => {
    const save = snapshot({ story, core, where, now: 1234 });
    expect(save).toMatchObject({ version: SAVE_VERSION, savedAt: 1234, where, story, core });
  });

  it('survives a round trip through the store', () => {
    const store = createSaveStore(memory());
    expect(store.write(snapshot({ story, core, where }))).toBe(true);
    expect(store.exists()).toBe(true);
    expect(restore(store.read())).toMatchObject({ story, core, where });
  });

  it('copies instead of sharing: changing the game later does not change the save', () => {
    const live = { ...story, seen: ['regroup'] };
    const save = snapshot({ story: live, core, where });
    live.seen.push('boss');
    expect(save.story.seen).toEqual(['regroup']);
  });

  it('allows a game that has no core yet', () => {
    const save = snapshot({ story: createStoryState(), core: null, where: { mapId: 'bedroom', x: 3, y: 3, facing: 'down' } });
    expect(restore(JSON.parse(JSON.stringify(save))).core).toBeNull();
  });
});

describe('loading', () => {
  it('fills flags added after the save was made, so old saves keep working', () => {
    const old = JSON.parse(JSON.stringify(snapshot({ story, core, where })));
    delete old.story.dayTwo;
    delete old.core.items;
    const loaded = restore(old);
    expect(loaded.story.dayTwo).toBe(false);
    expect(loaded.story.defeated).toEqual([]);
    expect(loaded.core.items).toEqual({});
  });

  it('refuses anything broken, without throwing', () => {
    const good = JSON.parse(JSON.stringify(snapshot({ story, core, where })));
    expect(restore(null)).toBeNull();
    expect(restore('not an object')).toBeNull();
    expect(restore({ ...good, version: 999 })).toBeNull();
    expect(restore({ ...good, where: { ...where, mapId: 'nowhere' } })).toBeNull();
    expect(restore({ ...good, where: { ...where, x: 'a' } })).toBeNull();
    expect(restore({ ...good, where: { ...where, facing: 'sideways' } })).toBeNull();
    expect(restore({ ...good, story: null })).toBeNull();
    expect(restore({ ...good, story: { ...good.story, seen: 'x' } })).toBeNull();
    expect(restore({ ...good, core: { ...good.core, stage: 'deus' } })).toBeNull();
  });

  it('treats corrupt text in the store as no save', () => {
    const storage = memory();
    storage.setItem('after-the-bell:save', '{oops');
    const store = createSaveStore(storage);
    expect(store.read()).toBeNull();
    expect(store.exists()).toBe(false);
  });
});

describe('the store', () => {
  it('clears the save', () => {
    const store = createSaveStore(memory());
    store.write(snapshot({ story, core, where }));
    store.clear();
    expect(store.exists()).toBe(false);
  });

  it('survives a device that cannot store (private mode, full disk)', () => {
    const broken = { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('full'); }, removeItem: () => { throw new Error('denied'); } };
    const store = createSaveStore(broken);
    expect(store.write(snapshot({ story, core, where }))).toBe(false);
    expect(store.read()).toBeNull();
    expect(store.exists()).toBe(false);
    expect(() => store.clear()).not.toThrow();
    expect(createSaveStore(undefined).write(snapshot({ story, core, where }))).toBe(false);
  });
});

describe('the title screen summary', () => {
  it('names the place, the core class and the time', () => {
    const info = describeSave(snapshot({ story, core, where, now: Date.UTC(2026, 11, 11, 15, 30) }));
    expect(info.place).toBe('Rua');
    expect(info.core).toBe('Núcleo Quebrado');
    expect(info.savedAt).toBe(Date.UTC(2026, 11, 11, 15, 30));
    expect(describeSave(snapshot({ story: createStoryState(), core: null, where })).core).toBe('');
  });
});

describe('saves from before chapter 2', () => {
  it('opens the farm for a core that is already neutral or better, so nobody is stuck', () => {
    const old = snapshot({ story: createStoryState(), core: { ...createCore(), stage: 'neutro' }, where: { mapId: 'street', x: 1, y: 1, facing: 'down' } });
    expect(restore(old).story.farmOpen).toBe(true);
    const fresh = snapshot({ story: createStoryState(), core: { ...createCore(), stage: 'corrompido' }, where: { mapId: 'street', x: 1, y: 1, facing: 'down' } });
    expect(restore(fresh).story.farmOpen).toBe(false);
  });
});
