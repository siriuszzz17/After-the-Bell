import { wantsTouch } from '../touch.js';
// A luta contra sombras básicas acontece no próprio mapa: elas vêm atrás do herói, que golpeia e
// solta técnicas sem trocar de tela. A regra mora em logic/skirmish.js. São métodos do MapScene.
import { LIMBO_BACK, LIMBO_BEAT } from '../data/dialogues.js';
import { foeFor } from '../data/foes.js';
import { addStrike } from '../logic/limbo.js';
import { openSpot, openStash, spotInReach } from '../logic/spellSpots.js';
import { doorAt, isWalkable } from '../logic/map.js';
import { DIRECTIONS } from '../logic/player.js';
import { addFoe, createSkirmish, stepSkirmish, WINDUP } from '../logic/skirmish.js';
import { mapFor } from '../logic/world.js';
import { audio } from '../audio/index.js';
import { burst, calm } from './aftermathFx.js';
import { createSpellFx } from './spellFx.js';
import { feet, TILE } from './grid.js';
import { createHotbar } from './hotbar.js';
import { swordTexture } from './heroRig.js';
import { reachOf, swordOf } from '../graphics/heroArt.js';
import { lifeBar, TEXT, trail } from './uiKit.js';
import { FONT } from './UIScene.js';

const HUD_DEPTH = 30000;
const FX_DEPTH = 9000;
const SKILL_KEYS = ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'];

const center = (at) => [(at.x + 0.5) * TILE, (at.y + 0.5) * TILE];

