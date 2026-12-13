// Forma de um raio: caminho principal de cima a baixo, quebrado por deslocamento no meio, e ramos. Sem Phaser.
export function boltPath(seed, width, height) {
  let n = seed * 9973 + 7;
  const random = () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
  const clamp = (x) => Math.max(0, Math.min(width, x));
  const split = (a, b, jitter, depth) => {
    if (!depth) return [a];
    const mid = [clamp((a[0] + b[0]) / 2 + (random() - 0.5) * jitter), (a[1] + b[1]) / 2];
    return [...split(a, mid, jitter * 0.55, depth - 1), ...split(mid, b, jitter * 0.55, depth - 1)];
  };
  const run = (from, to, jitter, depth) => [...split(from, to, jitter, depth), to];
  const main = run([width * (0.3 + random() * 0.4), 0], [width * (0.2 + random() * 0.6), height], width * 0.55, 6);
  const branches = [];
  for (let i = 0; i < 4; i++) {
    const start = main[8 + Math.floor(random() * 40)];
    const way = random() < 0.5 ? -1 : 1;
    const end = [clamp(start[0] + way * (25 + random() * 60)), Math.min(height, start[1] + 30 + random() * 80)];
    branches.push(run(start, end, 26, 4));
  }
  return [main, ...branches];
}
