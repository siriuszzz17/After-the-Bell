import Phaser from 'phaser';
import { calm } from './aftermathFx.js';
import { TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

// Quadros ilustrados das viradas da história: correntes, a máscara, o escuro, o reflexo e o despertar.
export class StoryScene extends Phaser.Scene {
  constructor() {
    super('story');
  }

  create({ panels, onDone }) {
    this.panels = panels;
    this.onDone = onDone;
    this.at = -1;
    this.armed = 0;
    this.add.rectangle(0, 0, 640, 480, 0x030207).setOrigin(0);
    this.art = this.add.graphics();
    this.face = this.add.image(320, 190, 'bust-hero').setScale(1.6).setVisible(false);
    this.text = this.add.text(320, 390, '', { fontFamily: FONT, fontSize: '27px', color: TEXT.cream, align: 'center', wordWrap: { width: 540 } }).setOrigin(0.5);
    this.add.text(618, 468, 'E ▸', { fontFamily: FONT, fontSize: '20px', color: TEXT.dim }).setOrigin(1);
    for (const k of ['E', 'SPACE', 'ENTER']) this.input.keyboard.on(`keydown-${k}`, (e) => !e.repeat && this.next());
    this.input.on('pointerdown', () => this.next());
    this.next();
  }

  next() {
    if (this.time.now < this.armed) return;
    this.armed = this.time.now + 500;
    const panel = this.panels[++this.at];
    if (!panel) {
      this.scene.stop();
      return this.onDone?.();
    }
    this.paint(panel.art);
    this.text.setText(panel.text).setAlpha(0);
    this.tweens.add({ targets: this.text, alpha: 1, duration: 700 });
  }

  paint(art) {
    const g = this.art.clear();
    this.tweens.killTweensOf([this.art, this.face]);
    g.setAlpha(0);
    this.face.setVisible(false);
    this.tweens.add({ targets: g, alpha: 1, duration: 900 });
    const glow = (x, y, r, color) => {
      for (let i = 6; i > 0; i--) g.fillStyle(color, 0.045).fillCircle(x, y, (r * i) / 6);
    };
    const show = (key, tint) => {
      this.face.setTexture(key).setVisible(true).setAlpha(0).setY(200);
      if (tint) this.face.setTint(tint);
      else this.face.clearTint();
      this.tweens.add({ targets: this.face, alpha: 1, y: 190, duration: 1200 });
    };
    if (art === 'chains') {
      audio.play('thud');
      glow(320, 80, 260, 0x8a7ab0);
      for (const [x0, x1] of [[60, 250], [580, 390]]) {
        for (let i = 0; i < 16; i++) {
          const t = i / 15;
          g.lineStyle(6, 0x6a6478).strokeEllipse(x0 + (x1 - x0) * t, 20 + t * 220 + Math.sin(t * Math.PI) * 40, i % 2 ? 14 : 26, i % 2 ? 26 : 14);
        }
      }
      show('bust-hero', 0x6a6090);
    } else if (art === 'mask') {
      audio.play('shadowRise');
      glow(320, 190, 280, 0xc8304a);
      show('bust-nobilis');
    } else if (art === 'dark') {
      audio.play('heartbeat');
      glow(320, 190, 120, 0x4a2a6a);
      // duas cadeiras vazias
      for (const x of [220, 420]) g.fillStyle(0x3a3050).fillRect(x - 26, 190, 52, 8).fillRect(x + 18, 130, 8, 130).fillRect(x - 26, 198, 8, 62);
    } else if (art === 'reflex') {
      audio.play('heartbeat');
      glow(320, 190, 280, 0x9a70e0);
      for (let i = 0; i < 14; i++) g.fillStyle(0x3a2060, 0.7).fillTriangle(i * 50 - 20, 320, i * 50 + 8, 160 + ((i * 53) % 110), i * 50 + 36, 320);
      show('bust-hero-pure', 0xc8b8f0);
    } else {
      audio.play('waveCrit');
      glow(320, 190, 320, 0xe0222f);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        g.lineStyle(3, i % 2 ? 0xe0222f : 0xecebf4, 0.7).strokePoints([{ x: 320 + Math.cos(a) * 110, y: 190 + Math.sin(a) * 100 }, { x: 320 + Math.cos(a) * 340, y: 190 + Math.sin(a) * 300 }]);
      }
      show('bust-hero-pure');
      if (!calm()) this.cameras.main.shake(500, 0.008);
    }
  }
}
