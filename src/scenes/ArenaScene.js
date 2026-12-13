import { labelOf } from '../controls.js';
import { wantsTouch } from '../touch.js';
import Phaser from 'phaser';
import { createArena, PLATFORMS, step } from '../logic/arena.js';
import { BOSSES } from '../data/bosses.js';
import { LIMBO_BACK, LIMBO_BEAT } from '../data/dialogues.js';
import { addStrike } from '../logic/limbo.js';
import { createHeroRig } from './heroRig.js';
import { arenaTextures } from '../graphics/arenaBackdrop.js';
import { createBossRig } from './bossRig.js';
import { createAttackFx } from './attackFx.js';
import { MOVES } from '../data/bossMoves.js';
import { playSummon } from './summonFx.js';
import { createSpellFx } from './spellFx.js';
import { SKILLS } from '../data/skills.js';
import { calm } from './aftermathFx.js';
import { createHotbar, frame } from './hotbar.js';
import { chamfer, lifeBar, PAL, TEXT, trail } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const STEP = 1 / 60;
const HINT = () => (wantsTouch() ? 'Botões: andar, Pulo (2x), Golpe, Esquiva · toque nas técnicas'
  : `${labelOf('left')}/${labelOf('right')} andar · ${labelOf('up')} ou ${labelOf('jump')} pular (2x) · ${labelOf('attack')} golpear · ${labelOf('dash')} esquivar · 1-7 técnicas`);
const PAUSE_HINT = ' · Esc pausa';
const SOUND = { swing: 'wave', jump: 'poof', dash: 'poof', hit: 'hitFoe', hurt: 'hitHero', cast: 'charge', shock: 'thud', phase: 'shadowRise', tell: 'alert', block: 'guard' };
const ALLY_SHOT = { affinity: 'luz', color: 0x8fd0ff, light: 0xffffff };
const PHASE = SKILLS.find((s) => s.id === 'eclipse'); // o chefe muda de fase num sol negro
const FLOOR_Y = 408;

// Luta de chefe em tempo real. A regra mora em logic/arena.js; aqui só se lê o controle e se desenha.
export class ArenaScene extends Phaser.Scene {
  constructor() {
    super('arena');
  }

