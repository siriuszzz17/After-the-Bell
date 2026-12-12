// O surgimento de uma sombra (puro): uma poça se abre, fios de Ícor sobem e se trançam, a massa se
// junta e o corpo se monta de baixo para cima. `t` vai de 0 a 1; a cena só desenha o que sai daqui.
export const SUMMON_MS = 1200;
export const BIG_SUMMON_MS = 1900; // as grandes demoram mais a se montar

const clamp = (v) => Math.max(0, Math.min(1, v));
const span = (t, from, to) => clamp((t - from) / (to - from));
const out = (v) => 1 - (1 - v) ** 3;

export function summonAt(t) {
  return {
    pool: out(span(t, 0, 0.2)) * (1 - span(t, 0.8, 1)), // raio da poça
    reach: out(span(t, 0.08, 0.55)), // quanto os fios já subiram
    reveal: span(t, 0.3, 0.85), // fração do corpo já montada, a partir dos pés
    heat: 1 - span(t, 0.65, 1), // carne ainda escura e viva
    fade: 1 - span(t, 0.75, 1), // os fios se recolhem
  };
}

const noise = (i, seed) => {
  const n = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

// Pontos relativos aos pés da sombra (x para os lados, y negativo para cima), para um corpo w x h.
export function summonPlan(seed, w, h) {
  const count = Math.min(9, Math.round(6 + w / 24));
  const tendrils = Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const spread = (0.25 + noise(i, seed) * 0.55) * w * side;
    return {
      from: [spread, 0],
      to: [(noise(i + 9, seed) - 0.5) * w * 0.7, -h * (0.15 + noise(i + 23, seed) * 0.75)],
      // o meio do caminho passa do outro lado: é o que faz os fios se trançarem
      mid: [-spread * (0.3 + noise(i + 41, seed) * 0.6), -h * (0.2 + noise(i + 57, seed) * 0.7)],
      delay: noise(i + 71, seed) * 0.3,
      width: 2.5 + noise(i + 83, seed) * Math.min(4, w / 22),
    };
  });
  const lumps = Array.from({ length: count + 6 }, (_, i) => ({
    from: [(noise(i + 3, seed) - 0.5) * w * 2.2, -noise(i + 13, seed) * h * 0.35],
    to: [(noise(i + 31, seed) - 0.5) * w * 0.75, -h * noise(i + 47, seed) * 0.9],
    r: 2 + noise(i + 61, seed) * Math.min(3.5, w / 14),
    delay: noise(i + 79, seed) * 0.4,
  }));
  return { tendrils, lumps };
}
