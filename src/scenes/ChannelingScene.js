import Phaser from 'phaser';
import { createChanneling, cursorOf, GOAL, isDone, press, tick, zoneOf } from '../logic/channeling.js';
import { shake } from './aftermathFx.js';
import { PAL, panel } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

// O painel fica acima do corredor, sem cobrir o grupo nem o monstro.
const PANEL = { x: 100, y: 52, w: 440, h: 140 };
const BAR = { x: 124, y: 106, w: 392, h: 28 };
const READY_MS = 900;
const PAUSE_MS = 280; // depois de cada toque, para um aperto não valer dois

export class ChannelingScene extends Phaser.Scene {
  constructor() {
    super('channeling');
  }

  create({ chest, onDone, level = 0 }) {
    this.state = createChanneling(level);
    this.chest = chest;
    this.onDone = onDone;
    this.wait = READY_MS;
    this.finished = false;
    audio.play('charge');

    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.35).setOrigin(0);
    this.aura = this.add.graphics();
    const { x, y, w, h } = PANEL;
    const frame = this.add.graphics();
    panel(frame, x, y, w, h, { accent: PAL.violet });
    frame.fillStyle(0x2d2038).fillRect(BAR.x - 4, BAR.y - 4, BAR.w + 8, BAR.h + 8);
    frame.fillStyle(0x0b0612).fillRect(BAR.x, BAR.y, BAR.w, BAR.h);

    const text = (ty, value, size, color) =>
      this.add.text(320, ty, value, { fontFamily: FONT, fontSize: size, color }).setOrigin(0.5);
    text(y + 24, 'Canalize a energia', '30px', '#fff6e0');
    this.message = text(y + h - 18, 'Espaço ou Enter quando a luz estiver na zona roxa', '20px', '#d9c6ef');
    this.bar = this.add.graphics();

    const onPress = (event) => {
      if (!event.repeat) this.strike();
    };
    this.input.keyboard.on('keydown-SPACE', onPress);
    this.input.keyboard.on('keydown-ENTER', onPress);
  }

  get ready() {
    return this.wait <= 0 && !this.finished;
  }

  strike() {
    if (!this.ready) return;
    const { state, hit } = press(this.state);
    this.state = state;
    this.wait = PAUSE_MS;
    audio.play(hit ? 'channelHit' : 'channelMiss');
    this.message.setText(hit ? 'Firme!' : 'A energia escapou. Tente de novo.');
    this.message.setColor(hit ? '#e7ccff' : '#ff9db0');
    if (!hit) {
      shake(this.scene.get('map'), 220, 0.012);
      shake(this, 220, 0.008);
    }
    if (!isDone(state)) return;
    this.finished = true;
    audio.play('channelDone');
    this.message.setText('Estável!');
    this.time.delayedCall(500, () => {
      const done = this.onDone;
      this.scene.stop();
      done();
    });
  }

  draw(time) {
    const g = this.bar.clear();
    const zone = zoneOf(this.state);
    const zx = BAR.x + zone.start * BAR.w;
    const zw = zone.width * BAR.w;
    const pulse = 0.5 + 0.5 * Math.sin(time / 140);
    if (!this.finished) {
      g.fillStyle(0xb46bff, 0.25 + pulse * 0.2).fillRect(zx - 4, BAR.y - 8, zw + 8, BAR.h + 16);
      g.fillStyle(0xb46bff).fillRect(zx, BAR.y, zw, BAR.h);
      g.fillStyle(0xe7ccff).fillRect(zx, BAR.y, zw, 4);
    }
    const cx = BAR.x + cursorOf(this.state) * BAR.w;
    g.fillStyle(0x0b0612).fillRect(cx - 5, BAR.y - 10, 10, BAR.h + 20);
    g.fillStyle(0xffffff).fillRect(cx - 3, BAR.y - 8, 6, BAR.h + 16);

    // três cargas, cada uma enche em duas metades
    for (let i = 0; i < GOAL; i++) {
      const px = 266 + Math.floor(i / 2) * 40 + (i % 2) * 14;
      g.fillStyle(i < this.state.charge ? 0xc98bff : 0x3a2b4a).fillRect(px, BAR.y + BAR.h + 10, 13, 10);
    }

    // o brilho no peito cresce com a carga
    const radius = 10 + this.state.charge * 3 + pulse * 3;
    this.aura.clear();
    this.aura.fillStyle(0x7b3fb8, 0.22).fillCircle(this.chest.x, this.chest.y, radius * 1.6);
    this.aura.fillStyle(0xa57ae0, 0.35).fillCircle(this.chest.x, this.chest.y, radius * 0.6);
  }

  update(time, delta) {
    // A barra para um instante depois de um toque, para o jogador ver onde parou.
    if (this.wait > 0) this.wait -= delta;
    else if (!this.finished) this.state = tick(this.state, delta / 1000);
    this.draw(time);
  }
}
