import Phaser from 'phaser';
import { AFTER_THE_CRACK, AT_THE_WINDOW } from '../data/dialogues.js';
import { AFTER_RIFT_SPOT } from '../data/aftermath.js';
import { cutsceneArt } from '../graphics/cutsceneArt.js';
import { generateCrack } from '../logic/crack.js';
import { openRift } from '../logic/StoryState.js';
import { audio } from '../audio/index.js';
import { drawCracks, drawPane, drawVoid, makeShards } from './riftFx.js';

export class CutsceneScene extends Phaser.Scene {
  constructor() {
    super('cutscene');
  }

  create() {
    cutsceneArt(this);
    this.ui = this.scene.get('ui');
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.crack = generateCrack({ seed: 11, start: [372, 0], end: [304, 318] });
    this.state = { grow: 0, open: 0, grip: 0, pane: 0 };
    this.eye = { open: 0, look: 0, pupil: 0.34 };
    audio.ambience([]);
    // o sinal da escola toca, e é depois dele que o céu se parte
    this.time.delayedCall(700, () => audio.play('schoolBell'));

    this.add.image(0, 0, 'cs-sky').setOrigin(0);
    this.clouds = [
      [90, 80, 'cs-cloud-a', 1],
      [470, 150, 'cs-cloud-a', 0.7],
      [330, 220, 'cs-cloud-b', 0.9],
      [560, 60, 'cs-cloud-b', 0.6],
    ].map(([x, y, key, scale]) => this.add.image(x, y, key).setScale(scale));
    this.gloom = this.add.rectangle(0, 0, 640, 480, 0x2a1046).setOrigin(0).setAlpha(0);
    this.rift = this.add.graphics();
    this.void = this.add.graphics();
    this.birds = this.makeBirds();
    this.add.image(0, 0, 'cs-town').setOrigin(0);
    // Cópia da cidade na cor da noite: escurece só o que é cidade, sem borda reta no céu.
    this.townShade = this.add.image(0, 0, 'cs-town').setOrigin(0).setTint(0x3a2358).setAlpha(0);
    this.add.image(0, 0, 'cs-room').setOrigin(0);
    this.roomShade = this.add.rectangle(0, 0, 640, 480, 0x1a0b2e).setOrigin(0).setAlpha(0);
    this.pane = this.add.graphics();
    // faixas de cinema, que fecham quando o céu começa a ceder
    this.bars = [this.add.rectangle(320, 0, 700, 68, 0x000000).setOrigin(0.5, 1), this.add.rectangle(320, 480, 700, 68, 0x000000).setOrigin(0.5, 0)];

    const onAction = (event) => {
      if (!event.repeat && this.ui.isOpen) this.ui.next();
    };
    this.input.keyboard.on('keydown-E', onAction);
    this.input.keyboard.on('keydown-SPACE', onAction);

    // Entrada suave: a luz clareia e o olhar se aproxima do vidro.
    this.cameras.main.fadeIn(1600, 214, 236, 250);
    this.cameras.main.setZoom(1.12);
    this.cameras.main.zoomTo(1, 2600, 'Sine.easeOut');
    this.time.delayedCall(2200, () => this.ui.open(AT_THE_WINDOW, () => this.breakTheSky()));
  }

  makeBirds() {
    return [[150, 118], [172, 106], [196, 124], [214, 112]].map(([x, y], i) => {
      const bird = this.add.graphics({ x, y });
      bird.lineStyle(2, 0x2f3556).strokePoints([{ x: -6, y: -3 }, { x: 0, y: 0 }, { x: 6, y: -3 }]);
      this.tweens.add({ targets: bird, scaleY: -0.4, duration: 260 + i * 40, yoyo: true, repeat: -1 });
      this.tweens.add({ targets: bird, x: x + 90, y: y - 8, duration: 14000 });
      return bird;
    });
  }

  // Primeiro um tique que ninguém entende, silêncio, e só então o céu cede, cada vez mais.
  breakTheSky() {
    const grow = (to, duration, delay, ease = 'Expo.easeOut') => ({ targets: this.state, grow: to, duration, delay, ease });
    this.tweens.add({ targets: this.bars[0], y: 46, duration: 1800, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.bars[1], y: 434, duration: 1800, ease: 'Sine.easeInOut' });
    this.time.delayedCall(700, () => audio.play('glassTick'));
    this.time.delayedCall(1500, () => audio.play('heartbeat'));
    this.tweens.chain({
      tweens: [
        { ...grow(0.13, 140, 2400), onStart: () => this.snap(0.6, 140, 0.003) },
        { ...grow(0.36, 220, 1600), onStart: () => this.snap(0.85, 240, 0.006) },
        { ...grow(0.64, 300, 1100), onStart: () => this.snap(1, 380, 0.01), onComplete: () => this.scatter() },
        { ...grow(1, 1700, 900, 'Cubic.easeIn'), onStart: () => this.groan() },
      ],
      onComplete: () => this.openTheRift(),
    });
  }

