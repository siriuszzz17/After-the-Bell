import Phaser from 'phaser';
import { createChanneling, isDone, leakOf, PHASES, phaseOf, surgeWarning, tick, zoneOf } from '../logic/channeling.js';
import { faceShot, handsShot } from '../graphics/cinemaArt.js';
import { ballIntro, ballOutro, paintShots, shotAt } from '../graphics/shots.js';
import { BUSTS } from '../graphics/bustArt.js';
import { isPure } from '../logic/appearance.js';
import { CORE_STAGES } from '../systems/CoreSystem.js';
import { calm } from './aftermathFx.js';
import { createStage } from './cinemaStage.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { liveCore } from './coreFx.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const GAUGE = { x: 592, y: 92, w: 22, h: 270 };
const PHASE_NAMES = ['Juntar', 'Prender', 'Fechar'];
const NERVE_NAMES = ['Fôlego', 'Firmeza', 'Agora']; // sem magia
const KEYS = 'E,SPACE,ENTER';
const lengthOf = (shots) => shots.reduce((sum, shot) => sum + shot.seconds, 0);

// Canalização: abertura em cena, o jogo de segurar a pressão e o desfecho.
// `trick` é o mesmo jogo sem magia (os sustos da escola e da rua): só o rosto e a firmeza.
export class ChannelingScene extends Phaser.Scene {
  constructor() {
    super('channeling');
  }

  create({ onDone, level = 0, trick = null, core = null }) {
    const own = this.registry.get('core');
    this.onDone = onDone;
    this.trick = trick;
    this.names = trick ? NERVE_NAMES : PHASE_NAMES;
    this.state = createChanneling(level);
    this.reduced = calm();
    this.clock = 0;
    this.shown = 0; // progresso suavizado, para a esfera crescer sem pulos
    this.leakTick = 0;
    this.message = { text: '', ms: 0 };
    this.scene.setVisible(false, 'ui');

    const pure = isPure(own);
    this.art = {
      look: BUSTS[pure ? 'hero-pure' : 'hero'],
      affinity: own?.affinity ?? null,
      sleeve: pure ? 'puro' : 'uniforme',
      calm: this.reduced,
    };
    this.stage = createStage(this, 'cine-channel');
    // No ritual o núcleo aparece dentro da esfera, e a classe nova vai tomando a antiga.
    this.cores = !core ? [] : [core, CORE_STAGES[CORE_STAGES.indexOf(core) + 1]].map((id, i) =>
      liveCore(this, 320, 224, id).setScale(0.34).setDepth(2).setAlpha(i ? 0 : 1));
    this.buildHud();
    this.keys = this.input.keyboard.addKeys(KEYS);
    for (const key of KEYS.split(',')) this.input.keyboard.on(`keydown-${key}`, (e) => !e.repeat && this.skip());
    this.input.on('pointerdown', () => this.skip());
    this.intro = trick ? [{ seconds: 2.4, caption: trick.title, paint: (f, t) => this.paintNerve(f, t, 0, 'medo') }] : ballIntro(this.art);
    this.enter('intro');
    audio.play('charge');
  }

  buildHud() {
    const frame = this.add.graphics();
    const { x, y, w, h } = GAUGE;
    panel(frame, x - 12, y - 34, w + 24, h + 50, { accent: PAL.violet });
    frame.fillStyle(PAL.void).fillRect(x, y, w, h);
    const text = (tx, ty, value, size, color) => this.add.text(tx, ty, value, { fontFamily: FONT, fontSize: size, color }).setOrigin(0.5);
    const label = text(x + w / 2, y - 18, this.trick ? 'FIRME' : 'ÍCOR', '19px', TEXT.gold);
    this.gauge = this.add.graphics();
    this.meter = this.add.graphics();
    this.phaseText = text(320, 52, '', '24px', TEXT.gold).setStroke('#05030a', 5);
    this.alert = text(320, 388, '', '28px', '#ffd9a0').setStroke('#05030a', 5);
    this.hud = [frame, label, this.gauge, this.meter, this.phaseText, this.alert];
    this.hud.forEach((o) => o.setDepth(7));
  }

  enter(mode) {
    this.mode = mode;
    this.clock = 0;
    const playing = mode === 'play';
    this.hud.forEach((o) => o.setVisible(playing));
    this.cores.forEach((o) => o.setVisible(mode !== 'intro'));
    if (playing) this.stage.caption(this.trick?.hint ?? 'Segure E para empurrar o Ícor. Solte para aliviar.');
  }

  // Um toque pula a abertura (o jogo em si não se pula).
  skip() {
    if (this.mode !== 'intro' || this.clock < 0.5) return;
    const { index, start } = shotAt(this.intro, this.clock);
    if (index === this.intro.length - 1) return this.enter('play');
    this.clock = start + this.intro[index].seconds;
  }

