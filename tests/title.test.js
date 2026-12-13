import { describe, expect, it } from 'vitest';
import { paintBell } from '../src/graphics/bellArt.js';
import { HAIR_FRAMES, HERO, paintHero } from '../src/graphics/heroTitleArt.js';
import { createSaveSlots, describeSave, restore, SAVE_KEY, snapshot, SLOT_COUNT } from '../src/logic/saveGame.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { back, confirm, createMenu, latestSlot, mainItems, move, side } from '../src/logic/titleMenu.js';
import { titleTextures } from '../src/graphics/titleArt.js';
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
  it('blows the hair in a loop and closes the eye to blink', () => {
    const [first, half, again] = [0, HAIR_FRAMES / 2, HAIR_FRAMES].map((f) => paintHero(f).px);
    expect(half).not.toEqual(first);
    expect(again).toEqual(first);
    expect(paintHero(0, true).px).not.toEqual(first);
  });

  it('keeps the open eye red and the patch plate over the other one', () => {
    const { px } = paintHero(0);
    const near = ([cx, cy], color) => {
      for (let y = cy - 8; y <= cy + 8; y++) for (let x = cx - 12; x <= cx + 12; x++) if (px[y * HERO.w + x] === color) return true;
      return false;
    };
    expect(near(HERO.eye, 0xd83022)).toBe(true);
    expect(near(HERO.patch, 0x9c352c)).toBe(true);
  });

  it('paints the bell at the logo and icon sizes', () => {
    for (const size of [24, 128]) expect(paintBell(size).px.filter((c) => c >= 0).length).toBeGreaterThan(size * size * 0.2);
  });
});

describe('title textures', () => {
  it('paints every texture of the screen without a missing helper', () => {
    // um canvas de mentira: qualquer método do contexto serve, o que importa é o código rodar até o fim
    const ctx = new Proxy({}, {
      get: (_, name) => (name === 'createImageData' ? (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) })
        : name === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => {}),
      set: () => true,
    });
    const keys = new Set();
    titleTextures({
      textures: {
        exists: (key) => keys.has(key),
        createCanvas: (key) => (keys.add(key), { getContext: () => ctx, refresh() {} }),
      },
    });
    for (const key of ['title-glow', 'title-bolt-5', 'title-hero-7', 'title-hero-shut-7', 'title-rim', 'title-bell']) expect(keys).toContain(key);
  });
});