export const skirmishScript = {
  setupSkirmish() {
    this.skirmish = null;
    this.engaged = new Set(); // sombras que saíram do lugar para perseguir
    this.bouts = new Map(); // id -> { spot, enemy, onDone }
    this.strikeQueued = false;
    this.spellQueued = null;
    this.slashes = [];
    this.blade = null; // a cena recomeça a cada porta
    this.spells = createSpellFx(this, { depth: FX_DEPTH, under: (y) => y - 40, sort: (y) => y + 1, calm: calm() });
    this.spells.warm(this.registry.get('core')?.affinity);
    this.fightFx = this.add.graphics().setDepth(FX_DEPTH);
    this.fightHud = null;
    this.foeGhosts = new Map();
    this.lantern = null;
    SKILL_KEYS.forEach((key, i) => this.input.keyboard.on(`keydown-${key}`, (e) => !e.repeat && this.queueSpell(i)));
    // R: a suprema, sempre a sétima
    this.input.keyboard.on('keydown-R', (e) => !e.repeat && this.queueSpell(SKILL_KEYS.length - 1));
    this.input.keyboard.on('keydown-J', (e) => !e.repeat && this.queueStrike());
    this.input.on('pointerdown', (_, over) => !over.length && !wantsTouch() && this.queueStrike());
  },

  chased() {
    return Boolean(this.skirmish?.foes.length);
  },

  // Luta da história: não dá para largar pelo caminho.
  cornered() {
    return Boolean(this.skirmish?.foes.some((f) => f.bound));
  },

  frozen() {
    return this.ui.isOpen || this.scripted || this.leaving || this.seated;
  },

  ensureSkirmish() {
    const core = this.registry.get('core');
    this.skirmish ??= createSkirmish({ stage: core?.stage ?? 'quebrado', affinity: core?.affinity ?? null });
    return this.skirmish;
  },

  queueStrike() {
    if (!this.chased() || this.frozen()) return;
    this.strikeQueued = true;
  },

  queueSpell(index) {
    if (this.frozen() || !this.registry.get('core')?.affinity) return;
    this.ensureSkirmish();
    this.spellQueued = index;
  },

  // Uma sombra do mapa que notou o herói sai do lugar e vem atrás.
  engage(spot, enemy) {
    const monster = this.monsters.get(spot.monster);
    this.engaged.add(spot.id);
    this.liftSpots();
    this.ensureSkirmish();
    this.skirmish = addFoe(this.skirmish, { id: spot.id, enemy, x: spot.x, y: spot.y, born: this.unborn(spot.monster) / 1000 });
    this.bouts.set(spot.id, { spot, enemy });
    if (monster && !this.unborn(spot.monster)) monster.sprite.setAlpha(1);
    // o aviso já tocou quando ela surgiu (wildsScript.revealNear)
    audio.play('battleStart');
  },

  // Luta pedida pela história: a sombra brota perto do herói e só sai dali derrubada ou derrubando.
  skirmishFight(enemy, onDone) {
    const at = this.spawnTile();
    const id = `bout-${this.time.now}-${this.bouts.size}`;
    this.addMonster({ type: 'distorted', art: foeFor(enemy).art, monster: id, ...at });
    const born = this.summonShadow(id) / 1000;
    this.ensureSkirmish();
    this.skirmish = addFoe(this.skirmish, { id, enemy, ...at, bound: true, born });
    this.bouts.set(id, { spot: { id, monster: id }, enemy, onDone });
    this.scripted = false;
  },

  // Onde uma sombra pode pisar: chão livre, nunca uma porta.
  foeCanStand(x, y) {
    return isWalkable(this.map, x, y) && !doorAt(this.map, x, y);
  },

  // Um tile livre a três passos, de preferência à frente do herói.
  spawnTile() {
    const { x, y, facing } = this.player;
    const { dx, dy } = DIRECTIONS[facing];
    for (const range of [3, 4, 2, 1]) {
      const ring = [];
      for (let ox = -range; ox <= range; ox++) {
        for (let oy = -range; oy <= range; oy++) {
          if (Math.max(Math.abs(ox), Math.abs(oy)) === range && this.foeCanStand(x + ox, y + oy)) ring.push({ x: x + ox, y: y + oy });
        }
      }
      const ahead = (t) => (t.x - x) * dx + (t.y - y) * dy;
      if (ring.length) return ring.sort((a, b) => ahead(b) - ahead(a))[0];
    }
    return { x, y };
  },

  // Quem está perseguindo não ocupa mais o tile onde nasceu.
  liftSpots() {
    if (this.engaged?.size) this.map = { ...this.map, objects: this.map.objects.filter((o) => !this.engaged.has(o.id)) };
  },

  // Onde o herói está agora, em tiles, mesmo no meio de um passo.
  heroSpot() {
    return { x: this.sprite.x / TILE - 0.5, y: (this.sprite.y + 2) / TILE - 1, face: this.player.facing };
  },

  tickSkirmish(delta) {
    if (this.lantern?.active) this.lantern.setPosition(this.sprite.x, this.sprite.y - 20);
    if (!this.skirmish) return;
    this.fightHud?.root.setVisible(!this.ui.isOpen && !this.scripted);
    if (this.frozen()) {
      this.strikeQueued = false;
      this.spellQueued = null;
      return;
    }
    const cheats = this.registry.get('cheats') ?? {};
    const dt = Math.min(0.05, delta / 1000) * Math.min(2, cheats.speed ?? 1);
    if (this.strikeQueued) this.faceFoe();
    const input = { hero: this.heroSpot(), attack: this.strikeQueued, skill: this.spellQueued };
    this.strikeQueued = false;
    this.spellQueued = null;
    const { state, events } = stepSkirmish(this.skirmish, input, dt, (x, y) => this.foeCanStand(x, y));
    this.skirmish = state;
    if (cheats.godMode) state.hero.hp = state.hero.maxHp;
    if (cheats.oneHit) {
      for (const e of events.filter((ev) => ev.type === 'hit')) {
        const foe = state.foes.find((f) => f.id === e.id);
        if (!foe) continue;
        state.foes = state.foes.filter((f) => f !== foe);
        events.push({ type: 'down', id: e.id });
      }
    }
    this.drawFight(dt);
    for (const event of events) {
      this.reactFight(event);
      if (!this.skirmish) return;
    }
    const s = this.skirmish;
    if (!s.foes.length && !s.shots.length && !s.fields.length && !this.spells.busy && s.hero.focus >= s.hero.maxFocus && s.hero.cool.every((c) => c <= 0)) this.endSkirmish();
  },

  // Ao golpear, o herói se vira para a sombra mais próxima.
  faceFoe() {
    const hero = this.heroSpot();
    const gap = (f) => Math.hypot(f.x - hero.x, f.y - hero.y);
    const foe = [...(this.skirmish.foes ?? [])].sort((a, b) => gap(a) - gap(b))[0];
    if (!foe || gap(foe) > 2) return;
    const [dx, dy] = [foe.x - hero.x, foe.y - hero.y];
    this.player = { ...this.player, facing: Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down' };
    this.sprite.setTexture(this.heroTexture());
  },

  reactFight(e) {
    const shake = (ms, force) => !calm() && this.cameras.main.shake(ms, force);
    if (e.type === 'swing') {
      audio.play('wave', { volume: 0.35 });
      this.combo = ((this.combo ?? 0) + 1) % 2;
      this.slashes = [{ face: e.face, t: 0, dur: 0.26, side: this.combo ? 1 : -1, trail: [] }];
    } else if (e.type === 'tell') audio.play('alert', { volume: 0.4 });
    else if (e.type === 'cast') {
      audio.play('charge', { volume: 0.8 });
      const [x, y] = center(e);
      const [tx, ty] = center({ x: e.tx, y: e.ty });
      this.spells.cast(e.skill, { x, y }, { x: tx, y: ty }, ty + TILE / 2 - 4);
      this.spellOnWorld(e.skill);
    } else if (e.type === 'hit') {
      audio.play('hitFoe', { volume: 0.7 });
      const sprite = this.monsters.get(this.bouts.get(e.id)?.spot.monster)?.sprite;
      sprite?.setTintFill(0xffffff);
      this.time.delayedCall(80, () => sprite?.scene && sprite.clearTint());
      this.damageNumber(e, e.damage, '#f2e6a0');
      const skill = this.skirmish.skills.find((s) => s.id === e.kind);
      if (skill && !e.tick) this.spells.hit(skill, ...center(e));
      // pulso de campo não é golpe: não conta para o limbo
      if (!e.tick) this.countStrike();
    } else if (e.type === 'hurt') {
      audio.play('hitHero');
      shake(160, 0.006);
      this.damageNumber(this.heroSpot(), `-${e.damage}`, '#ff9db0');
      this.sprite.setTint(0xff8a92);
      this.time.delayedCall(220, () => this.sprite.clearTint());
    } else if (e.type === 'block') audio.play('guard');
    else if (e.type === 'blink') this.blinkHero(e);
    else if (e.type === 'gave') this.shadowReturns(e.id);
    else if (e.type === 'down') this.shadowFalls(e.id);
    else if (e.type === 'lost') this.skirmishLost();
  },

  // A técnica também mexe no mundo: abre o lugar daquela afinidade, e a luz alumia em volta.
  spellOnWorld(skill) {
    if (skill.affinity === 'luz') this.lightUp();
    if (this.chased()) return;
    const spot = spotInReach(this.mapId, this.story, skill.affinity, this.heroSpot());
    if (spot) this.unlock(openSpot(this.story, this.registry.get('core'), spot));
  },

  lightUp() {
    this.lantern?.destroy();
    const glow = this.add.image(this.sprite.x, this.sprite.y - 20, 'halo').setTint(0xfff1b8).setScale(1.5).setAlpha(0.4).setDepth(9004.5);
    this.lantern = glow;
    this.tweens.add({ targets: glow, alpha: 0, delay: 8000, duration: 2000, onComplete: () => glow.destroy() });
  },

  // E diante do lugar: quem tem a afinidade certa já solta a primeira técnica (serve também no toque).
  trySpot(target) {
    const affinity = this.registry.get('core')?.affinity;
    if (target.interact === `spot_${affinity}`) this.queueSpell(0);
  },

  openStash(target) {
    this.unlock(openStash(this.story, this.registry.get('core'), target.spot));
  },

  // Redesenha o mapa já aberto e conta o que aconteceu.
  unlock({ story, core, lines }) {
    this.registry.set('story', story);
    this.registry.set('core', core);
    this.scripted = true;
    audio.play('icor', { delay: 0.3 });
    const { x, y, facing } = this.player;
    this.time.delayedCall(500, () => {
      this.cameras.main.fadeOut(250);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart({ mapId: this.mapId, x, y, facing, said: lines }));
    });
  },

  damageNumber(at, value, color) {
    const [x, y] = center(at);
    const label = this.add.text(x, y - 34, String(value), { fontFamily: FONT, fontSize: '22px', color, stroke: '#0b0612', strokeThickness: 4 }).setOrigin(0.5).setDepth(FX_DEPTH + 1);
    this.tweens.add({ targets: label, y: label.y - 22, alpha: 0, duration: 600, delay: 120, onComplete: () => label.destroy() });
  },

  // Cada golpe conta para o limbo, aqui como na arena.
  countStrike() {
    const struck = addStrike(this.story);
    this.registry.set('story', struck.story);
    if (!struck.limbo) return;
    this.scripted = true;
    audio.play('heartbeat');
    audio.play('heartbeat', { delay: 0.65 });
    this.fightHud?.root.setVisible(false);
    const beat = this.add.text(320, 140, LIMBO_BEAT, { fontFamily: FONT, fontSize: '34px', color: TEXT.cream }).setOrigin(0.5).setScrollFactor(0).setDepth(HUD_DEPTH);
    this.cameras.main.fadeOut(1700, 3, 2, 8);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      beat.destroy();
      this.scene.setVisible(false, 'ui');
      this.scene.launch('limbo', {
        onDone: () => {
          this.scene.setVisible(true, 'ui');
          this.scripted = false;
          this.cameras.main.fadeIn(700, 3, 2, 8);
          this.ui.toast(LIMBO_BACK);
        },
      });
      this.scene.bringToTop('limbo');
    });
  },

  blinkHero({ x, y }) {
    this.tweens.killTweensOf(this.sprite);
    this.moving = false;
    this.player = { ...this.player, x, y };
    burst(this, this.sprite.x, this.sprite.y - 16, 10);
    this.sprite.setPosition(...feet(x, y));
    this.placeDepth();
    this.revealNear();
    this.checkEvents();
  },

  // O herói se afastou: a sombra volta para onde estava.
  shadowReturns(id) {
    const { spot } = this.bouts.get(id);
    this.bouts.delete(id);
    this.engaged.delete(id);
    this.map = mapFor(this.mapId, this.story, this.registry.get('core')?.affinity);
    this.liftSpots();
    const sprite = this.monsters.get(spot.monster)?.sprite;
    if (sprite) this.tweens.add({ targets: sprite, x: (spot.x + 0.5) * TILE, y: (spot.y + 1) * TILE, duration: 900, onUpdate: () => sprite.setDepth(sprite.y) });
  },

  shadowFalls(id) {
    const bout = this.bouts.get(id);
    if (!bout) return;
    this.bouts.delete(id);
    if (!bout.onDone) return this.winAgainst(bout.spot, bout.enemy, true);
    const monster = this.monsters.get(id);
    this.monsters.delete(id);
    monster.twitch.remove();
    burst(this, monster.sprite.x, monster.sprite.y - 20, 30);
    this.tweens.add({ targets: monster.sprite, alpha: 0, duration: 400, onComplete: () => monster.sprite.destroy() });
    this.scripted = true;
    this.endSkirmish();
    bout.onDone('won');
  },

  skirmishLost() {
    const story = [...this.bouts.values()].find((b) => b.onDone);
    for (const { spot, onDone } of this.bouts.values()) {
      if (!onDone) continue;
      const monster = this.monsters.get(spot.monster);
      monster?.twitch.remove();
      monster?.sprite.destroy();
      this.monsters.delete(spot.monster);
    }
    this.bouts.clear();
    this.endSkirmish();
    this.scripted = true;
    audio.play('lose');
    if (story) story.onDone('lost');
    else this.faint();
  },

  endSkirmish() {
    this.skirmish = null;
    this.slashes = [];
    this.blade?.setVisible(false);
    this.spells.clear();
    this.fightFx.clear();
    this.fightHud?.root.destroy();
    this.fightHud = null;
    this.foeGhosts.clear();
    this.sprite.setAlpha(1);
  },

  drawFight(dt) {
    const { hero, foes, shots } = this.skirmish;
    const g = this.fightFx.clear();
    const now = this.time.now / 1000;
    this.sprite.setAlpha(hero.invuln > 0 && Math.floor(now * 20) % 2 ? 0.45 : 1);
    this.placeDepth();
    for (const foe of foes) {
      const sprite = this.monsters.get(this.bouts.get(foe.id)?.spot.monster)?.sprite;
      if (!sprite) continue;
      sprite.setPosition((foe.x + 0.5) * TILE, (foe.y + 1) * TILE).setDepth((foe.y + 1) * TILE);
      const [x, y] = center(foe);
      // o aviso do bote: um anel que fecha em volta dela
      if (foe.mode === 'windup') {
        const p = Math.min(1, foe.t / WINDUP);
        g.lineStyle(2, 0xff6a8a, 0.9).strokeCircle(x, y, 30 - 16 * p);
        g.fillStyle(0xff5a6a, 0.12 + 0.18 * p).fillEllipse(x, y + 12, 34, 14);
      }
      const ratio = foe.hp / foe.maxHp;
      const ghost = trail(this.foeGhosts.get(foe.id) ?? null, ratio, dt);
      this.foeGhosts.set(foe.id, ghost);
      // enquanto se forma ainda não apanha, então não tem barra
      if (!(foe.born > 0)) lifeBar(g, x - 18, sprite.y - sprite.displayHeight - 9, 36, 5, ratio, { ghost });
    }
    const [hx, hy] = [this.sprite.x, this.sprite.y - 18];
    if (hero.ward > 0) g.lineStyle(3, 0xffe9a8, 0.6 + Math.sin(now * 8) * 0.2).strokeEllipse(hx, hy, 40, 52);
    this.drawBlade(g, hx, hy, dt);
    const flying = shots.filter((s) => !(s.delay > 0)).map((s) => {
      const [x, y] = center(s);
      return { x, y, vx: s.vx, vy: s.vy, skill: s.skill };
    });
    this.spells.frame(dt, { x: hx, y: hy }, flying, now);
    this.drawFightHud(dt);
  },

  // A espada da afinidade corta um meio círculo na direção em que o herói olha, um lado de cada vez.
  drawBlade(g, hx, hy, dt) {
    const affinity = this.registry.get('core')?.affinity ?? null;
    const fx = this.slashes[0];
    if (!fx) return this.blade?.setVisible(false);
    fx.t += dt;
    if (fx.t >= fx.dur) {
      this.slashes = [];
      return this.blade?.setVisible(false);
    }
    const { dx, dy } = DIRECTIONS[fx.face];
    const aim = Math.atan2(dy, dx);
    const p = fx.t / fx.dur;
    const eased = 1 - (1 - Math.min(1, p / 0.7)) ** 3;
    const angle = aim + fx.side * (-1.9 + eased * 3.5);
    const [x, y] = [hx + Math.cos(angle) * 9, hy + Math.sin(angle) * 9];
    const key = swordTexture(this, affinity);
    this.blade ??= this.add.image(0, 0, key);
    const image = this.blade;
    image.setTexture(key).setOrigin(0.5, 8 / (reachOf(affinity) + 12)).setScale(0.5).setVisible(true)
      .setPosition(x, y).setRotation(angle - Math.PI / 2).setDepth(dy < 0 ? this.sprite.depth - 1 : this.sprite.depth + 1).setAlpha(Math.min(1, (1 - p) * 4));
    const reach = reachOf(affinity);
    fx.trail.push([[x + Math.cos(angle) * reach, y + Math.sin(angle) * reach], [x + Math.cos(angle) * reach * 0.4, y + Math.sin(angle) * reach * 0.4]]);
    while (fx.trail.length > 6) fx.trail.shift();
    const { edge } = swordOf(affinity);
    for (let i = 1; i < fx.trail.length; i++) {
      const [a, b, k] = [fx.trail[i - 1], fx.trail[i], (i / fx.trail.length) * (1 - p)];
      g.fillStyle(edge, 0.6 * k).fillPoints([a[0], b[0], b[1], a[1]].map(([px, py]) => ({ x: px, y: py })), true);
      g.lineStyle(2, 0xffffff, k).lineBetween(a[0][0], a[0][1], b[0][0], b[0][1]);
    }
  },

  // Vida, foco e técnicas no rodapé, só enquanto há luta. Clicar ou tocar na técnica também a solta.
  drawFightHud(dt) {
    const { hero, skills } = this.skirmish;
    this.fightHud ??= createHotbar(this, { skills, onSkill: (i) => this.queueSpell(i), hint: 'E ou J golpear', depth: HUD_DEPTH });
    // o herói na beira de baixo da tela não pode sumir atrás da barra
    const low = this.sprite.y - this.cameras.main.worldView.y > this.fightHud.top - 8;
    this.fightHud.root.setAlpha(low ? 0.4 : 1);
    this.fightHud.update(hero, dt);
  },
};
