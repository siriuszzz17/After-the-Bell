import Phaser from 'phaser';
import { createChanneling, cursorOf, GOAL, isDone, press, tick, zoneOf } from '../logic/channeling.js';
import { calm, shake } from './aftermathFx.js';
import { CORE_STAGES } from '../systems/CoreSystem.js';
import { PAL, panel } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

// O painel fica acima do corredor, sem cobrir o grupo nem o monstro.
const PANEL = { x: 100, y: 52, w: 440, h: 194 };
const BAR = { x: 124, y: 106, w: 392, h: 28 };
// Os símbolos da história que se acendem conforme a energia é canalizada, do Ícor até o Selo.
const SLOTS = ['sym-icor', 'sym-fenda', 'sym-selo'].map((key, i) => ({ key, x: 320 + (i - 1) * 92, y: 180 }));
const SOCKET = 28;
const READY_MS = 900;
const PAUSE_MS = 280; // depois de cada toque, para um aperto não valer dois

export class ChannelingScene extends Phaser.Scene {
  constructor() {
    super('channeling');
  }

  create({ chest, onDone, level = 0, trick = null, core = null }) {
    this.trick = trick;
    this.coreStage = core;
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
    text(y + 24, trick?.title ?? 'Canalize o Ícor', '30px', '#fff6e0');
    this.message = text(y + h - 14, trick?.hint ?? 'Espaço ou Enter quando a luz estiver na zona roxa', '20px', '#d9c6ef');
    this.bar = this.add.graphics();
    this.reduced = calm();
    this.lit = [0, 0, 0]; // 0 apagado, 1 meia carga, 2 aceso
    this.slots = SLOTS.map(({ key, x, y }) => this.add.image(x, y, key).setScale(1.25).setDepth(2));
    this.paintSlots(false);
    if (trick || core) this.slots.forEach((slot) => slot.setVisible(false));
    // No ritual, o próprio núcleo aparece: a classe nova vai tomando a antiga a cada acerto.
    if (core) {
      const next = CORE_STAGES[CORE_STAGES.indexOf(core) + 1];
      this.add.image(320, 180, `core-${core}`).setScale(0.5).setDepth(2);
      this.rising = this.add.image(320, 180, `core-${next}`).setScale(0.5).setDepth(3).setAlpha(0);
    }

    const onPress = (event) => {
      if (!event.repeat) this.strike();
    };
    this.input.keyboard.on('keydown-SPACE', onPress);
    this.input.keyboard.on('keydown-ENTER', onPress);
  }

  // Acende ou apaga cada símbolo conforme a carga: cada acerto vale dois pontos, um erro tira um.
  paintSlots(animate) {
    const charge = this.state.charge;
    this.slots.forEach((sprite, i) => {
      const level = Math.max(0, Math.min(2, charge - i * 2));
      const before = this.lit[i];
      this.lit[i] = level;
      if (level === 2) sprite.clearTint().setAlpha(1);
      else if (level === 1) sprite.setTintFill(0x9a5cf0).setAlpha(0.8);
      else sprite.setTintFill(0x3a2b4a).setAlpha(0.7);
      if (!animate || this.reduced || level === before) return;
      this.tweens.add({
        targets: sprite,
        scale: level > before ? { from: 1.9, to: 1.25 } : { from: 0.9, to: 1.25 },
        duration: level > before ? 380 : 220,
        ease: level > before ? 'Back.easeOut' : 'Sine.easeOut',
      });
    });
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
    this.message.setText(hit ? 'Firme!' : this.trick?.fail ?? 'O Ícor escapou. Tente de novo.');
    this.message.setColor(hit ? '#e7ccff' : '#ff9db0');
    this.paintSlots(true);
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

    // truque sem magia: nada de símbolos nem de brilho no peito
    if (this.trick) return void this.aura.clear();
    if (this.rising) return void this.rising.setAlpha(this.state.charge / GOAL);

    // o encanto dos símbolos: soquetes, elos entre eles e o halo de quem está aceso
    SLOTS.forEach(({ x, y }, i) => {
      const level = this.lit[i];
      if (i < SLOTS.length - 1) {
        const both = this.lit[i] === 2 && this.lit[i + 1] === 2;
        const half = this.lit[i] === 2;
        for (let d = 0; d < 4; d++) {
          const on = both || (half && d < 2);
          g.fillStyle(on ? 0xc98bff : 0x3a2b4a).fillRect(x + SOCKET + 8 + d * 11, y - 2, 7, 4);
        }
      }
      g.fillStyle(0x0b0612).fillCircle(x, y, SOCKET + 3);
      g.fillStyle(level ? 0x2a1f3e : 0x1b1230).fillCircle(x, y, SOCKET);
      if (level) {
        const halo = this.reduced ? 0.3 : 0.2 + pulse * 0.2;
        g.fillStyle(0xb46bff, level === 2 ? halo : halo * 0.5).fillCircle(x, y, SOCKET + 7);
        g.lineStyle(3, level === 2 ? 0xe7ccff : 0x9a5cf0, 1).strokeCircle(x, y, SOCKET);
      } else {
        g.lineStyle(2, 0x4a3a62, 1).strokeCircle(x, y, SOCKET);
      }
    });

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
