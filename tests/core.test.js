import { describe, expect, it } from 'vitest';
import {
  absorbEnergy, addItem, AFFINITIES, awakenCore, canRefine, chooseAffinity, CORE_STAGES, controlOf, createCore, EFFICIENCY, isFreeRefinement,
  missingForRefinement, REFINEMENTS, refineCore, yieldOf,
} from '../src/systems/CoreSystem.js';

describe('CoreSystem', () => {
  it('declares the six classes in order, plus the affinities for later', () => {
    expect(CORE_STAGES).toEqual(['quebrado', 'corrompido', 'neutro', 'energizado', 'puro', 'supremo']);
    expect(AFFINITIES).toEqual(['sombras', 'luz', 'chamas', 'gelo', 'relampago', 'vento']);
  });

  it('is born broken and empty', () => {
    expect(createCore()).toEqual({ stage: 'quebrado', rawEnergy: 0, refinedEnergy: 0, affinity: null, items: {} });
  });

  it('awakens with the first energy', () => {
    const core = awakenCore(25);
    expect(core).toMatchObject({ stage: 'quebrado', rawEnergy: 25 });
  });

  it('absorbs energy and ignores nonsense amounts, without mutating', () => {
    const core = awakenCore(25);
    expect(absorbEnergy(core, 10).rawEnergy).toBe(35);
    expect(absorbEnergy(core, -5).rawEnergy).toBe(25);
    expect(absorbEnergy(core, NaN).rawEnergy).toBe(25);
    expect(core.rawEnergy).toBe(25);
  });

  it('collects items without mutating', () => {
    const core = createCore();
    const next = addItem(addItem(core, 'selo-cinza'), 'selo-cinza');
    expect(next.items).toEqual({ 'selo-cinza': 2 });
    expect(core.items).toEqual({});
  });
});

describe('harder and harder', () => {
  it('uses less of each shadow with every class', () => {
    const rates = CORE_STAGES.map((s) => EFFICIENCY[s]);
    expect(rates[0]).toBe(1);
    for (let i = 1; i < rates.length; i++) expect(rates[i]).toBeLessThan(rates[i - 1]);
  });

  it('turns a shadow roll into less energy at higher classes', () => {
    const at = (stage) => yieldOf({ ...createCore(), stage }, 30);
    expect(at('quebrado')).toBe(30);
    expect(at('corrompido')).toBe(24);
    expect(at('puro')).toBeLessThan(at('energizado'));
    expect(yieldOf(createCore(), 1)).toBeGreaterThanOrEqual(1);
  });

  it('makes the first refinement free, and asks for much more energy from then on', () => {
    expect(isFreeRefinement(createCore())).toBe(true);
    expect(isFreeRefinement({ ...createCore(), stage: 'corrompido' })).toBe(false);
    expect(isFreeRefinement({ ...createCore(), stage: 'neutro' })).toBe(false);
    const needs = ['neutro', 'puro'].map((s) => REFINEMENTS[s].energy);
    expect(needs[0]).toBe(5000);
    for (let i = 1; i < needs.length; i++) expect(needs[i]).toBeGreaterThan(needs[i - 1] * 1.5);
    expect(REFINEMENTS.supremo).toBeUndefined();
  });

  it('asks for a story item from the third refinement on', () => {
    for (const stage of ['neutro', 'puro']) expect(Object.keys(REFINEMENTS[stage].items).length).toBe(1);
  });

  it('never asks for items before the Neutral core', () => {
    expect(REFINEMENTS.quebrado.items).toEqual({});
    expect(REFINEMENTS.corrompido.items).toEqual({});
  });
});

describe('refining', () => {
  it('says what is still missing', () => {
    expect(missingForRefinement(awakenCore(40))).toEqual({ energy: 0, items: [] });
    const third = { ...awakenCore(700), stage: 'neutro' };
    expect(missingForRefinement(third)).toEqual({ energy: 4300, items: ['cristal-ciano'] });
    expect(missingForRefinement({ ...createCore(), stage: 'supremo' })).toBeNull();
  });

  it('refines only the broken core with no energy at all', () => {
    expect(canRefine(awakenCore(0))).toBe(true);
    expect(canRefine({ ...awakenCore(0), stage: 'corrompido' })).toBe(false);
  });

  it('only refines later classes with enough energy and every item', () => {
    const third = { ...awakenCore(2999), stage: 'neutro' };
    expect(canRefine(third)).toBe(false);
    const rich = addItem({ ...third, rawEnergy: 5000 }, 'cristal-ciano');
    expect(canRefine({ ...third, rawEnergy: 5000 })).toBe(false);
    expect(canRefine(rich)).toBe(true);
  });

  it('moves up one class and spends all the energy, except on the free refinement', () => {
    const core = awakenCore(55);
    const refined = refineCore(core);
    expect(refined).toMatchObject({ stage: 'corrompido', rawEnergy: 55 });
    expect(core.stage).toBe('quebrado');
    const third = addItem({ ...awakenCore(5010), stage: 'neutro' }, 'cristal-ciano');
    expect(refineCore(third)).toMatchObject({ stage: 'energizado', rawEnergy: 0, items: {} });
  });

  it('does nothing when it cannot', () => {
    const core = { ...awakenCore(10), stage: 'neutro' };
    expect(refineCore(core)).toBe(core);
  });
});

describe('affinity and control', () => {
  it('lets only a refined core pick an affinity, and only once', () => {
    const raw = awakenCore(0);
    expect(chooseAffinity(raw, 'chamas')).toBe(raw);
    const corrupted = refineCore(raw);
    const fire = chooseAffinity(corrupted, 'chamas');
    expect(fire.affinity).toBe('chamas');
    expect(chooseAffinity(fire, 'gelo').affinity).toBe('chamas');
    expect(chooseAffinity(corrupted, 'nada')).toBe(corrupted);
  });

  it('controls the power better with each class', () => {
    const levels = CORE_STAGES.map((stage) => controlOf({ ...createCore(), stage }));
    for (let i = 1; i < levels.length; i++) expect(levels[i]).toBeGreaterThan(levels[i - 1]);
    expect(levels.at(-1)).toBe(1);
  });
});
