import { describe, expect, it } from 'vitest';
import { INTERACTIONS, TALKS, ELDER_FIRST } from '../src/data/dialogues.js';
import { targetOf } from '../src/logic/interaction.js';
import { elderStep } from '../src/logic/elderFlow.js';
import { createStoryState, objectiveFor } from '../src/logic/StoryState.js';
import { mapFor } from '../src/logic/world.js';
import { createCore } from '../src/systems/CoreSystem.js';

const BEFORE_ELDER = [
  'REGROUP', 'FIRST_AMBUSH', 'CORNERED', 'ESCAPED', 'FINALE', 'STREET_LOOK', 'STREET_SENTINEL', 'STREET_CROSS', 'GUARDIAN_CORNERED',
  'GUARDIAN_GONE', 'HOME_ARRIVE', 'NIGHT_START', 'FIRST_TRY', 'WILDS_ARRIVE',
];
const text = (lines) => lines.map((l) => l.text).join(' ');
const MAGIC = /núcleo|ícor|onda/i;

const morning = {
  ...createStoryState(), riftOpened: true, coreAwakened: true, escapedSchool: true, carriedMom: true, meditated: true, dayTwo: true,
  seen: ['finale', 'guardian-down'],
};
// anda pela investigação, uma conversa de cada vez
const talk = (story, name) => {
  const out = INTERACTIONS[name](story, []);
  return { ...story, ...out.set };
};

describe('antes do velho não há magia', () => {
  it('ninguém fala em núcleo, Ícor ou onda', () => {
    for (const key of BEFORE_ELDER) {
      expect(TALKS[key], key).toBeDefined();
      expect(text(TALKS[key]), key).not.toMatch(MAGIC);
    }
  });
  it('é o velho quem dá o nome', () => {
    expect(text(ELDER_FIRST)).toMatch(/núcleo/i);
  });
});

describe('o segundo dia tem o que investigar antes dos Campos', () => {
  it('mãe com febre, água, rádio e a vizinha, nessa ordem', () => {
    let s = morning;
    const goals = [objectiveFor(s, 'livingroom', createCore())];
    for (const name of ['sofaMom', 'fridge', 'sofaMom', 'tv', 'neighbor']) {
      s = talk(s, name);
      goals.push(objectiveFor(s, 'livingroom', createCore()));
    }
    expect(s).toMatchObject({ momFever: true, hasWater: true, momTended: true, heardRadio: true, heardOfElder: true });
    expect(new Set(goals).size).toBe(goals.length);
    expect(goals.at(-1)).toMatch(/Campos/);
  });
  it('a vizinha só abre a janela depois do rádio', () => {
    expect(talk(morning, 'neighbor').heardOfElder).toBeFalsy();
  });
  it('quem bate na porta da casa azul fala com a vizinha', () => {
    const facingDoor = (s) => targetOf(mapFor('street', s), { x: 12, y: 6, facing: 'up' })?.interact;
    expect(facingDoor(morning)).toBe('neighbor');
    expect(facingDoor({ ...morning, metElder: true })).toBeUndefined();
  });
  it('a saída para os Campos pede a pista, e quem já conhece o velho passa', () => {
    const door = (s) => mapFor('street', s).doors.find((d) => d.targetMap === 'wilds');
    expect(door(morning).requires).toContain('heardOfElder');
    expect(door({ ...morning, metElder: true }).requires ?? []).not.toContain('heardOfElder');
    expect(mapFor('street', morning).objects.some((o) => o.interact === 'neighbor')).toBe(true);
  });
});

describe('o primeiro treino', () => {
  const core = createCore();
  it('vem logo depois de conhecer o velho e antes dos Ecos', () => {
    expect(elderStep(morning, core)).toBe('meet');
    expect(elderStep({ ...morning, metElder: true }, core)).toBe('firstTraining');
    expect(elderStep({ ...morning, metElder: true, seen: ['treino-onda'] }, core)).toBe('waitEcho');
  });
});
