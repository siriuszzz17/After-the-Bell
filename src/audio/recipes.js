// Receitas dos sons: só dados, sem Web Audio nem Phaser. O motor (AudioEngine.js) lê estas
// listas de camadas e toca. Tudo é sintetizado por código, sem arquivos de áudio.
//
// Camada de tom:   { kind: 'tone', wave, freq, to?, at?, dur, gain, attack?, filter? }
// Camada de ruído: { kind: 'noise', at?, dur, gain, attack?, filter? }
// filter: { type: 'lowpass' | 'highpass' | 'bandpass', freq, to?, q? }
// `at` é o atraso da camada dentro do som, em segundos.

const tone = (wave, freq, dur, gain, extra = {}) => ({ kind: 'tone', wave, freq, dur, gain, ...extra });
const noise = (dur, gain, filter, extra = {}) => ({ kind: 'noise', dur, gain, filter, ...extra });
const arp = (wave, freqs, step, dur, gain, extra = {}) =>
  freqs.map((freq, i) => tone(wave, freq, dur, gain, { at: i * step, ...extra }));
// Um sino de verdade tem harmônicos fora de conta: é isso que o faz soar metálico.
const bell = (freq, dur, gain, at = 0) =>
  [1, 2.76, 5.4, 8.93]
    .map((m, i) => ({ m, i }))
    .filter(({ m }) => freq * m <= 11000) // acima disso ninguém ouve e o alto-falante chia
    .map(({ m, i }) => tone('sine', freq * m, dur / (1 + i * 0.7), gain / (1 + i * 1.6), { at, attack: 0.004 }));

