// Quanto o abrigo da praça já cresceu (sem Phaser).
import { calendarDay } from './survival.js';

export function shelterLevel(story) {
  if (story.nobilisBack) return 4;
  if (story.ch4Rescued) return 3;
  if (story.ch4Open) return 2;
  return story.towerDone ? 1 : 0;
}

// A horta: cada canteiro anda um estágio por dia (0 semeado, 3 pronto) e depois é replantado.
export const cropStage = (story, plot) => (calendarDay(story) + plot) % 4;
