import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps.js';
import { applyBattleCheats, armLimbo, finishQuests, forceRefine, giveAllItems, giveEnergy, nextAffinity, skipChapter3, skipToFarm, TELEPORTS } from '../src/logic/cheats.js';
import { createBattle } from '../src/logic/battle.js';
import { addStrike } from '../src/logic/limbo.js';
import { elderStep } from '../src/logic/elderFlow.js';
import { isWalkable } from '../src/logic/map.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { createCore } from '../src/systems/CoreSystem.js';
import { mapFor } from '../src/logic/world.js';

const core = (stage) => ({ ...createCore(), stage });

describe('cheats de teste', () => {
  it('dá Ícor e sobe de classe sem cobrar nada', () => {
    expect(giveEnergy(createCore(), 500).rawEnergy).toBe(500);
    expect(forceRefine(core('neutro')).stage).toBe('energizado');
    expect(forceRefine(core('supremo')).stage).toBe('supremo');
  });

  it('cumpre as missões do refino da classe atual, para o velho liberar o ritual', () => {
    const story = { ...skipToFarm(createStoryState()), metElder: true };
    const done = finishQuests(story, core('neutro'));
    expect(elderStep(done, giveEnergy(giveAllItems(core('neutro')), 3000))).toBe('crystal');
    expect(elderStep({ ...done, seen: [...done.seen, 'elder-crystal'] }, giveEnergy(giveAllItems(core('neutro')), 3000))).toBe('ritual');
    expect(finishQuests(createStoryState(), core('quebrado')).seen).toEqual(expect.arrayContaining(['eco-1', 'eco-2', 'eco-3']));
  });

  it('pula a história até a farm e o capítulo 3', () => {
    const farm = skipToFarm(createStoryState());
    expect(farm).toMatchObject({ farmOpen: true, plazaOpen: true, towerDone: true, reunited: true });
    const { story, core: withCrystal } = skipChapter3(createStoryState(), createCore());
    expect(story).toMatchObject({ schoolOpen: true, roofDone: true, plazaDefended: true });
    expect(withCrystal.items['cristal-ciano']).toBe(1);
  });

  it('troca de afinidade em ciclo e arma o limbo para o próximo golpe', () => {
    const first = nextAffinity({ ...core('corrompido'), affinity: null });
    expect(first.affinity).toBe('sombras');
    expect(nextAffinity({ ...core('corrompido'), affinity: 'vento' }).affinity).toBe('sombras');
    const armed = armLimbo({ ...createStoryState(), seen: ['limbo'], strikes: 99 });
    expect(addStrike(armed).limbo).toBe(true);
  });

  it('vida infinita, foco infinito e golpe que mata na hora', () => {
    const base = createBattle('neutro', { hp: 80, atk: 9 }, 'luz');
    const hurt = { ...base, player: { ...base.player, hp: 3, focus: 0 } };
    const result = applyBattleCheats(hurt, { god: true, focus: true, oneHit: true });
    expect(result.player.hp).toBe(base.player.maxHp);
    expect(result.player.focus).toBe(base.player.maxFocus);
    expect(result.enemy.hp).toBe(1);
    expect(applyBattleCheats(hurt, { god: false, focus: false, oneHit: false })).toEqual(hurt);
  });

  it('todo atalho de lugar cai num tile livre de um mapa que existe', () => {
    const story = skipChapter3(createStoryState(), createCore()).story;
    for (const t of TELEPORTS) {
      const map = mapFor(t.mapId, story);
      expect(map, t.label).toBeTruthy();
      expect(isWalkable(map, t.x, t.y), t.label).toBe(true);
      expect(MAPS[t.mapId]).toBeDefined();
    }
  });
});
