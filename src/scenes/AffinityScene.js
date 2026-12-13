import Phaser from 'phaser';
import { AFFINITY_INFO, AFFINITY_LABELS as NAMES, POWERS } from '../data/powers.js';
import { SKILLS } from '../data/skills.js';
import { AFFINITIES } from '../systems/CoreSystem.js';
import { audio } from '../audio/index.js';
import { calm } from './aftermathFx.js';
import { chamfer, PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const COLS = 3;
const CARD = { w: 176, h: 126, x: 48, y: 76, gap: 8 };
const hex = (color) => `#${color.toString(16).padStart(6, '0')}`;

// A escolha da afinidade, no meio do Núcleo Corrompido: o velho só assiste.
export class AffinityScene extends Phaser.Scene {
  constructor() {
    super('affinity');
  }

  create({ onDone }) {
    this.onDone = onDone;
    this.index = 0;
    this.confirming = false;
    this.done = false;
    this.reduced = calm();
    this.add.rectangle(0, 0, 640, 480, 0x07040c, 0.92).setOrigin(0);
    panel(this.add.graphics(), 24, 14, 592, 452, { accent: PAL.violet });
    const text = (x, y, value, size, color = TEXT.cream) => this.add.text(x, y, value, { fontFamily: FONT, fontSize: size, color });
    text(320, 46, 'O que o seu núcleo é?', '34px').setOrigin(0.5);

    this.cards = this.add.graphics();
    this.items = AFFINITIES.map((id, i) => {
      const x = CARD.x + (i % COLS) * (CARD.w + CARD.gap) + CARD.w / 2;
      const y = CARD.y + Math.floor(i / COLS) * (CARD.h + CARD.gap);
      const icon = this.add.image(x, y + 52, `affinity-${id}`);
      const name = text(x, y + 108, NAMES[id], '24px').setOrigin(0.5);
      const zone = this.add.zone(x, y + CARD.h / 2, CARD.w, CARD.h).setInteractive();
      zone.on('pointerdown', () => {
        if (this.index === i) return this.press();
        this.confirming = false;
        this.index = i;
        this.paint();
      });
      return { icon, name, x, y };
    });
    this.info = text(48, 350, '', '23px').setWordWrapWidth(544);
    this.power = text(48, 376, '', '20px', TEXT.violet).setWordWrapWidth(544).setLineSpacing(2);
    this.hint = text(320, 448, '', '19px', TEXT.dim).setOrigin(0.5);
    this.paint();

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const n of ['LEFT', 'A']) key(n, () => this.move(-1));
    for (const n of ['RIGHT', 'D']) key(n, () => this.move(1));
    for (const n of ['UP', 'W', 'DOWN', 'S']) key(n, () => this.move(COLS));
    for (const n of ['E', 'SPACE', 'ENTER']) key(n, () => this.press());
    key('ESC', () => this.confirming && this.cancel());
  }

  get current() {
    return AFFINITIES[this.index];
  }

  paint() {
    const g = this.cards.clear();
    this.items.forEach(({ icon, name, x, y }, i) => {
      const id = AFFINITIES[i];
      const on = i === this.index;
      const color = POWERS[id].color;
      const left = x - CARD.w / 2;
      chamfer(g, left, y, CARD.w, CARD.h, on ? color : PAL.edge, 1, 8);
      chamfer(g, left + 3, y + 3, CARD.w - 6, CARD.h - 6, PAL.void, 1, 7);
      // o halo da cor atrás do símbolo escolhido, em camadas
      if (on) for (const [r, a] of [[52, 0.08], [40, 0.12], [28, 0.16]]) g.fillStyle(color, a).fillCircle(x, y + 52, r);
      g.fillStyle(color, on ? 1 : 0.35).fillRect(left + 24, y + 93, CARD.w - 48, 2);
      this.tweens.killTweensOf(icon);
      icon.setScale(on ? 0.92 : 0.72).setAlpha(on ? 1 : 0.5).setY(y + 52);
      if (on && !this.reduced) this.tweens.add({ targets: icon, y: y + 47, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      name.setColor(on ? TEXT.gold : TEXT.dim);
    });
    const id = this.current;
    this.info.setText(AFFINITY_INFO[id]).setColor(hex(POWERS[id].color));
    const skills = SKILLS.filter((s) => s.affinity === id).slice(0, 3).map((s) => s.name).join('  ·  ');
    this.power.setText(`Técnicas: ${skills}…\nSeis ao todo, novas a cada núcleo. No Supremo, a suprema.`);
    this.hint.setText(this.confirming ? `Escolher ${NAMES[id]}? E confirma, Esc volta. Não dá para trocar depois.` : 'Setas escolhem  ·  E seleciona');
  }

  move(step) {
    if (this.confirming || this.done) return;
    audio.play('menuMove');
    this.index = (this.index + step + AFFINITIES.length) % AFFINITIES.length;
    this.paint();
  }

  cancel() {
    this.confirming = false;
    this.paint();
  }

  press() {
    if (this.done) return;
    audio.play('menuSelect');
    if (!this.confirming) {
      this.confirming = true;
      return this.paint();
    }
    this.done = true;
    audio.play('refine');
    this.cameras.main.fadeOut(500, 11, 6, 18);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop();
      this.onDone(this.current);
    });
  }
}
