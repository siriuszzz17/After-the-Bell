import { ATTACK_ART } from '../graphics/attackArt.js';
import { surface } from '../graphics/sculpt.js';
import { upload } from '../graphics/upload.js';
import { FLOOR } from '../data/bossMoves.js';

// Desenha os golpes do chefe: cada figura é pintada uma vez e um estoque de imagens é movido a cada quadro.
// Os avisos são riscos finos no chão e no ar: sem retângulo aceso e sem modo de mistura.
export function createAttackFx(scene, { depth, calm = false }) {
  const pool = [];
  let used = 0;
  const floorMarks = scene.add.graphics().setDepth(depth - 0.5);
  const marks = scene.add.graphics().setDepth(depth + 0.5);

  const keyOf = (look) => {
    const key = `attack-${look}`;
    if (!scene.textures.exists(key)) {
      const art = ATTACK_ART[look];
      const s = surface(art.w, art.h);
      art.paint(s);
      upload(scene, key, s);
    }
    return key;
  };

  function put(look, x, y, { sx = 1, sy = 1, rotation = 0, alpha = 1, ox = 0.5, oy = 0.5, flipX = false, flipY = false } = {}) {
    let image = pool[used];
    if (!image) {
      image = scene.add.image(0, 0, keyOf(look)).setDepth(depth);
      pool.push(image);
    }
    used++;
    image.setTexture(keyOf(look)).setVisible(true).setPosition(x, y).setOrigin(ox, oy).setScale(sx, sy)
      .setRotation(rotation).setAlpha(alpha).setFlip(flipX, flipY);
    return image;
  }

  // o chão trinca e solta poeira onde a coisa vai brotar
  function ground(x, w, color, k, time) {
    floorMarks.lineStyle(2, color, 0.35 + k * 0.6);
    for (let i = 0; i < 5; i++) {
      const dx = ((i - 2) / 2) * (w / 2) * (0.4 + k * 0.6);
      floorMarks.strokePoints([{ x, y: FLOOR - 1 }, { x: x + dx * 0.5, y: FLOOR + 3 + (i % 2) * 3 }, { x: x + dx, y: FLOOR + 1 + (i % 3) * 4 }]);
    }
    for (let i = 0; i < 4; i++) {
      const rise = (time * 50 + i * 13) % 26;
      floorMarks.fillStyle(color, (1 - rise / 26) * k).fillRect(x + ((i * 17) % w) - w / 2, FLOOR - rise, 2, 2);
    }
  }

  const dashes = (x0, x1, y, color, alpha, time) => {
    for (let x = x0 + ((time * 160) % 28); x < x1; x += 28) marks.fillStyle(color, alpha).fillRect(x, y, 12, 1.5);
  };

  function zone(z, time) {
    const art = ATTACK_ART[z.look];
    if (!art) return;
    const cx = z.x + z.w / 2;
    if (z.tell > 0) {
      const k = Math.max(0, Math.min(1, 1 - z.tell / (z.warn || 1)));
      if (art.form === 'column') {
        ground(cx, z.w, art.tint, k, time);
        // a ponta aparece antes de sair
        put(z.look, cx, FLOOR, { oy: 1, sx: z.w / art.w, sy: (z.h / art.h) * 0.12 * k, alpha: 0.8 });
      } else if (art.form === 'jaws') {
        for (const [y, flipY] of [[z.y - 22, false], [z.y + z.h + 22, true]]) put(z.look, cx, y, { sx: z.w / art.w, alpha: 0.12 + k * 0.3, flipY });
      } else if (art.form === 'body') {
        // trilhos (ou o caminho das costelas) e o farol que chega
        for (const y of [z.y + 4, z.y + z.h - 2]) marks.fillStyle(art.tint, 0.2 + k * 0.4).fillRect(0, y, 640, 1.5);
        for (let x = (time * 120) % 32; x < 640; x += 32) marks.fillStyle(art.tint, 0.15 + k * 0.3).fillRect(x, z.y + z.h - 2, 4, 6);
        const edge = z.vx < 0 ? 632 : 8;
        for (let i = 3; i > 0; i--) marks.fillStyle(art.tint, k * 0.12 * (4 - i)).fillCircle(edge, z.y + z.h / 2, i * (4 + k * 5));
      } else if (z.look === 'tide') {
        for (let x = 0; x < 640; x += 8) marks.fillStyle(art.tint, 0.3 + k * 0.5).fillRect(x, z.y + Math.sin(x * 0.05 + time * 6) * 4, 6, 2);
        for (let i = 0; i < 24; i++) {
          const rise = (time * 60 + i * 37) % (z.h + 20);
          marks.lineStyle(1, art.tint, k).strokeCircle((i * 83) % 640, FLOOR - rise * k, 2 + (i % 3));
        }
      } else {
        const mid = z.y + z.h / 2;
        dashes(z.x, z.x + z.w, mid, art.tint, 0.3 + k * 0.6, time);
        dashes(z.x, z.x + z.w, z.y, art.tint, k * 0.35, -time);
        dashes(z.x, z.x + z.w, z.y + z.h, art.tint, k * 0.35, -time);
        put(z.look, cx, mid, { sx: z.w / art.w, sy: (z.h / art.h) * (0.15 + k * 0.25), alpha: k * 0.4 });
      }
      return;
    }
    const rise = Math.min(1, 1 - z.life * 0.5, 1);
    const fade = Math.min(1, z.life * 6);
    if (art.form === 'column') {
      const up = Math.min(1, 0.35 + (z.age - (z.warn || 0)) * 12);
      put(z.look, cx, FLOOR, { oy: 1, sx: z.w / art.w, sy: (z.h / art.h) * up, alpha: fade });
    } else if (art.form === 'jaws') {
      // as duas metades fecham
      const gap = Math.max(0, 40 - (z.age - z.warn) * 260);
      put(z.look, cx, z.y + z.h * 0.25 - gap, { sx: z.w / art.w, sy: z.h / 2 / art.h * 1.2, alpha: fade });
      put(z.look, cx, z.y + z.h * 0.75 + gap, { sx: z.w / art.w, sy: z.h / 2 / art.h * 1.2, alpha: fade, flipY: true });
    } else if (art.form === 'body') {
      put(z.look, cx, z.y + z.h / 2, { sx: z.w / art.w, sy: z.h / art.h, flipX: z.flip || (z.look === 'train' && z.vx > 0) });
    } else if (z.look === 'tide') {
      const shift = calm ? 0 : (time * 90) % z.w;
      for (const i of [0, 1]) put(z.look, z.x - shift + i * z.w, z.y - 6, { ox: 0, oy: 0, sx: z.w / art.w, sy: (z.h + 6) / art.h, alpha: 0.86 * Math.min(1, z.life * 3) });
    } else {
      put(z.look, cx, z.y + z.h / 2, { sx: z.w / art.w, sy: (z.h / art.h) * (1 + (1 - rise) * 0.3), alpha: fade });
    }
  }

  function shot(s, time) {
    const art = ATTACK_ART[s.look];
    if (!art) return;
    const waiting = s.delay > 0;
    if (art.form === 'wave') {
      put(s.look, s.x, FLOOR, { oy: 1, flipX: s.vx > 0 });
      if (!calm) put(s.look, s.x - Math.sign(s.vx) * 22, FLOOR, { oy: 1, sy: 0.6, alpha: 0.5, flipX: s.vx > 0 });
      return;
    }
    const x = waiting ? s.x + (calm ? 0 : Math.sin(time * 30 + s.x)) : s.x;
    const rotation = art.form === 'spin' ? (waiting ? 0 : time * (s.spin ?? 6)) : art.form === 'aim' && !waiting ? Math.atan2(s.vy, s.vx) : art.form === 'aim' ? Math.PI / 2 : 0;
    put(s.look, x, s.y, {
      rotation, alpha: waiting ? 0.75 : 1,
      // peixe e corvo não nadam de cabeça para baixo
      flipY: (s.look === 'crow' || s.look === 'fish') && s.vx < 0 && !waiting,
    });
    if (waiting) marks.lineStyle(1, art.tint, 0.55).strokeCircle(s.x, s.y, s.r + 4 + s.delay * 14);
    else if (!calm && !s.crawl) {
      for (let i = 1; i <= 3; i++) marks.fillStyle(art.tint, 0.28 / i).fillCircle(s.x - s.vx * 0.022 * i, s.y - s.vy * 0.022 * i, Math.max(1, 4 - i));
    }
  }

  function ring(g) {
    const art = ATTACK_ART[g.look];
    if (!art || g.r <= 8) return;
    const count = Math.min(90, Math.ceil((Math.PI * 2 * g.r) / 20));
    const alpha = Math.min(1, (g.max - g.r) / 120);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      if (Math.abs(Math.atan2(Math.sin(a - g.gap), Math.cos(a - g.gap))) <= g.open) continue;
      const [x, y] = [g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r];
      if (x > -20 && x < 660 && y > -20 && y < FLOOR) put(g.look, x, y, { rotation: a, alpha });
    }
  }

  function pull(p, hero, time) {
    const art = ATTACK_ART[p.look];
    if (!art) return;
    const beat = 1 + (calm ? 0 : Math.sin(time * 9) * 0.08);
    put(p.look, p.x, p.y, { sx: beat, sy: beat, rotation: p.look === 'void' ? time * 1.6 : 0, alpha: Math.min(1, p.life * 3) });
    for (let i = 0; i < 8; i++) {
      const k = 1 - ((time * 0.8 + i / 8) % 1);
      const [x, y] = [p.x + (hero.x - p.x) * k, p.y + (hero.y - 22 - p.y) * k + Math.sin(i * 2.4) * 30 * k];
      marks.fillStyle(art.tint, 0.7 * (1 - k)).fillRect(x, y, 3, 3);
    }
  }

  return {
    frame({ shots, hazards, rings = [], pulls = [], hero }, time) {
      used = 0;
      marks.clear();
      floorMarks.clear();
      for (const p of pulls) pull(p, hero, time);
      for (const z of hazards) zone(z, time);
      for (const g of rings) ring(g);
      for (const s of shots) if (s.foe) shot(s, time);
      for (let i = used; i < pool.length; i++) pool[i].setVisible(false);
    },
  };
}
