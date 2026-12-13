import { describe, expect, it } from 'vitest';
import { ELDER_FIRST } from '../src/data/dialogues.js';
import { mapFor } from '../src/logic/world.js';
import { inventoryView } from '../src/logic/inventory.js';
import { ECHOES, LESSONS } from '../src/logic/quests.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { addItem, awakenCore } from '../src/systems/CoreSystem.js';

const story = (extra = {}) => ({ ...createStoryState(), riftOpened: true, dayTwo: true, ...extra });
const core = (stage = 'quebrado', energy = 0) => ({ ...awakenCore(energy), stage });

describe('the tutorial shadows', () => {
  it('give no energy: the first one only wakes the core, the guardian only falls', () => {
    const hall = mapFor('hall', story({ seen: [], dayTwo: false }));
    const street = mapFor('street', story({ dayTwo: false }));
    const boss = hall.events.find((e) => e.type === 'boss');
    const guardian = street.events.find((e) => e.id === 'guardian');
    expect(boss.energy).toBe(0);
    expect(guardian.energy).toBe(0);
  });

  it('are followed by a core that starts empty', () => {
    expect(awakenCore(0).rawEnergy).toBe(0);
  });
});

describe('the core inventory', () => {
  it('stays locked until the old man has explained it', () => {
    const view = inventoryView(story({ metElder: false }), core());
    expect(view.locked).toBe(true);
    expect(view.hint).toBeTruthy();
    expect(inventoryView(story({ metElder: true }), null).locked).toBe(true);
  });

  it('has the old man explain the power the hero used at school', () => {
    const text = ELDER_FIRST.map((l) => l.text).join(' ');
    expect(text).toMatch(/Ícor/);
    expect(text).toMatch(/escola/);
  });

  it('shows the broken core, with the three Echoes as its requirement', () => {
    const view = inventoryView(story({ metElder: true, seen: ['eco-1'] }), core('quebrado', 55));
    expect(view).toMatchObject({ locked: false, stage: 'quebrado', name: 'Núcleo Quebrado', energy: 55, free: true, affinity: null });
    expect(view.requirements).toEqual([{ label: 'Ecos da Fenda 1/3', done: false }]);
    expect(inventoryView(story({ metElder: true, seen: ECHOES }), core()).requirements[0].done).toBe(true);
  });

  it('lists the lessons of the corrupted core and the chosen affinity', () => {
    const view = inventoryView(story({ metElder: true, seen: [LESSONS[0]] }), { ...core('corrompido'), affinity: 'gelo' });
    expect(view.affinity).toBe('Gelo');
    expect(view.requirements.map((r) => r.done)).toEqual([true, false, false, false, false]); // três lições, caçada e Ícor
    expect(view.control).toBeGreaterThan(0);
  });

  it('shows energy and items needed from the neutral core on', () => {
    const rich = addItem(core('neutro', 4000), 'cristal-ciano');
    const view = inventoryView(story({ metElder: true, kills: { 'sombra-fraca': 12, 'sombra-densa': 4 }, seen: ['recado-orlando'] }), rich);
    expect(view.free).toBe(false);
    expect(view.requirements).toEqual([
      { label: 'Caçar Sombras Errantes 10/10', done: true },
      { label: 'Caçar Sombras Densas 4/4', done: true },
      { label: 'O recado do Orlando', done: true },
      { label: 'Ícor 4000/3000', done: true },
      { label: 'Cristal Ciano', done: true },
    ]);
    expect(view.items).toEqual([{ id: 'cristal-ciano', name: 'Cristal Ciano', count: 1 }]);
  });

  it('has nothing left to refine in the last class', () => {
    const view = inventoryView(story({ metElder: true }), core('supremo'));
    expect(view.requirements).toEqual([]);
    expect(view.last).toBe(true);
  });
});
