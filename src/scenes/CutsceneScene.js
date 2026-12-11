import Phaser from 'phaser';
import { AFTER_THE_CRACK, AT_THE_WINDOW } from '../data/dialogues.js';
import { AFTER_RIFT_SPOT } from '../data/aftermath.js';
import { cutsceneArt } from '../graphics/cutsceneArt.js';
import { generateCrack, visibleSegments } from '../logic/crack.js';
import { openRift } from '../logic/StoryState.js';
import { audio } from '../audio/index.js';

const snap = (v) => Math.round(v / 2) * 2; // mantém a fenda na grade de pixel art

export class CutsceneScene extends Phaser.Scene {
  constructor() {
    super('cutscene');
  }

  create() {
    cutsceneArt(this);
    this.ui = this.scene.get('ui');
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.crack = generateCrack({ seed: 11, start: [372, 0], end: [304, 318] });
    this.state = { grow: 0, open: 0 };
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
    this.glow = this.add.graphics();
    this.rift = this.add.graphics();
    this.stars = this.add.graphics();
    this.birds = this.makeBirds();
    this.add.image(0, 0, 'cs-town').setOrigin(0);
    // Cópia da cidade na cor da noite: escurece só o que é cidade, sem borda reta no céu.
    this.townShade = this.add.image(0, 0, 'cs-town').setOrigin(0).setTint(0x3a2358).setAlpha(0);
    this.add.image(0, 0, 'cs-room').setOrigin(0);
    this.roomShade = this.add.rectangle(0, 0, 640, 480, 0x1a0b2e).setOrigin(0).setAlpha(0);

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

  // Um estalo curto, depois silêncio, depois avança mais: o ritmo do susto.
  breakTheSky() {
    const grow = (to, duration, delay, ease = 'Expo.easeOut') => ({ targets: this.state, grow: to, duration, delay, ease });
    this.tweens.chain({
      tweens: [
        { ...grow(0.12, 220, 1400), onStart: () => this.jolt(120, 0.002) },
        { ...grow(0.34, 320, 1500), onStart: () => this.jolt(220, 0.004) },
        { ...grow(0.62, 450, 900), onStart: () => this.jolt(380, 0.007), onComplete: () => this.scatter() },
        { ...grow(1, 1400, 700, 'Cubic.easeIn'), onStart: () => this.jolt(1500, 0.006) },
      ],
      onComplete: () => this.openTheRift(),
    });
  }

  jolt(duration, force, silent = false) {
    if (!silent) audio.play(duration > 1000 ? 'rumble' : 'crack', { volume: duration > 1000 ? 0.8 : Math.min(1, force * 140) });
    if (!this.calm) this.cameras.main.shake(duration, force);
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
    audio.play('riftOpen');
    audio.ambience(['rift']);
    this.jolt(2600, 0.011, true);
    this.tweens.add({ targets: this.state, open: 1, duration: 2600, ease: 'Cubic.easeOut' });
    this.tweens.add({ targets: this.gloom, alpha: 0.62, duration: 2600 });
    this.tweens.add({ targets: this.townShade, alpha: 0.7, duration: 2600 });
    this.tweens.add({ targets: this.roomShade, alpha: 0.3, duration: 2600 });
    this.tweens.add({ targets: this.cameras.main, zoom: 1.08, duration: 5000, ease: 'Sine.easeInOut' });
    // as nuvens são puxadas para dentro da fenda
    for (const cloud of this.clouds) {
      this.tweens.add({ targets: cloud, x: Phaser.Math.Linear(cloud.x, 340, 0.55), alpha: 0.35, duration: 6000 });
    }
    this.dropShards();
    this.time.delayedCall(3400, () => this.ui.open(AFTER_THE_CRACK, () => this.backToClass()));
  }

  dropShards() {
    audio.play('shards');
    const trunk = this.crack.filter((s) => s.depth === 0);
    for (let i = 0; i < 16; i++) {
      const [x, y] = trunk[i % trunk.length].to;
      const shard = this.add.triangle(x, y, 0, 0, 9, 3, 3, 12, i % 3 ? 0xaed9f5 : 0xe9dcff);
      this.children.moveBelow(shard, this.birds[0]);
      this.tweens.add({
        targets: shard,
        x: x + Phaser.Math.Between(-90, 90),
        y: 380,
        angle: Phaser.Math.Between(-420, 420),
        delay: i * 150,
        duration: Phaser.Math.Between(1500, 2600),
        ease: 'Quad.easeIn',
        onComplete: () => shard.destroy(),
      });
    }
  }

  drawRift(time) {
    const { grow, open } = this.state;
    this.glow.clear();
    this.rift.clear();
    this.stars.clear();
    if (grow <= 0) return;

    const segments = visibleSegments(this.crack, grow);
    const widthOf = (s) => s.width * (1 + open * (s.depth === 0 ? 4.5 : 1.4));
    const stroke = (graphics, extra, color, alpha, every) => {
      graphics.fillStyle(color, alpha);
      for (const s of segments) {
        const size = Math.max(2, snap(widthOf(s) + extra));
        const steps = Math.ceil(Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1]) / every);
        for (let i = 0; i <= steps; i++) {
          const t = steps ? i / steps : 0;
          const x = s.from[0] + (s.to[0] - s.from[0]) * t;
          const y = s.from[1] + (s.to[1] - s.from[1]) * t;
          graphics.fillRect(snap(x - size / 2), snap(y - size / 2), size, size);
        }
      }
    };
    stroke(this.glow, 14 + open * 22, 0x7b3fb8, 0.035 + open * 0.02, 6);
    stroke(this.rift, 4, 0xd9bdff, 1, 2);
    stroke(this.rift, 0, 0x0d0618, 1, 2);

    if (open < 0.3) return;
    const trunk = segments.filter((s) => s.depth === 0);
    for (let i = 0; i < 42; i++) {
      const s = trunk[i % trunk.length];
      const t = (i * 0.37) % 1;
      const spread = Math.sin(i * 91.7) * widthOf(s) * 0.32;
      const x = s.from[0] + (s.to[0] - s.from[0]) * t + spread;
      const y = s.from[1] + (s.to[1] - s.from[1]) * t;
      const twinkle = 0.4 + 0.6 * Math.abs(Math.sin(time / 380 + i));
      this.stars.fillStyle(i % 7 ? 0xffffff : 0xff6b8a, twinkle * open).fillRect(snap(x), snap(y), 2, 2);
    }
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