  create(data) {
    this.args = data;
    const { boss, foe = null, stage, affinity, allies = 0, pure = false, onDone } = data;
    // `foe` é uma sombra comum: perder devolve a derrota e, se der, dá para fugir.
    this.foe = foe;
    const enemy = foe ?? BOSSES[boss];
    this.onDone = onDone;
    this.pure = pure;
    this.logic = createArena({ boss: enemy, stage, affinity, allies });
    this.affinity = affinity;
    this.acc = 0;
    this.freeze = 0;
    this.last = null; // o passo anterior, para desenhar entre um e outro
    this.sparks = [];
    this.pressed = {};
    this.ended = false;
    this.reduced = calm();
    this.cameras.main.fadeIn(500, 5, 3, 12);
    const art = arenaTextures(this, this.logic.boss.theme);
    this.add.image(0, 0, art.wall).setOrigin(0).setScale(2);
    const fog = this.add.tileSprite(0, 270, 640, 192, 'fog').setOrigin(0).setTint(0x8f86c8).setAlpha(0.16);
    if (!this.reduced) this.tweens.add({ targets: fog, tilePositionX: 512, duration: 40000, repeat: -1 });
    this.add.particles(0, 0, 'ash', {
      x: { min: 0, max: 700 }, y: { min: -10, max: 400 }, speedX: { min: -20, max: -5 }, speedY: { min: 8, max: 24 },
      lifespan: 8000, scale: { min: 0.4, max: 1 }, alpha: { values: [0, 0.5, 0] }, frequency: this.reduced ? 700 : 180, advance: 8000,
    });
    // ordem: parede, chefe, chão (esconde o que afunda), plataformas, herói, efeitos
    this.rig = createBossRig(this, foe?.art ?? boss, 1);
    this.add.image(0, 408, art.floor).setOrigin(0).setScale(2).setDepth(2);
    for (const p of PLATFORMS) this.add.image(p.x - 4, p.y - 4, art.ledge).setOrigin(0).setScale(2).setDepth(3);
    this.spells = createSpellFx(this, { unit: 1.5, depth: 5, under: () => 3.5, calm: this.reduced });
    this.spells.warm(affinity);
    if (allies) this.spells.warm(ALLY_SHOT.affinity);
    this.attacks = createAttackFx(this, { depth: 4.4, calm: this.reduced });
    this.stage = this.add.graphics().setDepth(4.2);
    this.hero = createHeroRig(this, { affinity, pure, depth: 4.1 });
    this.cameras.main.setRoundPixels(false);
    this.fx = this.add.graphics().setDepth(5);
    this.hud = this.add.graphics().setDepth(10);
    this.bossName = this.add.text(320, 17, this.logic.boss.name, { fontFamily: FONT, fontSize: '24px', color: TEXT.cream, stroke: '#0b0612', strokeThickness: 4 }).setOrigin(0.5).setDepth(11);
    this.bossGhost = null;
    this.hotbar = createHotbar(this, { skills: this.logic.skills, onSkill: (n) => { this.pressed.skill = n; }, depth: 12 });
    const flee = foe?.canFlee ? ' · F fugir' : '';
    const hint = this.add.text(320, 64, (this.logic.skills.length ? HINT() : HINT().replace(/ · (1-7|toque nas) técnicas/, '')) + flee + PAUSE_HINT, { fontFamily: FONT, fontSize: '16px', color: TEXT.dim, stroke: '#0b0612', strokeThickness: 3 }).setOrigin(0.5).setDepth(11);
    this.time.delayedCall(6000, () => this.tweens.add({ targets: hint, alpha: 0, duration: 800 }));

    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,J,E');
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.input.keyboard.on('keydown', (event) => {
      if (event.repeat) return;
      const code = event.keyCode;
      if ([K.W, K.UP, K.SPACE].includes(code)) this.pressed.jump = true;
      // um toque curto no botão pode soltar antes do próximo quadro
      if (code === K.J || code === K.E) this.pressed.click = true;
      if ([K.K, K.SHIFT, K.I].includes(code)) this.pressed.dash = true;
      // R: a suprema, sempre a sétima
      const skill = code === K.R ? 6 : [K.ONE, K.TWO, K.THREE, K.FOUR, K.FIVE, K.SIX, K.SEVEN].indexOf(code);
      if (skill >= 0) this.pressed.skill = skill;
      if (code === K.F && this.foe?.canFlee && !this.ended) this.flee();
      if (code === K.ESC) this.pause();
    });
    // tecla solta com a luta parada não pode ficar presa quando ela volta
    const release = () => {
      this.input.keyboard.resetKeys();
      this.pressed = {};
    };
    this.events.on('resume', release);
    this.events.once('shutdown', () => this.events.off('resume', release));
    // no celular só o botão Golpe ataca; no computador o clique também
    this.input.on('pointerdown', (_, over) => { if (!over.length && !wantsTouch()) this.pressed.click = true; });
    if (window.matchMedia('(pointer: coarse)').matches) this.touchButtons();
    audio.play('battleStart');
    this.intro = false;
    if (foe) this.summon();
    else if (!data.retried) this.entrance();
    this.bossName.setScale(2);
    this.tweens.add({ targets: this.bossName, scale: 1, duration: 600, ease: 'Cubic.easeOut' });
  }

  // A sombra se monta antes de a luta começar: o corpo só aparece do chão até onde já se formou.
  summon() {
    this.intro = true;
    const { x, r } = this.logic.boss;
    const big = r >= 44;
    const [feet, h] = [408, big ? 270 : 160];
    const window = this.make.graphics({ add: false });
    this.rig.root.setMask(window.createGeometryMask());
    const show = ({ reveal, alpha }) => {
      this.rig.root.setAlpha(alpha ?? 1);
      window.clear().fillRect(0, feet - h * reveal - (reveal >= 1 ? 200 : 0), 640, h * reveal + (reveal >= 1 ? 200 : 0));
    };
    const done = () => {
      this.intro = false;
      this.rig.root.clearMask(true);
      window.destroy();
    };
    playSummon(this, { x, feet, w: r * 3.6, h, depth: 2.5, show }, { big, onDone: done });
  }

