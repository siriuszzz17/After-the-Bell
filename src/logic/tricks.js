// Os dois sustos sem magia, cada um com o próprio jogo. Puro, em pixels de tela (640x480).
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

// ---------- extintor: achar os olhos e jatear ----------
export const EYE_RADIUS = 34;
export const createSpray = () => ({ t: 0, aim: { x: 320, y: 360 }, tank: 1, dry: false, spraying: false, onEyes: false, progress: 0, done: false, events: [] });
export const eyesOf = ({ t }) => ({ x: 320 + Math.sin(t * 1.1) * 130 + Math.sin(t * 2.9) * 34, y: 180 + Math.sin(t * 1.7 + 1) * 46 });

export function tickSpray(state, seconds, { target, dx = 0, dy = 0, holding = false } = {}) {
  const dt = Math.min(seconds, 0.05);
  const s = { ...state, t: state.t + dt, events: [] };
  const len = Math.hypot(dx, dy) || 1;
  const wish = target ?? { x: state.aim.x + (dx / len) * 280 * dt, y: state.aim.y + (dy / len) * 280 * dt };
  const k = target ? Math.min(1, dt * 14) : 1;
  s.aim = { x: clamp(state.aim.x + (wish.x - state.aim.x) * k, 40, 600), y: clamp(state.aim.y + (wish.y - state.aim.y) * k, 80, 400) };
  s.spraying = holding && !state.dry;
  s.tank = clamp(state.tank + (s.spraying ? -0.34 : 0.55) * dt, 0, 1);
  if (s.spraying && s.tank <= 0) {
    s.dry = true;
    s.events.push('empty');
  } else if (state.dry && s.tank >= 0.35) s.dry = false;
  const eyes = eyesOf(s);
  s.onEyes = s.spraying && Math.hypot(s.aim.x - eyes.x, s.aim.y - eyes.y) <= EYE_RADIUS;
  s.progress = clamp(state.progress + (s.onEyes ? 0.4 : -0.03) * dt, 0, 1);
  s.done = s.progress >= 1;
  return s;
}

// ---------- carro: andar só quando ele não olha ----------
const WARN = 0.6;
const GRACE = 0.2;
const beat = (n, lo, span) => lo + ((n * 0.618034) % 1) * span;

export const createSneak = () => ({ t: 0, guard: 'away', left: 2.2, turn: 0, walking: false, progress: 0, done: false, events: [] });

export function tickSneak(state, seconds, { holding = false } = {}) {
  const dt = Math.min(seconds, 0.05);
  const s = { ...state, t: state.t + dt, left: state.left - dt, walking: holding, events: [] };
  if (s.left <= 0) {
    if (s.guard === 'away') Object.assign(s, { guard: 'warn', left: WARN });
    else if (s.guard === 'warn') Object.assign(s, { guard: 'look', left: beat(s.turn, 1, 0.9) });
    else Object.assign(s, { guard: 'away', turn: s.turn + 1, left: beat(s.turn + 1, 1.3, 1.6) });
    s.events.push(s.guard);
  }
  const seen = s.guard === 'look' && holding && beat(s.turn, 1, 0.9) - s.left > GRACE;
  if (seen) {
    Object.assign(s, { progress: Math.max(0, s.progress - 0.7), guard: 'away', left: 1.6, turn: s.turn + 1, walking: false });
    s.events.push('caught');
  } else if (holding) s.progress = Math.min(1, s.progress + 0.15 * dt);
  s.done = s.progress >= 1;
  return s;
}
