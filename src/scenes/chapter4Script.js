import { CHAPTER4_END, DAY_CARDS } from '../data/chapter4.js';
import { audio } from '../audio/index.js';
import { shake } from './aftermathFx.js';

const SQUARE_BACK = { mapId: 'square', x: 14, y: 7, facing: 'down' };

// O capítulo 4: os dias de procura e a chegada de Nobilis. São métodos do MapScene.
export const chapter4Script = {
  // Um cartão de dia depois de cada entrega à praça.
  dayCard(text) {
    this.scripted = true;
    this.showCard(text, 1600, () => this.scene.restart(SQUARE_BACK));
  },
  dayFood() { this.dayCard(DAY_CARDS.food); },
  dayMed() { this.dayCard(DAY_CARDS.medicine); },
  dayRescue() { this.dayCard(DAY_CARDS.rescue); },

  // Fim da conversa com Nobilis: ele se vai, o sino bate de novo e o capítulo fecha.
  chapter4End() {
    this.scripted = true;
    const him = this.npcs.get('nobilis');
    audio.play('schoolBell');
    shake(this, 400, 0.006);
    if (him) this.tweens.add({ targets: him, alpha: 0, duration: 900 });
    this.time.delayedCall(1200, () => this.showCard(CHAPTER4_END, 2800, () => this.scene.restart(SQUARE_BACK)));
  },
};
