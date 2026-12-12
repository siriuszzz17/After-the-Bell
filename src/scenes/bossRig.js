import { BOSS_ART, paintPart } from '../graphics/bossArt.js';

const PIXEL = 2; // cada pixel da arte vale dois na tela

function textureFor(scene, id, part) {
  const key = `boss-${id}-${part.id}`;
  if (scene.textures.exists(key)) return key;
  const s = paintPart(part);
  const texture = scene.textures.createCanvas(key, s.w, s.h);
  const image = texture.getContext().createImageData(s.w, s.h);
  s.px.forEach((color, i) => {
    if (color < 0) return;
    image.data.set([color >> 16, (color >> 8) & 255, color & 255, 255], i * 4);
  });
  texture.getContext().putImageData(image, 0, 0);
  texture.refresh();
  return key;
}

// O boneco de um chefe: partes pintadas uma vez e mexidas a cada quadro. O coração pintado fica em cima do alvo.
export function createBossRig(scene, id, depth) {
  const art = BOSS_ART[id];
  const root = scene.add.container(0, 0).setDepth(depth).setScale(PIXEL);
  const parts = [...art.parts].sort((a, b) => a.z - b.z).map((part) => {
    const image = scene.add.image(0, 0, textureFor(scene, id, part)).setOrigin(part.pivot[0] / part.w, part.pivot[1] / part.h);
    const glow = scene.add.graphics();
    const node = scene.add.container(part.at[0], part.at[1], [image, glow]);
    root.add(node);
    if (part.phase2) node.setVisible(false).setScale(0);
    return { part, node, image, glow, act: 0 };
  });
  const [hx, hy] = art.heart;
  let face = 1;

  return {
    update(boss, hero, time, dt) {
      // vira para o herói só quando ele passa de verdade para o outro lado
      if (hero.x > boss.x + 40) face = -1;
      else if (hero.x < boss.x - 40) face = 1;
      const lean = Math.max(-0.1, Math.min(0.1, boss.vx / 2600));
      root.setPosition(boss.x - hx * PIXEL * face, boss.y - hy * PIXEL).setScale(PIXEL * face, PIXEL).setRotation(lean);
      const winding = boss.act && !boss.done;
      for (const p of parts) {
        const { part, node, image, glow } = p;
        const m = part.motion ?? {};
        const wave = ([amp, speed, phase]) => amp * Math.sin(time * speed * (boss.phase === 2 ? 1.4 : 1) + phase);
        // o que cada papel faz ao preparar e ao soltar o golpe
        const goal = part.role === 'weapon' ? (winding ? 0.55 : boss.act ? -0.45 : 0)
          : part.role === 'jaw' ? (boss.act ? -0.3 : 0)
            : part.role === 'head' ? (winding ? 0.16 : boss.act ? -0.08 : 0) : 0;
        p.act += (goal - p.act) * Math.min(1, dt * (winding ? 5 : 14));
        node.setPosition(part.at[0], part.at[1] + (m.bob ? wave(m.bob) : 0));
        node.setRotation((m.sway ? wave(m.sway) : 0) + p.act);
        if (part.phase2) {
          if (boss.phase === 2) {
            node.setVisible(true);
            node.setScale(Math.min(1, node.scaleX + dt * 2.5));
          }
        } else if (m.breathe) {
          const b = wave(m.breathe);
          node.setScale(1 + b * 0.6, 1 + b);
        }
        if (boss.hurt > 0) image.setTint(0xff9aa8);
        else image.clearTint();
        glow.clear();
        const pulse = 0.75 + 0.25 * Math.sin(time * (winding ? 22 : 4) + part.z);
        for (const g of part.glows ?? []) {
          const [x, y] = [g.x - part.pivot[0], g.y - part.pivot[1]];
          const r = g.r * (boss.phase === 2 ? 1.35 : 1);
          glow.fillStyle(g.color, 0.1 * pulse).fillCircle(x, y, r * 2.4);
          glow.fillStyle(g.color, 0.22 * pulse).fillCircle(x, y, r * 1.5);
          glow.fillStyle(g.color, 0.55 * pulse).fillCircle(x, y, r * 0.6);
          glow.fillStyle(0xffffff, 0.8 * pulse).fillCircle(x, y, Math.max(0.6, r * 0.2));
        }
      }
    },

    // O corpo desaba peça por peça.
    collapse() {
      parts.forEach((p, i) => {
        p.glow.clear();
        scene.tweens.add({
          targets: p.node, y: p.node.y + 60 + Math.random() * 40, x: p.node.x + (Math.random() - 0.5) * 50,
          rotation: p.node.rotation + (Math.random() - 0.5) * 1.6, alpha: 0, delay: i * 110, duration: 900, ease: 'Quad.easeIn',
        });
      });
    },
  };
}
