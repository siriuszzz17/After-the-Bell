// O clima de cada lugar (dados puros): quanto escurece, a cor do ar, o que cai nele e onde há luz.
const RUIN = { tint: 0x101a3a, dark: 0.78, fog: 0.16, fogTint: 0x7fa6c4, particle: 'ash', fringe: true };
const INDOOR = { tint: 0x1a1430, dark: 0.55, fog: 0.05, fogTint: 0x8f86b8, particle: 'mote', fringe: false };

const PLACES = {
  street: {}, avenue: { tint: 0x171a36, dark: 0.82 }, north: { tint: 0x182038, dark: 0.68, fog: 0.16 }, square: { tint: 0x16223c, dark: 0.6 },
  wilds: { tint: 0x22123c, dark: 0.8, fog: 0.26, fogTint: 0x9b7fc4 },
  forest: { tint: 0x07202a, dark: 0.84, fog: 0.3, fogTint: 0x7fc4ae, particle: 'spore' },
  schoolroof: { tint: 0x22103a, dark: 0.62 },
  bellhall: { ...INDOOR, tint: 0x0a1030, dark: 0.75, fog: 0.14, fogTint: 0x86a0e0, particle: 'spore' },
  market: { ...INDOOR, dark: 0.68 }, clinic: { ...INDOOR, tint: 0x102628, dark: 0.66 },
  clocktower: { ...INDOOR, dark: 0.66 },
  hospital: { ...INDOOR, tint: 0x0e2230, dark: 0.66 },
  metro: { ...INDOOR, tint: 0x120c14, dark: 0.82, fog: 0.12, fogTint: 0x9a8070, particle: 'ash' },
  dam: { ...INDOOR, tint: 0x04202a, dark: 0.7, fog: 0.24, fogTint: 0x7fc4c4 },
  drowned: { ...INDOOR, tint: 0x101040, dark: 0.74, fog: 0.22, fogTint: 0x8a86d0, particle: 'spore' },
  // as zonas que vieram com a fenda
  // véu fino: o chão destes lugares já é escuro de nascença
  glass: { ...INDOOR, tint: 0x0a2236, dark: 0.42, veil: 0.16, fog: 0.16, fogTint: 0xb4e4ff, particle: 'mote' },
  ruins: { ...INDOOR, tint: 0x2a1a48, dark: 0.42, veil: 0.14, fog: 0.18, fogTint: 0xa48ad8, particle: 'spore' },
  ash: { ...INDOOR, tint: 0x3a2014, dark: 0.44, veil: 0.14, fog: 0.2, fogTint: 0xc0907a, particle: 'ash' },
  cathedral: { ...INDOOR, tint: 0x241448, dark: 0.44, veil: 0.14, fog: 0.14, fogTint: 0xc8b0ff, particle: 'spore' },
};
const OUTDOOR = new Set(['street', 'avenue', 'square', 'wilds', 'forest', 'schoolroof', 'north']);

export function moodFor(mapId, story) {
  // Antes da fenda o cotidiano é claro: o contraste é o ponto.
  if (!story.riftOpened) return { tint: 0xffe9b0, dark: 0, fog: 0, fogTint: 0xffffff, particle: 'mote', fringe: false, veil: 0.05 };
  // as alas (`hospital-2`) e as partes de uma zona (`glass-2`) têm o clima do lugar
  const place = PLACES[mapId] ?? PLACES[mapId.split('-')[0]];
  const base = { ...(OUTDOOR.has(mapId) ? RUIN : INDOOR), veil: OUTDOOR.has(mapId) ? 0.42 : 0.3, ...place };
  return story.night ? { ...base, tint: 0x0a1138, dark: Math.min(0.85, base.dark + 0.12), veil: 0.3 } : base;
}

const LIGHTS = {
  'fire-barrel': { color: 0xff9a4a, radius: 96, flicker: true },
  campfire: { color: 0xff9a4a, radius: 130, flicker: true },
  stove: { color: 0xffb060, radius: 64, flicker: true },
  lamppost: { color: 0xffe2a0, radius: 110, flicker: true },
  lantern: { color: 0xffc860, radius: 90, flicker: true },
  shack: { color: 0xffb860, radius: 90, flicker: false },
  'floor-lamp': { color: 0xffc47a, radius: 130, flicker: false },
  'crystal-cyan': { color: 0x5fe0ff, radius: 80, flicker: false },
  'tower-bell': { color: 0xa9b8ff, radius: 110, flicker: false },
  'bell-arch': { color: 0xb48cff, radius: 130, flicker: false },
  // o que brilha nas masmorras e nas zonas da fenda: também é por onde o jogador se guia
  passage: { color: 0x9a7ae0, radius: 80, flicker: false },
  'memory-knot': { color: 0xff6a7a, radius: 70, flicker: true },
  'lost-echo': { color: 0xd8c8ff, radius: 76, flicker: true },
  'crystal-cluster': { color: 0xb47aff, radius: 70, flicker: false },
  'glass-tree': { color: 0x9ae0ff, radius: 66, flicker: false },
  'cathedral-pillar': { color: 0xe9c870, radius: 60, flicker: true },
  'ash-mound': { color: 0xff8a40, radius: 60, flicker: true },
  'seal-mark': { color: 0xb47aff, radius: 110, flicker: false },
};

// Posições em tiles (centro); a cena converte para pixels.
export function lightsOf(map) {
  return map.objects
    .filter((o) => LIGHTS[o.type])
    .map((o) => ({ x: o.x + (o.w ?? 1) / 2, y: o.y + (o.h ?? 1) - 0.8, ...LIGHTS[o.type] }));
}
