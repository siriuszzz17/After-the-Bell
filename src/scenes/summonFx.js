// Desenha o surgimento de uma sombra por cima do corpo dela. Sem clarão e sem modo de mistura:
// só formas escuras, um fio de luz roxa no miolo e poucas faíscas.
import { BIG_SUMMON_MS, SUMMON_MS, summonAt, summonPlan } from '../logic/summon.js';
import { audio } from '../audio/index.js';
import { calm } from './aftermathFx.js';

const DARK = 0x0b0414;
const MEAT = 0x4a1236;
const VEIN = 0xe0567f;
const SPARK = 0xe0c2ff;

const lerp = (a, b, t) => a + (b - a) * t;
const curve = (a, m, b, t) => [
  lerp(lerp(a[0], m[0], t), lerp(m[0], b[0], t), t),
  lerp(lerp(a[1], m[1], t), lerp(m[1], b[1], t), t),
];
const mixTint = (heat) => {
  const c = (from) => Math.round(lerp(255, from, heat));
  return (c(70) << 16) | (c(24) << 8) | c(96);
};

// Nada de fillCircle aqui: o Phaser triangula cada círculo de novo a cada quadro, e isso travava o jogo.
// Um quadrado custa quase nada e combina com a pixel art.
const blot = (g, x, y, r) => g.fillRect(x - r, y - r, r * 2, r * 2);

// Cada fio é um tendão torto, grosso no chão e fino na ponta; vizinhos se costuram no meio.
function drawThreads(g, plan, x, y, state, time, still) {
  const steps = 9;
  const stitches = [];
  for (const [i, t] of plan.tendrils.entries()) {
    const reach = Math.max(0, (state.reach - t.delay) / (1 - t.delay));
    if (reach <= 0) continue;
    const point = (p) => {
      const [px, py] = curve(t.from, t.mid, t.to, p);
      const kink = Math.sin(p * 11 + i * 2.3) * 4.5 * Math.sin(p * Math.PI);
      const wobble = still ? 0 : Math.sin(time * 12 + i + p * 7) * 2 * state.fade * Math.sin(p * Math.PI);
      return [x + px + kink + wobble, y + py];
    };
    const path = [point(0)];
    for (let k = 1; k <= steps * reach; k++) path.push(point(k / steps));
    for (const [scale, extra, color] of [[1, 2, DARK], [1, 0, MEAT], [0.3, 0, VEIN]]) {
      for (let k = 1; k < path.length; k++) {
        const width = Math.max(0.8, (t.width * (1.25 - k / steps) * state.fade + 0.5) * scale) + extra;
        g.lineStyle(width, color, state.fade).lineBetween(...path[k - 1], ...path[k]);
      }
    }
    if (path.length > 5) stitches.push(path[5]);
    if (reach < 1) blot(g.fillStyle(SPARK, 0.9), ...path[path.length - 1], 1.5);
  }
  for (let i = 1; i < stitches.length; i++) {
    g.lineStyle(2.5, DARK, state.fade * 0.9).lineBetween(...stitches[i - 1], ...stitches[i]);
    g.lineStyle(1, VEIN, state.fade * 0.8).lineBetween(...stitches[i - 1], ...stitches[i]);
  }
}

function drawMass(g, plan, x, y, state, t, time) {
  for (const [i, l] of plan.lumps.entries()) {
    const p = Math.max(0, Math.min(1, (t - l.delay) / 0.4));
    if (p <= 0 || p >= 1) continue;
    const eased = p * p;
    const px = x + lerp(l.from[0], l.to[0], eased);
    const py = y + lerp(l.from[1], l.to[1], eased);
    const r = l.r * (1 + 0.35 * Math.sin(time * 18 + i)) * (1 - p * p * 0.7);
    blot(g.fillStyle(DARK), px, py, r + 1);
    blot(g.fillStyle(MEAT), px, py, r - 0.5);
    blot(g.fillStyle(VEIN, 0.8), px - r * 0.3, py - r * 0.3, r * 0.3);
  }
}

function drawPool(g, x, y, w, state, time) {
  if (state.pool <= 0) return;
  const rx = w * 0.62 * state.pool;
  g.fillStyle(VEIN, 0.3 * state.pool).fillEllipse(x, y, rx * 2.3, rx * 0.66, 16);
  g.fillStyle(DARK, 0.95).fillEllipse(x, y, rx * 2, rx * 0.52, 16);
  for (let i = 0; i < 6; i++) {
    const swell = (time * 2 + i * 0.37) % 1;
    const bx = x + Math.sin(i * 2.4) * rx * 0.8;
    blot(g.fillStyle(MEAT, 1 - swell), bx, y - swell * 3, 1 + swell * 2.5 * state.pool);
  }
}

// `body`: { x, feet, w, h, depth, show(state) } — show ajusta o corpo (recorte, opacidade, cor).
export function playSummon(scene, body, { big = false, sound = true, onDone } = {}) {
  // "Reduzir movimento": o corpo ainda se forma, mas sem massa voando e sem fios tremendo.
  const still = calm();
  const ms = big ? BIG_SUMMON_MS : SUMMON_MS;
  const { x, feet, w, h, depth } = body;
  const under = scene.add.graphics().setDepth(depth - 0.5);
  const over = scene.add.graphics().setDepth(depth + 0.5);
  const plan = summonPlan(Math.round(x * 7 + feet * 13), w, h);
  body.show(summonAt(0));
  if (sound) audio.play('shadowRise');
  const clock = { t: 0 };
  let drawn = -1;
  scene.tweens.add({
    targets: clock,
    t: 1,
    duration: ms,
    onUpdate: () => {
      const state = summonAt(clock.t);
      const time = (clock.t * ms) / 1000;
      // os fios são redesenhados a 30 por segundo; o resto do tempo o desenho anterior fica
      const tick = Math.floor(time * 30);
      if (tick === drawn) return body.show(state);
      drawn = tick;
      under.clear();
      over.clear();
      drawPool(under, x, feet - 2, w, state, time);
      drawThreads(over, plan, x, feet, state, time, still);
      if (!still) drawMass(over, plan, x, feet, state, clock.t, time);
      // a borda onde o corpo ainda está se formando ferve
      if (!still && state.reveal > 0 && state.reveal < 1) {
        const edge = feet - h * state.reveal;
        for (let i = -4; i <= 4; i++) {
          blot(over.fillStyle(MEAT), x + (i * w) / 10, edge + Math.sin(time * 16 + i * 2) * 3, 2 + Math.abs(Math.sin(i + time * 9)) * 2);
        }
      }
      body.show(state);
    },
    onComplete: () => {
      under.destroy();
      over.destroy();
      body.show(summonAt(1));
      onDone?.();
    },
  });
  return ms;
}

// O corpo como sprite do mapa: recortado de baixo para cima, escuro até terminar.
export function spriteBody(sprite) {
  const { width, height } = sprite;
  return {
    x: sprite.x, feet: sprite.y, w: Math.max(32, width), h: height, depth: sprite.depth,
    show({ reveal, heat, alpha }) {
      if (!sprite.scene) return;
      sprite.setAlpha(alpha ?? (reveal > 0 ? 1 : 0));
      if (reveal >= 1 && heat <= 0) {
        sprite.setCrop();
        sprite.clearTint();
        return;
      }
      sprite.setCrop(0, height * (1 - reveal), width, height * reveal);
      sprite.setTint(mixTint(heat));
    },
  };
}
