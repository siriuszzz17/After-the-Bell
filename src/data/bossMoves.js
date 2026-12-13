// Os golpes (dados puros). Cada chefe tem os seus, tirados do corpo dele. `tell` é o aviso em segundos, `dur` quanto
// dura depois de solto, `move` como o corpo se mexe ('charge', 'leap', 'slam'). `cast(c)` diz o que nasce:
//   c.shot  projétil (delay: parado antes de partir; aim: mira ao partir; g: cai; land: o que deixa no chão; crawl: anda)
//   c.zone  área retangular (tell: aviso; vx: anda; slow: prende)
//   c.ring  anel que cresce, com uma brecha (gap: ângulo, open: meia largura)
//   c.pull  ponto que puxa o herói
// `look` é o desenho (graphics/attackArt.js).
export const WIDTH = 640;
export const FLOOR = 408;

const many = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
// coluna que sobe do chão, centrada em x
const column = (x, w, h) => ({ x: x - w / 2, y: FLOOR - h, w, h });
// poça, teia ou brasa que fica no chão
const patch = (look, w, extra = {}) => ({ look, w, h: 12, life: 3, ...extra });
// fileira que caminha do chefe até depois do herói
const march = (c, n, gap, fn) => {
  const dir = Math.sign(c.h.x - c.b.x) || -1;
  many(n, (i) => fn(c.b.x + dir * (60 + i * gap), i, dir));
};
// lâminas em leque que partem do chefe
const fan = (c, angles, speed, extra) => {
  const at = c.angle();
  for (const s of angles) c.shot({ x: c.b.x, y: c.b.y, vx: Math.cos(at + s) * speed, vy: Math.sin(at + s) * speed, ...extra });
};

