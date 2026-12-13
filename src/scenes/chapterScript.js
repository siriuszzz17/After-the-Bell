import Phaser from 'phaser';
import {
  BELL_VISION, CHAPTER_END, CHAPTER3_END, CRYSTAL_TAKEN, DEFEND_END, DEFEND_LOST, DEFEND_SECOND, PENDULUM_AFFINITY, PENDULUM_FREE,
  SQUARE_PLAN, TOWER_DONE,
} from '../data/chapter.js';
import { enemyById } from '../data/enemies.js';
import { rewardFor } from '../logic/battle.js';
import { tierOf } from '../logic/icor.js';
import { absorbEnergy, addItem } from '../systems/CoreSystem.js';
import { completeEvent } from '../logic/StoryState.js';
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

  // Capítulo 3: o cristal do telhado. O herói o pega, o sino bate sozinho e a horda segue para a praça.
  takeCrystal() {
    this.scripted = true;
    const core = this.registry.get('core');
    if (core) this.registry.set('core', addItem(core, 'cristal-ciano'));
    audio.play('icor');
    shake(this, 500, 0.008);
    this.setStory({ ...this.story, roofDone: true });
    this.time.delayedCall(600, () => {
      audio.play('schoolBell');
      this.say(CRYSTAL_TAKEN, () => {
        this.cameras.main.fadeOut(600);
        this.cameras.main.once(FADE, () => this.scene.restart({ mapId: 'square', x: 14, y: 7, facing: 'down' }));
      });
    });
  },

  // A defesa da praça: duas sombras em sequência. Perder não custa nada, só o fôlego.
  defendSquare() {
    this.scripted = true;
    const wave = (id, next) => this.fight(enemyById(id), (over) => {
      if (over === 'won') return this.collectWave(enemyById(id), next);
      this.say(DEFEND_LOST, () => wave(id, next));
    });
    wave('sombra-fraca', () => this.say(DEFEND_SECOND, () => wave('sombra-densa', () => this.finishDefense())));
  },

  collectWave(enemy, next) {
    const core = this.registry.get('core');
    const reward = rewardFor(enemy, core, Math.random, tierOf(this.mapId));
    this.registry.set('core', absorbEnergy(core, reward.energy));
    audio.play('icor', { delay: 0.3 });
    this.ui.toast(`+${reward.energy} de Ícor`);
    this.time.delayedCall(700, next);
  },

  finishDefense() {
    this.say(DEFEND_END, () => {
      this.setStory({ ...completeEvent(this.story, 'square-defended'), plazaDefended: true });
      this.showCard(CHAPTER3_END, 2400, () => this.scene.restart({ mapId: 'square', x: 14, y: 7, facing: 'down' }));
    });
  },
};
