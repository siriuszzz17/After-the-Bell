import { describe, expect, it } from 'vitest';
import { elderStep } from '../src/logic/elderFlow.js';
import { heroLook } from '../src/logic/appearance.js';
import { inventoryView } from '../src/logic/inventory.js';
import { restore, snapshot } from '../src/logic/saveGame.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { addItem, awakenCore, canRefine, refineCore } from '../src/systems/CoreSystem.js';

const story = (extra = {}) => ({ ...createStoryState(), metElder: true, homeward: true, farmOpen: true, ...extra, seen: ['treino-onda', 'elder-crystal', ...(extra.seen ?? [])] });
const core = (stage) => addItem({ ...awakenCore(99999), stage }, 'essencia-branca');
const where = { mapId: 'wilds', x: 2, y: 6, facing: 'up' };
const load = (s, c) => restore(snapshot({ story: s, core: c, where }));

describe('o cabelo só embranquece no cativeiro', () => {
  it('o velho não leva o núcleo ao Puro', () => {
    expect(canRefine(core('energizado'))).toBe(false);
    expect(refineCore(core('energizado')).stage).toBe('energizado');
    expect(elderStep(story(), core('energizado'))).toBe('idle');
  });
  it('o inventário não diz que o Energizado é o último', () => {
    const view = inventoryView(story(), core('energizado'));
    expect(view.last).toBe(false);
    expect(view.note).toMatch(/velho/);
    expect(inventoryView(story(), core('supremo')).last).toBe(true);
  });
  it('save que ficou Puro pelo velho volta a Energizado; quem já despertou continua Puro', () => {
    const early = load(story(), core('puro'));
    expect(early.core.stage).toBe('energizado');
    expect(heroLook(early.story, early.core)).not.toBe('hero-pure');
    expect(load(story({ awakened: true }), core('puro')).core.stage).toBe('puro');
    expect(load(story({ ending: 'selar' }), core('puro')).core.stage).toBe('puro');
  });
});
