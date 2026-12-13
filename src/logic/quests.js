import { CORE_STAGES, ITEM_NAMES, planOf } from '../systems/CoreSystem.js';
import { SIDE_QUESTS, SIDE_QUESTS_FOR } from '../data/sideQuests.js';
// As missões de história que o refino exige, além de energia e itens.
export const ECHOES = ['eco-1', 'eco-2', 'eco-3'];

// O Núcleo Corrompido tem três lições com o velho, nesta ordem. A espada depende da afinidade, então a escolha vem antes.
export const LESSONS = ['licao-afinidade', 'licao-espada', 'licao-controle'];

export const LESSON_NAMES = { 'licao-afinidade': 'Lição: escolher a afinidade', 'licao-espada': 'Lição: forjar a espada', 'licao-controle': 'Lição: controlar' };

// Missões que cada refino pede (pela classe atual do núcleo).
const REQUIRED = { quebrado: ECHOES, ...SIDE_QUESTS_FOR, corrompido: [...LESSONS, ...SIDE_QUESTS_FOR.corrompido] };

// Quantas sombras de cada tipo já caíram.
export const killsOf = (story, enemy) => story.kills?.[enemy] ?? 0;

// Esta missão já foi cumprida? Caçadas contam sombras derrubadas; as demais, acontecimentos vistos.
export function questDone(story, id) {
  const quest = SIDE_QUESTS[id];
  if (quest?.kind === 'hunt') return killsOf(story, quest.enemy) >= quest.count;
  return story.seen.includes(id);
}

// Texto da missão com o progresso, para o inventário e o objetivo.
export function questLabel(story, id) {
  const quest = SIDE_QUESTS[id];
  if (quest?.kind === 'hunt') return `${quest.name} ${Math.min(killsOf(story, quest.enemy), quest.count)}/${quest.count}`;
  return quest?.name ?? LESSON_NAMES[id] ?? id;
}

// As missões secundárias que o refino da classe atual cobra (vazio antes do Neutro).
export const sideQuestsOf = (core) => SIDE_QUESTS_FOR[core.stage] ?? [];

export const echoesFound = (story) => ECHOES.filter((id) => story.seen.includes(id)).length;

// O que ainda falta cumprir para refinar o núcleo atual.
export function questsMissing(story, core) {
  return (REQUIRED[core.stage] ?? []).filter((id) => !questDone(story, id));
}

// A próxima lição do velho, ou null se o núcleo não está em treino.
export const nextLesson = (story, core) => (core.stage === 'corrompido' ? (LESSONS.find((id) => !questDone(story, id)) ?? null) : null);

// Tudo o que o próximo refino pede, cumprido ou não, para a mesa do refino. null quando não há próximo refino.
export function refinementPlan(story, core) {
  const plan = planOf(core);
  if (!plan) return null;
  const needs = (REQUIRED[core.stage] ?? []).map((id) => ({
    label: ECHOES.includes(id) ? `Eco da Fenda ${ECHOES.indexOf(id) + 1}` : questLabel(story, id),
    done: questDone(story, id),
  }));
  if (plan.energy) needs.push({ label: `Ícor ${Math.min(core.rawEnergy, plan.energy)}/${plan.energy}`, done: core.rawEnergy >= plan.energy });
  for (const [id, count] of Object.entries(plan.items)) needs.push({ label: ITEM_NAMES[id], done: (core.items[id] ?? 0) >= count });
  return { stage: core.stage, next: CORE_STAGES[CORE_STAGES.indexOf(core.stage) + 1], needs, ready: needs.every((n) => n.done) };
}
