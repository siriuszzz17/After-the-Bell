import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { missionDetails } from '../src/logic/missionDetails.js';
import { SIDE_QUESTS } from '../src/data/sideQuests.js';
import { createStoryState, objectiveFor } from '../src/logic/StoryState.js';

// Todo texto literal de objetivo nos arquivos de lógica (com o trecho antes de qualquer ${...}).
const goals = ['StoryState', 'saga'].flatMap((file) => {
  const code = readFileSync(`src/logic/${file}.js`, 'utf8');
  return [...code.matchAll(/(['`])((?:Arrume|Fale|Tome|Saia|Saiam|Atravesse|Entre|Sente|Visite|Vá|Volte|Converse|Procure|Suba|Escute|Examine|Defenda|Leve|Conte|Ache|Veja|Busque|Ligue|Pergunte|Siga|Encontre|Forje|Escolha|Treine|Derrote|Consiga|Restaure|Fujam|Nobilis em)\b[^'`\n]*?)(?:\1|\$\{)/g)].map((m) => m[2]);
});

describe('detalhes da missão (tecla U)', () => {
  it('todo objetivo tem explicação', () => {
    expect(goals.length).toBeGreaterThan(40);
    const story = createStoryState();
    expect(goals.filter((goal) => missionDetails(goal, story, null).length === 0)).toEqual([]);
  });

  it('o objetivo inicial é explicado', () => {
    const story = createStoryState();
    expect(missionDetails(objectiveFor(story, 'bedroom'), story, null)[0]).toContain('guarda-roupa');
  });

  it('cada missão de refino tem passos', () => {
    for (const [id, quest] of Object.entries(SIDE_QUESTS)) {
      const stage = id === 'recado-helena' || id === 'cacada-errantes-2' || ['recado-bia', 'cacada-densas-2', 'cacada-ancestral'].includes(id) ? 'puro' : 'neutro';
      const core = { stage, rawEnergy: 0, items: {} };
      // marca como feitas as missões anteriores da mesma classe
      const others = Object.keys(SIDE_QUESTS).filter((other) => other !== id);
      const story = {
        ...createStoryState(),
        seen: others.filter((other) => SIDE_QUESTS[other].kind === 'seen'),
        kills: Object.fromEntries(Object.values(SIDE_QUESTS).filter((q) => q.kind === 'hunt' && q !== quest).map((q) => [q.enemy, 99])),
      };
      if (quest.kind === 'hunt') story.kills[quest.enemy] = 0;
      expect(missionDetails(`Missão: ${quest.name}`, story, core), id).not.toEqual([]);
    }
  });

  it('separa a missão do velho do objetivo principal', () => {
    const story = { ...createStoryState(), seen: ['recado-orlando', 'recado-bia'], kills: { 'sombra-fraca': 99, 'sombra-densa': 99, 'sombra-ancestral': 1 } };
    const core = { stage: 'puro', rawEnergy: 0, items: {} };
    const lines = missionDetails('Busque o badalo nas Ruínas Suspensas, pela fenda dos Campos · Missão: O recado da Dra. Helena', story, core);
    const header = lines.findIndex((line) => line.includes('velho'));
    expect(header).toBe(2);
    expect(lines[header + 1]).toContain('Dra. Helena');
    expect(missionDetails('Missão: O recado da Dra. Helena', story, core)[0]).not.toContain('velho');
  });
});
