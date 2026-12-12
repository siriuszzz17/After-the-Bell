import { REGROUP, TALKS } from '../data/dialogues.js';
import { stepParty } from '../logic/followers.js';
import { completeEvent } from '../logic/StoryState.js';
import { pendingEvent } from '../logic/world.js';
import { absorbEnergy, awakenCore } from '../systems/CoreSystem.js';
import { absorb, alert, burst, releaseWave, shake } from './aftermathFx.js';
import { feet, STEP_MS, TILE } from './grid.js';
import { audio } from '../audio/index.js';

export const COMPANIONS = ['zack', 'emy'];

// Depois da fenda: grupo, Distorcidos e despertar. São métodos do MapScene.
export const escapeScript = {
  gatherParty(spots) {
    this.party = spots.map((spot, i) => {
      const id = COMPANIONS[i];
      const sprite = this.add.image(...feet(spot.x, spot.y), `${id}-${spot.facing}-0`).setOrigin(0.5, 1);
      this.breathe(sprite, i + 3);
      return { ...spot, id, sprite: sprite.setDepth(sprite.y + 2 - i) };
    });
  },

  moveParty(leaderBefore) {
    if (!this.party.length) return;
    this.party = stepParty(this.party, leaderBefore).map((member, i) => {
      const { sprite, id } = this.party[i];
      const [x, y] = feet(member.x, member.y);
      if (sprite.x !== x || sprite.y !== y) {
        sprite.setTexture(`${id}-${member.facing}-${this.stride}`);
        this.tweens.add({
          targets: sprite,
          x,
          y,
          duration: STEP_MS,
          onUpdate: () => sprite.setDepth(sprite.y + 2 - i),
          onComplete: () => sprite.setTexture(`${id}-${member.facing}-0`),
        });
      }
      return { ...member, id, sprite };
    });
  },

  addMonster({ type, monster, x, y, w = 1, frames = [`${type}-0`, `${type}-1`] }) {
    const sprite = this.add.image((x + w / 2) * TILE, (y + 1) * TILE, frames[0]).setOrigin(0.5, 1);
    sprite.setDepth((y + 1) * TILE);
    let frame = 0;
    const twitch = this.time.addEvent({
      delay: 230,
      loop: true,
      callback: () => sprite.setTexture(frames[(frame ^= 1)]),
    });
    this.monsters.set(monster, { sprite, twitch });
    return sprite;
  },

  emerge(id) {
    const sprite = this.addMonster(this.map.objects.find((o) => o.monster === id));
    audio.play('shadowRise');
    sprite.setScale(1, 0.05).setAlpha(0);
    this.tweens.add({ targets: sprite, scaleY: 1, alpha: 1, duration: 420, ease: 'Back.easeOut' });
    burst(this, sprite.x, sprite.y - 8, 14);
    alert(this, this.sprite);
  },

  // Dispara o próximo acontecimento do lugar. Devolve true se o jogador deve parar.
  checkEvents() {
    const event = pendingEvent(this.map, this.player, this.story);
    if (!event) return false;
    this.scripted = true;
    this.sprite.setTexture(this.heroTexture());
    const run = {
      regroup: this.regroup,
      ambush: this.ambush,
      boss: this.corner,
      chat: this.chat,
      settle: this.settle,
    };
    run[event.type].call(this, event);
    return true;
  },

  resume() {
    this.scripted = false;
    this.autosave();
  },

  regroup({ id }) {
    this.time.delayedCall(900, () => {
      this.say(REGROUP, () => {
        const spots = this.map.npcs.map(({ x, y, facing }) => ({ x, y, facing }));
        for (const sprite of this.npcs.values()) sprite.destroy();
        this.npcs.clear();
        this.setStory(completeEvent(this.story, id));
        this.gatherParty(spots);
        this.resume();
      });
    });
  },

  // Uma conversa do grupo, sem perigo.
  // `set` muda a história quando a conversa termina; `then` chama um método do MapScene em vez de retomar.
  // `gather`: quem fala vem até o herói (ninguém conversa gritando do outro lado da praça) e volta ao lugar depois.
  chat({ id, lines, set, then, gather = [] }) {
    this.setStory(completeEvent(this.story, id));
    const back = this.gatherNpcs(gather);
    this.time.delayedCall(back ? 1000 : 700, () =>
      this.say(typeof TALKS[lines] === 'function' ? TALKS[lines](this.story) : TALKS[lines], () => {
        back?.();
        if (set) this.setStory({ ...this.story, ...set });
        if (then) this[then]();
        else this.resume();
      }));
  },

  // Os NPCs listados andam até os quatro lados do herói. Devolve a função que os manda de volta (ou null).
  gatherNpcs(ids) {
    const sides = [[1, 0, 'left'], [-1, 0, 'right'], [0, -1, 'down'], [0, 1, 'up']];
    const homes = [];
    ids.filter((id) => this.npcs.has(id)).forEach((id, i) => {
      const sprite = this.npcs.get(id);
      const [dx, dy, face] = sides[i % sides.length];
      const [x, y] = feet(this.player.x + dx, this.player.y + dy);
      homes.push({ sprite, x: sprite.x, y: sprite.y, depth: sprite.depth });
      sprite.setTexture(`${id}-${face}-0`).setDepth((this.player.y + dy + 1) * TILE);
      this.tweens.add({ targets: sprite, x, y, duration: 650, ease: 'Sine.easeInOut' });
    });
    if (!homes.length) return null;
    return () => homes.forEach(({ sprite, x, y, depth }) => {
      this.tweens.add({ targets: sprite, x, y, duration: 650, ease: 'Sine.easeInOut', onComplete: () => sprite.setDepth(depth) });
    });
  },

  ambush({ id, lines }) {
    this.setStory(completeEvent(this.story, id));
    this.emerge(id);
    shake(this, 260, 0.008);
    this.time.delayedCall(650, () => {
      if (!lines) return this.resume();
      this.say(TALKS[lines], () => this.resume());
    });
  },

  corner(event) {
    this.setStory(completeEvent(this.story, event.id));
    this.time.delayedCall(200, () => {
      this.emerge(event.id);
      shake(this, 700, 0.014);
      this.faceMonster(event.id);
    });
    this.time.delayedCall(1200, () => this.say(TALKS[event.cornered], () => this.channel(event)));
  },

  faceMonster(id) {
    const { sprite } = this.monsters.get(id);
    const dx = sprite.x - this.sprite.x;
    const dy = sprite.y - this.sprite.y;
    const across = Math.abs(dx) >= Math.abs(dy);
    this.player = { ...this.player, facing: across ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down' };
    this.sprite.setTexture(this.heroTexture());
  },

  channel(event) {
    const view = this.cameras.main;
    this.scene.launch('channeling', {
      level: event.level,
      chest: { x: this.sprite.x - view.scrollX, y: this.sprite.y - 20 - view.scrollY },
      onDone: () => this.awaken(event),
    });
  },

  awaken({ id, energy, after }) {
    const { sprite, twitch } = this.monsters.get(id);
    const chest = { x: this.sprite.x, y: this.sprite.y - 22 };
    const target = { x: sprite.x, y: sprite.y - 34 };
    releaseWave(this, chest, target, () => {
      twitch.remove();
      this.monsters.delete(id);
      audio.play('hitFoe');
      shake(this, 500, 0.016);
      burst(this, target.x, target.y, 60);
      sprite.setTintFill(0x9a7ad0);
      this.tweens.add({
        targets: sprite,
        alpha: 0,
        scaleX: 1.5,
        scaleY: 0.2,
        duration: 600,
        onComplete: () => sprite.destroy(),
      });
      this.time.delayedCall(450, () => {
        absorb(this, target, this.sprite, () => {
          const core = this.registry.get('core');
          this.registry.set('core', core ? absorbEnergy(core, energy) : awakenCore(energy));
          audio.play(id === 'boss' ? 'coreAwaken' : 'icor');
          // O primeiro monstro desperta o núcleo; os outros só caem.
          // Cada sombra do tutorial também conta como um golpe para o limbo.
          this.setStory({ ...(id === 'boss' ? { ...this.story, coreAwakened: true } : completeEvent(this.story, `${id}-down`)), strikes: (this.story.strikes ?? 0) + 1 });
          this.time.delayedCall(900, () => this.say(TALKS[after], () => this.resume()));
        });
      });
    });
  },

};
