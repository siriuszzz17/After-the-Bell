// As missões de história que o refino exige, além de energia e itens.
export const ECHOES = ['eco-1', 'eco-2', 'eco-3'];

// Missões que cada refino pede (pela classe atual do núcleo).
const REQUIRED = { quebrado: ECHOES };

export const echoesFound = (story) => ECHOES.filter((id) => story.seen.includes(id)).length;

// O que ainda falta cumprir para refinar o núcleo atual.
export function questsMissing(story, core) {
  return (REQUIRED[core.stage] ?? []).filter((id) => !story.seen.includes(id));
}
