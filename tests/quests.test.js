import { describe, expect, it } from 'vitest';
import { echoesFound, ECHOES, LESSONS, nextLesson, questsMissing } from '../src/logic/quests.js';
import { objectiveFor } from '../src/logic/StoryState.js';
import { INTERACTIONS } from '../src/data/dialogues.js';

const core = (raw, stage = 'quebrado', items = {}) => ({ stage, rawEnergy: raw, refinedEnergy: 0, affinity: null, items });
const day = { riftOpened: true, dayTwo: true, seen: [], metElder: false, defeated: [] };

describe('the Echoes of the rift', () => {
  it('are three, and the first refinement needs them all', () => {
    expect(ECHOES).toEqual(['eco-1', 'eco-2', 'eco-3']);
    expect(questsMissing(day, core(0))).toEqual(ECHOES);
    expect(questsMissing({ ...day, seen: ['eco-2'] }, core(0))).toEqual(['eco-1', 'eco-3']);
    expect(questsMissing({ ...day, seen: ECHOES }, core(0))).toEqual([]);
    expect(echoesFound({ ...day, seen: ['eco-1', 'eco-3', 'x'] })).toBe(2);
  });

  it('are not asked for in later refinements, which have lessons or items', () => {
    expect(questsMissing(day, core(0, 'corrompido'))).toEqual([...LESSONS, 'cacada-primeira']);
    // do Neutro em diante o refino é uma missão constante: caçadas e recados
    expect(questsMissing(day, core(0, 'neutro'))).toEqual(['cacada-errantes', 'cacada-densas', 'recado-orlando']);
    expect(questsMissing(day, core(0, 'supremo'))).toEqual([]);
  });

  it('are heard once, then the stone goes quiet', () => {
    const first = INTERACTIONS.echo1(day);
    expect(first.set.seen).toContain('eco-1');
    const again = INTERACTIONS.echo1({ ...day, seen: ['eco-1'] });
    expect(again.set).toBeUndefined();
    expect(again.lines.length).toBeLessThan(first.lines.length);
  });
});

describe('the lessons of the corrupted core', () => {
  it('come in order, with the affinity in the middle', () => {
    expect(LESSONS).toEqual(['licao-afinidade', 'licao-espada', 'licao-controle']);
    const corrupted = core(0, 'corrompido');
    expect(nextLesson(day, corrupted)).toBe('licao-afinidade');
    expect(nextLesson({ ...day, seen: ['licao-afinidade'] }, corrupted)).toBe('licao-espada');
    expect(nextLesson({ ...day, seen: LESSONS }, corrupted)).toBeNull();
    expect(nextLesson(day, core(0))).toBeNull();
  });
});

describe('the second day goals, story first', () => {
  it('sends the player to investigate at home, then west to the Fields', () => {
    expect(objectiveFor(day, 'street', core(0))).toMatch(/mãe/);
    expect(objectiveFor({ ...day, heardOfElder: true }, 'street', core(999))).toMatch(/Campos/);
  });

  it('then asks for the Echoes, counting them', () => {
    const met = { ...day, metElder: true, seen: ['eco-1'] };
    expect(objectiveFor(met, 'wilds', core(0))).toMatch(/Ecos/);
    expect(objectiveFor(met, 'wilds', core(0))).toContain('1/3');
  });

  it('then goes back to the old man, with no farming, for the free refinement', () => {
    const met = { ...day, metElder: true, seen: ECHOES };
    expect(objectiveFor(met, 'wilds', core(0))).toMatch(/Volte ao velho/);
  });

  it('then follows the lessons, one at a time', () => {
    const met = { ...day, metElder: true, seen: [] };
    const corrupted = core(0, 'corrompido');
    expect(objectiveFor(met, 'wilds', corrupted)).toMatch(/afinidade/);
    expect(objectiveFor({ ...met, seen: ['licao-afinidade'] }, 'wilds', corrupted)).toMatch(/espada/);
    expect(objectiveFor({ ...met, seen: LESSONS.slice(0, 2) }, 'wilds', corrupted)).toMatch(/controle/);
    expect(objectiveFor({ ...met, seen: LESSONS }, 'wilds', corrupted)).toMatch(/Volte ao velho/);
  });

  it('asks for energy only from the second class on, once the farm is open', () => {
    const met = { ...day, metElder: true, farmOpen: true, plazaDefended: true, ch4Done: true, momWoke: true, nobilisBack: true };
    expect(objectiveFor(met, 'wilds', core(40, 'neutro'))).toMatch(/Missão: Caçar Sombras Errantes 0\/10/);
    const done = { ...met, ...{ kills: { 'sombra-fraca': 99, 'sombra-densa': 99, 'sombra-ancestral': 1 }, seen: ['recado-orlando', 'recado-bia', 'recado-helena'] } };
    expect(objectiveFor(done, 'wilds', core(40, 'neutro'))).toContain('40/5000');
  });

  it('sends the player home after the lessons, then through the chapter', () => {
    const home = { ...day, metElder: true, homeward: true };
    const neutral = core(0, 'neutro');
    expect(objectiveFor(home, 'wilds', neutral)).toMatch(/Zack e Emy/);
    expect(objectiveFor({ ...home, reunited: true }, 'street', neutral)).toMatch(/casa do Zack/);
    expect(objectiveFor({ ...home, reunited: true, zackVisited: true }, 'street', neutral)).toMatch(/casa da Emy/);
    expect(objectiveFor({ ...home, reunited: true, plazaOpen: true }, 'street', neutral)).toMatch(/Tomás/);
    expect(objectiveFor({ ...home, reunited: true, plazaOpen: true, seen: ['square-arrive'] }, 'street', neutral)).toMatch(/torre/);
    expect(objectiveFor({ ...home, reunited: true, plazaOpen: true, towerDone: true }, 'square', neutral)).toMatch(/Tomás/);
  });
});