  // A entrada do chefe: o escuro fecha, ele aparece de dentro dele, cresce e ruge.
  entrance() {
    this.intro = true;
    const { x, y } = this.logic.boss;
    const veil = this.add.rectangle(0, 0, 640, 480, 0x05030a, 0.88).setOrigin(0).setDepth(0.9);
    this.rig.root.setAlpha(0);
    this.tweens.add({ targets: this.rig.root, alpha: 1, duration: 900, ease: 'Quad.easeIn' });
    audio.play('shadowRise');
    this.time.delayedCall(1000, () => {
      this.rig.roar();
      audio.play('alert');
      audio.play('thud', { delay: 0.1 });
      if (!this.reduced) this.cameras.main.shake(600, 0.011);
      for (let i = 0; i < (this.reduced ? 1 : 3); i++) {
        const ring = this.add.circle(x, y, 30).setStrokeStyle(3, 0x9a5cc4, 0.8).setDepth(4.8);
        this.tweens.add({ targets: ring, scale: 9, alpha: 0, delay: i * 130, duration: 650, onComplete: () => ring.destroy() });
      }
      this.tweens.add({ targets: veil, alpha: 0, duration: 700, onComplete: () => veil.destroy() });
    });
    this.time.delayedCall(1900, () => { this.intro = false; });
  }

  touchButtons() {
    const button = (x, y, label, fn) => {
      const c = this.add.circle(x, y, 24, PAL.void, 0.6).setStrokeStyle(2, 0xd8d4ee, 0.8).setDepth(20).setInteractive();
      this.add.text(x, y, label, { fontFamily: FONT, fontSize: '18px', color: TEXT.cream }).setOrigin(0.5).setDepth(21);
      c.on('pointerdown', fn);
    };
    if (this.foe?.canFlee) button(46, 385, 'Fugir', () => this.flee());
  }

  // O menu de pausa (Esc ou o botão Menu) congela a luta inteira, inclusive golpes e tempos.
  pause() {
    if (this.scene.isActive('limbo')) return;
    audio.play('menuSelect');
    this.scene.launch('pause', { from: this.scene.get('map'), fight: true });
    this.scene.bringToTop('pause');
    this.scene.pause();
  }

  read() {
    const k = this.keys;
    const input = {
      left: k.LEFT.isDown || k.A.isDown,
      right: k.RIGHT.isDown || k.D.isDown,
      up: k.UP.isDown || k.W.isDown,
      down: k.DOWN.isDown || k.S.isDown,
      attack: k.J.isDown || k.E.isDown || this.pressed.click,
      jump: this.pressed.jump,
      dash: this.pressed.dash,
      skill: this.pressed.skill,
    };
    this.pressed = {};
    return input;
  }

  flee() {
    if (this.ended) return;
    this.ended = true;
    audio.play('flee');
    this.cameras.main.fadeOut(350, 5, 3, 12);
    this.time.delayedCall(380, () => this.leave('fled'));
  }

  update(_, delta) {
    if (this.ended) return;
    if (this.intro) {
      this.pressed = {};
      this.draw(delta / 1000);
      return;
    }
    const speed = this.registry.get('cheats')?.speed ?? 1;
    // o golpe que acerta segura o tempo por um instante: é o peso dele
    const held = Math.min(this.freeze, delta / 1000);
    this.freeze -= held;
    this.acc = Math.min(0.1, this.acc + (delta / 1000 - held) * Math.min(2, speed));
    while (this.acc >= STEP && !this.logic.over) {
      this.acc -= STEP;
      const cheats = this.registry.get('cheats') ?? {};
      this.last = this.logic;
      const out = step(this.logic, this.read(), STEP);
      this.logic = out.state;
      if (cheats.godMode) this.logic.hero.hp = this.logic.hero.maxHp;
      if (cheats.oneHit && out.events.some((e) => e.type === 'hit')) this.logic.boss.hp = 0;
      out.events.forEach((e) => this.react(e));
      if (this.limboDue && !this.logic.over) return this.limbo();
    }
    this.draw(delta / 1000);
    if (this.logic.over) this.finish(this.logic.over);
  }

