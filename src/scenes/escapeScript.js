import { speakersOf } from './storyActors.js';
import { REGROUP, TALKS } from '../data/dialogues.js';
import { companionsOf, stepParty } from '../logic/followers.js';
import { completeEvent } from '../logic/StoryState.js';
import { pendingEvent } from '../logic/world.js';
import { enemyById } from '../data/enemies.js';
import { foeFor } from '../data/foes.js';
import { shadowFrames } from '../graphics/foeSprite.js';
import { upload } from '../graphics/upload.js';
import { createCore } from '../systems/CoreSystem.js';
import { alert, burst, shake } from './aftermathFx.js';
import { feet, STEP_MS, TILE } from './grid.js';
import { playSummon, spriteBody } from './summonFx.js';
import { audio } from '../audio/index.js';


// Sem inimigo definido (os Distorcidos da fuga): o grande é uma sombra densa, o resto é errante.
const artOf = (type, enemy) => (enemy ? foeFor(enemyById(enemy)).art : type === 'distorted-big' ? 'densa' : 'errante');

// Os quadros de cada espécie são pintados na primeira vez que ela aparece.
function shadowTextures(scene, art) {
  if (!scene.textures.exists(`shadow-${art}-0`)) shadowFrames(art).forEach((s, i) => upload(scene, `shadow-${art}-${i}`, s));
  return [0, 1, 2, 3].map((i) => `shadow-${art}-${i}`);
}

