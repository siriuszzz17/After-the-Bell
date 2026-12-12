import Phaser from 'phaser';
import { createArena, PLATFORMS, step } from '../logic/arena.js';
import { BOSSES } from '../data/bosses.js';
import { LIMBO_BACK, LIMBO_BEAT } from '../data/dialogues.js';
import { addStrike } from '../logic/limbo.js';
import { drawHero } from '../graphics/arenaArt.js';
import { arenaTextures } from '../graphics/arenaBackdrop.js';
import { createBossRig } from './bossRig.js';
import { playSummon } from './summonFx.js';
import { drawBeam, drawNova, drawShot } from '../graphics/skillArt.js';
import { calm } from './aftermathFx.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const STEP = 1 / 60;
const HINT = 'A/D andar · W ou Espaço pular (2x) · J ou E golpear · K ou Shift esquivar · 1 2 3 técnicas';
const SOUND = { swing: 'wave', jump: 'poof', dash: 'poof', hit: 'hitFoe', hurt: 'hitHero', cast: 'charge', shock: 'thud', phase: 'shadowRise', tell: 'alert', block: 'guard' };
const ALLY_SHOT = { affinity: 'luz', color: 0x8fd0ff, light: 0xffffff };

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
    this.stride = 0;
    this.effects = [];
    this.sparks = [];
    this.trail = [];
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
    this.stage = this.add.graphics().setDepth(4);
    this.fx = this.add.graphics().setDepth(5);
    // véu atrás dos indicadores, para ler por cima de um chefe grande
    const veil = this.add.graphics().setDepth(9);
    veil.fillGradientStyle(0x05030a, 0x05030a, 0x05030a, 0x05030a, 0.85, 0.6, 0.35, 0).fillRect(0, 0, 520, 92);
    this.hud = this.add.graphics().setDepth(10);
    const title = this.add.text(320, 434, this.logic.boss.name, { fontFamily: FONT, fontSize: '24px', color: TEXT.cream }).setOrigin(0.5).setDepth(11);
    this.skillTexts = this.logic.skills.map((s, i) =>
      this.add.text(14 + i * 170, 52, `${i + 1} ${s.name}`, { fontFamily: FONT, fontSize: '18px', color: TEXT.cream }).setDepth(11));
    const flee = foe?.canFlee ? ' · F fugir' : '';
    const hint = this.add.text(320, 466, (this.logic.skills.length ? HINT : HINT.replace(' · 1 2 3 técnicas', '')) + flee, { fontFamily: FONT, fontSize: '16px', color: TEXT.dim }).setOrigin(0.5).setDepth(11);
    this.time.delayedCall(9000, () => this.tweens.add({ targets: hint, alpha: 0, duration: 800 }));

    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,UP,DOWN,A,D,W,S,J,E');
    const K = Phaser.Input.Keyboard.KeyCodes;
    this.input.keyboard.on('keydown', (event) => {
      if (event.repeat) return;
      const code = event.keyCode;
      if ([K.W, K.UP, K.SPACE].includes(code)) this.pressed.jump = true;
      if ([K.K, K.SHIFT, K.I].includes(code)) this.pressed.dash = true;
      const skill = [K.ONE, K.TWO, K.THREE].indexOf(code);
      if (skill >= 0) this.pressed.skill = skill;
      if (code === K.F && this.foe?.canFlee && !this.ended) this.flee();
    });
    this.input.on('pointerdown', () => { this.pressed.click = true; });
    if (window.matchMedia('(pointer: coarse)').matches) this.touchButtons();
    audio.play('battleStart');
    this.intro = false;
    if (foe) this.summon();
    title.setScale(2);
    this.tweens.add({ targets: title, scale: 1, duration: 600, ease: 'Cubic.easeOut' });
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

  touchButtons() {
    const button = (x, y, label, fn) => {
      const c = this.add.circle(x, y, 24, PAL.void, 0.6).setStrokeStyle(2, 0xd8d4ee, 0.8).setDepth(20).setInteractive();
      this.add.text(x, y, label, { fontFamily: FONT, fontSize: '18px', color: TEXT.cream }).setOrigin(0.5).setDepth(21);
      c.on('pointerdown', fn);
    };
    button(590, 370, 'Pulo', () => { this.pressed.jump = true; });
    button(530, 385, 'Esq', () => { this.pressed.dash = true; });
    if (this.foe?.canFlee) button(46, 385, 'Fugir', () => this.flee());
    this.logic.skills.forEach((_, i) => button(590 - i * 56, 310, String(i + 1), () => { this.pressed.skill = i; }));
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
    this.acc = Math.min(0.1, this.acc + (delta / 1000) * Math.min(2, speed));
    while (this.acc >= STEP && !this.logic.over) {
      this.acc -= STEP;
      const cheats = this.registry.get('cheats') ?? {};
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
      // Cada golpe conta para o limbo: no 15º, somando todas as lutas, o herói cai de joelhos.
      const struck = addStrike(this.registry.get('story'));
      this.registry.set('story', struck.story);
      this.limboDue ||= struck.limbo;
      spark(e.x, e.y - 8, 0xd9c8ff, 10);
      this.number(e.x + (Math.random() - 0.5) * 40, e.y - 50 - Math.random() * 24, e.damage, '#f2e6a0');
      shake(70, 0.003);
    }
    if (e.type === 'hurt') {
      spark(e.x, e.y, 0xff6a7a, 16);
      this.number(e.x, e.y - 30, `-${e.damage}`, '#ff9db0');
      shake(220, 0.009);
    }
    if (e.type === 'jump') spark(e.x, e.y, 0x8f86b8, 6, 90);
    if (e.type === 'dash') spark(e.x, e.y - 20, 0xbfb6e8, 8, 140);
    if (e.type === 'shock') {
      spark(e.x, e.y - 4, 0xb48cff, 24, 320);
      shake(300, 0.012);
    }
    if (e.type === 'phase') {
      this.effects.push({ kind: 'nova', skill: { affinity: 'sombras', color: 0x7a3fc4, light: 0xd9b3ff }, x: e.x, y: e.y, t: 0, dur: 0.8, r: 220 });
      shake(500, 0.01);
    }
    if (e.type === 'cast') {
      const { skill } = e;
      const nova = (x, y, dur, r, follow) => this.effects.push({ kind: 'nova', skill, x, y, t: 0, dur, r, follow });
      if (skill.kind === 'beam') this.effects.push({ kind: 'beam', skill, x: e.tx, y: e.ty, t: 0, dur: 0.6 });
      else if (skill.kind === 'nova') nova(e.x, e.y, 0.55, 180, true);
      else if (skill.kind === 'ward') nova(e.x, e.y, 0.8, 70, true);
      else nova(e.x, e.y, 0.3, 40, true);
    }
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
    const { hero: h, boss: b, shots, hazards, time } = this.logic;
    const moving = Math.abs(h.vx) > 10;
    this.stride += dt * (moving ? 14 : 4);
    if (h.dash > 0) this.trail.push({ x: h.x, y: h.y });
    else this.trail.shift();
    while (this.trail.length > 7) this.trail.shift();
    const g = this.stage.clear();
    if (b.hp > 0) this.rig.update(b, h, time, dt);
    if (this.logic.over !== 'lost' && (h.invuln <= 0 || Math.floor(time * 20) % 2 === 0 || h.dash > 0)) {
      drawHero(g, h.x, h.y, { face: h.face, run: this.stride, moving, vy: h.vy, air: h.vy !== 0, dash: h.dash, swing: h.swing, swingDir: h.swingDir, pure: this.pure, trail: this.trail });
    }
    if (h.ward > 0) g.lineStyle(3, 0xffe9a8, 0.6 + Math.sin(time * 8) * 0.2).strokeEllipse(h.x, h.y - 24, 52, 66);

    const f = this.fx.clear();
    for (const z of hazards) {
      if (z.tell > 0) {
        f.fillStyle(0xff5a6a, 0.14).fillRect(z.x, z.y, z.w, z.h);
        for (let x = (time * 200) % 40; x < z.w; x += 40) f.fillStyle(0xff8a92, 0.8).fillRect(x, z.y + z.h / 2 - 1, 16, 2);
      } else {
        f.fillStyle(0x8a3fd0, 0.45).fillRect(z.x, z.y - 4, z.w, z.h + 8);
        f.fillStyle(0xd9b3ff, 0.9).fillRect(z.x, z.y + 6, z.w, z.h - 12);
        f.fillStyle(0xffffff).fillRect(z.x, z.y + z.h / 2 - 2, z.w, 4);
      }
    }
    for (const s of shots) {
      const a = Math.atan2(s.vy, s.vx);
      if (!s.foe) drawShot(f, s.skill ?? ALLY_SHOT, s.x, s.y, a, s.r, time);
      else if (s.wave) {
        for (let i = 0; i < 3; i++) {
          const x = s.x - Math.sign(s.vx) * i * 14;
          f.fillStyle(i ? 0x8a3fd0 : 0xd9b3ff, 0.9 - i * 0.25).fillTriangle(x - 9, 408, x, 374 + i * 8, x + 9, 408);
        }
      } else {
        for (let i = 3; i > 0; i--) f.fillStyle(0x8a2a6a, 0.22).fillCircle(s.x - Math.cos(a) * i * 7, s.y - Math.sin(a) * i * 7, s.r - i);
        f.fillStyle(0xff5a7a, 0.25).fillCircle(s.x, s.y, s.r + 5);
        f.fillStyle(0x1a0614).fillCircle(s.x, s.y, s.r);
        f.lineStyle(2.5, 0xff6a8a).strokeCircle(s.x, s.y, s.r - 1);
        f.fillStyle(0xffd0d8).fillCircle(s.x, s.y, s.r * 0.3);
      }
    }
    // o aviso do próximo golpe
    if (b.act && b.t < 0.6) {
      if (b.act === 'charge') f.lineStyle(2, 0xff6a8a, 0.6).strokePoints([{ x: b.x, y: b.y }, b.aim]);
      for (let i = 0; i < 2; i++) f.lineStyle(2, 0xd9b3ff, 0.5).strokeCircle(b.x, b.y - 10, 70 * (1 - ((b.t / 0.6 + i * 0.5) % 1)) + 20);
    }
    for (const e of this.effects) {
      e.t += dt;
      const p = Math.min(1, e.t / e.dur);
      if (e.kind === 'beam') drawBeam(f, e.skill, e.x, e.y, p, time);
      else drawNova(f, e.skill, e.follow ? h.x : e.x, e.follow ? h.y - 22 : e.y, p, e.r, time);
    }
    this.effects = this.effects.filter((e) => e.t < e.dur);
    for (const s of this.sparks) {
      s.life -= dt;
      s.vy += 500 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life > 0) f.lineStyle(2.5, s.color, Math.min(1, s.life * 3)).strokePoints([{ x: s.x, y: s.y }, { x: s.x - s.vx * 0.025, y: s.y - s.vy * 0.025 }]);
    }
    this.sparks = this.sparks.filter((s) => s.life > 0);
    this.drawHud();
  }

  drawHud() {
    const { hero: h, boss: b, skills } = this.logic;
    const g = this.hud.clear();
    // vida em máscaras pequenas, foco em barra
    for (let i = 0; i < 10; i++) {
      const on = h.hp > (i * h.maxHp) / 10;
      g.fillStyle(0x0b0612).fillEllipse(24 + i * 19, 22, 17, 21);
      g.fillStyle(on ? 0xf1eefc : 0x2a2440).fillEllipse(24 + i * 19, 22, 12, 16);
      if (on) g.fillStyle(0x0b0612).fillEllipse(21 + i * 19, 22, 3, 5).fillEllipse(27 + i * 19, 22, 3, 5);
    }
    g.fillStyle(0x0b0612).fillRoundedRect(14, 36, 188, 10, 5);
    g.fillStyle(0x8fe0f0).fillRoundedRect(16, 38, Math.max(2, (184 * h.focus) / h.maxFocus), 6, 3);
    skills.forEach((s, i) => {
      this.skillTexts[i].setAlpha(h.cool[i] <= 0 && h.focus >= s.cost ? 1 : 0.4);
      g.fillStyle(s.color, 0.9).fillRect(14 + i * 170, 72, 150 * (1 - h.cool[i] / s.cool), 3);
    });
    panel(g, 90, 418, 460, 38, { studs: false, alpha: 0.8 });
    g.fillStyle(b.phase === 2 ? 0xc8305a : 0x8a5fc4).fillRect(96, 449, (448 * b.hp) / b.maxHp, 4);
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
    if (this.foe) return void this.time.delayedCall(900, () => this.leave('lost'));
    this.add.rectangle(0, 0, 640, 480, 0x05030a, 0.75).setOrigin(0).setDepth(30);
    this.add.text(320, 210, 'Levante.', { fontFamily: FONT, fontSize: '56px', color: TEXT.cream }).setOrigin(0.5).setDepth(31);
    this.add.text(320, 268, 'E para tentar de novo', { fontFamily: FONT, fontSize: '24px', color: TEXT.dim }).setOrigin(0.5).setDepth(31);
    let again = false;
    const retry = () => {
      if (again) return;
      again = true;
      this.scene.restart(this.args);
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