export const SOUNDS = {
  // ---- passos, por piso ----
  stepWood: { vary: 0.1, layers: [noise(0.05, 0.1, { type: 'bandpass', freq: 700, q: 2 }), tone('sine', 120, 0.05, 0.14, { to: 70 })] },
  stepTile: { vary: 0.1, layers: [noise(0.035, 0.09, { type: 'highpass', freq: 2200 }), tone('triangle', 900, 0.03, 0.05, { to: 600 })] },
  stepStone: { vary: 0.1, layers: [noise(0.06, 0.12, { type: 'bandpass', freq: 1200, q: 1.5 }), tone('sine', 90, 0.06, 0.12, { to: 60 })] },
  stepGrass: { vary: 0.14, layers: [noise(0.09, 0.09, { type: 'lowpass', freq: 1800, to: 600 }), noise(0.04, 0.03, { type: 'highpass', freq: 4000 }, { at: 0.03 })] },

  // ---- conversa ----
  talk: { vary: 0.06, layers: [tone('square', 260, 0.045, 0.05, { filter: { type: 'lowpass', freq: 2400 } })] },
  talkSoft: { vary: 0.05, layers: [tone('sine', 300, 0.06, 0.06)] },
  dialogueOpen: { layers: arp('triangle', [440, 660], 0.05, 0.07, 0.06) },
  advance: { layers: [tone('triangle', 520, 0.07, 0.08, { to: 700 })] },
  dialogueClose: { layers: arp('triangle', [660, 440], 0.05, 0.08, 0.06) },

  // ---- mundo ----
  interact: { layers: [tone('square', 330, 0.06, 0.06, { to: 495 }), noise(0.02, 0.05, { type: 'highpass', freq: 3000 })] },
  door: {
    layers: [
      noise(0.2, 0.1, { type: 'lowpass', freq: 900, to: 300 }),
      tone('sawtooth', 140, 0.16, 0.04, { to: 190, filter: { type: 'bandpass', freq: 500, q: 4 } }),
      tone('sine', 200, 0.2, 0.1, { to: 120 }),
      noise(0.02, 0.1, { type: 'highpass', freq: 3000 }, { at: 0.2 }),
    ],
  },
  locked: { layers: [tone('square', 150, 0.07, 0.1, { to: 100 }), tone('square', 140, 0.07, 0.1, { to: 95, at: 0.1 }), noise(0.03, 0.06, { type: 'bandpass', freq: 800 })] },
  sit: { layers: [noise(0.16, 0.14, { type: 'lowpass', freq: 500 }), tone('sine', 110, 0.16, 0.12, { to: 70 })] },
  cloth: { layers: [noise(0.28, 0.1, { type: 'bandpass', freq: 1500, to: 600, q: 0.8 }, { attack: 0.06 })] },
  eat: { layers: [0, 0.13, 0.25].map((at) => noise(0.05, 0.12, { type: 'bandpass', freq: 2500, q: 1.5 }, { at })) },
  switch: { layers: [noise(0.015, 0.12, { type: 'highpass', freq: 2500 }), noise(0.015, 0.09, { type: 'highpass', freq: 1800 }, { at: 0.08 })] },
  static: { layers: [noise(0.3, 0.07, { type: 'highpass', freq: 1500 }, { attack: 0.02 })] },
  clink: { layers: [tone('sine', 2400, 0.14, 0.06), tone('sine', 3600, 0.1, 0.03, { at: 0.01 })] },
  glint: { layers: arp('sine', [1568, 2093, 2637], 0.05, 0.18, 0.04) },
  pickup: { layers: arp('triangle', [660, 880, 1320], 0.07, 0.12, 0.07) },
  echo: {
    layers: [
      tone('sine', 392, 1.2, 0.07, { attack: 0.15 }),
      tone('sine', 588, 1.2, 0.05, { attack: 0.2, at: 0.1 }),
      tone('sine', 784, 1.2, 0.04, { attack: 0.25, at: 0.2 }),
      tone('triangle', 196, 1.4, 0.05, { attack: 0.2, to: 185 }),
      ...arp('sine', [2349, 3136, 2794], 0.12, 0.25, 0.02, { at: 0.3 }),
    ],
  },
  save: { layers: [...bell(1046, 1.4, 0.07), ...bell(1568, 1.0, 0.04, 0.12)] },
  card: { layers: bell(330, 2.2, 0.06) },
  chirp: { layers: [0, 0.14, 0.34, 0.5].map((at, i) => tone('sine', 3000 + i * 200, 0.07, 0.03, { to: 4200 - i * 100, at })) },

  // ---- menus ----
  menuMove: { layers: [tone('square', 600, 0.03, 0.04)] },
  menuSelect: { layers: [tone('square', 500, 0.09, 0.06, { to: 900 })] },
  menuWarn: { layers: [tone('square', 300, 0.07, 0.07, { to: 250 }), tone('square', 300, 0.07, 0.07, { to: 250, at: 0.1 })] },
  erase: { layers: [tone('sawtooth', 400, 0.35, 0.07, { to: 80, filter: { type: 'lowpass', freq: 1500, to: 200 } }), noise(0.3, 0.07, { type: 'lowpass', freq: 3000, to: 200 })] },
  start: { layers: [...bell(196, 3, 0.12), ...bell(294, 2.4, 0.05, 0.5), tone('sine', 49, 2.6, 0.12, { attack: 0.2 })] },

  // ---- batalha ----
  alert: { layers: [tone('square', 880, 0.06, 0.06), tone('square', 1175, 0.08, 0.06, { at: 0.07 }), tone('sawtooth', 220, 0.25, 0.05, { filter: { type: 'lowpass', freq: 900 } })] },
  battleStart: {
    layers: [
      noise(0.6, 0.12, { type: 'highpass', freq: 800, to: 4000 }, { attack: 0.5 }),
      tone('sawtooth', 110, 0.5, 0.1, { to: 220, filter: { type: 'lowpass', freq: 700 } }),
      tone('square', 330, 0.12, 0.05, { at: 0.35 }),
      tone('square', 311, 0.3, 0.05, { at: 0.5 }),
    ],
  },
  charge: { layers: [tone('sine', 200, 0.5, 0.05, { to: 800, attack: 0.05 })] },
  wave: {
    layers: [
      noise(0.36, 0.15, { type: 'bandpass', freq: 400, to: 2600, q: 4 }, { attack: 0.05 }),
      tone('sine', 300, 0.3, 0.08, { to: 1200 }),
    ],
  },
  // Um som por afinidade: concentrado, com forma, ao contrário da Onda (um sopro de ruído).
  powerSombras: { layers: [tone('sawtooth', 110, 0.5, 0.1, { to: 55, filter: { type: 'lowpass', freq: 500 } }), noise(0.5, 0.08, { type: 'lowpass', freq: 700, to: 200 }, { attack: 0.12 }), tone('sine', 70, 0.55, 0.14, { to: 45, at: 0.3 })] },
  powerLuz: { layers: [tone('sine', 1200, 0.22, 0.06, { to: 2400 }), noise(0.08, 0.1, { type: 'highpass', freq: 5000 }, { at: 0.22 }), ...bell(1319, 0.7, 0.05, 0.24)] },
  powerChamas: { layers: [noise(0.5, 0.14, { type: 'bandpass', freq: 500, to: 250, q: 1.5 }, { attack: 0.08 }), tone('sawtooth', 130, 0.45, 0.06, { to: 90, filter: { type: 'lowpass', freq: 600 } }), noise(0.4, 0.1, { type: 'highpass', freq: 2500 }, { at: 0.42 })] },
  powerGelo: { layers: [...[0, 0.04, 0.08, 0.12, 0.16].map((at, i) => tone('triangle', 1800 + i * 260, 0.12, 0.04, { to: 3200, at })), ...bell(2093, 0.9, 0.04, 0.4)] },
  powerRelampago: { layers: [noise(0.06, 0.12, { type: 'highpass', freq: 3000 }, { at: 0.22 }), tone('sawtooth', 900, 0.07, 0.07, { to: 120, at: 0.22 }), noise(0.05, 0.09, { type: 'highpass', freq: 3500 }, { at: 0.29 }), noise(0.05, 0.08, { type: 'highpass', freq: 3500 }, { at: 0.36 }), tone('sine', 70, 0.3, 0.14, { to: 40, at: 0.24 }), tone('square', 2400, 0.18, 0.02, { to: 1500 })] },
  powerVento: { layers: [noise(0.4, 0.13, { type: 'bandpass', freq: 600, to: 3000, q: 3 }, { attack: 0.06 }), noise(0.35, 0.08, { type: 'bandpass', freq: 1200, to: 4000, q: 4 }, { at: 0.08 })] },
  // ---- limbo: o coração batendo na cabeça (dois baques) e a voz do reflexo ----
  heartbeat: { layers: [tone('sine', 62, 0.18, 0.4, { to: 38 }), noise(0.08, 0.1, { type: 'lowpass', freq: 200 }), tone('sine', 55, 0.2, 0.32, { to: 34, at: 0.2 }), noise(0.07, 0.08, { type: 'lowpass', freq: 180 }, { at: 0.2 })] },
  limboVoice: { vary: 0.04, layers: [tone('sine', 150, 0.12, 0.07), tone('triangle', 225, 0.1, 0.03), tone('sine', 75, 0.14, 0.05)] },
  waveCrit: { layers: [...bell(1568, 0.8, 0.06, 0.05), ...arp('sine', [1568, 2093, 2637, 3136], 0.05, 0.2, 0.03, { at: 0.05 })] },
  hitFoe: {
    layers: [
      noise(0.15, 0.22, { type: 'lowpass', freq: 1500, to: 300 }),
      tone('sine', 160, 0.2, 0.3, { to: 50 }),
      tone('sawtooth', 90, 0.18, 0.08, { to: 40, filter: { type: 'lowpass', freq: 500 } }),
    ],
  },
  hitHero: { layers: [noise(0.12, 0.2, { type: 'bandpass', freq: 900, to: 300 }), tone('square', 200, 0.14, 0.1, { to: 70 }), tone('sine', 90, 0.18, 0.25, { to: 45 })] },
  foeAttack: {
    layers: [
      noise(0.36, 0.14, { type: 'bandpass', freq: 900, to: 200, q: 3 }, { attack: 0.06 }),
      tone('sawtooth', 140, 0.35, 0.09, { to: 60, filter: { type: 'lowpass', freq: 600 } }),
    ],
  },
  guard: {
    layers: [
      tone('triangle', 440, 0.15, 0.08, { to: 880 }),
      tone('sine', 660, 0.5, 0.05, { at: 0.05 }),
      noise(0.05, 0.08, { type: 'highpass', freq: 5000 }),
    ],
  },
  heal: { layers: arp('sine', [523, 659, 784, 1047], 0.08, 0.25, 0.05) },
  flee: { layers: [...[0, 0.07, 0.14, 0.21].map((at) => noise(0.04, 0.1, { type: 'bandpass', freq: 900, q: 2 }, { at })), noise(0.35, 0.08, { type: 'bandpass', freq: 600, to: 2000 }, { at: 0.05 })] },
  win: {
    layers: [
      ...arp('square', [523, 659, 784], 0.1, 0.12, 0.05),
      tone('square', 1047, 0.5, 0.06, { at: 0.3 }),
      ...arp('triangle', [392, 523, 659], 0.1, 0.12, 0.06),
      tone('triangle', 784, 0.55, 0.07, { at: 0.3 }),
    ],
  },
  lose: { layers: arp('sine', [392, 330, 262, 196], 0.22, 0.4, 0.08, { filter: { type: 'lowpass', freq: 1200 } }) },
  dissolve: { layers: [noise(0.8, 0.07, { type: 'highpass', freq: 3000, to: 800 }), tone('sine', 800, 0.8, 0.05, { to: 200 })] },

  // ---- canalização ----
  channelHit: { layers: [tone('sine', 440, 0.14, 0.1, { to: 660 }), ...bell(880, 0.5, 0.05), tone('triangle', 110, 0.1, 0.15, { to: 70 })] },
  channelMiss: { layers: [tone('sawtooth', 200, 0.22, 0.12, { to: 90, filter: { type: 'lowpass', freq: 900 } }), noise(0.2, 0.1, { type: 'highpass', freq: 2500 })] },
  channelDone: {
    layers: [
      ...arp('sine', [392, 494, 587, 784], 0.09, 0.9, 0.05, { attack: 0.03 }),
      noise(0.7, 0.04, { type: 'bandpass', freq: 1000, to: 5000 }, { attack: 0.3 }),
    ],
  },

  // ---- a fenda e o núcleo ----
  crack: {
    layers: [
      tone('sine', 55, 0.35, 0.28, { to: 38 }),
      tone('sawtooth', 70, 0.3, 0.06, { to: 40, filter: { type: 'lowpass', freq: 300 } }),
      ...[0, 0.04, 0.09, 0.13, 0.2].map((at, i) => noise(0.02, 0.14 - i * 0.02, { type: 'highpass', freq: 3000 }, { at })),
    ],
  },
  rumble: {
    layers: [
      noise(3, 0.3, { type: 'lowpass', freq: 120 }, { attack: 0.5 }),
      tone('sine', 40, 3, 0.3, { to: 30, attack: 0.4 }),
      tone('sawtooth', 55, 3, 0.07, { filter: { type: 'lowpass', freq: 220 }, attack: 0.6 }),
    ],
  },
  riftOpen: {
    layers: [
      noise(3.2, 0.2, { type: 'lowpass', freq: 400, to: 3000 }, { attack: 1.2 }),
      tone('sawtooth', 233, 3.2, 0.05, { to: 180, attack: 1, filter: { type: 'lowpass', freq: 900 } }),
      tone('sawtooth', 247, 3.2, 0.05, { to: 196, attack: 1, filter: { type: 'lowpass', freq: 900 } }),
      tone('sine', 32, 3.4, 0.32, { attack: 0.6 }),
      ...[0.1, 0.4, 0.8, 1.3, 1.9].map((at) => noise(0.03, 0.12, { type: 'highpass', freq: 3500 }, { at })),
    ],
  },
  shards: {
    layers: [2093, 2637, 3136, 2349, 3520, 2794, 3951, 2489].map((freq, i) =>
      tone('sine', freq, 0.35, 0.03, { at: i * 0.16, to: freq * 0.97, attack: 0.002 })),
  },
  flutter: {
    layers: [
      ...[0, 0.05, 0.11, 0.16, 0.24, 0.31].map((at) => noise(0.03, 0.06, { type: 'bandpass', freq: 3200, q: 2 }, { at })),
      ...[0, 0.12, 0.25].map((at) => tone('sine', 2500, 0.06, 0.03, { to: 3500, at })),
    ],
  },
  schoolBell: { layers: [0, 0.75, 1.5, 2.25].flatMap((at) => bell(740, 1.2, 0.1, at)) },
  shadowRise: {
    layers: [
      tone('sawtooth', 70, 0.45, 0.1, { to: 140, filter: { type: 'lowpass', freq: 400 }, attack: 0.1 }),
      noise(0.4, 0.1, { type: 'bandpass', freq: 200, q: 1 }, { attack: 0.1 }),
      tone('square', 90, 0.3, 0.04, { to: 60, at: 0.15, filter: { type: 'lowpass', freq: 300 } }),
    ],
  },
  poof: { layers: [noise(0.25, 0.15, { type: 'lowpass', freq: 3000, to: 300 }), tone('sine', 180, 0.2, 0.1, { to: 60 })] },
  thud: { layers: [tone('sine', 70, 0.25, 0.3, { to: 35 }), noise(0.12, 0.1, { type: 'lowpass', freq: 400 })] },
  absorb: {
    layers: [
      tone('sine', 200, 0.7, 0.07, { to: 1600, attack: 0.1 }),
      noise(0.6, 0.05, { type: 'bandpass', freq: 500, to: 4000, q: 3 }, { attack: 0.2 }),
      tone('sine', 1600, 0.2, 0.08, { at: 0.7 }),
    ],
  },
  coreAwaken: {
    layers: [
      ...[0, 0.3, 0.8, 1.1, 1.6, 1.9].map((at) => tone('sine', 60, 0.18, 0.4, { to: 40, at })),
      tone('sawtooth', 110, 2.2, 0.05, { to: 220, attack: 1, filter: { type: 'lowpass', freq: 600, to: 2000 } }),
      ...bell(587, 2, 0.06, 2.2),
    ],
  },
  icor: { layers: [tone('sine', 880, 0.15, 0.07, { to: 1320 }), tone('sine', 1760, 0.2, 0.04, { at: 0.08 })] },
  refine: {
    layers: [
      ...arp('sine', [523, 659, 784, 1047], 0.12, 1.6, 0.05, { attack: 0.05 }),
      ...bell(1047, 1.8, 0.06, 0.4),
      tone('sawtooth', 131, 1.8, 0.04, { attack: 0.5, filter: { type: 'lowpass', freq: 700 } }),
    ],
  },
};

