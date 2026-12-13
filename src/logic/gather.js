// Canalização: o Ícor salta do núcleo em pedaços; o jogador pega cada um e joga de volta.
// Fase 1 juntar; fase 2 há pedaços instáveis, que queimam; fase 3 o núcleo só aceita pela abertura que gira.
// Coordenadas em pixels de tela (640x480). Puro: a cena passa a entrada e desenha o estado.
export const PHASES = 3;
export const PER_PHASE = 4;
export const CORE = { x: 320, y: 232, r: 44 };
export const BOUNDS = { x0: 40, x1: 600, y0: 92, y1: 396 };
export const REACH = 30;
const LIFE = 7;
const HAND_SPEED = 300;
const THROW = 520;
const STUN = 0.8;
const LOSS = 0.5 / (PHASES * PER_PHASE);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

export function createGather(level = 0) {
  return { t: 0, level, progress: 0, hand: { x: CORE.x, y: CORE.y + 130 }, shards: [], held: false, stun: 0, wait: 0.3, born: 0, spin: 0, events: [] };
}

export const isDone = (s) => s.progress >= 1 - 1e-9;
export const phaseOf = (s) => Math.min(PHASES - 1, Math.floor(s.progress * PHASES + 1e-9));
export const isHot = (s, shard) => phaseOf(s) === 1 && Math.sin(s.t * 2 + shard.offset) > 0.3;
export const openingWidth = (s) => Math.max(0.6, 1.1 - 0.08 * s.level);
export function inOpening(s, angle, slack = 0) {
  const off = Math.atan2(Math.sin(angle - s.spin), Math.cos(angle - s.spin));
  return Math.abs(off) <= openingWidth(s) - slack;
}

function spawn(s) {
  const id = s.born + 1;
  // espalha em volta, sem cair atrás das bordas de cima e de baixo
  const angle = id * 2.4 + hash(id) * 0.8;
  const speed = 260 + hash(id + 7) * 160;
  s.born = id;
  s.shards.push({ id, x: CORE.x, y: CORE.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed * 0.7, mode: 'loose', age: 0, offset: hash(id + 3) * Math.PI * 2 });
}

function moveHand(s, dt, { target, dx = 0, dy = 0 }) {
  let { x, y } = s.hand;
  const speed = HAND_SPEED * (target ? 2 : 1);
  const [vx, vy] = target ? [target.x - x, target.y - y] : [dx, dy];
  const len = Math.hypot(vx, vy);
  if (len > 0) {
    const go = target ? Math.min(len, speed * dt) : speed * dt;
    x += (vx / len) * go;
    y += (vy / len) * go;
  }
  s.hand = { x: clamp(x, BOUNDS.x0, BOUNDS.x1), y: clamp(y, BOUNDS.y0, BOUNDS.y1) };
}

const lose = (s, floor) => {
  s.progress = Math.max(floor, s.progress - LOSS);
  s.events.push('lost');
};

export function tick(state, seconds, input = {}) {
  const dt = Math.min(seconds, 0.05);
  const s = { ...state, t: state.t + dt, shards: state.shards.map((p) => ({ ...p })), events: [] };
  const phase = phaseOf(s);
  const floor = phase / PHASES;
  s.spin = state.spin + dt * (1.1 + 0.12 * s.level) * (phase === 2 ? 1 : 0);
  s.stun = Math.max(0, state.stun - dt);
  if (!s.stun) moveHand(s, dt, input);

  s.wait -= dt;
  const loose = s.shards.filter((p) => p.mode !== 'thrown').length;
  if (s.wait <= 0 && loose < 3 + (phase === 1 ? 1 : 0)) {
    spawn(s);
    s.wait = 0.7;
  }

  let held = s.shards.find((p) => p.mode === 'held');
  if (!held && input.holding && !s.stun) {
    const hit = s.shards.find((p) => p.mode === 'loose' && Math.hypot(p.x - s.hand.x, p.y - s.hand.y) <= REACH);
    if (hit && isHot(s, hit)) {
      s.stun = STUN;
      hit.vx = (hit.x - CORE.x) * 1.5;
      hit.vy = (hit.y - CORE.y) * 1.5;
      s.events.push('burn');
    } else if (hit) {
      hit.mode = 'held';
      held = hit;
      s.events.push('grab');
    }
  } else if (held && !input.holding) {
    const [ux, uy] = [CORE.x - held.x, CORE.y - held.y];
    const len = Math.hypot(ux, uy) || 1;
    Object.assign(held, { mode: 'thrown', vx: (ux / len) * THROW, vy: (uy / len) * THROW });
    held = null;
    s.events.push('throw');
  }

  s.shards = s.shards.filter((p) => {
    if (p.mode === 'held') {
      Object.assign(p, { x: s.hand.x, y: s.hand.y, age: 0 });
      return true;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.mode === 'thrown') {
      if (Math.hypot(p.x - CORE.x, p.y - CORE.y) > CORE.r) return true;
      if (phaseOf(s) === 2 && !inOpening(s, Math.atan2(p.y - CORE.y, p.x - CORE.x))) {
        Object.assign(p, { mode: 'loose', vx: -p.vx * 0.6, vy: -p.vy * 0.6, age: 0 });
        s.events.push('bounce');
        return true;
      }
      const before = phaseOf(s);
      s.progress = Math.min(1, s.progress + 1 / (PHASES * PER_PHASE));
      s.events.push('feed');
      if (phaseOf(s) > before) s.events.push('phase');
      return false;
    }
    const drag = Math.exp(-2.6 * dt);
    p.vx *= drag;
    p.vy *= drag;
    p.x = clamp(p.x, BOUNDS.x0, BOUNDS.x1);
    p.y = clamp(p.y, BOUNDS.y0, BOUNDS.y1);
    p.age += dt;
    if (p.age <= LIFE) return true;
    lose(s, floor);
    return false;
  });
  s.held = s.shards.some((p) => p.mode === 'held');
  return s;
}
