// Leva a coreografia (logic/spellShow.js) para a tela com um estoque de imagens reaproveitadas.
// Nada é redesenhado por quadro: cada peça é uma textura pintada uma vez, só movida, girada e esticada.
import { spellSprites } from '../graphics/spellSprites.js';
import { upload } from '../graphics/upload.js';
import { burstShow, BURST, castShow, castTime, shotShow } from '../logic/spellShow.js';

const GLOW = 'spell-glow';
const ORIGIN = { bolt: [0.7, 0.5], lance: [0.8, 0.5] };
const FOLLOW = new Set(['nova', 'ward']); // acompanham quem soltou
const MAX = 320;

function glowTexture(scene) {
  if (scene.textures.exists(GLOW)) return;
  const texture = scene.textures.createCanvas(GLOW, 64, 64);
  const ctx = texture.getContext();
  const fill = ctx.createRadialGradient(32, 32, 4, 32, 32, 32);
  fill.addColorStop(0, 'rgba(255,255,255,0.8)');
  fill.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 64, 64);
  texture.refresh();
}

// depth: por cima de tudo; under(y): peças deitadas no chão; sort(y): quem sobe do chão, entre os corpos.
export function createSpellFx(scene, { unit = 1, depth, under = () => depth, sort = () => depth, calm = false }) {
  const pool = [];
  let casts = [];
  let bursts = [];

  // pintar as peças antes da primeira técnica, para ela não engasgar
  const warm = (affinity) => {
    glowTexture(scene);
    if (!affinity) return;
    for (const [role, list] of Object.entries(spellSprites(affinity))) list.forEach((s, v) => upload(scene, `spell-${affinity}-${role}-${v}`, s));
  };

  const place = (image, item, affinity) => {
    const key = item.k === 'glow' ? GLOW : `spell-${affinity}-${item.k}-${item.v ?? 0}`;
    if (image.texture.key !== key) image.setTexture(scene.textures.exists(key) ? key : `spell-${affinity}-${item.k}-0`);
    const [ox, oy] = item.base ? [0.5, 1] : ORIGIN[item.k] ?? [0.5, 0.5];
    const s = item.s ?? 1;
    image
      .setOrigin(ox, oy)
      .setPosition(item.x, item.y)
      .setRotation(item.a ?? 0)
      .setScale(item.sx ?? s, item.sy ?? s)
      .setAlpha(item.al ?? 1)
      .setDepth(item.layer === 'under' ? under(item.y) : item.layer === 'sort' ? sort(item.y) : depth)
      .setVisible(true);
    if (item.tint === undefined) image.clearTint();
    else image.setTint(item.tint);
  };

  return {
    warm,
    get busy() {
      return casts.length > 0 || bursts.length > 0;
    },
    cast(skill, from, to, ground) {
      warm(skill.affinity);
      casts.push({ skill, from, to, ground, t: 0 });
    },
    hit(skill, x, y) {
      warm(skill.affinity);
      if (bursts.length < 6) bursts.push({ skill, x, y, t: 0 });
    },
    // shots: projéteis do herói, já em pixels, com a técnica de cada um. hero: onde o herói está agora.
    frame(dt, hero, shots, time) {
      let used = 0;
      const put = (items, affinity) => {
        let n = 0;
        for (const item of items) {
          if (used >= MAX) return;
          // "reduzir movimento": metade dos fragmentos
          if (calm && item.k === 'bit' && n++ % 2) continue;
          const image = pool[used] ?? (pool[used] = scene.add.image(0, 0, GLOW));
          place(image, item, affinity);
          used++;
        }
      };
      for (const c of casts) {
        c.t += dt;
        const from = hero && FOLLOW.has(c.skill.kind) ? hero : c.from;
        put(castShow(c.skill, c.t, { from, to: c.to, ground: c.ground, unit }), c.skill.affinity);
      }
      for (const b of bursts) {
        b.t += dt;
        put(burstShow(b.skill, b.x, b.y, b.t, unit), b.skill.affinity);
      }
      for (const s of shots) put(shotShow(s.skill, s, time, unit), s.skill.affinity);
      casts = casts.filter((c) => c.t < castTime(c.skill));
      bursts = bursts.filter((b) => b.t < BURST);
      for (let i = used; i < pool.length; i++) pool[i].setVisible(false);
    },
    clear() {
      casts = [];
      bursts = [];
      for (const image of pool) image.setVisible(false);
    },
  };
}