// Depois da fenda: grupo, Distorcidos e despertar. São métodos do MapScene.
export const escapeScript = {
  gatherParty(spots) {
    const ids = companionsOf(this.story);
    this.party = spots.slice(0, ids.length).map((spot, i) => {
      const { id } = ids[i];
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

  addMonster({ type, enemy, monster, x, y, w = 1, art = artOf(type, enemy) }) {
    const frames = shadowTextures(this, art);
    const sprite = this.add.image((x + w / 2) * TILE, (y + 1) * TILE, frames[0]).setOrigin(0.5, 1);
    sprite.setDepth((y + 1) * TILE);
    let frame = 0;
    const twitch = this.time.addEvent({
      delay: 190,
      loop: true,
      callback: () => sprite.setTexture(frames[(frame = (frame + 1) % frames.length)]),
    });
    this.monsters.set(monster, { sprite, twitch, bornAt: 0 });
    return sprite;
  },

  // Pintar um corpo custa dezenas de ms: faz tudo na carga do mapa, não quando a sombra aparece.
  warmShadows() {
    for (const o of this.map.objects) if (o.monster) shadowTextures(this, artOf(o.type, o.enemy));
  },

  // A sombra se monta no lugar onde está. Devolve a duração, em ms.
  summonShadow(id) {
    const monster = this.monsters.get(id);
    const ms = playSummon(this, spriteBody(monster.sprite), { big: monster.sprite.height > 80 });
    monster.bornAt = this.time.now + ms;
    return ms;
  },

  // Quanto ainda falta para ela terminar de se montar, em ms.
  unborn(id) {
    return Math.max(0, (this.monsters.get(id)?.bornAt ?? 0) - this.time.now);
  },

  emerge(id) {
    this.addMonster(this.map.objects.find((o) => o.monster === id));
    const ms = this.summonShadow(id);
    alert(this, this.sprite);
    return ms;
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
      stoneRise: this.stoneRise,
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
    const talk = typeof TALKS[lines] === 'function' ? TALKS[lines](this.story) : TALKS[lines];
    // na praça, quem fala e não mora nela também vem a pé
    const wait = this.mapId === 'square' ? this.stageActors(speakersOf(talk).filter((n) => !gather.includes(n))) : 0;
    this.time.delayedCall(Math.max(wait + 150, back ? 1000 : 700), () =>
      this.say(talk, () => {
        back?.();
        this.dismissActors();
        if (set) this.setStory({ ...this.story, ...set });
        if (then) this[then]();
        else this.resume();
      }));
  },

  // Os NPCs listados andam até os quatro lados do herói. Devolve a função que os manda de volta (ou null).
  // `spots` troca os quatro lados do herói por lugares marcados: [x, y, direção].
  gatherNpcs(ids, spots) {
    const sides = [[1, 0, 'left'], [-1, 0, 'right'], [0, -1, 'down'], [0, 1, 'up']];
    const homes = [];
    ids.filter((id) => this.npcs.has(id)).forEach((id, i) => {
      this.settleResident(id);
      const sprite = this.npcs.get(id);
      const [dx, dy, side] = sides[i % sides.length];
      const [tx, ty, face] = spots?.[i] ?? [this.player.x + dx, this.player.y + dy, side];
      const [x, y] = feet(tx, ty);
      homes.push({ sprite, x: sprite.x, y: sprite.y, depth: sprite.depth });
      // quem está longe entra pela borda da tela, sem atravessar a praça inteira deslizando
      const gap = Math.hypot(x - sprite.x, y - sprite.y);
      if (gap > 7 * TILE) sprite.setPosition(x + ((sprite.x - x) / gap) * 7 * TILE, y + ((sprite.y - y) / gap) * 7 * TILE);
      sprite.setTexture(`${id}-${face}-0`).setDepth((ty + 1) * TILE);
      this.tweens.add({ targets: sprite, x, y, duration: 650, ease: 'Sine.easeInOut' });
    });
    if (!homes.length) return null;
    return () => homes.forEach(({ sprite, x, y, depth }) => {
      this.tweens.add({ targets: sprite, x, y, duration: 650, ease: 'Sine.easeInOut', onComplete: () => sprite.setDepth(depth) });
    });
  },

  ambush({ id, lines }) {
    this.setStory(completeEvent(this.story, id));
    const ms = this.emerge(id);
    shake(this, 260, 0.008);
    this.time.delayedCall(ms + 150, () => {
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
    this.time.delayedCall(2200, () => this.say(TALKS[event.cornered], () => this.channel(event)));
  },

  faceMonster(id) {
    const { sprite } = this.monsters.get(id);
    const dx = sprite.x - this.sprite.x;
    const dy = sprite.y - this.sprite.y;
    const across = Math.abs(dx) >= Math.abs(dy);
    this.player = { ...this.player, facing: across ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down' };
    this.sprite.setTexture(this.heroTexture());
  },

  // Não há poder ainda: é um truque de sobrevivência, com o mesmo minijogo de tempo.
  channel(event) {
    const view = this.cameras.main;
    this.scene.launch('channeling', {
      level: event.level,
      trick: event.trick,
      chest: { x: this.sprite.x - view.scrollX, y: this.sprite.y - 20 - view.scrollY },
      onDone: () => this.escape(event),
    });
  },

  escape({ id, after, trick }) {
    const { sprite, twitch } = this.monsters.get(id);
    this.monsters.delete(id);
    audio.play(trick.walksAway ? 'alert' : 'poof');
    if (!trick.walksAway) burst(this, sprite.x, sprite.y - 30, 40);
    shake(this, 300, 0.01);
    this.tweens.add({
      targets: sprite,
      alpha: 0,
      x: sprite.x + (trick.walksAway ? 180 : 0),
      scaleY: trick.walksAway ? 1 : 0.2,
      duration: trick.walksAway ? 1400 : 700,
      onComplete: () => {
        twitch.remove();
        sprite.destroy();
      },
    });
    this.time.delayedCall(1100, () => {
      // Algo acordou no peito dele, mas ele não sabe e não manda nisso.
      if (!this.registry.get('core')) this.registry.set('core', createCore());
      if (id === 'boss') audio.play('heartbeat');
      this.setStory(id === 'boss' ? { ...this.story, coreAwakened: true } : completeEvent(this.story, `${id}-down`));
      this.say(TALKS[after], () => this.resume());
    });
  },

};
