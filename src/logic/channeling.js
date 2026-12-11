// Minigame de canalização: um cursor vai e volta numa barra de 0 a 1.
// Cada acerto vale 2 de carga e cada erro recua 1: três acertos limpos completam.
export const GOAL = 6;
const ROUNDS = [
  { start: 0.62, width: 0.22, speed: 0.95 },
  { start: 0.16, width: 0.19, speed: 1.1 },
  { start: 0.45, width: 0.17, speed: 1.25 },
];
// Quem está errando ganha um pouco de folga, até um limite.
const HELP_PER_MISS = 0.025;
const MAX_HELP = 4;

const round = (state) => ROUNDS[Math.min(Math.floor(state.charge / 2), ROUNDS.length - 1)];

// level 0 é o da escola; cada nível aperta a zona e acelera o cursor.
const HARDER = 0.12;

export function createChanneling(level = 0) {
  return { phase: 0, charge: 0, misses: 0, level };
}

// phase corre de 0 a 2: a segunda metade é o caminho de volta.
export const cursorOf = ({ phase }) => (phase <= 1 ? phase : 2 - phase);
export const isDone = (state) => state.charge >= GOAL;

export function zoneOf(state) {
  const { start, width } = round(state);
  const wide = width * (1 - HARDER * state.level) + Math.min(state.misses, MAX_HELP) * HELP_PER_MISS;
  return { start: Math.min(start, 1 - wide), width: wide };
}

export function tick(state, seconds) {
  return { ...state, phase: (state.phase + seconds * round(state).speed * (1 + HARDER * state.level)) % 2 };
}

export function press(state) {
  const { start, width } = zoneOf(state);
  const cursor = cursorOf(state);
  const hit = cursor >= start && cursor <= start + width;
  return {
    hit,
    state: hit
      ? { ...state, charge: Math.min(state.charge + 2, GOAL) }
      : { ...state, charge: Math.max(state.charge - 1, 0), misses: state.misses + 1 },
  };
}
