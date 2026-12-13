import { describe, expect, it } from 'vitest';
import { BAG_SIZE, calendarDay, createSurvival, deposit, endDay, loseBag, pickUp, reinforce, roster } from '../src/logic/survival.js';

const stocked = (extra) => ({ ...createSurvival(), food: 20, medicine: 5, ...extra });

describe('sobrevivência', () => {
  it('a mochila tem limite, deposita no abrigo e se perde na derrota', () => {
    let s = createSurvival();
    for (let i = 0; i < BAG_SIZE + 3; i++) s = pickUp(s, 'food', `f${i}`);
    expect(s.bag.food).toBe(BAG_SIZE);
    expect(loseBag(s).bag).toEqual({ food: 0, medicine: 0, scrap: 0 });
    const home = deposit(s);
    expect(home.food).toBe(s.food + BAG_SIZE);
    expect(home.bag.food).toBe(0);
  });
  it('cada ponto de saque rende uma vez por dia', () => {
    const s = pickUp(createSurvival(), 'scrap', 'pilha');
    expect(pickUp(s, 'scrap', 'pilha').bag.scrap).toBe(1);
    const tomorrow = pickUp(endDay(stocked(s)).state, 'scrap', 'pilha');
    expect([tomorrow.scrap, tomorrow.bag.scrap]).toEqual([1, 1]);
  });
  it('cada pessoa viva come uma ração por noite', () => {
    const { state, dead } = endDay(stocked());
    expect(state.day).toBe(2);
    expect(state.food).toBe(20 - roster(createSurvival()).length);
    expect(dead).toEqual([]);
  });
  it('duas noites seguidas sem comer matam', () => {
    let out = endDay({ ...createSurvival(), food: 0 });
    expect(out.dead).toEqual([]);
    out = endDay(out.state);
    expect(out.dead.length).toBeGreaterThan(0);
    expect(roster(out.state).length).toBeLessThan(roster(createSurvival()).length);
  });
  it('doente sem remédio morre na segunda noite; com remédio sara', () => {
    const sick = stocked({ sick: { cida: 1 } });
    expect(endDay({ ...sick, medicine: 0 }).dead).toContain('cida');
    const cured = endDay(sick);
    expect(cured.dead).toEqual([]);
    expect(cured.state.sick.cida).toBeUndefined();
    expect(cured.state.medicine).toBe(4);
  });
  it('a cada terceira noite atacam; barricada segura, sem ela alguém morre', () => {
    const night3 = stocked({ day: 3 });
    const held = endDay({ ...night3, barricade: 2 });
    expect(held.state.barricade).toBe(1);
    expect(held.dead).toEqual([]);
    expect(endDay({ ...night3, barricade: 0 }).dead).toHaveLength(1);
  });
  it('o dia mostrado segue o calendário da história: entregas e noites contam', () => {
    const story = { ch4Open: true, survival: createSurvival() };
    expect(calendarDay(story)).toBe(7);
    expect(calendarDay({ ...story, ch4Food: true })).toBe(8);
    const rescued = { ...story, ch4Food: true, ch4Med: true, ch4Rescued: true };
    expect(calendarDay(rescued)).toBe(10);
    expect(calendarDay({ ...rescued, survival: endDay(stocked()).state })).toBe(11);
  });
  it('sucata reforça a barricada', () => {
    const s = reinforce({ ...createSurvival(), scrap: 3, barricade: 1 });
    expect([s.barricade, s.scrap]).toEqual([2, 0]);
    expect(reinforce(s).barricade).toBe(2);
  });
  it('os resgatados entram na contagem e os mortos não voltam', () => {
    const base = createSurvival();
    expect(roster(base, { ch4Rescued: true }).length).toBe(roster(base).length + 4);
    expect(roster({ ...base, dead: ['marta'] }, { ch4Rescued: true })).not.toContain('marta');
  });
});