  react(e) {
    if (e.type === 'swing') this.hero.play('swing', { dir: e.dir });
    if (e.type === 'cast' || e.type === 'hurt') this.hero.play(e.type);
    if (e.type === 'jump') this.hero.play('jump', { second: this.logic.hero.jumps === 0 });
    if (!this.reduced) {
      if (e.type === 'hit' && !e.tick) this.freeze = 0.05;
      if (e.type === 'hurt') this.freeze = 0.09;
    }
    if (SOUND[e.type]) audio.play(SOUND[e.type], { volume: e.type === 'jump' || e.type === 'swing' ? 0.35 : 0.8 });
    const shake = (ms, force) => !this.reduced && this.cameras.main.shake(ms, force);
    const spark = (x, y, color, n, speed = 220) => {
      for (let i = 0; i < (this.reduced ? n / 3 : n); i++) {
        const a = Math.random() * Math.PI * 2;
        const v = speed * (0.3 + Math.random());
        this.sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.3 + Math.random() * 0.35, color });
      }
    };
    if (e.type === 'hit') {
      const used = this.logic.skills.find((skill) => skill.id === e.kind);
      if (used && !e.tick) this.spells.hit(used, e.x, e.y);
      // Cada golpe conta para o limbo: no 15º, somando todas as lutas, o herói cai de joelhos.
      // pulso de campo não é golpe: não conta para o limbo
      if (!e.tick) {
        const struck = addStrike(this.registry.get('story'));
        this.registry.set('story', struck.story);
        this.limboDue ||= struck.limbo;
      }
      spark(e.x, e.y - 8, 0xd9c8ff, 10);
      this.number(e.x + (Math.random() - 0.5) * 40, e.y - 50 - Math.random() * 24, e.damage, '#f2e6a0');
      shake(70, 0.003);
    }
    if (e.type === 'hurt') {
      spark(e.x, e.y, 0xff6a7a, 16);
      this.number(e.x, e.y - 30, `-${e.damage}`, '#ff9db0');
      shake(220, 0.009);
    }
    if (e.type === 'blink') spark(e.x, e.y, 0x6a44b0, 30, 200);
    if (e.type === 'jump') spark(e.x, e.y, 0x8f86b8, 6, 90);
    if (e.type === 'dash') spark(e.x, e.y - 20, 0xbfb6e8, 8, 140);
    if (e.type === 'shock') {
      spark(e.x, e.y - 4, 0xb48cff, 24, 320);
      shake(300, 0.012);
    }
    if (e.type === 'phase') {
      this.spells.cast(PHASE, { x: e.x, y: e.y }, { x: e.x, y: e.y }, FLOOR_Y);
      shake(500, 0.01);
    }
    if (e.type === 'cast') this.spells.cast(e.skill, { x: e.x, y: e.y }, { x: e.tx, y: e.ty }, FLOOR_Y);
  }

  // O 15º golpe: o coração bate na cabeça, o escuro fecha e o reflexo fala. Depois a luta continua.
  limbo() {
    this.limboDue = false;
    this.ended = true;
    audio.play('heartbeat');
    audio.play('heartbeat', { delay: 0.65 });
    const beat = this.add.text(320, 140, LIMBO_BEAT, { fontFamily: FONT, fontSize: '34px', color: TEXT.cream }).setOrigin(0.5).setDepth(31);
    this.cameras.main.fadeOut(1700, 3, 2, 8);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      beat.destroy();
      this.scene.launch('limbo', {
        onDone: () => {
          this.pressed = {};
          this.ended = false;
          this.cameras.main.fadeIn(700, 3, 2, 8);
          this.number(320, 170, LIMBO_BACK, '#d9c6ef');
        },
      });
      this.scene.bringToTop('limbo');
    });
  }

  number(x, y, value, color) {
    const label = this.add.text(x, y, String(value), { fontFamily: FONT, fontSize: '30px', color, stroke: '#0b0612', strokeThickness: 5 }).setOrigin(0.5).setDepth(9);
    label.setShadow(0, 2, '#000000', 4);
    this.tweens.add({ targets: label, y: y - 34, alpha: 0, duration: 700, delay: 150, onComplete: () => label.destroy() });
  }

  draw(dt) {
    const { hazards } = this.logic;
    // a regra anda em passos fixos; a tela mostra o meio do caminho entre dois, sem engasgo
    const k = this.last && !this.logic.over ? Math.min(1, this.acc / STEP) : 1;
    const from = this.last ?? this.logic;
    const between = (a, b) => ({ ...b, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
    const h = between(from.hero, this.logic.hero);
    const b = between(from.boss, this.logic.boss);
    const ahead = k * STEP;
    const shots = this.logic.shots.map((s) => (s.delay > 0 ? s : { ...s, x: s.x + s.vx * ahead, y: s.y + s.vy * ahead }));
    const time = from.time + (this.logic.time - from.time) * k;
    const g = this.stage.clear();
    if (b.hp > 0) this.rig.update(b, h, time, dt);
    if (this.logic.over === 'lost') this.hero.hide();
    else this.hero.update(h, time, dt, { visible: h.invuln <= 0 || h.dash > 0 || Math.floor(time * 20) % 2 === 0, calm: this.reduced });
    if (h.ward > 0) g.lineStyle(3, 0xffe9a8, 0.6 + Math.sin(time * 8) * 0.2).strokeEllipse(h.x, h.y - 24, 52, 66);

    const f = this.fx.clear();
    this.attacks.frame({ shots, hazards, rings: this.logic.rings, pulls: this.logic.pulls, hero: h }, time);
    // o aviso do próximo golpe: o Ícor é puxado para dentro do corpo
    const move = b.act && !b.done ? MOVES[b.act] : null;
    if (move) {
      const k = Math.min(1, b.t / move.tell);
      for (let i = 0; i < (this.reduced ? 6 : 18); i++) {
        const t = (i / 18 + time * 1.6) % 1;
        const angle = i * 2.4;
        const far = (1 - t) * (b.r + 70) + 6;
        f.lineStyle(2, i % 3 ? 0x2a1450 : 0xc47aff, t * k).strokePoints([
          { x: b.x + Math.cos(angle) * far, y: b.y + Math.sin(angle) * far },
          { x: b.x + Math.cos(angle) * (far + 12 * (1 - t)), y: b.y + Math.sin(angle) * (far + 12 * (1 - t)) },
        ]);
      }
      if (move.move === 'charge' || move.move === 'leap') {
        const to = move.move === 'leap' ? { x: h.x, y: FLOOR_Y - 2 } : { x: b.aim.x, y: move.low ? b.low : b.aim.y };
        for (let i = 1; i < 12; i++) {
          const t = (i + ((time * 3) % 1)) / 13;
          f.fillStyle(0xc47aff, 0.6 * k).fillCircle(b.x + (to.x - b.x) * t, b.y + (to.y - b.y) * t - (move.move === 'leap' ? Math.sin(t * Math.PI) * 90 : 0), 2);
        }
      }
    }
    const flying = shots.filter((s) => !s.foe && !s.hidden && !(s.delay > 0)).map((s) => ({ ...s, skill: s.skill ?? ALLY_SHOT }));
    this.spells.frame(dt, { x: h.x, y: h.y - 22 }, flying, time);
    for (const s of this.sparks) {
      s.life -= dt;
      s.vy += 500 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life > 0) f.lineStyle(2.5, s.color, Math.min(1, s.life * 3)).strokePoints([{ x: s.x, y: s.y }, { x: s.x - s.vx * 0.025, y: s.y - s.vy * 0.025 }]);
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    this.drawHud(dt);
  }

  drawHud(dt) {
    const { hero: h, boss: b } = this.logic;
    const g = this.hud.clear();
    this.hotbar.update(h, dt);
    // a vida do chefe fica no alto, onde não tapa ninguém; o losango do meio marca a segunda fase
    this.bossGhost = trail(this.bossGhost, b.hp / b.maxHp, dt);
    this.bossName.setVisible(b.hp > 0);
    if (b.hp <= 0) return;
    const second = b.phase === 2;
    const accent = second ? 0xd1245a : PAL.goldDark;
    const [x, y, w] = [110, 34, 420];
    frame(g, x - 14, y - 9, w + 28, 28, accent);
    lifeBar(g, x, y, w, 10, b.hp / b.maxHp, { ghost: this.bossGhost, notches: 20, ...(second ? { color: 0xa81c4a, light: 0xff6a90 } : { color: 0x6a3aa8, light: 0xb48cff }) });
    // as pontas: chifres de ferro que saem da moldura
    for (const side of [-1, 1]) {
      const edge = 320 + side * (w / 2 + 14);
      for (const [color, grow] of [[PAL.void, 2], [accent, 0]]) {
        g.fillStyle(color).fillTriangle(edge, y - 6 - grow, edge + side * (30 + grow * 2), y + 5, edge, y + 16 + grow);
        g.fillStyle(color).fillTriangle(edge - side * 4, y - 8 - grow, edge + side * (14 + grow), y - 18 - grow, edge + side * 6, y - 2);
      }
      chamfer(g, edge + side * 2 - 3, y + 2, 6, 6, second ? 0xff86a8 : 0xc3a0f0, 1, 2);
    }
    for (const [color, r] of [[PAL.void, 8], [second ? 0xff86a8 : accent, 6], [PAL.void, 2.5]]) {
      g.fillStyle(color).fillPoints([{ x: 320 - r, y: y + 12 }, { x: 320, y: y + 12 - r }, { x: 320 + r, y: y + 12 }, { x: 320, y: y + 12 + r }], true);
    }
  }

  finish(result) {
    this.ended = true;
    const { x, y } = this.logic.boss;
    if (result === 'won') {
      this.rig.collapse();
      audio.play('win');
      audio.play('dissolve', { delay: 0.2 });
      // o corpo se desfaz em cinza
      for (let i = 0; i < 70; i++) {
        const mote = this.add.image(x + (Math.random() - 0.5) * 80, y + (Math.random() - 0.5) * 90, 'mote').setTint(i % 2 ? 0xd9b3ff : 0x2a1450).setScale(2 + Math.random() * 2);
        this.tweens.add({ targets: mote, y: mote.y - 90 - Math.random() * 80, x: mote.x + (Math.random() - 0.5) * 120, alpha: 0, duration: 900 + Math.random() * 700, onComplete: () => mote.destroy() });
      }
      this.time.delayedCall(2200, () => this.leave('won'));
      return;
    }
    audio.play('lose');
    // Contra sombra comum, cair tem preço: quem chamou decide qual.
    // Guardião (retry) é como chefe: levanta e tenta de novo, sem perder Ícor.
    if (this.foe && !this.foe.retry) return void this.time.delayedCall(900, () => this.leave('lost'));
    this.add.rectangle(0, 0, 640, 480, 0x05030a, 0.75).setOrigin(0).setDepth(30);
    this.add.text(320, 210, 'Levante.', { fontFamily: FONT, fontSize: '56px', color: TEXT.cream }).setOrigin(0.5).setDepth(31);
    this.add.text(320, 268, 'E para tentar de novo', { fontFamily: FONT, fontSize: '24px', color: TEXT.dim }).setOrigin(0.5).setDepth(31);
    let again = false;
    const retry = () => {
      if (again) return;
      again = true;
      this.scene.restart({ ...this.args, retried: true });
    };
    this.time.delayedCall(600, () => {
      this.input.keyboard.once('keydown-E', retry);
      this.input.once('pointerdown', retry);
    });
  }

  leave(result) {
    this.scene.stop();
    this.onDone?.(result);
  }
}
