// Geometria da rachadura no céu. Cada segmento nasce em `at` e termina de crescer
// em `until`, ambos em fração do crescimento total (0 a 1).

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

export function generateCrack({ seed, start, end }) {
  const next = random(seed);
  const jitter = (amount) => (next() - 0.5) * 2 * amount;
  const segments = [];

  function branch(from, angle, length, steps, width, at, depth) {
    let point = from;
    const span = Math.min(0.96 - at, 0.28) / steps;
    if (span <= 0) return;
    for (let i = 0; i < steps; i++) {
      const bend = angle + jitter(0.7);
      const size = (length / steps) * (0.7 + next() * 0.6);
      const to = [Math.round(point[0] + Math.cos(bend) * size), Math.round(point[1] + Math.sin(bend) * size)];
      const born = at + span * i;
      segments.push({ from: point, to, width: width * (1 - i / (steps + 1)), at: born, until: born + span, depth });
      if (depth < 2 && next() < 0.35) {
        const side = next() < 0.5 ? -1 : 1;
        branch(to, angle + side * (0.7 + next() * 0.6), length * 0.45, 3, width * 0.45, born + span, depth + 1);
      }
      point = to;
    }
  }

  const STEPS = 11;
  let point = start;
  for (let i = 1; i <= STEPS; i++) {
    const t = i / STEPS;
    const sway = i === STEPS ? 0 : 1;
    const to = [
      Math.round(start[0] + (end[0] - start[0]) * t + jitter(26) * sway),
      Math.round(start[1] + (end[1] - start[1]) * t + jitter(9) * sway),
    ];
    const [at, until] = [(i - 1) / STEPS, i / STEPS];
    segments.push({ from: point, to, width: 7 * (1 - t * 0.55), at, until, depth: 0 });
    // Galhos alternam de lado para a fenda se espalhar pelo céu.
    if (i % 2 === 0 && i < STEPS) {
      const side = i % 4 === 0 ? -1 : 1;
      const angle = Math.PI / 2 - side * (1 + next() * 0.4);
      branch(to, angle, 70 + next() * 70, 5, 3.4, until, 1);
    }
    point = to;
  }
  return segments;
}

export function visibleSegments(segments, progress) {
  return segments
    .filter((s) => s.at < progress)
    .map((s) => {
      if (progress >= s.until) return s;
      const part = (progress - s.at) / (s.until - s.at);
      const to = [0, 1].map((i) => s.from[i] + (s.to[i] - s.from[i]) * part);
      return { ...s, to };
    });
}
