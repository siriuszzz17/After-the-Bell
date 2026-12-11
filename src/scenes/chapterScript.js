import Phaser from 'phaser';
import {
  BELL_VISION, CHAPTER_END, PENDULUM_AFFINITY, PENDULUM_FREE, SQUARE_PLAN, TOWER_DONE,
} from '../data/chapter.js';
import { audio } from '../audio/index.js';
import { shake } from './aftermathFx.js';

const FADE = Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE;

// O capítulo 2: reencontro, casas, torre e praça. São métodos do MapScene.
export const chapterScript = {
  // Fim do reencontro: Zack e Emy saem do lugar onde esperavam e passam a seguir o herói.
  reunite() {
    const spots = this.map.npcs.map(({ x, y, facing }) => ({ x, y, facing }));
    for (const sprite of this.npcs.values()) sprite.destroy();
    this.npcs.clear();
    this.setStory({ ...this.story, reunited: true });
    this.gatherParty(spots);
    this.resume();
  },

  // Depois de visitar uma das casas: se já viu as duas, a praça se abre.
  visitDone() {
    const { zackVisited, emyVisited, plazaOpen } = this.story;
    if (zackVisited && emyVisited && !plazaOpen) {
      this.setStory({ ...this.story, plazaOpen: true });
      this.ui.toast('A praça do relógio está aberta');
    }
    this.resume();
  },

  // O pêndulo: a primeira vez que o controle do núcleo é posto à prova fora das lições.
  pendulum() {
    this.scripted = true;
    const affinity = this.registry.get('core')?.affinity ?? 'none';
    this.say([...PENDULUM_AFFINITY[affinity], ...PENDULUM_FREE], () => {
      audio.play('schoolBell');
      shake(this, 700, 0.01);
      this.time.delayedCall(900, () => {
        this.say(BELL_VISION, () => {
          this.say(TOWER_DONE, () => {
            this.setStory({ ...this.story, towerDone: true });
            this.cameras.main.fadeOut(600);
            this.cameras.main.once(FADE, () => this.scene.restart({ mapId: 'square', x: 13, y: 6, facing: 'down' }));
          });
        });
      });
    });
  },

  // A praça acorda: depois da conversa, o plano e o fim do capítulo.
  squarePlan() {
    this.time.delayedCall(500, () => this.say(SQUARE_PLAN, () => this.endChapter()));
  },

  endChapter() {
    this.scripted = true;
    this.showCard(CHAPTER_END, 2200, () => {
      for (const { sprite } of this.party) sprite.destroy();
      this.party = [];
      // As sombras voltam aos Campos: aqui começa a farm.
      this.registry.set('story', { ...this.story, farmOpen: true });
      this.scene.restart({ mapId: 'square', x: 14, y: 7, facing: 'down' });
    });
  },
};