export const MOVES = {
  // ---------- A Enfermeira Sem Rosto ----------
  // as seringas aparecem no ar, apontam, e só então furam
  seringas: {
    tell: 0.55, dur: 0.9,
    cast: (c) => many(c.p2 ? 6 : 4, (i) => c.shot({ x: c.b.x + (i - (c.p2 ? 2.5 : 1.5)) * 46, y: c.b.y - 96 - (i % 2) * 20, delay: 0.35 + i * 0.13, aim: 430 * c.f, r: 7, look: 'syringe' })),
  },
  teia: {
    tell: 0.6, dur: 0.6,
    cast: (c) => many(c.p2 ? 3 : 2, (i) => {
      const tx = c.h.x + [0, -130, 130][i];
      c.shot({ x: c.b.x, y: c.b.y, vx: (tx - c.b.x) / 0.8, vy: (FLOOR - c.b.y) / 0.8 - 560, g: 1400, r: 12, dmg: c.b.dmg * 0.6, look: 'web', land: patch('webpatch', 100, { slow: true, dmg: 0, life: 4 }) });
    }),
  },
  // as patas saem do chão em fileira
  patas: {
    tell: 0.65, dur: 1.1,
    cast: (c) => march(c, c.p2 ? 9 : 7, 62, (x, i) => c.zone({ ...column(x, 30, 120), tell: 0.25 + i * 0.11, life: 0.3, look: 'leg' })),
  },
  soro: {
    tell: 0.7, dur: 1.2,
    cast: (c) => many(c.p2 ? 9 : 6, (i) => c.shot({ x: i === 0 ? c.h.x : 40 + c.rand(i) * 560, y: 24, delay: i * 0.16, g: 900, r: 7, look: 'drip', land: patch('acid', 46, { life: 2.2, h: 14 }) })),
  },
  // ovos que caem e saem correndo atrás de você; o golpe esmaga
  ninhada: {
    tell: 0.6, dur: 0.6,
    cast: (c) => many(c.p2 ? 4 : 3, (i) => c.shot({ x: c.b.x, y: c.b.y + 10, vx: (i - 1.5) * 110, vy: -260 - i * 40, g: 1100, crawl: 90 * c.f, r: 11, life: 6, look: 'spiderling' })),
  },
  bote: { tell: 0.65, dur: 0.8, move: 'leap', cast: () => {} },

  // ---------- O Condutor ----------
  locomotiva: {
    tell: 0.8, dur: 0.7, move: 'charge', low: true,
    cast: (c) => march(c, 5, 80, (x, i) => c.zone({ ...column(x, 56, 26), tell: 0.12 + i * 0.08, life: 1.1, dmg: c.b.dmg * 0.7, look: 'fire' })),
  },
  // o trem fantasma cruza a tela: baixo se pula, alto se fica no chão
  trilhos: {
    tell: 0.6, dur: 1.5,
    cast: (c) => {
      const from = c.b.x > c.h.x ? 1 : -1;
      many(c.p2 ? 2 : 1, (i) => {
        const high = (c.turn + i) % 2 === 1;
        c.zone({ x: from > 0 ? WIDTH : -260, y: high ? FLOOR - 120 : FLOOR - 46, w: 260, h: 46, vx: -from * 720, tell: 0.7 + i * 0.75, life: 1.3, dmg: c.b.dmg * 1.4, look: 'train' });
      });
    },
  },
  lampiao: {
    tell: 0.6, dur: 0.6,
    cast: (c) => many(c.p2 ? 3 : 1, (i) => c.shot({ x: c.b.x, y: c.b.y, vx: (c.h.x + (i ? (i * 2 - 3) * 130 : 0) - c.b.x) / 0.9, vy: -320, g: 900, r: 13, spin: 9, look: 'lantern', land: patch('fire', 110, { life: 2.6, h: 24 }) })),
  },
  garras: {
    tell: 0.55, dur: 0.5,
    cast: (c) => fan(c, c.p2 ? [-0.34, 0, 0.34] : [-0.18, 0.18], 380 * c.f, { r: 17, look: 'claw' }),
  },
  carvao: {
    tell: 0.7, dur: 0.9,
    cast: (c) => many(c.p2 ? 9 : 6, (i) => c.shot({ x: c.b.x - Math.sign(c.b.x - c.h.x) * 40, y: c.b.y - 20, vx: (c.h.x - c.b.x) * (0.55 + i * 0.16), vy: -420 + c.rand(i) * 120, g: 1000, delay: i * 0.07, spin: 7, r: 9, look: 'coal' })),
  },
  apito: {
    tell: 0.75, dur: 0.8,
    cast: (c) => many(c.p2 ? 2 : 1, (i) => c.ring({ r: 20 - i * 110, vr: 230 * c.f, gap: c.angle() + (i ? -0.9 : 0.9), open: 0.5, look: 'steam' })),
  },

  // ---------- A Afogada ----------
  // a água sobe do chão: só as lajes salvam
  mare: {
    tell: 0.6, dur: 2,
    cast: (c) => c.zone({ x: 0, y: FLOOR - (c.p2 ? 96 : 46), w: WIDTH, h: c.p2 ? 96 : 46, tell: 1.1, life: 1, look: 'tide' }),
  },
  bolhas: {
    tell: 0.55, dur: 0.8,
    cast: (c) => many(c.p2 ? 10 : 7, (i) => c.shot({ x: 40 + ((i * 91 + c.seed) % 560), y: FLOOR - 6, vy: -70 - c.rand(i) * 60, sway: 40, r: 13, life: 6, delay: i * 0.1, look: 'bubble' })),
  },
  // a isca acende, puxa, e a boca fecha onde ela brilha
  isca: {
    tell: 0.6, dur: 1.9,
    cast: (c) => {
      const x = Math.max(80, Math.min(560, c.b.x + (c.b.x > c.h.x ? -130 : 130)));
      c.pull({ x, y: FLOOR - 90, force: 120, life: 1.5, look: 'lure' });
      c.zone({ ...column(x, 110, 140), tell: 1.45, life: 0.3, dmg: c.b.dmg * 1.5, look: 'jaws' });
    },
  },
  mordida: {
    tell: 0.5, dur: 1.5,
    cast: (c) => many(c.p2 ? 3 : 2, (i) => c.zone({ ...column(c.h.x + (i ? (i === 1 ? 130 : -130) : 0), 84, 110), tell: 0.55 + i * 0.3, life: 0.25, dmg: c.b.dmg * 1.3, look: 'jaws' })),
  },
  abissais: {
    tell: 0.65, dur: 1,
    cast: (c) => many(c.p2 ? 6 : 4, (i) => c.zone({ ...column(i === 0 ? c.h.x : 50 + ((i * 133 + c.seed) % 540), 36, 170), tell: 0.45 + i * 0.14, life: 0.45, look: 'tentacle' })),
  },
  cardume: {
    tell: 0.6, dur: 1,
    cast: (c) => {
      const from = c.b.x > c.h.x ? 1 : -1;
      many(c.p2 ? 11 : 7, (i) => c.shot({ x: from > 0 ? WIDTH + 20 : -20, y: FLOOR - 30 - (i % 4) * 46, vx: -from * 270 * c.f, sway: 90, delay: i * 0.11, r: 8, look: 'fish' }));
    },
  },

  // ---------- O Sineiro ----------
  badalada: {
    tell: 0.8, dur: 1.1,
    cast: (c) => many(c.p2 ? 3 : 2, (i) => c.ring({ r: 20 - i * 120, vr: 210 * c.f, gap: c.angle() + (i % 2 ? -0.7 : 0.7), open: 0.46, look: 'toll' })),
  },
  espadada: { tell: 0.7, dur: 0.6, move: 'slam', wave: 'shock', cast: () => {} },
  // a lâmina colossal varre uma altura inteira
  corte: {
    tell: 0.6, dur: 1,
    cast: (c) => {
      c.zone({ x: 0, y: c.h.y - 40, w: WIDTH, h: 30, tell: 0.75, life: 0.28, dmg: c.b.dmg * 1.5, look: 'greatsword' });
      if (c.p2) c.zone({ x: 0, y: c.h.y > FLOOR - 60 ? FLOOR - 150 : FLOOR - 40, w: WIDTH, h: 30, tell: 1.2, life: 0.28, dmg: c.b.dmg * 1.5, look: 'greatsword' });
    },
  },
  sinos: {
    tell: 0.65, dur: 1.2,
    cast: (c) => many(c.p2 ? 5 : 3, (i) => c.shot({ x: i === 0 ? c.h.x : 70 + ((i * 167 + c.seed) % 500), y: 40, delay: 0.3 + i * 0.22, g: 1200, r: 17, look: 'bell', land: patch('toll-burst', 120, { h: 30, life: 0.3 }) })),
  },
  correntes: {
    tell: 0.6, dur: 1.2,
    cast: (c) => many(c.p2 ? 4 : 3, (i) => c.zone({ x: (i === 0 ? c.h.x : 80 + ((i * 211 + c.seed) % 480)) - 9, y: 0, w: 18, h: FLOOR, tell: 0.6 + i * 0.22, life: 0.35, look: 'chain' })),
  },

  // ---------- Zack ----------
  rasante: { tell: 0.55, dur: 0.45, move: 'charge', cast: (c) => fan(c, [0], 300, { r: 16, delay: 0.2, look: 'fang' }) },
  salto: {
    tell: 0.5, dur: 0.8, move: 'leap', wave: 'spikewave', cast: () => {},
  },
  rasgo: {
    tell: 0.5, dur: 0.7,
    cast: (c) => many(c.p2 ? 3 : 2, (i) => c.shot({ x: c.b.x, y: c.b.y + (i - 1) * 24, aim: 470 * c.f, delay: i * 0.2, r: 18, look: 'rend' })),
  },
  uivo: {
    tell: 0.8, dur: 0.9,
    cast: (c) => many(c.p2 ? 3 : 2, (i) => c.ring({ r: 24 - i * 100, vr: 260 * c.f, gap: c.angle() + (i - 1) * 0.8, open: 0.42, look: 'howl' })),
  },
  // cristais de Ícor rasgam o chão na sua direção
  espinhos: {
    tell: 0.55, dur: 1,
    cast: (c) => march(c, c.p2 ? 10 : 8, 54, (x, i) => c.zone({ ...column(x, 34, 60 + i * 9), tell: 0.2 + i * 0.09, life: 0.35, look: 'crystal' })),
  },

  // ---------- Nobilis ----------
  penas: {
    tell: 0.55, dur: 0.8,
    cast: (c) => fan(c, c.p2 ? [-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6] : [-0.36, -0.12, 0.12, 0.36], 340 * c.f, { r: 8, g: 260, look: 'feather', land: patch('featherpatch', 30, { life: 2.4, h: 16 }) }),
  },
  // toca a bengala: colunas de ouro sobem em ordem
  bengala: {
    tell: 0.65, dur: 1.2,
    cast: (c) => many(c.p2 ? 6 : 4, (i) => c.zone({ ...column(i === 0 ? c.h.x : 56 + ((i * 149 + c.seed) % 530), 40, 250), tell: 0.5 + i * 0.18, life: 0.35, look: 'pillar' })),
  },
  corvos: {
    tell: 0.6, dur: 1,
    cast: (c) => many(c.p2 ? 8 : 5, (i) => c.shot({ x: c.b.x + (c.rand(i) - 0.5) * 120, y: c.b.y - 60 - c.rand(i + 9) * 60, aim: 310 * c.f, delay: 0.2 + i * 0.16, sway: 110, r: 11, look: 'crow' })),
  },
  // três luas, como o prazo que ele deu
  luas: {
    tell: 0.8, dur: 1.6,
    cast: (c) => many(3, (i) => c.shot({ x: i === 0 ? c.h.x : i === 1 ? 110 : 530, y: 70 + i * 6, delay: 0.5 + i * 0.4, g: c.p2 ? 1100 : 800, r: 26, spin: 1.5, dmg: c.b.dmg * 1.4, look: 'moon', land: patch('moonburst', 190, { h: 34, life: 0.35 }) })),
  },
  reverencia: {
    tell: 0.55, dur: 0.5, move: 'blink',
    cast: (c) => {
      c.zone({ x: c.h.x - 80, y: c.h.y - 52, w: 160, h: 48, tell: 0.5, life: 0.22, dmg: c.b.dmg * 1.4, look: 'caneslash' });
    },
  },

  // ---------- O que estava sob a máscara ----------
  maos: {
    tell: 0.6, dur: 1.5,
    cast: (c) => many(c.p2 ? 3 : 2, (i) => c.zone({ ...column(i === 0 ? c.h.x : i === 1 ? WIDTH - c.h.x : 320, 92, 150), tell: 0.7 + i * 0.3, life: 0.35, dmg: c.b.dmg * 1.4, look: 'hand' })),
  },
  olhares: {
    tell: 0.55, dur: 1.4,
    cast: (c) => {
      many(c.p2 ? 3 : 2, (i) => c.zone({ x: 0, y: (i === 0 ? c.h.y - 34 : FLOOR - 130 - i * 70), w: WIDTH, h: 20, tell: 0.8 + i * 0.25, life: 0.3, look: 'eyebeam' }));
    },
  },
  galhada: {
    tell: 0.6, dur: 1.2,
    cast: (c) => many(c.p2 ? 9 : 6, (i) => c.zone({ ...column(i === 0 ? c.h.x : 30 + ((i * 101 + c.seed) % 580), 38, 90 + (i % 3) * 40), tell: 0.5 + (i % 3) * 0.2, life: 0.4, look: 'antler' })),
  },
  vazio: {
    tell: 0.7, dur: 2,
    cast: (c) => {
      const x = c.h.x < 320 ? 430 : 210;
      c.pull({ x, y: 240, force: 150, life: 1.8, look: 'void' });
      many(c.p2 ? 14 : 9, (i) => c.shot({ x, y: 240, vx: Math.cos(i * 2.4) * 150, vy: Math.sin(i * 2.4) * 150, delay: 0.4 + i * 0.1, r: 8, look: 'voidshard' }));
    },
  },
  // as costelas fecham pelos dois lados: fuja pelo alto
  costelas: {
    tell: 0.65, dur: 1.4,
    cast: (c) => {
      for (const side of [-1, 1]) c.zone({ x: side < 0 ? -90 : WIDTH, y: FLOOR - (c.p2 ? 130 : 90), w: 90, h: c.p2 ? 130 : 90, vx: -side * 400, tell: 0.7, life: 0.8, dmg: c.b.dmg * 1.3, look: 'ribs', flip: side > 0 });
    },
  },

  // ---------- O Reflexo ----------
  investida: { tell: 0.5, dur: 0.4, move: 'charge', cast: (c) => c.zone({ x: c.h.x - 60, y: c.h.y - 50, w: 120, h: 46, tell: 0.3, life: 0.2, look: 'mirrorslash' }) },
  cacos: {
    tell: 0.55, dur: 0.9,
    cast: (c) => many(c.p2 ? 10 : 7, (i) => c.shot({ x: i === 0 ? c.h.x : 40 + ((i * 89 + c.seed) % 560), y: 34 + (i % 3) * 20, delay: 0.3 + i * 0.12, g: 1100, r: 8, look: 'shard', land: patch('shardpatch', 34, { life: 2.6, h: 14 }) })),
  },
  // cortes que aparecem onde você está, um atrás do outro
  ecos: {
    tell: 0.5, dur: 1.5,
    cast: (c) => many(c.p2 ? 5 : 3, (i) => c.zone({ x: c.h.x - 55 + (i - 1) * 70 * (i % 2 ? 1 : -1), y: c.h.y - 52, w: 110, h: 50, tell: 0.45 + i * 0.28, life: 0.18, look: 'mirrorslash' })),
  },
  asas: {
    tell: 0.6, dur: 1.1,
    cast: (c) => many(c.p2 ? 10 : 6, (i) => c.shot({ x: c.b.x + (i % 2 ? 1 : -1) * (30 + (i >> 1) * 24), y: c.b.y - 40 - (i >> 1) * 14, aim: 520 * c.f, delay: 0.3 + i * 0.09, r: 8, look: 'blade' })),
  },
  queda: { tell: 0.55, dur: 0.6, move: 'slam', wave: 'mirrorwave', cast: () => {} },

  // ---------- as sombras que vêm à arena: Ícor escuro, sem brilho vermelho ----------
  aimed: {
    tell: 0.55, dur: 0.55,
    cast: (c) => fan(c, c.p2 ? [-0.3, -0.1, 0.1, 0.3] : [-0.2, 0, 0.2], 300 * c.f, { r: 9, look: 'gloom' }),
  },
  ring: {
    tell: 0.7, dur: 0.55,
    cast: (c) => many(c.p2 ? 16 : 11, (i) => {
      const a = (i / (c.p2 ? 16 : 11)) * Math.PI * 2 + c.time;
      c.shot({ x: c.b.x, y: c.b.y, vx: Math.cos(a) * 180 * c.f, vy: Math.sin(a) * 180 * c.f, r: 8, look: 'gloom' });
    }),
  },
  rain: {
    tell: 0.8, dur: 0.55,
    cast: (c) => many(c.p2 ? 10 : 7, (i) => c.shot({ x: 40 + ((i * 97 + c.seed) % 560), y: -20 - (i % 3) * 70, vx: 0, vy: 290, r: 10, look: 'gloom' })),
  },
  charge: { tell: 0.65, dur: 0.42, move: 'charge', cast: () => {} },
  slam: { tell: 0.6, dur: 0.6, move: 'slam', wave: 'shock', cast: () => {} },
  sweep: {
    tell: 0.6, dur: 0.8,
    cast: (c) => c.zone({ x: 0, y: c.h.y - 34, w: WIDTH, h: 26, tell: 0.7, life: 0.3, dmg: c.b.dmg * 1.4, look: 'gloomsweep' }),
  },
};
