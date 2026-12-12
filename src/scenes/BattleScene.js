import Phaser from 'phaser';
import { skillsFor } from '../data/skills.js';
import { LIMBO_BACK, LIMBO_BEAT } from '../data/dialogues.js';
import { applyBattleCheats } from '../logic/cheats.js';
import { addStrike } from '../logic/limbo.js';
import { castSkill } from './skillFx.js';
import { createBattle, enemyAct, focusCost, playerAct, timingMultiplier } from '../logic/battle.js';
import { stageIndexOf } from '../systems/CoreSystem.js';
import { calm } from './aftermathFx.js';
import { meter, PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const INK = 0x17101a;
const EDGE = 0xb46bff;
const MENU = ['Onda de Ícor', 'Defender', 'Fugir'];
const ROW = 28;
const STEP_MS = 1000;
// Onde cada um fica na arena (pés do sprite) e de onde sai a energia.
const HERO = { x: 150, y: 322 };
const FOE = { x: 478, y: 318 };
const PANEL_Y = 340;

const frame = (g, x, y, w, h) => panel(g, x, y, w, h);

// Batalha por turnos sobre o mapa: cenário, criaturas ilustradas e golpes de energia.
export class BattleScene extends Phaser.Scene {
  constructor() {
    super('battle');
  }

  create({ enemy, stage, look, affinity = null, onDone }) {
    audio.play('battleStart');
    audio.ambienceLevel(0.25);
    this.logic = applyBattleCheats(createBattle(stage, enemy, affinity), this.cheats());
    this.skills = affinity ? skillsFor(affinity, stage) : [];
    this.main = this.skills.length ? ['Onda de Ícor', 'Técnicas', 'Defender', 'Fugir'] : MENU;
    this.menu = this.main;
    this.skill = null;
    this.kind = 'wave';
    this.onDone = onDone;
    this.mode = 'busy';
    this.choice = 0;
    this.cursor = 0;
    this.clock = 0;
    this.period = Math.max(520, 900 - stageIndexOf(stage) * 60);
    this.reduced = calm();

    this.cameras.main.fadeIn(350, 11, 6, 18);
    this.add.image(0, 0, 'battle-bg').setOrigin(0).setScale(2);
    // sombras no chão e as duas criaturas
    this.add.ellipse(HERO.x, HERO.y - 4, 150, 22, 0x0b0612, 0.55);
    this.add.ellipse(FOE.x, FOE.y - 4, 60 * enemy.scale, 20, 0x0b0612, 0.55);
    this.hero = this.add
      .image(HERO.x, HERO.y, `${look}-up-0`)
      .setOrigin(0.5, 1)
      .setScale(3);
    this.enemy = this.add.image(FOE.x, FOE.y, enemy.frames[0]).setOrigin(0.5, 1).setScale(enemy.scale);
    let flip = 0;
    this.time.addEvent({ delay: 360, loop: true, callback: () => this.enemy.setTexture(enemy.frames[(flip ^= 1)]) });
    if (!this.reduced) {
      this.tweens.add({ targets: this.enemy, y: FOE.y - 7, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: this.hero, y: HERO.y - 3, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.enemy.setAlpha(0).setX(FOE.x + 40);
      this.tweens.add({ targets: this.enemy, alpha: 1, x: FOE.x, duration: 600, ease: 'Cubic.easeOut' });
    }

    const panels = this.add.graphics();
    frame(panels, 12, PANEL_Y, 344, 130);
    frame(panels, 364, PANEL_Y, 264, 130);
    // placa do inimigo, sobre o cenário
    frame(panels, 16, 14, 270, 58);
    const text = (x, y, value, size, color) => this.add.text(x, y, value, { fontFamily: FONT, fontSize: size, color });
    text(30, 20, enemy.name, '26px', '#fff6e0');
    this.enemyBar = this.add.graphics();
    text(30, PANEL_Y + 10, 'Você', '24px', '#fff6e0');
    this.playerBar = this.add.graphics();
    this.hpText = text(300, PANEL_Y + 10, '', '22px', '#d9c6ef').setOrigin(1, 0);
    this.message = text(30, PANEL_Y + 50, '', '22px', '#e7ccff').setWordWrapWidth(310).setLineSpacing(0);

    this.menuTexts = [0, 1, 2, 3].map((i) => text(404, PANEL_Y + 8 + i * ROW, '', '26px', '#fff6e0'));
    this.focusText = text(110, PANEL_Y + 13, '', '20px', '#9fe0f0');
    this.pointer = this.add.triangle(384, PANEL_Y + 24, 0, 0, 12, 7, 0, 14, 0xf2c14e).setOrigin(0);
    this.timing = this.add.graphics();
    this.timingHint = text(382, PANEL_Y + 14, '', '24px', '#fff6e0');
    this.setMenuVisible(false);
    this.drawBars();

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (event) => !event.repeat && fn());
    for (const name of ['UP', 'W']) key(name, () => this.move(-1));
    for (const name of ['DOWN', 'S']) key(name, () => this.move(1));
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.press());

    this.say(`${enemy.name} cerca você!`);
    this.time.delayedCall(STEP_MS, () => this.toMenu());
  }

  say(text) {
    this.message.setText(text);
  }

  setMenuVisible(on) {
    this.menuTexts.forEach((t) => t.setVisible(on));
    this.pointer.setVisible(on);
  }

  drawBars() {
    const bar = (g, x, y, w, ratio, color, light) => meter(g.clear(), x, y, w, 14, ratio, color, light);
    const { player, enemy } = this.logic;
    bar(this.enemyBar, 30, 48, 242, enemy.hp / enemy.maxHp, 0xd95d7a, 0xf08aa0);
    bar(this.playerBar, 30, PANEL_Y + 36, 312, player.hp / player.maxHp, 0x4fbf93, 0x86e6c0);
    this.hpText.setText(`${player.hp}/${player.maxHp}`);
    this.focusText.setText(player.maxFocus ? `Foco ${player.focus}/${player.maxFocus}` : '');
  }

  toMenu() {
    this.mode = 'menu';
    this.openMenu(this.main);
    this.timing.clear();
    this.timingHint.setText('');
    this.setMenuVisible(true);
    this.paintMenu();
    this.say('O que fazer?');
  }

  openMenu(list) {
    this.menu = list;
    this.choice = Math.min(this.choice, list.length - 1);
  }

  // O que está aberto: o menu principal ou a lista de técnicas.
  locked(label) {
    const skill = this.skills.find((s) => s.name === label);
    if (skill) return this.logic.player.focus < focusCost(this.logic, skill);
    return label === 'Fugir' && !this.logic.enemy.canFlee;
  }

  paintMenu() {
    this.menuTexts.forEach((t, i) => {
      const label = this.menu[i] ?? '';
      t.setText(label).setColor(this.locked(label) ? '#6d5f80' : i === this.choice ? '#f2c14e' : '#fff6e0');
    });
    this.pointer.setY(PANEL_Y + 8 + this.choice * ROW + 6);
  }

  move(step) {
    if (this.mode !== 'menu') return;
    audio.play('menuMove');
    this.choice = (this.choice + step + this.menu.length) % this.menu.length;
    this.paintMenu();
    const skill = this.skills.find((s) => s.name === this.menu[this.choice]);
    this.say(skill ? `${skill.desc} Foco: ${focusCost(this.logic, skill)}.` : 'O que fazer?');
  }

  press() {
    if (this.mode === 'menu') {
      audio.play('menuSelect');
      const label = this.menu[this.choice];
      if (label === 'Onda de Ícor') return this.startTiming('wave');
      if (label === 'Defender') return this.turn('guard');
      if (label === 'Fugir') return this.turn('flee');
      if (label === 'Técnicas') {
        this.openMenu([...this.skills.map((s) => s.name), 'Voltar']);
        this.choice = 0;
        this.paintMenu();
        return this.say(`${this.skills[0].desc} Foco: ${focusCost(this.logic, this.skills[0])}.`);
      }
      if (label === 'Voltar') return this.toMenu();
      const skill = this.skills.find((s) => s.name === label);
      if (this.locked(label)) return this.say('Sem foco. Defenda para recuperar o fôlego.');
      this.skill = skill;
      return this.startTiming('power');
    }
    if (this.mode === 'timing') this.turn(this.kind, timingMultiplier(this.cursor));
  }

  startTiming(kind = 'wave') {
    this.kind = kind;
    this.mode = 'timing';
    audio.play('charge');
    this.clock = 0;
    this.setMenuVisible(false);
    this.timingHint.setText('Pare a luz no centro');
    this.say('Aperte E quando a luz passar pelo meio.');
  }

  update(_, delta) {
    if (this.mode !== 'timing') return;
    this.clock += delta;
    const p = (this.clock % (this.period * 2)) / this.period;
    this.cursor = p < 1 ? p : 2 - p;
    const [x, y, w, h] = [384, PANEL_Y + 62, 228, 28];
    const g = this.timing;
    g.clear().fillStyle(0x0b0612).fillRect(x - 3, y - 3, w + 6, h + 6);
    for (const [spread, color] of [[0.5, 0x7a2f45], [0.3, 0xb9923a], [0.16, 0x4f9d6a], [0.06, 0xf2e6a0]]) {
      g.fillStyle(color).fillRect(x + w * (0.5 - spread), y, w * spread * 2, h);
    }
    g.fillStyle(0xffffff).fillRect(x + w * this.cursor - 2, y - 6, 4, h + 12);
  }

  // Energia em arco de um ponto a outro, em pontinhos que não cegam.
  fly(from, to, tint, count, done) {
    const n = this.reduced ? Math.ceil(count / 3) : count;
    for (let i = 0; i < n; i++) {
      const dot = this.add.image(from.x, from.y, 'mote').setScale(2.5).setTint(tint).setAlpha(0.95).setDepth(5);
      const bend = (i % 2 ? 1 : -1) * (10 + (i % 4) * 6);
      const state = { t: 0 };
      this.tweens.add({
        targets: state,
        t: 1,
        duration: 360,
        delay: i * 45,
        onUpdate: () => {
          dot.x = from.x + (to.x - from.x) * state.t;
          dot.y = from.y + (to.y - from.y) * state.t + Math.sin(state.t * Math.PI) * bend;
        },
        onComplete: () => {
          dot.destroy();
          if (i === n - 1) done();
        },
      });
    }
  }

  floatNumber(x, y, value, color) {
    const label = this.add
      .text(x, y, value, { fontFamily: FONT, fontSize: '38px', color, stroke: '#0b0612', strokeThickness: 5 })
      .setOrigin(0.5)
      .setDepth(6);
    this.tweens.add({ targets: label, y: y - 44, alpha: 0, duration: 900, delay: 250, onComplete: () => label.destroy() });
  }

  turn(action, timing = 1) {
    this.mode = 'busy';
    this.timing.clear();
    this.timingHint.setText('');
    this.setMenuVisible(false);
    const before = this.logic.enemy.hp;
    const hpBefore = this.logic.player.hp;
    this.logic = applyBattleCheats(this.logic, this.cheats());
    const result = playerAct(this.logic, action, { timing, skill: action === 'power' ? this.skill : null });
    this.logic = result.state;
    this.say(result.lines.join(' '));
    const next = () => this.time.delayedCall(STEP_MS - 300, () => this.afterPlayer());
    if (action === 'wave' || action === 'power') {
      const damage = before - this.logic.enemy.hp;
      const crit = timing >= 1.7;
      const from = { x: HERO.x + 30, y: HERO.y - 110 };
      const to = { x: FOE.x, y: FOE.y - 100 };
      const impact = () => {
        audio.play('hitFoe');
        if (crit) audio.play('waveCrit');
        this.hit(this.enemy);
        this.floatNumber(FOE.x, FOE.y - 190, `-${damage}`, crit ? '#f2e6a0' : '#e7ccff');
        this.drawBars();
        if (this.logic.player.hp > hpBefore) this.floatNumber(HERO.x, HERO.y - 190, `+${this.logic.player.hp - hpBefore}`, '#86e6c0');
        // Cada golpe conta para o limbo: no 15º, somando todas as lutas, o herói cai de joelhos.
        const struck = addStrike(this.registry.get('story'));
        this.registry.set('story', struck.story);
        if (struck.limbo) return this.limbo(next);
        next();
      };
      // Cada técnica tem animação própria (scenes/skillFx.js); a Onda é energia solta, só pontos que voam.
      if (action === 'power') castSkill(this, this.skill, from, to, impact);
      else {
        audio.play('wave');
        this.fly(from, to, crit ? 0xe7ccff : 0xb46bff, crit ? 22 : 12, impact);
      }
    } else if (action === 'guard') {
      audio.play('guard');
      audio.play('heal', { delay: 0.3, volume: 0.6 });
      this.shield();
      this.drawBars();
      next();
    } else {
      audio.play('flee');
      this.drawBars();
      next();
    }
  }

  // O 15º golpe: o coração bate na cabeça, o herói cai de joelhos e a tela escurece até o limbo.
  // Quando o reflexo termina, a luta continua de onde parou.
  limbo(done) {
    this.say(LIMBO_BEAT);
    [0, 0.65, 1.3].forEach((at) => audio.play('heartbeat', { delay: at }));
    const stand = this.hero.scaleY;
    this.tweens.add({ targets: this.hero, scaleY: stand * 0.78, duration: 700, ease: 'Quad.easeIn' });
    // o escuro se fecha nas bordas a cada batida, sem clarão
    const veil = this.add.graphics().setDepth(30).setAlpha(0);
    veil.fillStyle(0x07030d, 1).fillRect(0, 0, 640, 480);
    this.tweens.add({ targets: veil, alpha: this.reduced ? 0.6 : 0.8, duration: 260, yoyo: true, repeat: this.reduced ? 0 : 2, hold: 120, delay: 100 });
    if (!this.reduced) this.cameras.main.shake(900, 0.004);
    this.time.delayedCall(1900, () => {
      this.cameras.main.fadeOut(600, 3, 2, 8);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        veil.destroy();
        this.scene.launch('limbo', {
          onDone: () => {
            this.hero.setScale(this.hero.scaleX, stand);
            this.say(LIMBO_BACK);
            this.cameras.main.fadeIn(700, 3, 2, 8);
            this.time.delayedCall(1100, done);
          },
        });
      });
    });
  }

  // Atalhos de teste da aba Cheats (vida e foco cheios, inimigo cai com um golpe).
  cheats() {
    return this.registry.get('cheats') ?? {};
  }

  shield() {
    const ring = this.add.graphics().setDepth(5);
    ring.lineStyle(4, 0x9fe0d0, 0.9).strokeEllipse(HERO.x, HERO.y - 70, 150, 190);
    ring.lineStyle(2, 0xe7ccff, 0.7).strokeEllipse(HERO.x, HERO.y - 70, 134, 174);
    this.tweens.add({ targets: ring, alpha: 0, duration: 800, onComplete: () => ring.destroy() });
  }

  afterPlayer() {
    if (this.logic.over) return this.finish();
    const before = this.logic.player.hp;
    const result = enemyAct(this.logic);
    this.logic = applyBattleCheats(result.state, this.cheats());
    this.say(result.lines.join(' '));
    // Sem dano (o inimigo está juntando Ícor): nada voa até o herói.
    if (this.logic.player.hp === before && result.lines.some((l) => l.includes('junta Ícor'))) {
      audio.play('shadowRise');
      this.hit(this.enemy);
      return void this.time.delayedCall(STEP_MS, () => this.toMenu());
    }
    audio.play('foeAttack');
    this.fly({ x: FOE.x - 30, y: FOE.y - 100 }, { x: HERO.x, y: HERO.y - 90 }, 0x8a3a6a, 12, () => {
      audio.play('hitHero');
      this.hit(this.hero);
      this.floatNumber(HERO.x, HERO.y - 190, `-${before - this.logic.player.hp}`, '#ff9db0');
      this.drawBars();
      this.time.delayedCall(STEP_MS - 300, () => (this.logic.over ? this.finish() : this.toMenu()));
    });
  }

  // Um golpe sem clarão: o alvo sacode e escurece por um instante.
  hit(sprite) {
    sprite.setAlpha(0.55);
    this.time.delayedCall(140, () => sprite.setAlpha(1));
    if (this.reduced) return;
    const x = sprite.x;
    this.tweens.add({ targets: sprite, x: x + 9, duration: 55, yoyo: true, repeat: 2, onComplete: () => sprite.setX(x) });
  }

  finish() {
    this.mode = 'over';
    const over = this.logic.over;
    if (over === 'won') {
      audio.play('win');
      audio.play('dissolve', { delay: 0.2 });
    } else if (over === 'lost') audio.play('lose');
    this.say(over === 'won' ? 'A sombra se desfaz.' : over === 'fled' ? 'Você escapa.' : 'Suas forças acabam...');
    if (over === 'won') {
      const count = this.reduced ? 6 : 24;
      for (let i = 0; i < count; i++) {
        const mote = this.add.image(FOE.x + (i % 8 - 4) * 14, FOE.y - 40 - (i % 5) * 30, 'mote').setScale(2.5).setTint(0x8a5fc4);
        this.tweens.add({ targets: mote, y: mote.y - 80, alpha: 0, duration: 900, delay: i * 25, onComplete: () => mote.destroy() });
      }
      this.tweens.add({ targets: this.enemy, alpha: 0, scaleY: this.enemy.scaleY * 0.6, duration: 800 });
    }
    this.time.delayedCall(1300, () => {
      audio.ambienceLevel(1);
      this.scene.stop();
      this.onDone?.(over);
    });
  }
}
