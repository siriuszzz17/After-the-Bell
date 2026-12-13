import Phaser from 'phaser';
import { BUSTS } from '../graphics/bustArt.js';
import { forgeShots, paintShots, shotAt } from '../graphics/shots.js';
import { cuppedHand, fist, hilt, paletteOf } from '../graphics/cinemaArt.js';
import { isPure } from '../logic/appearance.js';
import { calm } from './aftermathFx.js';
import { createStage } from './cinemaStage.js';
import { TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

// A forja: a esfera vira espada e o elemento sobe pela mão. E avança um plano.
export class ForgeScene extends Phaser.Scene {
  constructor() {
    super('forge');
  }

  create({ affinity, onDone }) {
    const pure = isPure(this.registry.get('core'));
    this.onDone = onDone;
    this.reduced = calm();
    this.clock = 0;
    this.index = -1;
    this.scene.setVisible(false, 'ui');
    // punho, cabo e mãos pintados já aqui: no meio da cena o primeiro desenho dava um engasgo
    const sleeve = pure ? 'puro' : 'uniforme';
    fist(sleeve);
    hilt(affinity);
    cuppedHand(-1, sleeve);
    cuppedHand(1, sleeve);
    this.shots = forgeShots({ look: BUSTS[pure ? 'hero-pure' : 'hero'], affinity, sleeve: pure ? 'puro' : 'uniforme', calm: this.reduced });
    this.stage = createStage(this, 'cine-forge');
    const color = `#${paletteOf(affinity)[2].toString(16).padStart(6, '0')}`;
    this.title = this.add.text(166, 340, '', { fontFamily: FONT, fontSize: '46px', color }).setOrigin(0.5).setStroke('#05030a', 8).setDepth(6);
    this.add.text(620, 20, 'E: avançar', { fontFamily: FONT, fontSize: '18px', color: TEXT.dim }).setOrigin(1, 0.5).setDepth(6);
    for (const key of ['E', 'SPACE', 'ENTER']) this.input.keyboard.on(`keydown-${key}`, (e) => !e.repeat && this.skip());
    this.input.on('pointerdown', () => this.skip());
    this.cameras.main.fadeIn(500, 5, 3, 10);
  }

  skip() {
    const { index, local, start } = shotAt(this.shots, this.clock);
    if (local < 0.5) return;
    if (index < this.shots.length - 1) return void (this.clock = start + this.shots[index].seconds);
    this.leave();
  }

  update(_, delta) {
    this.clock += Math.min(delta, 100) / 1000;
    const { index, local } = shotAt(this.shots, this.clock);
    const shot = this.shots[index];
    if (index !== this.index) {
      this.index = index;
      if (shot.sound) audio.play(shot.sound);
      this.stage.caption(shot.title ? 'E para continuar' : shot.caption);
      this.title.setText(shot.title ?? '').setAlpha(0);
      if (shot.title) this.tweens.add({ targets: this.title, alpha: 1, duration: 700, delay: 300 });
    }
    // nos planos do punho a câmera chega perto devagar
    this.stage.camera(shot.focus && !this.reduced ? 1 + Math.min(1, local / shot.seconds) * 0.07 : 1, 190, 150);
    this.stage.draw(delta, (f) => paintShots(f, this.stage.spare, this.shots, this.clock));
  }

  leave() {
    const done = this.onDone;
    this.onDone = null;
    if (!done) return;
    this.cameras.main.fadeOut(400, 5, 3, 10);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.setVisible(true, 'ui');
      this.scene.stop();
      done();
    });
  }
}
