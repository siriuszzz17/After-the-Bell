import { BOSS_ART, paintPart, RES } from '../graphics/bossArt.js';
import { upload } from '../graphics/upload.js';
import { FOE_ART } from '../graphics/foeArt.js';

const PIXEL = 2; // cada pixel da arte vale dois na tela

function textureFor(scene, id, part) {
  const key = `boss-${id}-${part.id}`;
  if (!scene.textures.exists(key)) upload(scene, key, paintPart(part));
  return key;
}

// O boneco de um chefe: partes pintadas uma vez e mexidas a cada quadro. O coração pintado fica em cima do alvo.
export function createBossRig(scene, id, depth) {
  const art = BOSS_ART[id] ?? FOE_ART[id];
  const root = scene.add.container(0, 0).setDepth(depth).setScale(PIXEL);
  const parts = [...art.parts].sort((a, b) => a.z - b.z).map((part) => {
    const image = scene.add.image(0, 0, textureFor(scene, id, part)).setOrigin(part.pivot[0] / part.w, part.pivot[1] / part.h).setScale(BOSS_ART[id] ? 1 / RES : 1);
    const glow = scene.add.graphics();
    const node = scene.add.container(part.at[0], part.at[1], [image, glow]);
    root.add(node);
    if (part.phase2) node.setVisible(false).setScale(0);
    return { part, node, image, glow, act: 0, kick: 0, vel: 0 };
  });
  const byId = Object.fromEntries(parts.map((p) => [p.part.id, p.part]));
  let struck = 0;
  const [hx, hy] = art.heart;
  let face = 1;
  let roar = 0;
  // Ícor escuro que escorre do corpo e, na segunda fase, sobe como fumaça
  const ooze = scene.add.graphics().setDepth(depth + 0.1);
  const motes = [];
  const calm = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const drool = (boss, dt) => {
    if (motes.length < (calm ? 4 : boss.phase === 2 ? 30 : 14) && Math.random() < dt * (boss.phase === 2 ? 26 : 9)) {
      const rise = boss.phase === 2 && Math.random() < 0.6;
      motes.push({ x: boss.x + (Math.random() - 0.5) * boss.r * 2.4, y: boss.y + (Math.random() - 0.3) * boss.r * 1.6, vy: rise ? -30 - Math.random() * 30 : 8, rise, life: 1.2, size: 2 + Math.random() * 3 });
    }
    ooze.clear();
    for (const m of motes) {
      m.life -= dt;
      if (!m.rise) m.vy += 260 * dt;
      m.y += m.vy * dt;
      if (!m.rise && m.y >= 406) {
        m.y = 406;
        ooze.fillStyle(0x14061f, Math.max(0, m.life) * 0.7).fillEllipse(m.x, m.y, m.size * 4, 3);
        continue;
      }
      const a = Math.max(0, Math.min(1, m.life));
      ooze.fillStyle(m.rise ? 0x2a1450 : 0x14061f, a * 0.85).fillEllipse(m.x, m.y, m.size, m.rise ? m.size : m.size * 2.2);
      if (m.rise) ooze.fillStyle(0xc47aff, a * 0.6).fillRect(m.x, m.y, 1, 1);
    }
    for (let i = motes.length - 1; i >= 0; i--) if (motes[i].life <= 0) motes.splice(i, 1);
  };

  return {
    root,

    // abre a boca, ergue os braços e treme por um instante
    roar() {
      roar = 0.9;
    },

    update(boss, hero, time, dt) {
      // vira para o herói só quando ele passa de verdade para o outro lado
      if (hero.x > boss.x + 40) face = -1;
      else if (hero.x < boss.x - 40) face = 1;
      const lean = Math.max(-0.1, Math.min(0.1, boss.vx / 2600));
      root.setPosition(boss.x - hx * PIXEL * face, boss.y - hy * PIXEL).setScale(PIXEL * face, PIXEL).setRotation(lean);
      const winding = boss.act && !boss.done;
      roar = Math.max(0, roar - dt);
      if (roar > 0 && !calm) root.x += Math.sin(time * 90) * 3 * roar;
      drool(boss, dt);
      if (boss.hurt > 0 && struck <= 0) parts.forEach((p, i) => { p.vel += (hero.x < boss.x ? 1 : -1) * (6 + (i % 3) * 3); });
      struck = boss.hurt;
      const wave = ([amp, speed, phase]) => amp * Math.sin(time * speed * (boss.phase === 2 ? 1.4 : 1) + phase);
      // o balanço de uma peça carrega o que está preso nela
      const lift = (part) => {
        if (!part) return 0;
        const own = part.motion?.bob ? wave(part.motion.bob) : 0;
        return part.follow ? lift(byId[part.follow]) + own * 0.35 : own;
      };
      for (const p of parts) {
        const { part, node, image, glow } = p;
        const m = part.motion ?? {};
        // o que cada papel faz ao preparar e ao soltar o golpe
        const goal = part.role === 'weapon' ? (winding ? 0.55 : boss.act ? -0.45 : 0)
          : part.role === 'jaw' ? (boss.act ? -0.3 : 0)
            : part.role === 'head' ? (winding ? 0.16 : boss.act ? -0.08 : 0) : 0;
        const bellow = roar > 0 ? (part.role === 'jaw' ? -0.45 : part.role === 'weapon' ? 0.6 : part.role === 'head' ? -0.22 : 0) : 0;
        p.act += (goal + bellow - p.act) * Math.min(1, dt * (winding || roar > 0 ? 5 : 14));
        // o golpe chega com um tranco que passa de ponta a ponta
        const h = Math.min(dt, 1 / 30); // um quadro engasgado não pode estourar a mola
        p.vel += (-p.kick * 190 - p.vel * 13) * h;
        p.kick += p.vel * h;
        node.setPosition(part.at[0] + p.kick * 6, part.at[1] + lift(part));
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
        // olhos e coração: batem no ritmo de um coração, disparam no aviso e, de vez em quando, piscam
        const blink = roar <= 0 && !winding && (time + part.z * 1.7) % 5.3 < 0.09 ? 0.1 : 1;
        const beat = Math.pow(Math.abs(Math.sin(time * (boss.phase === 2 ? 4 : 2.4) + part.z)), 6);
        const pulse = blink * (winding || roar > 0 ? 0.85 + 0.35 * Math.sin(time * 22) : 0.66 + 0.4 * beat);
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
      ooze.clear();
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
