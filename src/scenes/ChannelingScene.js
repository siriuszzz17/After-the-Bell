import { wantsTouch } from '../touch.js';
import Phaser from 'phaser';
import { CORE, createGather, isDone, phaseOf, PHASES, tick } from '../logic/gather.js';
import { createSneak, createSpray, tickSneak, tickSpray } from '../logic/tricks.js';
import { faceShot } from '../graphics/cinemaArt.js';
import { paintGather, paintSneak, paintSpray } from '../graphics/gameArt.js';
import { ballIntro, ballOutro, paintShots, shotAt } from '../graphics/shots.js';
import { BUSTS } from '../graphics/bustArt.js';
import { isPure } from '../logic/appearance.js';
import { CORE_STAGES } from '../systems/CoreSystem.js';
import { calm } from './aftermathFx.js';
import { createStage } from './cinemaStage.js';
import { PAL, TEXT } from './uiKit.js';
import { liveCore } from './coreFx.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const PHASE_NAMES = ['Juntar', 'Prender', 'Fechar'];
const PHASE_HINTS = [
  'Vá até um pedaço, segure E e solte: ele volta para o núcleo.',
  'Os vermelhos queimam. Espere esfriar para pegar.',
  'O núcleo fechou. Solte quando a abertura estiver do seu lado.',
];
const HOLD = 'E,SPACE,ENTER';
const MOVE = 'UP,DOWN,LEFT,RIGHT,W,A,S,D';
const lengthOf = (shots) => shots.reduce((sum, shot) => sum + shot.seconds, 0);

// Três minijogos numa casca só: cada um tem lógica, desenho, medidor e as reações ao que acontece.
const GAMES = {
  // recolher o Ícor que salta do núcleo
  gather: {
    create: createGather,
    tick,
    paint: paintGather,
    done: isDone,
    title: (s) => PHASE_NAMES[phaseOf(s)],
    hint: (s) => PHASE_HINTS[phaseOf(s)],
    bars: (s) => Array.from({ length: PHASES }, (_, i) => s.progress * PHASES - i),
    sounds: { grab: 'leak', throw: 'surge', feed: 'channelHit', phase: 'charge', bounce: 'leak', burn: 'channelMiss', lost: 'leak' },
    says: { burn: 'Queimou. Espere esfriar.', bounce: 'Bateu na casca.', lost: 'Um pedaço apagou.' },
  },
  // o extintor na escola
  spray: {
    create: createSpray,
    tick: tickSpray,
    paint: paintSpray,
    done: (s) => s.done,
    title: () => 'Cegue a coisa',
    hint: () => 'Mire nos olhos (setas ou toque) e segure E para soltar o jato.',
    bars: (s) => [s.progress],
    gauge: (s) => ({ value: s.tank, label: 'JATO', low: s.dry }),
    sounds: { empty: 'channelMiss' },
    says: { empty: 'O jato engasgou. Solte e espere.' },
  },
  // o guardião na porta de casa
  sneak: {
    create: createSneak,
    tick: tickSneak,
    paint: paintSneak,
    done: (s) => s.done,
    title: () => 'Até a porta',
    hint: () => 'Segure E para andar. Solte quando ele for olhar.',
    bars: (s) => [s.progress],
    sounds: { warn: 'surge', caught: 'channelMiss', look: 'leak' },
    says: { caught: 'Ele viu. Volte para trás do carro.' },
  },
};

// Canalização e os dois truques sem magia (`trick`): abertura em cena, o minijogo e o desfecho.
export class ChannelingScene extends Phaser.Scene {
  constructor() {
    super('channeling');
  }

  create({ onDone, level = 0, trick = null, core = null }) {
    const own = this.registry.get('core');
    this.onDone = onDone;
    this.trick = trick;
    this.game2d = GAMES[trick?.game ?? 'gather'];
    this.state = this.game2d.create(level);
    this.reduced = calm();
    this.clock = 0;
    this.sprayTick = 0;
    this.message = { text: '', ms: 0 };
    this.scene.setVisible(false, 'ui');

    const pure = isPure(own);
    this.art = {
      look: BUSTS[pure ? 'hero-pure' : 'hero'],
      affinity: own?.affinity ?? null,
      sleeve: pure ? 'puro' : 'uniforme',
      calm: this.reduced,
      core,
    };
    this.stage = createStage(this, 'cine-channel');
    // No ritual o núcleo aparece no meio, e a classe nova vai tomando a antiga.
    this.cores = !core ? [] : [core, CORE_STAGES[CORE_STAGES.indexOf(core) + 1]].map((id, i) =>
      liveCore(this, CORE.x, CORE.y, id).setScale(0.34).setDepth(2).setAlpha(i ? 0 : 1));
    this.buildHud();
    this.holdKeys = Object.values(this.input.keyboard.addKeys(HOLD));
    this.moveKeys = this.input.keyboard.addKeys(MOVE);
    for (const key of HOLD.split(',')) this.input.keyboard.on(`keydown-${key}`, (e) => !e.repeat && this.skip());
    this.input.on('pointerdown', () => this.skip());
    this.intro = trick ? [{ seconds: 2.4, caption: trick.title, paint: (f, t) => this.paintNerve(f, t, 0, 'medo') }] : ballIntro(this.art);
    this.enter('intro');
    audio.play('charge');
  }

