import Phaser from 'phaser';
import { calm } from './aftermathFx.js';
import { TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';
import { bustKey } from '../graphics/bustArt.js';
import { shatter } from '../logic/crack.js';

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
    // cinzas subindo e faixas de cinema
    if (!calm()) {
      for (let i = 0; i < 26; i++) {
        const mote = this.add.rectangle((i * 97) % 640, 340 + ((i * 53) % 140), 2, 2, i % 3 ? 0x8d7ab0 : 0xc8304a, 0.7);
        this.tweens.add({ targets: mote, y: -10, x: mote.x + (i % 2 ? 30 : -30), alpha: 0, duration: 5000 + ((i * 431) % 4000), delay: (i * 190) % 3000, repeat: -1 });
      }
    }
    this.add.rectangle(0, 0, 640, 28, 0x000000).setOrigin(0).setDepth(2);
    this.add.rectangle(0, 452, 640, 28, 0x000000).setOrigin(0).setDepth(2);
    this.add.text(618, 468, 'E ▸', { fontFamily: FONT, fontSize: '20px', color: TEXT.dim }).setOrigin(1).setDepth(3);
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
    this.mood = null;
    this.cameras.main.setZoom(1);
    if (!calm()) this.cameras.main.zoomTo(1.05, 6000, 'Sine.easeOut');
    g.setAlpha(0);
    this.face.setVisible(false);
    this.tweens.add({ targets: g, alpha: 1, duration: 900 });
    const glow = (x, y, r, color) => {
      for (let i = 6; i > 0; i--) g.fillStyle(color, 0.045).fillCircle(x, y, (r * i) / 6);
    };
    const show = (name, mood, tint) => {
      this.mood = { name, mood };
      this.face.setTexture(bustKey(this, name, mood)).setVisible(true).setAlpha(0).setY(200);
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
      show('hero', 'dor', 0x6a6090);
    } else if (art === 'mask') {
      audio.play('shadowRise');
      this.time.delayedCall(900, () => audio.play('glassCrack'));
      glow(320, 190, 280, 0xc8304a);
      const web = shatter({ seed: 31, center: [320, 150], radius: 250, rays: 13, rings: 3 });
      g.lineStyle(1, 0xf4e8ee, 0.5);
      for (const path of [...web.rays, ...web.rings]) g.strokePoints(path.map(([x, y]) => ({ x, y })));
      show('nobilis', 'neutro');
    } else if (art === 'dark') {
      audio.play('heartbeat');
      this.time.delayedCall(600, () => audio.play('whispers'));
      glow(320, 190, 120, 0x4a2a6a);
      // duas cadeiras vazias
      for (const x of [220, 420]) g.fillStyle(0x3a3050).fillRect(x - 26, 190, 52, 8).fillRect(x + 18, 130, 8, 130).fillRect(x - 26, 198, 8, 62);
    } else if (art === 'reflex') {
      audio.play('heartbeat');
      glow(320, 190, 280, 0x9a70e0);
      for (let i = 0; i < 14; i++) g.fillStyle(0x3a2060, 0.7).fillTriangle(i * 50 - 20, 320, i * 50 + 8, 160 + ((i * 53) % 110), i * 50 + 36, 320);
      audio.play('glassTick');
      show('hero-pure', 'serio', 0xc8b8f0);
    } else {
      audio.play('glassShatter');
      audio.play('waveCrit');
      glow(320, 190, 320, 0xe0222f);
      for (let i = 0; i < 22; i++) {
        const a = (i / 22) * Math.PI * 2;
        g.lineStyle(3, i % 2 ? 0xe0222f : 0xecebf4, 0.7).strokePoints([{ x: 320 + Math.cos(a) * 110, y: 190 + Math.sin(a) * 100 }, { x: 320 + Math.cos(a) * 340, y: 190 + Math.sin(a) * 300 }]);
      }
      show('hero-pure', 'raiva');
      if (!calm()) this.cameras.main.shake(500, 0.008);
    }
  }

  // o rosto dos quadros também pisca
  update(time) {
    if (this.mood) this.face.setTexture(bustKey(this, this.mood.name, this.mood.mood, { blink: time % 3100 < 140 }));
  }
}
