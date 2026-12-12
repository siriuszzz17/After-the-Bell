import Phaser from 'phaser';
import { DAWN, DAY_TWO, MEDITATION, SETTLE } from '../data/dialogues.js';
import { completeEvent } from '../logic/StoryState.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const FADE = Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE;

// Em casa: a mãe, a noite com os colegas e o amanhecer. São métodos do MapScene.
export const homeScript = {
  // Cena escura com um título, por cima de tudo.
  showCard(text, hold, then) {
    const { width, height } = this.scale;
    const pin = (thing) => thing.setScrollFactor(0).setDepth(20000).setAlpha(0);
    this.cardVeil ??= pin(this.add.rectangle(0, 0, width, height, 0x0b0612).setOrigin(0));
    this.cardText ??= pin(
      this.add.text(width / 2, 190, '', { fontFamily: FONT, fontSize: '46px', color: '#fff6e0', align: 'center', wordWrap: { width: 560 } }).setOrigin(0.5),
    );
    this.cardText.setText(text).setAlpha(0);
    audio.play('card');
    if (text === 'Amanhecer.') audio.play('chirp', { delay: 1.2 });
    this.tweens.add({ targets: this.cardVeil, alpha: 1, duration: 700 });
    this.tweens.add({
      targets: this.cardText,
      alpha: 1,
      duration: 700,
      delay: 400,
      onComplete: () => this.time.delayedCall(hold, then),
    });
  },

  // Troca de sala com um fade longo, para cenas em que o tempo passa.
  carry() {
    this.scripted = true;
    this.cameras.main.fadeOut(800);
    this.cameras.main.once(FADE, () => this.scene.restart({ mapId: 'livingroom', x: 3, y: 3, facing: 'up' }));
  },

  settle({ id }) {
    this.setStory(completeEvent(this.story, id));
    this.time.delayedCall(900, () => this.say(SETTLE, () => this.nightfall()));
  },

  nightfall() {
    this.showCard('Anoiteceu.', 1500, () => {
      this.registry.set('story', { ...this.story, night: true });
      this.scene.restart({ mapId: 'livingroom', x: 6, y: 8, facing: 'up' });
    });
  },

  // O jantar no chão, a conversa e, de madrugada, a primeira meditação.
  vigil() {
    this.scripted = true;
    this.showCard('Madrugada.', 1400, () => {
      this.setStory({ ...this.story, meditated: true });
      this.say(MEDITATION, () => {
        this.showCard('Amanhecer.', 1500, () => this.say([...DAWN, ...DAY_TWO], () => this.dayTwo()));
      });
    });
  },

  // O segundo dia: a casa, a rua e os Campos da Fenda abertos.
  dayTwo() {
    this.registry.set('story', { ...this.story, night: false, dayTwo: true });
    this.cameras.main.fadeOut(600);
    this.cameras.main.once(FADE, () => this.scene.restart({ mapId: 'livingroom', x: 6, y: 8, facing: 'up' }));
  },
};
