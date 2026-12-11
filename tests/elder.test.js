import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies.js';
import { elderStep } from '../src/logic/elderFlow.js';
import { ECHOES, LESSONS } from '../src/logic/quests.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { addItem, awakenCore } from '../src/systems/CoreSystem.js';

const story = (extra = {}) => ({ ...createStoryState(), metElder: true, ...extra });
const core = (stage, energy = 0) => ({ ...awakenCore(energy), stage });

describe('the old man', () => {
  it('introduces himself first', () => {
    expect(elderStep(createStoryState(), core('quebrado'))).toBe('meet');
  });

  it('asks for the three Echoes, then refines the broken core for free', () => {
    expect(elderStep(story(), core('quebrado'))).toBe('waitEcho');
    expect(elderStep(story({ seen: ECHOES }), core('quebrado', 0))).toBe('ritual');
  });

  it('teaches the three lessons in order, then does the second free ritual', () => {
    expect(elderStep(story(), core('corrompido'))).toBe('lesson-licao-respirar');
    expect(elderStep(story({ seen: [LESSONS[0]] }), core('corrompido'))).toBe('lesson-licao-afinidade');
    expect(elderStep(story({ seen: LESSONS.slice(0, 2) }), core('corrompido'))).toBe('lesson-licao-controle');
    expect(elderStep(story({ seen: LESSONS }), core('corrompido'))).toBe('ritual');
  });

  it('sends the hero home after the neutral refinement, until the farm opens', () => {
    expect(elderStep(story({ homeward: true }), core('neutro'))).toBe('goHome');
    expect(elderStep(story({ homeward: true, farmOpen: true }), core('neutro', 10))).toBe('waitEnergy');
    const rich = addItem(core('neutro', 1500), 'cristal-ciano');
    expect(elderStep(story({ homeward: true, farmOpen: true }), core('neutro', 1500))).toBe('waitItem');
    expect(elderStep(story({ homeward: true, farmOpen: true, seen: ['elder-crystal'] }), rich)).toBe('ritual');
  });

  it('reacts once to the crystal from the school roof, before anything else', () => {
    const rich = addItem(core('neutro', 1500), 'cristal-ciano');
    const farm = { homeward: true, farmOpen: true };
    expect(elderStep(story(farm), rich)).toBe('crystal');
    expect(elderStep(story({ ...farm, seen: ['elder-crystal'] }), rich)).toBe('ritual');
    expect(elderStep(story(farm), core('neutro', 1500))).toBe('waitItem');
  });

  it('has nothing left for the last class', () => {
    expect(elderStep(story(), core('supremo'))).toBe('idle');
  });

  it('keeps a harmless training shadow for the third lesson', () => {
    const dummy = ENEMIES['sombra-treino'];
    expect(dummy).toBeDefined();
    expect(dummy.canFlee).toBe(false);
    expect(dummy.atk).toBeLessThanOrEqual(4);
  });
});
