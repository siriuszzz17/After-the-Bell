// Poses do herói na arena (puro). Ângulos em radianos: 0 aponta para baixo, positivo vai para a frente
// (para onde ele olha), π é para cima. A cena só liga os ossos e suaviza a passagem de uma pose à outra.
export const ATTACK_TIME = 0.3; // o golpe inteiro, com a volta (a recarga da regra)
const COMBO_WINDOW = 0.55;
const PI = Math.PI;

export const comboAfter = (last, since) => (last === null || since > COMBO_WINDOW ? 0 : (last + 1) % 3);

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const out = (t) => 1 - (1 - t) ** 3;
const smooth = (t) => t * t * (3 - 2 * t);

const POSE = () => ({ bob: 0, push: 0, lean: 0.04, head: 0, armF: [0.35, 0.7], armB: [-0.3, 0.4], legF: [0.22, -0.18], legB: [-0.26, -0.12], sword: 0.95, spin: 0, stretch: 0 });

// Três quadros-chave: preparo, corte e sobra. Cada um diz só o que muda.
const SWINGS = {
  '0/0': [ // de cima para baixo
    { sword: PI * 1.32, armF: [PI * 1.05, 0.5], lean: -0.2, head: -0.1, legF: [0.45, -0.35], legB: [-0.45, -0.25] },
    { sword: PI * 0.2, armF: [0.7, 0.1], lean: 0.42, head: 0.14, push: 4, legF: [0.75, -0.6], legB: [-0.7, -0.1] },
    { sword: PI * 0.04, armF: [0.3, 0.15], lean: 0.3, push: 3, legF: [0.65, -0.55], legB: [-0.6, -0.15] },
  ],
  '1/0': [ // volta de baixo para cima
    { sword: -0.35, armF: [0.1, 0.2], lean: 0.34, legF: [0.6, -0.7], legB: [-0.5, -0.3] },
    { sword: PI * 0.95, armF: [PI * 0.8, 0.25], lean: -0.08, head: -0.12, push: 5, legF: [0.4, -0.2], legB: [-0.65, -0.1] },
    { sword: PI * 1.14, armF: [PI * 0.92, 0.35], lean: -0.14, push: 4 },
  ],
  '2/0': [ // estocada longa
    { sword: PI * 0.82, armF: [-0.9, 1.9], armB: [0.9, 0.9], lean: -0.1, legF: [0.2, -0.5], legB: [-0.3, -0.6] },
    { sword: PI * 0.5, armF: [PI * 0.5, 0.05], armB: [-1.1, 0.3], lean: 0.55, head: -0.2, push: 11, legF: [1.05, -0.9], legB: [-0.95, -0.05], stretch: 0.06 },
    { sword: PI * 0.47, armF: [PI * 0.45, 0.2], armB: [-0.8, 0.4], lean: 0.4, push: 8, legF: [0.85, -0.75], legB: [-0.75, -0.1] },
  ],
  up: [
    { sword: PI * 0.28, armF: [0.5, 0.6], lean: 0.2 },
    { sword: PI * 1.18, armF: [PI, 0.1], lean: -0.22, head: -0.3, stretch: 0.07 },
    { sword: PI * 1.3, armF: [PI * 1.05, 0.25], lean: -0.18, head: -0.2 },
  ],
  down: [
    { sword: PI * 0.85, armF: [PI * 0.8, 0.8], lean: -0.15, legF: [1.1, -1.7], legB: [0.3, -1.5] },
    { sword: 0, armF: [0.15, 0.05], armB: [-2.3, 0.5], lean: 0.12, head: 0.25, legF: [0.9, -1.6], legB: [-0.2, -1.3], stretch: 0.08 },
    { sword: -0.12, armF: [0.1, 0.1], armB: [-2, 0.6], lean: 0.1, head: 0.2, legF: [0.8, -1.4], legB: [-0.3, -1.1] },
  ],
};

const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * k) : a + (b - a) * k);
export const blendPose = (a, b, k) => Object.fromEntries(Object.keys(a).map((key) => [key, mix(a[key], b[key] ?? a[key], k)]));

