// Quem fala numa cena vem a pé até o herói e vai embora quando ela acaba. Métodos do MapScene.
import { BUST_OF } from '../graphics/bustArt.js';
import { companionsOf } from '../logic/followers.js';
import { stagePlan } from '../logic/stage.js';
import { feet, TILE } from './grid.js';

const STEP = 190; // ms por tile
const NEAR = 2; // quem já está a essa distância não precisa andar
// Não vêm: o herói, a mãe (acordando em casa) e o velho, que só aparece onde mora.
const REMOTE = new Set(['hero', 'mom', 'elder']);

const facingTo = (from, to) => {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  if (Math.abs(dx) >= Math.abs(dy)) return dx < 0 ? 'left' : 'right';
  return dy < 0 ? 'up' : 'down';
};

// Falas entre aspas são lembradas, não ditas ali.
export const speakersOf = (lines) => [...new Set(lines
  .filter((l) => l.speaker && !/^(\{\w+\})?"/.test(l.text))
  .map((l) => BUST_OF[l.speaker])
  .filter((id) => id && !REMOTE.has(id)))];

export const storyActors = {
  // Traz quem falta. Devolve o tempo (ms) até o último chegar.
  stageActors(ids) {
    this.actors ??= new Map();
    const party = this.party?.length ? companionsOf(this.story).map((c) => c.id) : [];
    const coming = ids.filter((id) => !this.actors.has(id) && !party.includes(id) && this.textures.exists(`${id}-down-0`));
    const tileOf = (sprite) => ({ x: Math.floor(sprite.x / TILE), y: Math.ceil(sprite.y / TILE) - 1 });
    const far = coming.filter((id) => {
      const sprite = this.npcs.get(id);
      if (!sprite) return true;
      this.settleResident(id);
      const at = tileOf(sprite);
      if (Math.abs(at.x - this.player.x) + Math.abs(at.y - this.player.y) > NEAR) return true;
      sprite.setTexture(`${id}-${facingTo(at, this.player)}-0`);
      return false;
    });
    const taken = [...this.actors.values()].map((a) => a.at);
    const plan = stagePlan(this.map, this.player, far.length, taken);
    let wait = 0;
    plan.forEach((spot, i) => {
      const id = far[i];
      const home = this.npcs.get(id);
      const sprite = home ?? this.add.image(0, 0, `${id}-${spot.facing}-0`).setOrigin(0.5, 1);
      const back = home && { x: home.x, y: home.y, depth: home.depth, texture: home.texture.key };
      sprite.setPosition(...feet(spot.from.x, spot.from.y)).setDepth((spot.from.y + 1) * TILE).setAlpha(0);
      this.tweens.add({ targets: sprite, alpha: 1, duration: 220 });
      this.actors.set(id, { sprite, at: { x: spot.x, y: spot.y }, back });
      this.walkActor(id, sprite, spot, i * 140);
      wait = Math.max(wait, i * 140 + Math.max(220, spot.path.length * STEP));
    });
    if (plan.length) {
      this.player = { ...this.player, facing: facingTo(this.player, plan[0]) };
      this.sprite.setTexture(this.heroTexture());
    }
    return wait;
  },

  walkActor(id, sprite, spot, delay) {
    let from = spot.from;
    spot.path.forEach((to, i) => {
      const face = facingTo(from, to);
      const [x, y] = feet(to.x, to.y);
      this.tweens.add({
        targets: sprite, x, y, duration: STEP, delay: delay + i * STEP,
        onStart: () => sprite.setTexture(`${id}-${face}-${1 + (i % 2)}`).setDepth((to.y + 1) * TILE),
        onComplete: () => i === spot.path.length - 1 && sprite.setTexture(`${id}-${spot.facing}-0`),
      });
      from = to;
    });
    if (!spot.path.length) sprite.setTexture(`${id}-${spot.facing}-0`);
  },

  // A cena acabou: quem morava no mapa volta ao lugar, quem só veio falar some.
  dismissActors() {
    for (const { sprite, back } of this.actors?.values() ?? []) {
      this.tweens.killTweensOf(sprite);
      this.tweens.add({
        targets: sprite, alpha: 0, duration: 260,
        onComplete: () => {
          if (!back) return sprite.destroy();
          sprite.setPosition(back.x, back.y).setDepth(back.depth).setTexture(back.texture);
          this.tweens.add({ targets: sprite, alpha: 1, duration: 260 });
        },
      });
    }
    this.actors = new Map();
  },
};