  buildHud() {
    const text = (tx, ty, size, color) => this.add.text(tx, ty, '', { fontFamily: FONT, fontSize: size, color }).setOrigin(0.5).setStroke('#05030a', 5);
    this.meter = this.add.graphics();
    this.phaseText = text(320, 52, '24px', TEXT.gold);
    this.alert = text(320, 396, '28px', '#ffd9a0');
    this.gaugeText = text(596, 392, '18px', TEXT.gold);
    this.hud = [this.meter, this.phaseText, this.alert, this.gaugeText];
    this.hud.forEach((o) => o.setDepth(7));
  }

  enter(mode) {
    this.mode = mode;
    this.clock = 0;
    this.hud.forEach((o) => o.setVisible(mode === 'play'));
    // ritual: o núcleo fica no meio do jogo e, no desfecho, dentro da esfera
    this.cores.forEach((o) => o.setVisible(mode !== 'intro').setY(mode === 'outro' ? 200 : CORE.y));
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

  input2d() {
    const { UP, DOWN, LEFT, RIGHT, W, A, S, D } = this.moveKeys;
    const axis = (minus, plus) => (plus.some((k) => k.isDown) ? 1 : 0) - (minus.some((k) => k.isDown) ? 1 : 0);
    const pointer = this.input.activePointer;
    // no celular os botões jogam; o dedo na tela só mira o extintor
    const touch = wantsTouch();
    return {
      dx: axis([LEFT, A], [RIGHT, D]),
      dy: axis([UP, W], [DOWN, S]),
      target: pointer.isDown && (!touch || this.trick?.game === 'spray') ? { x: pointer.x, y: pointer.y } : null,
      holding: (!touch && pointer.isDown) || this.holdKeys.some((k) => k.isDown),
    };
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
    const game = this.game2d;
    this.state = game.tick(this.state, seconds, this.input2d());
    const state = this.state;
    this.message.ms -= delta;
    for (const event of state.events) this.react(event);
    this.sprayTick -= seconds;
    if (state.spraying && this.sprayTick <= 0) {
      this.sprayTick = 0.18;
      audio.play('leak');
    }
    this.alert.setText(this.message.ms > 0 ? this.message.text : '');
    this.stage.caption(game.hint(state));
    this.drawHud();
    this.stage.draw(delta, (f) => game.paint(f, state, this.art));
    this.cores[1]?.setAlpha(state.progress);
    if (game.done(state)) this.finish();
  }

  react(event) {
    const { sounds, says } = this.game2d;
    if (sounds[event]) audio.play(sounds[event]);
    if (event === 'phase') this.message = { text: `${PHASE_NAMES[phaseOf(this.state)]}. Agora mais fino.`, ms: 1400 };
    else if (says[event]) this.message = { text: says[event], ms: 1100 };
    if ((event === 'burn' || event === 'caught') && !this.reduced) this.cameras.main.shake(260, 0.012);
  }

  drawHud() {
    const game = this.game2d;
    const bars = game.bars(this.state);
    const m = this.meter.clear();
    const width = bars.length > 1 ? 72 : 228;
    bars.forEach((value, i) => {
      const fill = Phaser.Math.Clamp(value, 0, 1);
      const bx = 206 + i * 78;
      m.fillStyle(0x8a80a8).fillRect(bx - 1, 67, width + 2, 12).fillStyle(PAL.void).fillRect(bx, 68, width, 10);
      m.fillStyle(fill >= 1 ? 0xf2c14e : 0xb46bff).fillRect(bx + 2, 70, (width - 4) * fill, 6);
    });
    this.phaseText.setText(game.title(this.state));
    const gauge = game.gauge?.(this.state);
    this.gaugeText.setText(gauge?.label ?? '');
    if (!gauge) return;
    m.fillStyle(PAL.void, 0.85).fillRect(588, 260, 16, 118);
    m.fillStyle(gauge.low ? 0xff7a6a : 0xf2c14e).fillRect(591, 263 + 112 * (1 - gauge.value), 10, 112 * gauge.value);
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
