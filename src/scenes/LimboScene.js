import Phaser from 'phaser';
import { LIMBO_LINES } from '../data/dialogues.js';
import { audio } from '../audio/index.js';
import { calm } from './aftermathFx.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const CX = 320;
const BOX = { x: 40, y: 342, w: 560, h: 128 }; // cabem 3 linhas de fala
const rand = (seed) => {
  let state = seed;
  return () => ((state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32);
};

// O limbo: um lugar escuro, cristais sombrios e, no meio, um cristal enorme que reflete o protagonista
// como ele poderia ser. Sem clarão: a luz vem só de um halo violeta, baixo, que pulsa devagar.
export class LimboScene extends Phaser.Scene {
  constructor() {
    super('limbo');
  }

  create({ onDone }) {
    this.onDone = onDone;
    this.index = -1;
    this.typing = false;
    this.ready = false;
    this.reduced = calm();
    this.cameras.main.fadeIn(900, 3, 2, 8);
    this.add.rectangle(0, 0, 640, 480, 0x050309).setOrigin(0);
    this.halo();
    this.shards();
    this.centerpiece();

    this.box = this.add.graphics().setDepth(20).setAlpha(0);
    panel(this.box, BOX.x, BOX.y, BOX.w, BOX.h, { accent: PAL.gold });
    this.who = this.add.text(BOX.x + 20, BOX.y + 10, '', { fontFamily: FONT, fontSize: '24px', color: TEXT.gold }).setDepth(21).setAlpha(0);
    this.line = this.add.text(BOX.x + 20, BOX.y + 34, '', { fontFamily: FONT, fontSize: '26px', color: TEXT.cream, wordWrap: { width: BOX.w - 40 }, lineSpacing: 2 }).setDepth(21);

    for (const key of ['E', 'SPACE', 'ENTER']) this.input.keyboard.on(`keydown-${key}`, (event) => !event.repeat && this.advance());
    this.input.on('pointerdown', () => this.advance());

    // o coração continua batendo, cada vez mais devagar, enquanto a cena aparece
    [0, 0.7, 1.5, 2.6, 4.2].forEach((at) => audio.play('heartbeat', { delay: at, volume: 1 - at * 0.12 }));
    this.time.delayedCall(this.reduced ? 800 : 4300, () => {
      this.ready = true;
      this.tweens.add({ targets: [this.box, this.who], alpha: 1, duration: 300 });
      this.advance();
    });
  }

  // Um brilho violeta bem baixo atrás do cristal, em círculos de pouca opacidade (sem modo de mistura).
  halo() {
    const g = this.add.graphics().setDepth(1);
    for (let i = 9; i >= 1; i -= 1) g.fillStyle(0x3a1f66, 0.05).fillEllipse(CX, 200, 120 + i * 46, 150 + i * 52);
    if (!this.reduced) this.tweens.add({ targets: g, alpha: 0.65, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Cristais sombrios espalhados, longe do centro. Surgem um a um, no escuro.
  shards() {
    const next = rand(7);
    const count = 22;
    for (let i = 0; i < count; i += 1) {
      const side = i % 2 ? 1 : -1;
      const x = CX + side * (150 + next() * 160);
      const base = 120 + next() * 250;
      const h = 40 + next() * 90;
      const w = 12 + next() * 22;
      const g = this.add.graphics().setDepth(2).setAlpha(0);
      g.fillStyle(0x140a26, 1).fillTriangle(x - w, base, x + w * 0.4, base, x - w * 0.2, base - h);
      g.fillStyle(0x2a1750, 1).fillTriangle(x + w * 0.4, base, x + w, base - h * 0.15, x - w * 0.2, base - h);
      g.fillStyle(0x6a43b0, 0.7).fillTriangle(x - w * 0.2, base - h, x - w * 0.05, base - h * 0.55, x - w * 0.55, base - h * 0.5);
      this.tweens.add({ targets: g, alpha: 0.55 + next() * 0.4, duration: 900, delay: this.reduced ? 0 : 500 + i * 110 });
    }
  }

  // O cristal grande, com o reflexo dentro.
  centerpiece() {
    const top = 36;
    const bottom = 340;
    const crystal = this.add.graphics().setDepth(4);
    const pts = [[CX, top], [CX + 108, top + 70], [CX + 100, bottom - 40], [CX, bottom], [CX - 100, bottom - 40], [CX - 108, top + 70]];
    const poly = (color, alpha, set) => crystal.fillStyle(color, alpha).fillPoints(set.map(([x, y]) => new Phaser.Geom.Point(x, y)), true);
    poly(0x0e061c, 1, pts);
    this.reflection = this.add.image(CX, 196, 'portrait-reflex').setDepth(5).setAlpha(0).setScale(1.04).setTint(0xd8caf0);
    // facetas por cima do reflexo: o vidro do cristal
    const glass = this.add.graphics().setDepth(7);
    glass.fillStyle(0x7a55c0, 0.14).fillTriangle(CX, top, CX + 108, top + 70, CX + 40, 150);
    glass.fillStyle(0x2a1750, 0.35).fillTriangle(CX - 108, top + 70, CX - 100, bottom - 40, CX - 40, 200);
    glass.fillStyle(0x1a0e34, 0.4).fillTriangle(CX + 100, bottom - 40, CX, bottom, CX + 50, 230);
    glass.lineStyle(3, 0x8a63d0, 0.9).strokePoints(pts.map(([x, y]) => new Phaser.Geom.Point(x, y)), true);
    glass.lineStyle(1, 0xc9b3f0, 0.5).lineBetween(CX, top, CX - 40, 150).lineBetween(CX, top, CX + 44, 160).lineBetween(CX - 108, top + 70, CX - 40, 150);
    this.crystal = [crystal, glass];
    for (const part of this.crystal) part.setAlpha(0);
    this.tweens.add({ targets: this.crystal, alpha: 1, duration: this.reduced ? 100 : 1400, delay: this.reduced ? 0 : 2000, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: this.reflection, alpha: 0.95, duration: this.reduced ? 100 : 1200, delay: this.reduced ? 0 : 3000 });
    if (!this.reduced) this.tweens.add({ targets: this.reflection, y: 192, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  advance() {
    if (!this.ready || this.leaving) return;
    if (this.typing) return this.finishTyping();
    this.index += 1;
    if (this.index >= LIMBO_LINES.length) return this.leave();
    audio.play('advance');
    this.show(LIMBO_LINES[this.index]);
  }

  show({ speaker, text }) {
    this.who.setText(speaker ?? '').setColor(speaker === 'Reflexo' ? TEXT.violet : TEXT.gold);
    this.full = text;
    this.shown = 0;
    this.typing = true;
    this.voice = speaker === 'Reflexo' ? 'limboVoice' : speaker ? 'talk' : 'talkSoft';
    this.timer?.remove();
    this.timer = this.time.addEvent({
      delay: 28, loop: true,
      callback: () => {
        this.shown += 1;
        this.line.setText(this.full.slice(0, this.shown));
        if (this.shown % 3 === 0 && this.full[this.shown - 1] !== ' ') audio.play(this.voice, { pitch: speaker === 'Reflexo' ? 0.8 : 1 });
        if (this.shown >= this.full.length) this.finishTyping();
      },
    });
  }

  finishTyping() {
    this.timer?.remove();
    this.line.setText(this.full);
    this.typing = false;
  }

  leave() {
    this.leaving = true;
    this.cameras.main.fadeOut(900, 3, 2, 8);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop();
      this.onDone?.();
    });
  }
}
