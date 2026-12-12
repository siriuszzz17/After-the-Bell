import { describe, expect, it } from 'vitest';
import { AFFINITY_ART } from '../src/graphics/affinityArt.js';
import { CORE_ART } from '../src/graphics/coreArt.js';
import { surface } from '../src/graphics/sculpt.js';
import { refinementPlan } from '../src/logic/quests.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { AFFINITIES, CORE_STAGES, createCore } from '../src/systems/CoreSystem.js';

const render = ([w, h, paint]) => {
  const s = surface(w, h);
  paint(s);
  return s.px.join(',');
};

describe('símbolos', () => {
  it('cada afinidade tem o seu, e nenhum repete', () => {
    const drawn = AFFINITIES.map((id) => render(AFFINITY_ART[id]));
    expect(new Set(drawn).size).toBe(6);
  });
  it('cada classe de núcleo tem a sua cara', () => {
    const drawn = CORE_STAGES.map((id) => render(CORE_ART[id]));
    expect(new Set(drawn).size).toBe(6);
  });
});

describe('o que falta para refinar', () => {
  it('lista cada exigência com marca de cumprida', () => {
    const story = { ...createStoryState(), seen: ['eco-1'] };
    const plan = refinementPlan(story, createCore());
    expect(plan.next).toBe('corrompido');
    expect(plan.needs.map((n) => n.done)).toEqual([true, false, false]);
    expect(plan.ready).toBe(false);
  });
  it('mostra Ícor e item do Neutro em diante', () => {
    const core = { ...createCore(), stage: 'neutro', rawEnergy: 100 };
    const labels = refinementPlan(createStoryState(), core).needs.map((n) => n.label).join(' ');
    expect(labels).toContain('100/3000');
    expect(labels).toContain('Cristal Ciano');
  });
  it('não há próximo depois do Supremo', () => {
    expect(refinementPlan(createStoryState(), { ...createCore(), stage: 'supremo' })).toBeNull();
  });
});
