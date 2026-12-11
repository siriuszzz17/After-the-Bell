import { audio } from '../audio/index.js';

// Animações dos poderes de afinidade na batalha.
//
// A Onda de Energia (golpe base) é Ícor solto: pontos soltos que voam tortos e sem forma (`BattleScene.fly`).
// Um poder é Ícor concentrado e usado do jeito certo: cada afinidade tem um desenho próprio, com forma,
// trajetória e consequência (o dreno que volta, a geada que fica, a brasa que queima).
// Nada de clarão de tela nem modo de mistura: só formas, partículas e luz que não cega.

const TAU = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;
const point = (from, to, t, bend = 0) => ({
  x: lerp(from.x, to.x, t),
  y: lerp(from.y, to.y, t) + Math.sin(t * Math.PI) * bend,
});

// Um valor que anda de 0 a 1 e chama `draw` a cada quadro.
function run(scene, duration, draw, done, { delay = 0, ease = 'Sine.easeIn' } = {}) {
  const state = { t: 0 };
  scene.tweens.add({
    targets: state, t: 1, duration, delay, ease,
    onUpdate: () => draw(state.t),
    onComplete: () => done?.(),
  });
}

const mote = (scene, x, y, tint, scale = 2.5, depth = 5) => scene.add.image(x, y, 'mote').setScale(scale).setTint(tint).setDepth(depth);

// Solta partículas de um ponto, que sobem ou se espalham e somem.
function spray(scene, at, tint, count, { spread = 50, rise = 0, life = 700, scale = 2.5 } = {}) {
  const n = scene.reduced ? Math.ceil(count / 3) : count;
  for (let i = 0; i < n; i += 1) {
    const angle = (i / n) * TAU;
    const dot = mote(scene, at.x, at.y, tint, scale);
    scene.tweens.add({
      targets: dot,
      x: at.x + Math.cos(angle) * spread * (0.5 + (i % 3) * 0.3),
      y: at.y + Math.sin(angle) * spread * 0.6 * (0.5 + (i % 3) * 0.3) - rise,
      alpha: 0, duration: life, delay: i * 12, onComplete: () => dot.destroy(),
    });
  }
}

// Partículas que voltam do alvo para o herói: o que o poder devolve (dreno, cura).
function flowBack(scene, from, to, tint, count) {
  const n = scene.reduced ? 3 : count;
  for (let i = 0; i < n; i += 1) {
    const dot = mote(scene, from.x, from.y, tint, 3).setAlpha(0.9);
    run(scene, 520, (t) => {
      const p = point(from, to, t, (i % 2 ? 1 : -1) * 26);
      dot.setPosition(p.x, p.y).setAlpha(1 - t * 0.5);
    }, () => dot.destroy(), { delay: 120 + i * 50, ease: 'Sine.easeInOut' });
  }
}

const trail = (scene) => scene.add.graphics().setDepth(5);

// ---- sombras: três tentáculos de sombra que agarram o alvo; o que tomam volta para o herói ----
function sombras(scene, from, to, hit) {
  const g = trail(scene);
  const lines = [-1, 0, 1];
  run(scene, 520, (t) => {
    g.clear();
    lines.forEach((k) => {
      const head = Math.min(1, t * 1.2);
      const pts = Array.from({ length: 14 }, (_, i) => {
        const u = (i / 13) * head;
        const p = point(from, to, u);
        const wave = Math.sin(u * 9 + t * 10 + k * 2) * (10 + 8 * Math.abs(k)) * (1 - u * 0.4);
        return { x: p.x, y: p.y + wave + k * 10 * Math.sin(u * Math.PI) };
      });
      g.lineStyle(7, 0x2a1245, 0.85).strokePoints(pts);
      g.lineStyle(3, 0x8d52d8, 0.9).strokePoints(pts);
    });
  }, () => {
    hit();
    // o alvo é apertado por um anel de sombra e o Ícor volta para o herói
    scene.tweens.add({ targets: g, alpha: 0, duration: 420, onComplete: () => g.destroy() });
    const ring = trail(scene);
    run(scene, 460, (t) => ring.clear().lineStyle(5 * (1 - t) + 1, 0x4a1f78, 1 - t).strokeEllipse(to.x, to.y, 150 - t * 90, 190 - t * 120), () => ring.destroy());
    flowBack(scene, to, from, 0x8d52d8, 8);
  }, { ease: 'Quad.easeIn' });
}

