// As missões de história que o refino exige, além de energia e itens.
export const ECHOES = ['eco-1', 'eco-2', 'eco-3'];

// O Núcleo Corrompido tem três lições com o velho, nesta ordem. A escolha da afinidade fica no meio.
export const LESSONS = ['licao-respirar', 'licao-afinidade', 'licao-controle'];

export const LESSON_NAMES = { 'licao-respirar': 'Lição: respirar', 'licao-afinidade': 'Lição: escolher a afinidade', 'licao-controle': 'Lição: controlar' };

// Missões que cada refino pede (pela classe atual do núcleo).
const REQUIRED = { quebrado: ECHOES, corrompido: LESSONS };

export const echoesFound = (story) => ECHOES.filter((id) => story.seen.includes(id)).length;

// O que ainda falta cumprir para refinar o núcleo atual.
export function questsMissing(story, core) {
  return (REQUIRED[core.stage] ?? []).filter((id) => !story.seen.includes(id));
}

// A próxima lição do velho, ou null se o núcleo não está em treino.
export const nextLesson = (story, core) => (core.stage === 'corrompido' ? (questsMissing(story, core)[0] ?? null) : null);
