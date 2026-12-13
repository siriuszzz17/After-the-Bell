import { describe, expect, it } from 'vitest';
import { MISSIONS } from '../src/data/missions.js';
import { accept, available, claim, journal, progress, ready } from '../src/logic/missions.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { awakenCore } from '../src/systems/CoreSystem.js';
import { BOSS_ICOR, LOST_ECHO_ICOR } from '../src/logic/icor.js';
import { MAPS } from '../src/data/maps.js';
import { FACES as FACE_NAMES } from '../src/logic/faces.js';

const base = (extra = {}) => ({ ...createStoryState(), riftOpened: true, farmOpen: true, ...extra });
const core = () => ({ ...awakenCore(0), stage: 'neutro' });

describe('missões do mural', () => {
  it('são muitas, de vários moradores, e nenhuma é só "traga N"', () => {
    const list = Object.values(MISSIONS);
    expect(list.length).toBeGreaterThanOrEqual(16);
    expect(new Set(list.map((m) => m.giver)).size).toBeGreaterThanOrEqual(8);
    for (const m of list) {
      expect(m.steps.length, m.title).toBeGreaterThan(0);
      expect(m.ask.length).toBeGreaterThan(0);
      expect(m.done.length).toBeGreaterThan(0);
      expect(m.reward.icor).toBeGreaterThan(0);
    }
  });

  it('abrem com a história, e a segunda parte só depois da primeira', () => {
    expect(available(createStoryState())).toEqual([]);
    const open = available(base()).map((m) => m.id);
    expect(open).toContain('lenha');
    expect(open).not.toContain('lenha-2');
    const claimed = base({ ch4Open: true, missions: { taken: {}, claimed: ['lenha'] } });
    expect(available(claimed).map((m) => m.id)).toContain('lenha-2');
  });

  it('caçada conta só o que caiu depois de aceitar', () => {
    let story = base({ kills: { 'sombra-fraca': 30 } });
    story = accept(story, 'lenha');
    expect(progress(story, MISSIONS.lenha)[0].have).toBe(0);
    story = { ...story, kills: { 'sombra-fraca': 38, 'sombra-densa': 5 } };
    expect(progress(story, MISSIONS.lenha)[0].have).toBe(8);
    expect(ready(story, 'lenha')).toBe(true);
  });

  it('entregar paga Ícor inteiro, mantimentos e itens, uma vez só', () => {
    let story = accept(base({ kills: {} }), 'lenha');
    story = { ...story, kills: { 'sombra-fraca': 10 } };
    const out = claim(story, core(), 'lenha');
    expect(out.core.rawEnergy).toBe(MISSIONS.lenha.reward.icor);
    expect(out.story.survival.scrap).toBe(story.survival.scrap + MISSIONS.lenha.reward.scrap);
    expect(out.story.missions.claimed).toContain('lenha');
    expect(claim(out.story, out.core, 'lenha')).toBeNull();
  });

  it('quem morreu não pede nada', () => {
    const story = base({ ch4Open: true, ch4Rescued: true, survival: { ...createStoryState().survival, dead: ['marta'] } });
    expect(available(story).some((m) => m.giver === 'Marta')).toBe(false);
  });

  it('o diário mostra as aceitas com cada passo', () => {
    const story = accept(base(), 'lenha');
    const page = journal(story);
    expect(page.active[0].title).toBe(MISSIONS.lenha.title);
    expect(page.active[0].steps[0].label).toMatch(/0\/8/);
  });

  it('todo mapa citado existe e toda fala tem rosto válido', () => {
    for (const m of Object.values(MISSIONS)) {
      for (const s of m.steps) if (s.kind === 'visit') expect(MAPS[s.map], `${m.id}: ${s.map}`).toBeDefined();
      for (const line of [...m.ask, ...m.done]) {
        for (const [, name] of line.text.matchAll(/\{(\w+)\}/g)) expect(FACE_NAMES, `${m.id}: ${name}`).toContain(name);
      }
    }
  });
});

describe('o núcleo sobe pelo que se faz', () => {
  it('missões, chefes, guardiões e Ecos ajudam, mas sozinhos não dão o Energizado', () => {
    const missions = Object.values(MISSIONS).filter((m) => !m.late).reduce((s, m) => s + m.reward.icor, 0);
    const bosses = BOSS_ICOR.enfermeira + BOSS_ICOR.condutor;
    const guardians = ['hospital', 'metro', 'glass', 'ruins'].reduce((s, id) => s + BOSS_ICOR[`guardiao-${id}`], 0);
    const echoes = Object.values(MAPS).flatMap((m) => m.objects).filter((o) => o.interact === 'lostEcho').length * LOST_ECHO_ICOR;
    // do zero até o Energizado: 2000 + 5000; o resto vem das sombras
    expect(missions + bosses + guardians + echoes).toBeLessThan(7000 * 0.6);
    expect(missions + bosses + guardians + echoes).toBeGreaterThan(7000 * 0.2);
  });
});
