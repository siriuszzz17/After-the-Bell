// As noites até Nobilis voltar. Cada sombra que cai faz o relógio da torre andar: seis sombras, uma noite.
// Sem Phaser. A contagem só começa quando Nobilis vai embora (`moonBase` guarda quantas sombras já tinham caído).
export const KILLS_PER_NIGHT = 6;
export const NIGHTS = 3;

export const totalKills = (story) => Object.values(story.kills ?? {}).reduce((sum, n) => sum + n, 0);

export function nightsLeft(story) {
  if (!story.ch4Done) return NIGHTS;
  const passed = Math.floor((totalKills(story) - (story.moonBase ?? 0)) / KILLS_PER_NIGHT);
  return Math.max(0, NIGHTS - Math.max(0, passed));
}

// Uma decisão do jogador fica guardada em `story.choices`.
export const choiceOf = (story, id) => story.choices?.[id] ?? null;
export const withChoice = (story, id, value) => ({ ...story, choices: { ...story.choices, [id]: value } });
