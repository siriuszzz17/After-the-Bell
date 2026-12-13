import Phaser from 'phaser';
import { PORTRAIT_TEXT } from '../data/dialogues.js';
import { FONT } from './UIScene.js';

// O espelho mostra o protagonista de corpo inteiro... quase: um retrato detalhado.
export class PortraitScene extends Phaser.Scene {
  constructor() {
    super('portrait');
  }

  create({ pure, onDone }) {
    // depois da fenda o espelho não sorri mais
    const after = this.registry.get('story')?.riftOpened;
    this.onDone = onDone;
    this.done = false;
    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.82).setOrigin(0);
    const image = this.add.image(48, 16, pure ? 'portrait-pure' : after ? 'portrait-after' : 'portrait').setOrigin(0).setScale(pure ? 1 : 2).setAlpha(0);
    this.tweens.add({ targets: image, alpha: 1, duration: 500 });

    const lines = PORTRAIT_TEXT[pure ? 'pure' : after ? 'after' : 'normal'];
    const text = this.add
      .text(438, 120, lines.join('\n'), { fontFamily: FONT, fontSize: '26px', color: '#fff6e0', lineSpacing: 6 })
      .setAlpha(0);
    this.tweens.add({ targets: text, alpha: 1, duration: 600, delay: 400 });
    const hint = this.add
      .text(438, 430, '[E] fechar', { fontFamily: FONT, fontSize: '22px', color: '#b9a8cc' })
      .setAlpha(0);
    this.tweens.add({ targets: hint, alpha: 1, duration: 400, delay: 900 });

    const close = (event) => {
      if (event.repeat || this.done || this.time.now < 700) return;
      this.done = true;
      this.scene.stop();
      this.onDone?.();
    };
    this.input.keyboard.on('keydown-E', close);
    this.input.keyboard.on('keydown-SPACE', close);
    this.input.keyboard.on('keydown-ENTER', close);
  }
}