function swing(rest, { combo, dir, t }) {
  const [wind, cut, follow] = SWINGS[dir < 0 ? 'up' : dir > 0 ? 'down' : `${combo}/0`].map((key) => ({ ...rest, ...key }));
  const k = clamp01(t / ATTACK_TIME);
  if (k < 0.12) return blendPose(rest, wind, smooth(k / 0.12));
  if (k < 0.48) return blendPose(wind, cut, out((k - 0.12) / 0.36));
  if (k < 0.68) return blendPose(cut, follow, smooth((k - 0.48) / 0.2));
  return blendPose(follow, rest, smooth((k - 0.68) / 0.32));
}

function legsAndArms({ moving, air, vy, stride, time }) {
  const p = POSE();
  if (air) {
    const fall = clamp01((vy + 200) / 500); // 0 subindo, 1 caindo
    return blendPose(
      { ...p, lean: 0.14, head: -0.08, armF: [1.1, 0.8], armB: [-1.2, 0.6], legF: [1.15, -1.75], legB: [-0.15, -0.9], sword: 0.6, stretch: 0.07 },
      { ...p, lean: -0.04, head: 0.14, armF: [1.5, 0.45], armB: [-1.9, 0.35], legF: [0.55, -0.55], legB: [-0.45, -0.75], sword: 1.5 },
      fall,
    );
  }
  if (moving) {
    const s = Math.sin(stride);
    const c = Math.cos(stride);
    return {
      ...p,
      bob: Math.abs(c) * 2.6 - 1.4, lean: 0.24, head: -0.1,
      legF: [s * 0.95, -0.15 - Math.max(0, c) * 1.55], legB: [-s * 0.95, -0.15 - Math.max(0, -c) * 1.55],
      armF: [-0.25 - s * 0.35, 0.8], armB: [s * 0.95, 1 + Math.max(0, s) * 0.5],
      sword: -0.75 - s * 0.16,
    };
  }
  const breath = Math.sin(time * 2.2);
  return { ...p, legF: [0.22, -0.2 - breath * 0.07], legB: [-0.26, -0.14 - breath * 0.07], head: breath * 0.025, armF: [0.35 + breath * 0.04, 0.7], armB: [-0.3 - breath * 0.04, 0.4], sword: 0.95 + Math.sin(time * 2.2 - 0.9) * 0.05 };
}

const LEG = { thigh: 11.5, shin: 14 };
const footAt = ([a, b]) => Math.cos(a) * LEG.thigh + Math.cos(a + b) * LEG.shin;
// altura do quadril com o pé mais baixo no chão: o corpo desce com o joelho em vez de flutuar
export const hipHeight = (p) => Math.max(footAt(p.legF), footAt(p.legB));

// mola um pouco solta: chega, passa e volta
export function spring(x, v, goal, dt, k = 320, damping = 22) {
  const step = Math.min(dt, 1 / 30);
  const speed = v + ((goal - x) * k - v * damping) * step;
  return [x + speed * step, speed];
}

// s: { moving, air, vy, dash, attack: {combo, dir, t} | null, cast, hurt, flip, land, time, stride }
export function heroPose(s) {
  let p = legsAndArms(s);
  if (s.land > 0) {
    const k = clamp01(s.land / 0.14);
    p = blendPose(p, { ...p, bob: -5, lean: 0.3, head: 0.12, legF: [0.95, -1.7], legB: [-0.25, -1.45], stretch: -0.14 }, k);
  }
  if (s.cast > 0) {
    p = blendPose(p, { ...p, lean: -0.12, head: -0.14, armF: [PI * 0.86, 0.15], armB: [PI * 0.55, 0.15], sword: PI, legF: [0.45, -0.3], legB: [-0.5, -0.2] }, clamp01(s.cast / 0.18));
  }
  if (s.attack && s.attack.t < ATTACK_TIME) p = swing(p, s.attack);
  if (s.dash > 0) p = { ...p, bob: -2, lean: 0.95, head: -0.55, armF: [-1.1, 0.25], armB: [-1.45, 0.3], legF: [0.35, -1], legB: [-1.15, -0.45], sword: -1.35, stretch: 0.12 };
  if (s.hurt > 0) p = blendPose(p, { ...p, lean: -0.45, head: -0.35, armF: [1.7, 0.9], armB: [-1.8, 0.8], legF: [0.7, -0.9], legB: [-0.1, -0.7], sword: 2 }, clamp01(s.hurt / 0.2));
  // o segundo pulo dá uma cambalhota
  if (s.flip > 0) p = { ...p, spin: (1 - clamp01(s.flip / 0.34)) * PI * 2, legF: [1.5, -2.1], legB: [1.1, -2], head: 0.3 };
  return p;
}