  paintNerve(f, t, progress, face) {
    faceShot(f, { t, look: this.art.look, face, affinity: 'nervo', light: 0.3 + progress * 0.4, zoom: progress, sparks: false, calm: this.reduced });
  }

  update(_, delta) {
    const seconds = Math.min(delta, 100) / 1000;
    this.clock += seconds;
    if (this.mode === 'play') return this.playGame(seconds, delta);
    const shots = this.mode === 'intro' ? this.intro : this.outro;
    if (this.clock >= lengthOf(shots)) return this.mode === 'intro' ? this.enter('play') : this.leave();
    this.stage.draw(delta, (f) => {
      const index = paintShots(f, this.stage.spare, shots, this.clock);
      this.stage.caption(shots[index].caption);
      if (this.mode === 'outro') this.cores.forEach((o) => o.setVisible(index === 0));
    });
  }

  playGame(seconds, delta) {
    const holding = this.input.activePointer.isDown || Object.values(this.keys).some((k) => k.isDown);
    this.state = tick(this.state, seconds, holding);
    this.react(this.state.event);
    const state = this.state;
    this.shown += (state.progress - this.shown) * Math.min(1, seconds * 6);
    const leak = leakOf(state);
    this.leakTick -= seconds;
    if (!this.trick && leak > 0.35 && this.leakTick <= 0) {
      this.leakTick = 0.2;
      audio.play('leak');
    }
    this.message.ms -= delta;
    const warning = surgeWarning(state);
    const surge = this.trick ? 'O coração vai disparar. Solte!' : 'O Ícor vai dar um tranco. Solte!';
    this.alert.setText(this.message.ms > 0 ? this.message.text : warning ? surge : state.strain > 0.25 ? 'Demais. Alivie.' : '');
    this.drawHud(leak);
    this.stage.draw(delta, (f) => {
      if (this.trick) return this.paintNerve(f, state.t, this.shown, state.stun > 0 ? 'dor' : leak > 0.5 ? 'medo' : 'serio');
      handsShot(f, { t: state.t, progress: this.shown, leak: state.stun > 0 ? 1 : 0.12 + leak * 0.88, strain: state.strain / 0.9, ...this.art });
    });
    this.cores[1]?.setAlpha(state.progress);
    if (isDone(state)) this.finish();
  }

  react(event) {
    if (!event) return;
    if (event === 'surge') return audio.play('surge');
    if (event === 'phase') {
      audio.play('channelHit');
      this.message = { text: `${this.names[phaseOf(this.state)]}. ${this.trick ? 'Não solte o controle.' : 'Agora mais fino.'}`, ms: 1300 };
      return;
    }
    audio.play('channelMiss');
    if (!this.reduced) this.cameras.main.shake(260, 0.012);
    this.message = { text: this.trick?.fail ?? 'O Ícor estoura entre os dedos.', ms: 1400 };
  }

  drawHud(leak) {
    const { x, y, w, h } = GAUGE;
    const g = this.gauge.clear();
    const zone = zoneOf(this.state);
    const at = (v) => y + h - v * h;
    g.fillStyle(leak === 0 ? 0xb46bff : 0x5a3a82).fillRect(x + 2, at(zone.start + zone.width), w - 4, zone.width * h);
    g.fillStyle(0xe7ccff).fillRect(x + 2, at(zone.start + zone.width), w - 4, 3);
    g.fillStyle(this.state.strain > 0.25 ? 0xff7a6a : 0xf2c14e, 0.45).fillRect(x + 8, at(this.state.pressure), w - 16, this.state.pressure * h);
    const py = at(this.state.pressure);
    g.fillStyle(PAL.void).fillRect(x - 8, py - 4, w + 16, 8);
    g.fillStyle(0xffffff).fillRect(x - 6, py - 2, w + 12, 4);

    const m = this.meter.clear();
    for (let i = 0; i < PHASES; i++) {
      const bx = 206 + i * 78;
      const fill = Math.max(0, Math.min(1, this.state.progress * PHASES - i));
      m.fillStyle(PAL.void, 0.85).fillRect(bx, 68, 72, 10);
      m.fillStyle(fill >= 1 ? 0xf2c14e : 0xb46bff).fillRect(bx + 2, 70, 68 * fill, 6);
    }
    this.phaseText.setText(this.names[phaseOf(this.state)]);
  }

  finish() {
    audio.play('channelDone');
    this.outro = this.trick
      ? [{ seconds: 1.3, caption: 'Agora.', paint: (f, t) => this.paintNerve(f, t, 1, 'serio') }]
      : ballOutro(this.art);
    this.enter('outro');
  }

  leave() {
    const done = this.onDone;
    this.onDone = null;
    if (!done) return;
    this.scene.setVisible(true, 'ui');
    this.scene.stop();
    done();
  }
}
