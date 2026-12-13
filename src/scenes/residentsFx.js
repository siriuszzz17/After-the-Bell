// Os moradores da praça com vida própria: andam até o serviço, trabalham, brincam e conversam. Métodos do MapScene.
import { CHATS, ROUTINES } from '../data/shelterLife.js';
import { isWalkable } from '../logic/map.js';
import { findPath } from '../logic/routine.js';
import { shelterLevel } from '../logic/shelterGrowth.js';
import { calm } from './aftermathFx.js';
import { feet, TILE } from './grid.js';
import { FONT } from './UIScene.js';

const STEP = 420; // ms por tile: passo de quem não tem pressa
const DROPS = { water: 0x8ac8f0, plant: 0x8a5a36, hammer: 0xffd880, sweep: 0xb8a890, cook: 0xd8d8e0 };
const CHAT_MS = 2300;
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const facingTo = (dx, dy) => (Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : dy < 0 ? 'up' : 'down');

export const residentsFx = {
  startResidents() {
    this.residents = new Map();
    if (this.mapId !== 'square') return;
    this.copyNpcs();
    let tick = 0;
    const live = (_, delta) => {
      if (this.scripted || this.ui.isOpen || this.leaving) return;
      for (const npc of this.map.npcs) this.liveOne(npc, delta);
      if ((tick -= delta) <= 0) {
        tick = 1400;
        this.startChat();
      }
    };
    this.events.on('update', live);
    this.events.once('shutdown', () => this.events.off('update', live));
  },

  // o mapa devolve os NPCs dos próprios dados: aqui eles viram cópias que podem andar
  copyNpcs() {
    this.map = { ...this.map, npcs: this.map.npcs.map((npc) => ({ ...npc, ...this.residents.get(npc.id)?.at })) };
  },

  stateOf(npc) {
    let r = this.residents.get(npc.id);
    if (!r) {
      r = { at: { x: npc.x, y: npc.y, facing: npc.facing }, path: [], wait: rand(600, 4000), spot: 0, talking: 0 };
      this.residents.set(npc.id, r);
    }
    return r;
  },

  liveOne(npc, delta) {
    const sprite = this.npcs.get(npc.id);
    if (!sprite?.active || !ROUTINES[npc.id]) return;
    const r = this.stateOf(npc);
    if (r.walk) return;
    // o herói chegou perto: para o que faz e olha para ele
    const [dx, dy] = [this.player.x - npc.x, this.player.y - npc.y];
    if (Math.abs(dx) + Math.abs(dy) <= 1) {
      this.dropTool(r);
      sprite.setTexture(`${npc.id}-${facingTo(dx, dy)}-0`);
      return;
    }
    if (r.talking > 0) {
      r.talking -= delta;
      return;
    }
    if (r.path.length) return this.walkStep(npc, sprite, r);
    if ((r.wait -= delta) > 0) return;
    this.nextTask(npc, r);
  },

  // a porta não é lugar de parar, e o herói também ocupa o seu tile
  canStand(npc, x, y) {
    if (x === this.player.x && y === this.player.y) return false;
    const map = { ...this.map, doors: [], npcs: this.map.npcs.filter((n) => n !== npc) };
    return isWalkable(map, x, y);
  },

  nextTask(npc, r) {
    this.dropTool(r);
    const level = shelterLevel(this.story);
    const spots = ROUTINES[npc.id].filter((s) => s.level <= level);
    r.spot = (r.spot + 1 + Math.floor(Math.random() * (spots.length - 1))) % spots.length;
    r.goal = spots[r.spot];
    r.path = findPath((x, y) => this.canStand(npc, x, y), npc, r.goal) ?? [];
    if (!r.path.length) r.wait = rand(1200, 2600);
  },

  walkStep(npc, sprite, r) {
    const step = r.path[0];
    if (!this.canStand(npc, step.x, step.y)) {
      r.path = [];
      r.wait = rand(700, 1800);
      sprite.setTexture(`${npc.id}-${npc.facing}-0`);
      return;
    }
    r.path.shift();
    const facing = facingTo(step.x - npc.x, step.y - npc.y);
    // o tile de destino fica reservado já na saída, para ninguém entrar nele
    Object.assign(npc, { x: step.x, y: step.y, facing });
    r.at = { x: step.x, y: step.y, facing };
    r.stride = r.stride === 1 ? 2 : 1;
    sprite.setTexture(`${npc.id}-${facing}-${r.stride}`);
    const [x, y] = feet(step.x, step.y);
    r.walk = this.tweens.add({
      targets: sprite,
      x,
      y,
      duration: STEP,
      onUpdate: () => sprite.setDepth(sprite.y + 2),
      onComplete: () => {
        r.walk = null;
        if (r.path.length) return;
        sprite.setTexture(`${npc.id}-${npc.facing}-0`);
        this.arrive(npc, sprite, r);
      },
    });
  },

  arrive(npc, sprite, r) {
    const { x, y, face, act } = r.goal ?? {};
    r.wait = act === 'play' ? rand(500, 1500) : rand(3200, 7000); // criança não para
    if (npc.x !== x || npc.y !== y) return;
    npc.facing = face;
    r.at.facing = face;
    sprite.setTexture(`${npc.id}-${face}-0`);
    if (!this.textures.exists(`tool-${act}`)) return;
    const side = face === 'left' ? -1 : 1;
    r.tool = this.add.image(sprite.x + side * 10, sprite.y - 16, `tool-${act}`)
      .setOrigin(0.5, 0.8).setFlipX(side < 0).setDepth(sprite.depth + (face === 'up' ? -1 : 1));
    if (calm()) return;
    this.tweens.add({
      targets: r.tool,
      angle: side * 42,
      duration: act === 'hammer' ? 260 : 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
      onYoyo: () => DROPS[act] && this.sprinkle(sprite.x + side * 20, sprite.y - (act === 'cook' ? 24 : 8), DROPS[act], act === 'cook' ? -14 : 8),
    });
  },

  sprinkle(x, y, color, fall) {
    for (let i = 0; i < 3; i++) {
      const bit = this.add.rectangle(x + rand(-5, 5), y + rand(-3, 3), 2, 2, color).setDepth(y + 40);
      this.tweens.add({ targets: bit, y: bit.y + fall, alpha: 0, duration: 420, delay: i * 60, onComplete: () => bit.destroy() });
    }
  },

  dropTool(r) {
    if (!r.tool) return;
    this.tweens.killTweensOf(r.tool);
    r.tool.destroy();
    r.tool = null;
  },

  // Para quem estiver no meio do passo (a história vai chamar todo mundo).
  settleResident(id) {
    const r = this.residents?.get(id);
    if (!r) return;
    this.dropTool(r);
    r.walk?.stop();
    Object.assign(r, { walk: null, path: [], wait: rand(1500, 3500) });
    this.npcs.get(id)?.setPosition(...feet(r.at.x, r.at.y)).setDepth((r.at.y + 1) * TILE);
  },

  // Dois parados e perto um do outro trocam uma frase cada.
  startChat() {
    const idle = this.map.npcs.filter((n) => {
      const r = this.residents.get(n.id);
      return r && !r.walk && !r.path.length && r.talking <= 0 && CHATS[n.id];
    });
    for (const a of idle) {
      const b = idle.find((n) => n !== a && Math.abs(n.x - a.x) + Math.abs(n.y - a.y) <= 4);
      if (!b || Math.random() < 0.4) continue;
      [[a, b, 0], [b, a, CHAT_MS]].forEach(([who, other, delay]) => {
        const r = this.residents.get(who.id);
        r.talking = CHAT_MS * 2;
        this.dropTool(r);
        this.npcs.get(who.id).setTexture(`${who.id}-${facingTo(other.x - who.x, other.y - who.y)}-0`);
        this.time.delayedCall(delay, () => this.bubble(who.id, pick(CHATS[who.id])));
      });
      return;
    }
  },

  bubble(id, line) {
    const sprite = this.npcs.get(id);
    if (!sprite?.active || this.scripted || this.ui.isOpen) return;
    const text = this.add.text(sprite.x, sprite.y - 54, line, { fontFamily: FONT, fontSize: '17px', color: '#f4ecd8', backgroundColor: '#1a1430' })
      .setOrigin(0.5, 1).setPadding(5, 1, 5, 1).setDepth(8900);
    this.time.delayedCall(CHAT_MS - 200, () => text.destroy());
  },
};
