import { describe, expect, it } from 'vitest';
import { RECADOS, CHAPTER_INTERACTIONS } from '../src/data/chapter.js';
import { SIDE_QUESTS, SIDE_QUESTS_FOR } from '../src/data/sideQuests.js';
import { createBattle, playerAct } from '../src/logic/battle.js';
import { inventoryView } from '../src/logic/inventory.js';
import { questDone, questLabel, questsMissing } from '../src/logic/quests.js';
import { createStoryState, objectiveFor } from '../src/logic/StoryState.js';
import { CORE_STAGES, REFINEMENTS } from '../src/systems/CoreSystem.js';
import { POWERS } from '../src/data/powers.js';

const farm = { ...createStoryState(), riftOpened: true, dayTwo: true, metElder: true, homeward: true, reunited: true, plazaOpen: true, towerDone: true, farmOpen: true, plazaDefended: true, ch4Done: true, momWoke: true, nobilisBack: true };
const core = (stage, raw = 0) => ({ stage, rawEnergy: raw, refinedEnergy: 0, affinity: null, items: {} });

describe('missões do refino', () => {
  it('cada classe do Neutro em diante cobra missões, e todas existem', () => {
    for (const stage of ['neutro', 'energizado', 'puro']) {
      expect(SIDE_QUESTS_FOR[stage].length).toBeGreaterThanOrEqual(2);
      for (const id of SIDE_QUESTS_FOR[stage]) expect(SIDE_QUESTS[id]).toBeDefined();
    }
  });

  it('o pedido de Ícor ficou bem mais espaçado', () => {
    expect(REFINEMENTS.neutro.energy).toBeGreaterThanOrEqual(3000);
    expect(REFINEMENTS.energizado.energy).toBeGreaterThanOrEqual(8000);
    expect(REFINEMENTS.puro.energy).toBeGreaterThanOrEqual(20000);
  });

  it('caçadas contam as sombras derrubadas e mostram o progresso', () => {
    const half = { ...farm, kills: { 'sombra-fraca': 4 } };
    expect(questDone(half, 'cacada-errantes')).toBe(false);
    expect(questLabel(half, 'cacada-errantes')).toBe('Caçar Sombras Errantes 4/10');
    expect(questDone({ ...farm, kills: { 'sombra-fraca': 10 } }, 'cacada-errantes')).toBe(true);
  });

  it('o objetivo e o inventário mostram a missão que falta, antes da energia', () => {
    expect(objectiveFor(farm, 'wilds', core('neutro'))).toContain('Missão: Caçar Sombras Errantes 0/10');
    const view = inventoryView(farm, core('neutro'));
    expect(view.requirements[0]).toEqual({ label: 'Caçar Sombras Errantes 0/10', done: false });
  });

  it('as missões da classe seguinte só valem depois do refino', () => {
    expect(questsMissing(farm, core('energizado'))).toEqual(SIDE_QUESTS_FOR.energizado);
    expect(questsMissing(farm, core('supremo'))).toEqual([]);
    expect(CORE_STAGES.includes('puro')).toBe(true);
  });
});

describe('recados da praça', () => {
  it('pedem e entregam em duas conversas, e um recado libera o seguinte', () => {
    const asked = CHAPTER_INTERACTIONS.orlandoTalk(farm);
    expect(asked.set.seen).toContain('recado-orlando-1');
    const early = CHAPTER_INTERACTIONS.biaTalk(farm);
    expect(early.set).toBeUndefined(); // o da Bia só vem depois do do Orlando
    const after = { ...farm, seen: asked.set.seen };
    const delivered = CHAPTER_INTERACTIONS.helenaTalk(after);
    expect(delivered.set.seen).toContain('recado-orlando');
    expect(questDone({ ...farm, seen: delivered.set.seen }, 'recado-orlando')).toBe(true);
    const next = CHAPTER_INTERACTIONS.biaTalk({ ...farm, seen: delivered.set.seen });
    expect(next.set.seen).toContain('recado-bia-1');
  });

  it('não pedem nada antes de a farm abrir', () => {
    expect(CHAPTER_INTERACTIONS.orlandoTalk({ ...farm, farmOpen: false }).set).toBeUndefined();
    expect(RECADOS).toHaveLength(3);
  });
});

describe('poder de afinidade contra a Onda', () => {
  const enemy = { hp: 900, atk: 5 };
  const dmg = (state, action) => 900 - playerAct(state, action, { rng: () => 0.5, timing: 1 }).state.enemy.hp;
  it('é pelo menos 1,6 vez mais forte em toda classe e afinidade', () => {
    for (const stage of ['corrompido', 'neutro', 'energizado', 'puro', 'supremo']) {
      for (const affinity of Object.keys(POWERS)) {
        const state = createBattle(stage, enemy, affinity);
        expect(dmg(state, 'power') / dmg(state, 'wave')).toBeGreaterThanOrEqual(1.6);
      }
    }
  });
});
