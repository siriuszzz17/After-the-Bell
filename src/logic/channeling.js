// Canalização: o jogador segura para empurrar o Ícor e solta para aliviar. A pressão tem inércia,
// a faixa certa se move, há picos e excesso estoura. Três fases: juntar, prender, fechar.
export const PHASES = 3;
const PHASE_SECONDS = 4; // tempo dentro da faixa para vencer cada fase
const WIDTHS = [0.25, 0.2, 0.16];
const RISE = 2.5;
const FALL = 2.1;
const DRAG = 2.3;
const DRAIN = 0.045; // progresso perdido por segundo fora da faixa
const STRAIN_LIMIT = 0.9; // segundos muito acima da faixa até estourar
const OVER = 0.07;
const STUN = 0.8;
export const SURGE_WARNING = 0.75;
const STEP = 1 / 60;

const surgePeriod = (level) => Math.max(2.4, 3.6 - 0.25 * level);
const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

export function createChanneling(level = 0) {
  return { t: 0, pressure: 0.2, velocity: 0, progress: 0, strain: 0, stun: 0, bursts: 0, level, surge: surgePeriod(level), event: null };
}

export const phaseOf = ({ progress }) => Math.min(PHASES - 1, Math.floor(progress * PHASES + 1e-9));
export const isDone = ({ progress }) => progress >= 1;

export function zoneOf(state) {
  const phase = phaseOf(state);
  // quem estoura ganha um pouco de folga, até um limite
  const width = Math.max(0.12, WIDTHS[phase] - 0.01 * state.level + Math.min(state.bursts, 4) * 0.015);
  const center = 0.5 + 0.17 * Math.sin(state.t * (0.8 + 0.25 * phase)) + 0.07 * phase * Math.sin(state.t * 2.2 + 1.3);
  return { start: clamp(center - width / 2, 0.04, 0.96 - width), width };
}

// Quanto escapa pelos dedos agora, de 0 (preso) a 1 (vazando tudo).
export function leakOf(state) {
  const { start, width } = zoneOf(state);
  const off = Math.max(start - state.pressure, state.pressure - start - width, 0);
  return clamp(off * 4);
}

export const surgeWarning = (state) => phaseOf(state) > 0 && state.surge <= SURGE_WARNING;

function step(state, dt, holding) {
  const next = { ...state, t: state.t + dt };
  const before = phaseOf(state);
  const pushing = holding && state.stun <= 0;
  next.stun = Math.max(0, state.stun - dt);
  let velocity = (state.velocity + (pushing ? RISE : -FALL) * dt) * Math.exp(-DRAG * dt);
  if (before > 0) {
    next.surge = state.surge - dt;
    if (next.surge <= 0) {
      velocity += 0.75 + 0.1 * before;
      next.surge = surgePeriod(state.level);
      next.event = 'surge';
    }
  }
  const pressure = state.pressure + velocity * dt;
  next.pressure = clamp(pressure);
  next.velocity = pressure === next.pressure ? velocity : 0;

  const { start, width } = zoneOf(next);
  const floor = before / PHASES;
  if (state.stun <= 0 && next.pressure >= start && next.pressure <= start + width) {
    next.progress = Math.min(1, state.progress + dt / (PHASE_SECONDS * PHASES));
  } else next.progress = Math.max(floor, state.progress - DRAIN * dt);

  const over = next.pressure > start + width + OVER || next.pressure >= 1;
  next.strain = over ? state.strain + dt : Math.max(0, state.strain - dt * 1.5);
  if (next.strain >= STRAIN_LIMIT) {
    Object.assign(next, { progress: Math.max(floor, next.progress - 0.12), pressure: 0.1, velocity: 0, strain: 0, stun: STUN, bursts: state.bursts + 1, event: 'burst' });
  } else if (phaseOf(next) > before) next.event = 'phase';
  return next;
}

// `event` diz o que aconteceu neste quadro: 'surge', 'burst', 'phase' ou null.
export function tick(state, seconds, holding) {
  let next = { ...state, event: null };
  for (let left = Math.min(seconds, 0.25); left > 1e-9 && !isDone(next); left -= STEP) next = step(next, Math.min(STEP, left), holding);
  return next;
}
