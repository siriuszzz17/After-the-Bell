// A pedra da praça (sem Phaser): quanto dela já saiu do chão.
export const STONE_FULL = 4;

export function stoneStage(story) {
  if (story.nobilisBack) return STONE_FULL; // Nobilis pediu os sinos: ela termina de sair
  if (story.ch4Done) return 3;
  if (story.ch4Open) return 2;
  return story.towerDone ? 1 : 0;
}
