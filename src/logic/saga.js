// A progressão dos atos 3 a 5 (sem Phaser).
export const BELLS = ['hospital', 'metro', 'dam', 'drowned'];

export const restoreBell = (story, id) =>
  (story.bells?.includes(id) ? story : { ...story, bells: BELLS.filter((b) => b === id || story.bells?.includes(b)) });

export const bellCount = (story) => story.bells?.length ?? 0;
export const betrayalReady = (story) => bellCount(story) === BELLS.length && !story.awakened;
export const actOf = (story) => (story.awakened ? 5 : bellCount(story) === BELLS.length ? 4 : story.nobilisBack ? 3 : story.ch4Open ? 2 : 1);

export function sagaObjective(story) {
  if (story.ending) return null;
  if (story.awakened) return 'Vá ao Salão do Sino, no arco a oeste dos Campos';
  if (betrayalReady(story)) return 'Volte à praça: algo está errado';
  return `Restaure os sinos (${bellCount(story)}/4): toque a pedra da praça`;
}
