import { describe, expect, it } from 'vitest';
import { createStoryState } from '../src/logic/StoryState.js';
import { lootedType, mapFor } from '../src/logic/world.js';
import { INDOOR_ART } from '../src/graphics/indoorArt.js';

const seen = ['food-shelf1', 'food-shelf2', 'food-shelf3', 'food-fridge', 'food-crate', 'food-cart'];
const story = { ...createStoryState(), riftOpened: true, ch4Open: true, seen };

describe('depois do saque', () => {
  it('no mercado o móvel fica, a prateleira esvazia e só a caixa solta some', () => {
    const types = mapFor('market', story).objects.map((o) => o.type);
    expect(types.filter((t) => t === 'shelf-food-empty')).toHaveLength(3);
    expect(types).toContain('fridge');
    expect(types).not.toContain('crate');
  });

  it('entulho some; carrinho e armário ficam vazios; o resto continua igual', () => {
    expect(lootedType('rubble')).toBeNull();
    expect(lootedType('cart')).toBe('cart-empty');
    expect(lootedType('med-cabinet')).toBe('med-cabinet-empty');
    expect(lootedType('desk')).toBe('desk');
    for (const type of ['shelf-food', 'med-cabinet', 'cart']) expect(INDOOR_ART[lootedType(type)], type).toBeDefined();
  });
});
