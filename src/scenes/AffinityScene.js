import Phaser from 'phaser';
import { AFFINITY_INFO, POWERS } from '../data/powers.js';
import { AFFINITIES } from '../systems/CoreSystem.js';
import { audio } from '../audio/index.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const NAMES = { sombras: 'Sombras', luz: 'Luz', chamas: 'Chamas', gelo: 'Gelo', relampago: 'Relâmpago', vento: 'Vento' };
const ROW = { x: 70, y: 96, w: 230, h: 44, gap: 8 };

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
    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.82).setOrigin(0);
    const frame = this.add.graphics();
    panel(frame, 40, 24, 560, 432, { accent: PAL.violet });
    this.add.text(320, 52, 'O que o seu núcleo é?', { fontFamily: FONT, fontSize: '34px', color: TEXT.cream }).setOrigin(0.5);

    this.rows = this.add.graphics();
    this.labels = AFFINITIES.map((id, i) =>
      this.add.text(ROW.x + 18, ROW.y + i * (ROW.h + ROW.gap) + 8, NAMES[id], { fontFamily: FONT, fontSize: '28px', color: TEXT.cream }));
    this.info = this.add.text(330, 100, '', { fontFamily: FONT, fontSize: '25px', color: TEXT.cream, wordWrap: { width: 240 }, lineSpacing: 4 });
    this.power = this.add.text(330, 236, '', { fontFamily: FONT, fontSize: '23px', color: TEXT.violet, wordWrap: { width: 240 } });
    this.hint = this.add.text(320, 424, '', { fontFamily: FONT, fontSize: '22px', color: TEXT.dim }).setOrigin(0.5);
    this.orb = this.add.circle(450, 378, 30, POWERS.sombras.color, 0.9);
    this.tweens.add({ targets: this.orb, scale: 1.18, alpha: 0.65, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.paint();

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const n of ['UP', 'W']) key(n, () => this.move(-1));
    for (const n of ['DOWN', 'S']) key(n, () => this.move(1));
    for (const n of ['E', 'SPACE', 'ENTER']) key(n, () => this.press());
    key('ESC', () => this.confirming && this.cancel());
  }

  get current() {
    return AFFINITIES[this.index];
  }

  paint() {
    const g = this.rows.clear();
    AFFINITIES.forEach((id, i) => {
      const [x, y] = [ROW.x, ROW.y + i * (ROW.h + ROW.gap)];
      const on = i === this.index;
      g.fillStyle(PAL.void, 1).fillRect(x, y, ROW.w, ROW.h);
      g.fillStyle(on ? PAL.mid : PAL.deep, 1).fillRect(x + 2, y + 2, ROW.w - 4, ROW.h - 4);
      g.fillStyle(POWERS[id].color, on ? 1 : 0.55).fillRect(x + 2, y + 2, 8, ROW.h - 4);
      this.labels[i].setColor(on ? TEXT.gold : TEXT.cream);
    });
    const power = POWERS[this.current];
    this.info.setText(AFFINITY_INFO[this.current]);
    this.power.setText(`Poder: ${power.name}\n${power.line}`);
    this.orb.setFillStyle(power.color, 0.9);
    this.hint.setText(this.confirming ? `Escolher ${NAMES[this.current]}? E confirma, Esc volta. Não dá para trocar depois.` : 'Setas escolhem · E seleciona');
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

export const AFFINITY_NAMES = NAMES;