// ---- luz: uma lâmina de luz voa reta e corta o alvo em diagonal; a luz que sobra volta curando ----
function luz(scene, from, to, hit) {
  const blade = scene.add.graphics().setDepth(5);
  run(scene, 260, (t) => {
    const p = point(from, to, t);
    const a = Math.atan2(to.y - from.y, to.x - from.x);
    blade.clear().setPosition(p.x, p.y).setRotation(a);
    blade.fillStyle(0xfff1b8, 1).fillTriangle(34, 0, -8, -7, -8, 7);
    blade.fillStyle(0xffffff, 1).fillTriangle(26, 0, -2, -3, -2, 3);
  }, () => {
    blade.destroy();
    hit();
    const cut = trail(scene);
    // o corte em diagonal cresce de ponta a ponta e some
    run(scene, 200, (t) => {
      cut.clear();
      cut.lineStyle(9, 0xffe9a0, 1 - t * 0.6).lineBetween(to.x - 52, to.y - 70, lerp(to.x - 52, to.x + 52, t), lerp(to.y - 70, to.y + 60, t));
      cut.lineStyle(3, 0xffffff, 1).lineBetween(to.x - 52, to.y - 70, lerp(to.x - 52, to.x + 52, t), lerp(to.y - 70, to.y + 60, t));
    }, () => scene.tweens.add({ targets: cut, alpha: 0, duration: 240, onComplete: () => cut.destroy() }));
    spray(scene, to, 0xfff1b8, 10, { spread: 56, life: 600 });
    flowBack(scene, to, from, 0xfff6cf, 6);
  });
}

// ---- chamas: uma bola de fogo pesada em arco; a brasa fica no alvo, queimando ----
function chamas(scene, from, to, hit) {
  const ball = scene.add.graphics().setDepth(5);
  let last = 0;
  run(scene, 480, (t) => {
    const p = point(from, to, t, -46);
    const flicker = 1 + Math.sin(t * 50) * 0.12;
    ball.clear().fillStyle(0xd1481f, 1).fillCircle(p.x, p.y, 15 * flicker).fillStyle(0xf2994a, 1).fillCircle(p.x, p.y, 10 * flicker).fillStyle(0xffe08a, 1).fillCircle(p.x, p.y, 5);
    if (t - last > 0.07) {
      last = t;
      const ember = mote(scene, p.x, p.y, 0xf2994a);
      scene.tweens.add({ targets: ember, y: ember.y + 16, alpha: 0, duration: 380, onComplete: () => ember.destroy() });
    }
  }, () => {
    ball.destroy();
    hit();
    spray(scene, to, 0xf2994a, 14, { spread: 60, rise: 30, life: 800 });
    // língua de fogo que continua no alvo
    const fire = trail(scene);
    run(scene, 1100, (t) => {
      fire.clear();
      for (let i = 0; i < 5; i += 1) {
        const x = to.x - 40 + i * 20;
        const h = (26 + Math.sin(t * 22 + i * 1.7) * 9) * (1 - t * 0.7);
        fire.fillStyle(0xd1481f, 0.85 * (1 - t)).fillTriangle(x - 9, to.y + 20, x + 9, to.y + 20, x, to.y + 20 - h);
        fire.fillStyle(0xffd070, 0.85 * (1 - t)).fillTriangle(x - 4, to.y + 20, x + 4, to.y + 20, x, to.y + 20 - h * 0.55);
      }
    }, () => fire.destroy(), { ease: 'Linear' });
  }, { ease: 'Quad.easeIn' });
}

// ---- gelo: uma saraivada de estilhaços em leque; cristais brotam no chão e prendem o alvo ----
function gelo(scene, from, to, hit) {
  const g = trail(scene);
  const count = scene.reduced ? 3 : 5;
  const shards = Array.from({ length: count }, (_, i) => ({ off: (i - (count - 1) / 2) * 15, lag: i * 0.05 }));
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  run(scene, 420, (t) => {
    g.clear();
    shards.forEach(({ off, lag }) => {
      const u = Math.min(1, Math.max(0, (t - lag) / (1 - 0.3)));
      const p = point(from, to, u);
      const x = p.x - Math.sin(a) * off * (1 - u * 0.8);
      const y = p.y + Math.cos(a) * off * (1 - u * 0.8);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      const tip = { x: x + c * 22, y: y + s * 22 };
      g.fillStyle(0x9fe0f0, 1).fillTriangle(tip.x, tip.y, x - s * 6, y + c * 6, x + s * 6, y - c * 6);
      g.fillStyle(0xeafcff, 1).fillTriangle(tip.x, tip.y, x - s * 2, y + c * 2, x - c * 8, y - s * 8);
    });
  }, () => {
    g.destroy();
    hit();
    // cristais brotam em volta do alvo, ficam um instante e se desfazem
    const crystals = trail(scene);
    const spikes = [[-54, 20, 40], [-30, 34, 56], [0, 38, 66], [30, 34, 54], [54, 20, 38]];
    run(scene, 900, (t) => {
      const grow = Math.min(1, t * 4);
      crystals.clear().setAlpha(t > 0.6 ? 1 - (t - 0.6) / 0.4 : 1);
      spikes.forEach(([dx, dy, h]) => {
        const x = to.x + dx;
        const y = to.y + dy;
        crystals.fillStyle(0x6fc3dc, 1).fillTriangle(x - 9, y, x + 9, y, x, y - h * grow);
        crystals.fillStyle(0xdaf7ff, 1).fillTriangle(x - 3, y, x + 3, y, x - 1, y - h * grow * 0.8);
      });
    }, () => crystals.destroy(), { ease: 'Linear' });
    spray(scene, to, 0xdaf7ff, 8, { spread: 44, life: 600, scale: 2 });
  }, { ease: 'Quad.easeIn' });
}

