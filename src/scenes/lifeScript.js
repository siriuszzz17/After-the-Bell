import { calm } from './aftermathFx.js';

const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };
const BLINK_MS = 140;

// Vida parada: respirar, piscar e olhar em volta. Quem está na tela nunca fica estátua.
// São métodos do MapScene.
export const lifeScript = {
  // Sobe e desce o peito, com os pés no lugar.
  breathe(sprite, seed = 0) {
    if (calm()) return;
    const base = sprite.scaleY;
    this.tweens.add({
      targets: sprite,
      scaleY: base * 1.045,
      duration: 1500 + (seed % 5) * 160,
      delay: (seed * 337) % 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  },

  // Piscar de quem não é o herói: troca a textura por um instante.
  blinkSprite(sprite) {
    const key = sprite.texture.key;
    if (!/-(down|left|right)-0$/.test(key)) return;
    const closed = `${key.slice(0, -1)}3`;
    sprite.setTexture(closed);
    this.time.delayedCall(BLINK_MS, () => {
      if (sprite.active && sprite.texture.key === closed) sprite.setTexture(key);
    });
  },

  startLife() {
    this.blinkUntil = 0;
    [...this.npcs.values()].forEach((sprite, i) => this.breathe(sprite, i + 1));
    this.breathe(this.sprite, 0);
    this.time.addEvent({ delay: 900, loop: true, callback: () => this.lifeTick() });
  },

  // Chamado a cada instante: decide quem pisca e para onde cada NPC olha.
  lifeTick() {
    if (this.ui.isOpen || this.scripted) return;
    const now = this.time.now;
    if (!this.moving && Math.random() < 0.28) this.blinkUntil = now + BLINK_MS;
    for (const { sprite } of this.party) if (Math.random() < 0.25) this.blinkSprite(sprite);
    for (const npc of this.map.npcs) {
      const sprite = this.npcs.get(npc.id);
      const busy = this.residents?.get(npc.id);
      if (!sprite?.active || busy?.walk || busy?.path.length || busy?.tool || busy?.talking > 0) continue;
      if (Math.random() < 0.25) this.blinkSprite(sprite);
      if (Math.random() < 0.22) this.glance(npc, sprite);
    }
  },

  // Olha para o herói se ele está perto; senão, dá uma olhada de lado e volta.
  glance(npc, sprite) {
    const [dx, dy] = [this.player.x - npc.x, this.player.y - npc.y];
    const near = Math.abs(dx) + Math.abs(dy) <= 6;
    let facing = npc.facing;
    if (near) facing = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down';
    else {
      const sides = ['down', 'left', 'right'].filter((f) => f !== npc.facing);
      facing = sides[Math.floor(Math.random() * sides.length)];
    }
    if (facing === OPPOSITE[npc.facing] && !near) return;
    sprite.setTexture(`${npc.id}-${facing}-0`);
    if (!near) this.time.delayedCall(1100, () => sprite.active && sprite.setTexture(`${npc.id}-${npc.facing}-0`));
  },
};
