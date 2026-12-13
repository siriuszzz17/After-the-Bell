import { describe, expect, it } from 'vitest';
import { partyFollows } from '../src/logic/followers.js';
import { createStoryState } from '../src/logic/StoryState.js';

const base = createStoryState();
const on = (story) => ['classroom', 'hall', 'bedroom', 'kitchen', 'livingroom', 'street', 'zackhouse', 'emyhouse', 'square', 'wilds', 'elderhouse', 'avenue', 'market', 'clinic', 'forest', 'north', 'schoolroof', 'bellhall']
  .filter((id) => partyFollows(story, id));

describe('Zack e Emy só acompanham quando a história pede', () => {
  it('no reencontro, pelo caminho das visitas e não nos Campos', () => {
    expect(on({ ...base, reunited: true })).toEqual(['kitchen', 'livingroom', 'street', 'zackhouse', 'emyhouse', 'square']);
  });

  it('no capítulo 4, só nos lugares de procura', () => {
    expect(on({ ...base, reunited: true, farmOpen: true, ch4Open: true })).toEqual(['avenue', 'market', 'clinic', 'forest']);
  });

  it('na Parte 2, só no Salão do Sino', () => {
    expect(on({ ...base, reunited: true, farmOpen: true, ch4Open: true, ch4Rescued: true, nobilisBack: true })).toEqual(['bellhall']);
    expect(on({ ...base, reunited: true, farmOpen: true, nobilisBack: true, ending: 'selar' })).toEqual([]);
  });
});