// ---- relâmpago: um raio em zigue-zague, instantâneo, que estala três vezes antes de apagar ----
function relampago(scene, from, to, hit) {
  const bolt = (jitter) => {
    const pts = [from];
    const steps = 9;
    for (let i = 1; i < steps; i += 1) {
      const p = point(from, to, i / steps);
      pts.push({ x: p.x + (Math.random() - 0.5) * jitter * 0.6, y: p.y + (Math.random() - 0.5) * jitter });
    }
    pts.push(to);
    return pts;
  };
  const g = trail(scene);
  // antes do raio, faíscas se juntam na mão do herói
  spray(scene, from, 0xf5e663, 6, { spread: 20, life: 220, scale: 2 });
  const draw = (jitter, alpha) => {
    const pts = bolt(jitter);
    g.clear().lineStyle(7, 0xc9b92e, alpha * 0.8).strokePoints(pts).lineStyle(3, 0xfffbd0, alpha).strokePoints(pts);
  };
  scene.time.delayedCall(220, () => {
    draw(64, 1);
    hit();
    scene.time.delayedCall(70, () => draw(80, 1));
    scene.time.delayedCall(140, () => draw(56, 0.8));
    scene.time.delayedCall(230, () => g.destroy());
    // faíscas em cruz no alvo
    const sparks = trail(scene);
    run(scene, 360, (t) => {
      sparks.clear().lineStyle(3, 0xf5e663, 1 - t);
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * TAU + 0.4;
        sparks.lineBetween(to.x + Math.cos(a) * 14, to.y + Math.sin(a) * 14, to.x + Math.cos(a) * (14 + 44 * t), to.y + Math.sin(a) * (14 + 44 * t));
      }
    }, () => sparks.destroy(), { ease: 'Quad.easeOut' });
  });
}

// ---- vento: três lâminas de ar em meia-lua, rápidas, com folhas no rastro; o herói dá um passo de lado ----
function vento(scene, from, to, hit) {
  const g = trail(scene);
  const crescents = [-26, 0, 26];
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  if (!scene.reduced) {
    const hero = scene.hero;
    if (hero) scene.tweens.add({ targets: hero, x: hero.x - 14, duration: 140, yoyo: true, hold: 120, ease: 'Sine.easeOut' });
  }
  run(scene, 340, (t) => {
    g.clear();
    crescents.forEach((off, i) => {
      const u = Math.min(1, Math.max(0, (t - i * 0.08) / 0.76));
      const p = point(from, to, u);
      const x = p.x - Math.sin(a) * off * 0.5;
      const y = p.y + Math.cos(a) * off * 0.5;
      g.lineStyle(6, 0xbfe8d0, 0.95).beginPath().arc(x, y, 26, a - 1.1, a + 1.1).strokePath();
      g.lineStyle(2, 0xffffff, 0.9).beginPath().arc(x, y, 21, a - 0.9, a + 0.9).strokePath();
      if (u > 0.05 && u < 0.9 && i === 1) {
        const leaf = mote(scene, x - Math.cos(a) * 22, y - Math.sin(a) * 22, 0x9dd4ae, 2);
        scene.tweens.add({ targets: leaf, x: leaf.x - 24, y: leaf.y + (i - 1) * 10 + 12, alpha: 0, duration: 380, onComplete: () => leaf.destroy() });
      }
    });
  }, () => {
    g.destroy();
    hit();
    // o ar corta o alvo e vira um redemoinho de folhas
    const swirl = Array.from({ length: scene.reduced ? 3 : 8 }, (_, i) => i);
    swirl.forEach((i) => {
      const leaf = mote(scene, to.x, to.y, 0xbfe8d0, 2.5);
      const start = (i / swirl.length) * TAU;
      run(scene, 650, (t) => leaf.setPosition(to.x + Math.cos(start + t * 5) * (14 + t * 46), to.y - t * 40 + Math.sin(start + t * 5) * 14).setAlpha(1 - t), () => leaf.destroy(), { ease: 'Linear' });
    });
  }, { ease: 'Quad.easeIn' });
}

const CAST = { sombras, luz, chamas, gelo, relampago, vento };

// Cada poder também soa diferente: um nome por afinidade, escrito por extenso para o teste achar a receita.
const PLAY = {
  sombras: () => audio.play('powerSombras'),
  luz: () => audio.play('powerLuz'),
  chamas: () => audio.play('powerChamas'),
  gelo: () => audio.play('powerGelo'),
  relampago: () => audio.play('powerRelampago'),
  vento: () => audio.play('powerVento'),
};

// Solta o poder do herói até o alvo e chama `hit` no instante do impacto.
export function castPower(scene, affinity, from, to, hit) {
  const cast = CAST[affinity];
  if (!cast) return false;
  PLAY[affinity]();
  cast(scene, from, to, hit);
  return true;
}

export const POWER_FX = Object.keys(CAST);