  jolt(duration, force) {
    if (!this.calm) this.cameras.main.shake(duration, force);
  }

  snap(volume, duration, force) {
    audio.play('glassCrack', { volume });
    this.jolt(duration, force);
  }

  groan() {
    audio.play('rumble');
    this.time.delayedCall(250, () => audio.play('tear', { volume: 0.7 }));
    this.jolt(1700, 0.007);
    this.tweens.add({ targets: this.state, pane: 0.5, duration: 200, delay: 1100, onStart: () => audio.play('glassTick') });
  }

  scatter() {
    audio.play('flutter');
    this.birds.forEach((bird, i) => {
      this.tweens.killTweensOf(bird);
      this.tweens.add({ targets: bird, x: i % 2 ? 700 : -60, y: bird.y - 60 - i * 20, duration: 1100, ease: 'Quad.easeIn' });
      this.tweens.add({ targets: bird, scaleY: -0.5, duration: 90, yoyo: true, repeat: -1 });
    });
  }

  openTheRift() {
    audio.play('glassShatter');
    audio.play('riftOpen', { volume: 0.8 });
    audio.ambience(['rift']);
    this.jolt(900, 0.02);
    this.state.pane = 1;
    this.tweens.add({ targets: this.state, open: 1, duration: 1700, ease: 'Back.easeOut' });
    this.tweens.add({ targets: this.gloom, alpha: 0.68, duration: 2600 });
    this.tweens.add({ targets: this.townShade, alpha: 0.78, duration: 2600 });
    this.tweens.add({ targets: this.roomShade, alpha: 0.34, duration: 2600 });
    this.tweens.add({ targets: this.cameras.main, zoom: 1.08, duration: 5000, ease: 'Sine.easeInOut' });
    // as nuvens são puxadas para dentro da fenda
    for (const cloud of this.clouds) {
      this.tweens.add({ targets: cloud, x: Phaser.Math.Linear(cloud.x, 340, 0.55), alpha: 0.2, duration: 6000 });
    }
    for (const shard of makeShards(this, this.crack, this.calm ? 8 : 28)) this.children.moveBelow(shard, this.birds[0]);
    this.time.delayedCall(2100, () => this.openTheEye());
  }

  // Dedos na borda, depois o olho: procura, para, e olha para a janela.
  openTheEye() {
    audio.play('whispers');
    this.tweens.add({ targets: this.state, grip: 1, duration: 1400, ease: 'Cubic.easeOut' });
    this.tweens.chain({
      tweens: [
        { targets: this.eye, open: 1, duration: 900, delay: 1100, ease: 'Cubic.easeInOut', onStart: () => audio.play('eyeOpen') },
        { targets: this.eye, look: -1, duration: 260, delay: 300 },
        { targets: this.eye, look: 1, duration: 320, delay: 380 },
        {
          targets: this.eye, look: 0, pupil: 0.12, duration: 130, delay: 420,
          onStart: () => {
            audio.play('glassCrack', { volume: 0.7 });
            audio.play('heartbeat');
            this.jolt(260, 0.012);
            if (!this.calm) this.cameras.main.zoomTo(1.2, 1500, 'Sine.easeOut');
          },
        },
      ],
      onComplete: () => this.time.delayedCall(1500, () => {
        audio.play('heartbeat');
        this.cameras.main.zoomTo(1.08, 900, 'Sine.easeInOut');
        this.ui.open(AFTER_THE_CRACK, () => this.backToClass());
      }),
    });
  }

  drawRift(time) {
    const { grow, open, pane } = this.state;
    this.rift.clear();
    this.void.clear();
    drawPane(this.pane, pane);
    if (grow <= 0) return;
    drawCracks(this.rift, this.crack, grow, open);
    drawVoid(this.void, this.crack, { ...this.state, eye: this.eye }, time);
  }

  update(time, delta) {
    for (const cloud of this.clouds) {
      if (this.state.open === 0) cloud.x += delta * 0.004 * cloud.scale;
    }
    this.drawRift(time);
  }

  // A visão se apaga e o protagonista volta a si na sala, já no mundo pós-fenda.
  backToClass() {
    this.cameras.main.fadeOut(2200, 18, 8, 34);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.registry.set('story', openRift(this.registry.get('story')));
      this.scene.start('map', { mapId: 'classroom', ...AFTER_RIFT_SPOT });
    });
  }
}
