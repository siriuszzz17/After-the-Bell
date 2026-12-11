import { describe, expect, it } from 'vitest';
import {
  absorbEnergy, addItem, AFFINITIES, awakenCore, canRefine, CORE_STAGES, createCore, EFFICIENCY,
  missingForRefinement, REFINEMENTS, refineCore, yieldOf,
} from '../src/systems/CoreSystem.js';

describe('CoreSystem', () => {
  it('declares the six classes in order, plus the affinities for later', () => {
    expect(CORE_STAGES).toEqual(['quebrado', 'corrompido', 'neutro', 'energizado', 'puro', 'supremo']);
    expect(AFFINITIES).toEqual(['sombras', 'chamas', 'relampago', 'gelo']);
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

  it('asks for much more energy at each refinement', () => {
    const needs = CORE_STAGES.slice(0, -1).map((s) => REFINEMENTS[s].energy);
    expect(needs[0]).toBe(300);
    for (let i = 1; i < needs.length; i++) expect(needs[i]).toBeGreaterThan(needs[i - 1] * 1.5);
    expect(REFINEMENTS.supremo).toBeUndefined();
  });

  it('asks for a story item from the second refinement on', () => {
    expect(REFINEMENTS.quebrado.items).toEqual({});
    for (const stage of CORE_STAGES.slice(1, -1)) expect(Object.keys(REFINEMENTS[stage].items).length).toBe(1);
  });
});

describe('refining', () => {
  it('says what is still missing', () => {
    expect(missingForRefinement(awakenCore(40))).toEqual({ energy: 260, items: [] });
    const second = { ...awakenCore(700), stage: 'corrompido' };
    expect(missingForRefinement(second)).toEqual({ energy: 0, items: ['selo-cinza'] });
    expect(missingForRefinement({ ...createCore(), stage: 'supremo' })).toBeNull();
  });

  it('only refines with enough energy and every item', () => {
    expect(canRefine(awakenCore(299))).toBe(false);
    expect(canRefine(awakenCore(300))).toBe(true);
    const second = { ...awakenCore(700), stage: 'corrompido' };
    expect(canRefine(second)).toBe(false);
    expect(canRefine(addItem(second, 'selo-cinza'))).toBe(true);
  });

  it('moves up one class, spends the energy and the items, and keeps the leftover', () => {
    const core = awakenCore(330);
    const refined = refineCore(core);
    expect(refined).toMatchObject({ stage: 'corrompido', rawEnergy: 30 });
    expect(core.stage).toBe('quebrado');
    const second = addItem({ ...awakenCore(710), stage: 'corrompido' }, 'selo-cinza');
    const next = refineCore(second);
    expect(next).toMatchObject({ stage: 'neutro', rawEnergy: 10, items: {} });
  });

  it('does nothing when it cannot', () => {
    const core = awakenCore(10);
    expect(refineCore(core)).toBe(core);
  });
});
