import { ATTACK_TIME, blendPose, comboAfter, heroPose, hipHeight, spring } from '../logic/heroPose.js';
import { heroParts, reachOf, swordOf, swordPart } from '../graphics/heroArt.js';
import { surface } from '../graphics/sculpt.js';
import { upload } from '../graphics/upload.js';

// O herói vivo: partes pintadas uma vez, ossos ligados a cada quadro, a jaqueta solta atrás e o rastro da lâmina.
const UP = { thigh: 11.5, shin: 14, upper: 9.5, fore: 10.5 };
const SIZE = 1.15; // o desenho na tela; a regra da luta não muda

function textureFor(scene, key, part) {
  if (!scene.textures.exists(key)) {
    const s = surface(part.w * 2, part.h * 2, 2);
    s.res = 2;
    part.paint(s);
    upload(scene, key, s);
    scene.textures.get(key).setFilter(1); // linear: reduzido pela metade, gira sem serrilhar
  }
  return key;
}

export const swordTexture = (scene, affinity, part = swordPart(affinity)) => textureFor(scene, `hero-sword-${affinity}`, part);

export function createHeroRig(scene, { affinity = null, pure = false, depth }) {
  const parts = { ...heroParts(pure), sword: swordPart(affinity) };
  const blade = swordOf(affinity);
  const image = (name) => {
    const part = parts[name];
    const key = `hero-${name === 'sword' ? `sword-${affinity}` : `${name}-${pure ? 'p' : 'n'}`}`;
    return scene.add.image(0, 0, textureFor(scene, key, part)).setOrigin(part.pivot[0] / part.w, part.pivot[1] / part.h).setScale(0.5);
  };
  const behind = scene.add.graphics().setDepth(depth - 0.2); // rastro, sombra no chão e vultos
  const cloth = scene.add.graphics().setDepth(depth - 0.1);
  // ordem de trás para a frente; cada membro é contornado por fora, então as juntas dele não têm costura
  const groups = [['upperB', 'foreB'], ['thighB', 'shinB'], ['thighF', 'shinF'], ['torso'], ['head'], ['sword'], ['upperF', 'foreF']];
  const bones = {};
  const outlines = [];
  const layers = groups.flatMap((names) => {
    const images = names.map((name) => (bones[name] = image(name)));
    if (names.length === 1) return images;
    const edges = [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([dx, dy]) => names.map((name) => {
      const edge = image(name).setTintFill(0x07040c);
      outlines.push({ edge, of: bones[name], dx, dy });
      return edge;
    }));
    return [...edges, ...images];
  });
  const root = scene.add.container(0, 0, layers).setDepth(depth);
  const front = scene.add.graphics().setDepth(depth + 0.1);

  let pose = heroPose({ moving: false, air: false, vy: 0, dash: 0, attack: null, cast: 0, hurt: 0, flip: 0, land: 0, time: 0, stride: 0 });
  let stride = 0;
  let attack = null;
  let combo = null;
  let since = 9;
  let [cast, hurt, flip, land] = [0, 0, 0, 0];
  let wasAir = false;
  let fall = 0;
  const loose = { lean: [pose.lean, 0], head: [pose.head, 0], armB0: [pose.armB[0], 0], armB1: [pose.armB[1], 0] };
  const trail = [];
  const ghosts = [];
  const motes = [];
  // a barra da jaqueta: uma corrente de pontos que atrasa e balança
  const tail = Array.from({ length: 4 }, () => ({ x: null, y: null, px: 0, py: 0 }));

  const bone = (img, x, y, angle) => img.setPosition(x, y).setRotation(-angle);
  const end = (x, y, angle, length) => [x + Math.sin(angle) * length, y + Math.cos(angle) * length];

  return {
    // o que a luta avisa: golpe, conjuração, dano e o segundo pulo
    play(event, data = {}) {
      if (event === 'swing') {
        combo = data.dir ? null : comboAfter(combo, since);
        attack = { combo: combo ?? 0, dir: data.dir, t: 0 };
        since = 0;
        trail.length = 0;
      }
      if (event === 'cast') cast = 0.3;
      if (event === 'hurt') hurt = 0.3;
      if (event === 'jump' && data.second) flip = 0.34;
    },

    // hero: estado da luta já interpolado. visible: pisca quando invulnerável.
    update(hero, time, dt, { visible = true, calm = false } = {}) {
      const moving = Math.abs(hero.vx) > 10;
      const air = hero.vy !== 0;
      if (moving) stride += dt * 15;
      if (wasAir && !air && fall > 260) land = 0.16;
      wasAir = air;
      fall = air ? hero.vy : 0;
      since += dt;
      if (attack) attack.t += dt;
      if (attack && attack.t >= ATTACK_TIME) attack = null;
      [cast, hurt, flip, land] = [cast, hurt, flip, land].map((v) => Math.max(0, v - dt));
      if (!air) flip = 0;

      const goal = heroPose({ moving, air, vy: hero.vy, dash: hero.dash, attack, cast, hurt, flip: calm ? 0 : flip, land, time, stride });
      // golpe entra seco; o resto escorre de uma pose à outra
      const rate = attack || hero.dash > 0 ? 55 : 20;
      const spin = goal.spin;
      pose = blendPose(pose, goal, 1 - Math.exp(-rate * dt));
      pose.spin = spin;
      // inércia: o que não segura a espada balança e assenta depois do resto
      const want = { lean: goal.lean, head: goal.head, armB0: goal.armB[0], armB1: goal.armB[1] };
      for (const key in loose) loose[key] = spring(...loose[key], want[key], dt);
      [pose.lean, pose.head, pose.armB] = [loose.lean[0], loose.head[0], [loose.armB0[0], loose.armB1[0]]];

      const face = hero.face;
      // no chão o pé manda na altura do quadril; no ar, a pose
      const [hipX, hipY] = [pose.push, air || pose.spin ? -25.5 - pose.bob : -hipHeight(pose)];
      const lean = pose.lean;
      const [chestX, chestY] = [hipX + Math.sin(lean) * 15, hipY - Math.cos(lean) * 15];
      const shoulder = [chestX - 0.5, chestY + 1];
      const neck = [hipX + Math.sin(lean) * 17.5, hipY - Math.cos(lean) * 17.5];

      const limb = (up, low, origin, [a, b], lengths) => {
        const knee = end(origin[0], origin[1], a, lengths[0]);
        bone(bones[up], origin[0], origin[1], a);
        bone(bones[low], knee[0], knee[1], a + b);
        return end(knee[0], knee[1], a + b, lengths[1]);
      };
      limb('thighB', 'shinB', [hipX - 2, hipY], pose.legB, [UP.thigh, UP.shin]);
      limb('thighF', 'shinF', [hipX + 2, hipY], pose.legF, [UP.thigh, UP.shin]);
      bones.torso.setPosition(hipX, hipY).setRotation(lean);
      bones.head.setPosition(neck[0], neck[1]).setRotation(lean * 0.4 + pose.head);
      limb('upperB', 'foreB', [shoulder[0] - 3, shoulder[1]], pose.armB, [UP.upper, UP.fore]);
      const hand = limb('upperF', 'foreF', [shoulder[0] + 2, shoulder[1]], pose.armF, [UP.upper, UP.fore]);
      bone(bones.sword, hand[0], hand[1], pose.sword);
      for (const { edge, of, dx, dy } of outlines) edge.setPosition(of.x + dx, of.y + dy).setRotation(of.rotation);

      // o corpo inteiro: vira de lado, estica, dá cambalhota
      const [sx, sy] = [(1 - pose.stretch * 0.6) * SIZE, (1 + pose.stretch) * SIZE];
      const centerY = -28 * SIZE;
      const turn = pose.spin * face;
      root.setScale(sx * face, sy).setRotation(turn).setVisible(visible);
      root.setPosition(hero.x + Math.sin(turn) * centerY, hero.y - Math.cos(turn) * centerY + centerY);

      // ---- ponto no mundo de um ponto do corpo ----
      const world = ([x, y]) => {
        const [lx, ly] = [x * sx * face, y * sy - centerY];
        return [hero.x + lx * Math.cos(turn) - ly * Math.sin(turn), hero.y + centerY + lx * Math.sin(turn) + ly * Math.cos(turn)];
      };

      // ---- jaqueta solta ----
      const anchor = world([hipX - 4, hipY - 3]);
      tail.forEach((n, i) => {
        if (n.x === null || Math.abs(n.x - anchor[0]) > 90) Object.assign(n, { x: anchor[0], y: anchor[1] + i * 4, px: anchor[0], py: anchor[1] + i * 4 });
        const [vx, vy] = [(n.x - n.px) * 0.82, (n.y - n.py) * 0.82];
        n.px = n.x;
        n.py = n.y;
        n.x += vx - face * (hero.dash > 0 ? 2.2 : moving ? 0.9 : 0.12) + (calm ? 0 : Math.sin(time * 7 + i * 1.3) * 0.18 * i);
        n.y += vy + (hero.vy > 100 ? -0.5 : 0.75);
        const [ax, ay] = i ? [tail[i - 1].x, tail[i - 1].y] : anchor;
        const d = Math.hypot(n.x - ax, n.y - ay) || 1;
        n.x = ax + ((n.x - ax) / d) * 4.6;
        n.y = Math.min(hero.y - 1, ay + ((n.y - ay) / d) * 4.6);
      });
      cloth.clear().setVisible(visible);
      const top = world([hipX + 3, hipY - 4]);
      const edge = tail.map((n, i) => ({ x: n.x + face * (6 - i * 1.3), y: n.y + 2 - i * 0.2 }));
      const shape = [{ x: anchor[0], y: anchor[1] }, ...tail.map((n) => ({ x: n.x, y: n.y })), ...edge.reverse(), { x: top[0], y: top[1] }];
      cloth.fillStyle(pure ? 0x140f1e : 0x22305a).fillPoints(shape, true);
      cloth.lineStyle(1.4, 0x07040c).strokePoints(shape, true);
      cloth.lineStyle(1, pure ? 0x8e2844 : 0x4e5c8a).strokePoints([{ x: anchor[0], y: anchor[1] }, ...tail]);

      // ---- rastro da lâmina ----
      const tipLocal = end(hand[0], hand[1], pose.sword, reachOf(affinity));
      const midLocal = end(hand[0], hand[1], pose.sword, reachOf(affinity) * 0.4);
      const cutting = attack && attack.t > 0.02 && attack.t < ATTACK_TIME * 0.62;
      if (cutting) trail.push({ tip: world(tipLocal), mid: world(midLocal) });
      else trail.shift();
      while (trail.length > 7) trail.shift();
      behind.clear();
      // sombra no chão
      if (!air) behind.fillStyle(0x000000, 0.35).fillEllipse(hero.x + pose.push * face, hero.y, 28, 7);
      for (let i = 1; i < trail.length; i++) {
        const [a, b, k] = [trail[i - 1], trail[i], i / trail.length];
        const quad = [a.tip, b.tip, b.mid, a.mid].map(([x, y]) => ({ x, y }));
        behind.fillStyle(blade.core === 0x08040e ? 0x2a1450 : blade.edge, 0.55 * k).fillPoints(quad, true);
        behind.lineStyle(2.5 * k, blade.edge, k).lineBetween(a.tip[0], a.tip[1], b.tip[0], b.tip[1]);
        behind.lineStyle(1, 0xffffff, k * 0.9).lineBetween(a.tip[0], a.tip[1], b.tip[0], b.tip[1]);
      }
      // ---- vultos da esquiva ----
      if (hero.dash > 0) ghosts.push({ x: hero.x, y: hero.y, face, life: 0.22 });
      for (const g of ghosts) {
        g.life -= dt;
        if (g.life <= 0) continue;
        const a = g.life * 1.7;
        behind.fillStyle(blade.edge, a * 0.5).fillEllipse(g.x + g.face * 6, g.y - 40, 15, 17);
        behind.fillStyle(blade.edge, a * 0.35).fillTriangle(g.x - g.face * 16, g.y - 8, g.x + g.face * 12, g.y - 36, g.x + g.face * 2, g.y - 14);
      }
      while (ghosts.length && ghosts[0].life <= 0) ghosts.shift();

      // ---- o elemento sobe da lâmina ----
      if (affinity && !calm && Math.random() < dt * (attack ? 60 : 9)) {
        const along = 0.35 + Math.random() * 0.65;
        const [x, y] = world(end(hand[0], hand[1], pose.sword, reachOf(affinity) * along));
        motes.push({ x, y, vx: (Math.random() - 0.5) * 30, vy: affinity === 'gelo' ? 22 : -18 - Math.random() * 30, life: 0.45 });
      }
      front.clear();
      for (const m of motes) {
        m.life -= dt;
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.life > 0) front.fillStyle(m.life > 0.22 ? blade.edge : blade.core, Math.min(1, m.life * 3)).fillRect(m.x, m.y, 2, affinity === 'relampago' ? 5 : 2);
      }
      while (motes.length && motes[0].life <= 0) motes.shift();
    },

    hide() {
      root.setVisible(false);
      cloth.clear();
      front.clear();
      behind.clear();
    },
  };
}