export const SOUND_NAMES = Object.keys(SOUNDS);

// ---- escolhas que dependem do jogo ----

const TILE_MAPS = ['kitchen', 'hall', 'clocktower', 'market', 'clinic'];

export function stepFor(mapId) {
  if (mapId === 'wilds' || mapId === 'forest') return 'stepGrass';
  if (mapId === 'street' || mapId === 'avenue' || mapId === 'bellhall' || mapId === 'square' || mapId === 'schoolroof') return 'stepStone';
  return TILE_MAPS.includes(mapId) ? 'stepTile' : 'stepWood';
}

// Cada pessoa fala num tom; a narração é mais suave.
export const VOICES = { Você: 1, Mãe: 1.25, Zack: 0.8, Emy: 1.5, Professora: 1.15, '???': 0.62,
  Davi: 1.7, 'Seu Tomás': 0.7, 'Dra. Helena': 1.2, Orlando: 0.78, Bia: 1.4,
  Marta: 1.3, Caio: 1.75, Lia: 1.85, 'Seu Álvaro': 0.66, Nobilis: 0.55,
};

export function voiceFor(speaker) {
  if (!speaker) return { name: 'talkSoft', pitch: 1 };
  return { name: 'talk', pitch: VOICES[speaker] ?? 1 };
}

const BY_OBJECT = {
  wardrobe: 'cloth', bed: 'cloth', sofa: 'cloth', sofaMom: 'cloth', lamp: 'switch', tv: 'static',
  fridge: 'clink', stove: 'clink', mirror: 'glint', echo1: 'echo', echo2: 'echo', echo3: 'echo', pendulum: 'echo', ninaNotebook: 'interact', ninaBed: 'cloth', zackMom: 'cloth',
};

export const interactSound = (id) => BY_OBJECT[id] ?? 'interact';

// Fundo sonoro: lista de camadas contínuas. Depois da fenda o ar fica pesado; de noite, grilos.
export function ambienceFor(mapId, story) {
  if (story.night) return ['night'];
  if (story.riftOpened) return ['wilds', 'street', 'square', 'schoolroof', 'avenue', 'forest'].includes(mapId) ? ['wind', 'rift'] : ['rift'];
  if (mapId === 'wilds' || mapId === 'forest') return ['wind', 'rift'];
  return mapId === 'street' ? ['wind'] : [];
}
