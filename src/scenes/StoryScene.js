import Phaser from 'phaser';
import { createFrame, dissolve } from '../graphics/cinemaArt.js';
import { DRAMA as BASE } from '../graphics/dramaArt.js';
import { STORY_ART } from '../graphics/storyArt.js';
import { calm } from './aftermathFx.js';
import { createStage } from './cinemaStage.js';
import { TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const DRAMA = { ...BASE, ...STORY_ART };
const CROSS = 0.45; // segundos de um quadro dissolvendo no outro
const ARM = 0.35; // antes disso o toque não avança

// Cutscenes das viradas da história: quadros animados (graphics/dramaArt.js) com legenda. E avança.
export class StoryScene extends Phaser.Scene {
  constructor() {
    super('story');
  }

  create({ panels, onDone }) {
    this.panels = panels;
    this.onDone = onDone;
    this.reduced = calm();
    this.at = -1;
    this.clock = 0;
    this.since = 0;
    this.before = null;
    this.leaving = false;
    this.add.rectangle(0, 0, 640, 480, 0x05030a).setOrigin(0);
    this.stage = createStage(this, 'cine-story', { top: 32, bottom: 86 });
    this.spare = createFrame();
    this.speaker = this.add.text(24, 408, '', { fontFamily: FONT, fontSize: '22px', color: TEXT.gold }).setOrigin(0, 0.5).setDepth(7).setStroke('#05030a', 6);
    this.add.text(622, 16, 'E ▸', { fontFamily: FONT, fontSize: '18px', color: TEXT.dim }).setOrigin(1, 0.5).setDepth(6);
    for (const key of ['E', 'SPACE', 'ENTER']) this.input.keyboard.on(`keydown-${key}`, (e) => !e.repeat && this.next());
    this.input.on('pointerdown', () => this.next());
    this.cameras.main.fadeIn(700, 5, 3, 10);
    this.show(0);
  }

  show(index) {
    const last = this.panels[this.at];
    const panel = this.panels[index];
    // a mesma pintura segue animando; outra dissolve por cima da anterior
    if (last?.art !== panel.art) {
      this.before = last ? { art: last.art, clock: this.clock } : null;
      this.clock = 0;
    }
    this.at = index;
    this.since = 0;
    this.speaker.setText(panel.speaker ?? '');
    this.stage.caption(panel.text);
    if (panel.sound) audio.play(panel.sound);
  }

  next() {
    if (this.leaving || this.since < ARM) return;
    if (this.at < this.panels.length - 1) return void this.show(this.at + 1);
    this.leaving = true;
    this.cameras.main.fadeOut(600, 5, 3, 10);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop();
      this.onDone?.();
    });
  }

  update(_, delta) {
    const step = Math.min(delta, 100) / 1000;
    this.clock += step;
    this.since += step;
    this.stage.draw(delta, (frame) => {
      DRAMA[this.panels[this.at].art](frame, this.clock, this.reduced);
      if (!this.before || this.clock >= CROSS) return;
      DRAMA[this.before.art](this.spare, this.before.clock + this.clock, this.reduced);
      dissolve(frame, this.spare, this.clock / CROSS);
    });
  }
}
