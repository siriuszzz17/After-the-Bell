import { paintGrid } from './pixels.js';
import { drawBust } from './charArt.js';

// Retratos de quem fala nas conversas: busto de 128x160 (desenhado em charArt.js).
// `mood: 'grim'` é o rosto de base de quem é duro; o resto da expressão vem de cada fala.
export const BUSTS = {
  // Protagonista no estilo do Kaneki antes de acordar: franja preta bagunçada, olhos escuros e um sorriso tímido.
  hero: { skin: '#f6d6bf', hair: '#14111a', style: 'shaggy', eye: '#2a2833', brow: '#14111a', shirt: '#f1f0ea', trim: '#2f4a7d', mood: 'gentle' },
  'hero-pure': { skin: '#dcecec', hair: '#dde3de', style: 'straight', eye: '#c4232f', brow: '#93a9aa', shirt: '#45171b', trim: '#93393a', mood: 'grim', pure: true, patch: true },
  zack: { skin: '#f0c09a', hair: '#c9482f', style: 'spiky', eye: '#3a2a22', brow: '#a63a25', shirt: '#33324a', trim: '#f2994a', mood: 'smile' },
  emy: { skin: '#f4cfb0', hair: '#2b2147', style: 'ponytail', eye: '#2a2a3a', brow: '#2b2147', shirt: '#2f8f86', trim: '#f2e3c6', mood: 'soft' },
  mom: { skin: '#f2c8a6', hair: '#7a3b2a', style: 'long', eye: '#5a3a2a', brow: '#6a3224', shirt: '#c65f5f', trim: '#f2e3c6', mood: 'soft', apron: true },
  teacher: { skin: '#efc5a3', hair: '#3b3340', style: 'long', eye: '#3a3040', brow: '#3b3340', shirt: '#4f7d6a', trim: '#e9ecef', mood: 'soft', glasses: true },
  davi: { skin: '#f4cfb0', hair: '#6b4a2f', style: 'shaggy', eye: '#3a2a22', brow: '#5a3a24', shirt: '#e6b94a', trim: '#f2e3c6', mood: 'smile' },
  tomas: { skin: '#e0b894', hair: '#8d8a94', style: 'old', eye: '#3a3040', brow: '#7a7782', shirt: '#6f7480', trim: '#a8adb8', mood: 'soft' },
  helena: { skin: '#e4b894', hair: '#3a2a30', style: 'long', eye: '#3a2a22', brow: '#3a2a30', shirt: '#e9ecef', trim: '#4f7d9a', mood: 'soft', glasses: true },
  orlando: { skin: '#e8b48c', hair: '#4a3328', style: 'spiky', eye: '#3a2a22', brow: '#3a2418', shirt: '#f1f0ea', trim: '#c8504a', mood: 'smile', apron: true },
  bia: { skin: '#f2c8a6', hair: '#8a4a2a', style: 'ponytail', eye: '#3a2a22', brow: '#7a3e22', shirt: '#d98c4a', trim: '#f1f0ea', mood: 'smile' },
  marta: { skin: '#e4b894', hair: '#5a3a2a', style: 'long', eye: '#3a2a22', brow: '#4a2e22', shirt: '#7a9a6a', trim: '#f2e3c6', mood: 'soft' },
  lia: { skin: '#f4cfb0', hair: '#3a2a22', style: 'ponytail', eye: '#2a2a3a', brow: '#3a2a22', shirt: '#e6b94a', trim: '#f2e3c6', mood: 'soft' },
  caio: { skin: '#f4cfb0', hair: '#2f2a22', style: 'shaggy', eye: '#2a2a3a', brow: '#2f2a22', shirt: '#d9684a', trim: '#f1f0ea', mood: 'soft' },
  alvaro: { skin: '#d6ad88', hair: '#9a9aa4', style: 'old', eye: '#3a3040', brow: '#8a8a94', shirt: '#8a4a3a', trim: '#c9a14a', mood: 'grim', beard: true },
  vera: { skin: '#d9a57e', hair: '#4a3a36', style: 'ponytail', eye: '#2a2420', brow: '#3a2a26', shirt: '#2f3a5a', trim: '#c9a14a', mood: 'grim' },
  renan: { skin: '#f0c09a', hair: '#2a2018', style: 'shaggy', eye: '#3a2a22', brow: '#2a2018', shirt: '#5a6a3a', trim: '#e2d9b8', mood: 'smile' },
  claudio: { skin: '#d6ad88', hair: '#5a5560', style: 'old', eye: '#3a3040', brow: '#4a4650', shirt: '#4a4436', trim: '#c9a14a', mood: 'grim', beard: true },
  cida: { skin: '#e0b894', hair: '#b8b4bc', style: 'long', eye: '#4a3a30', brow: '#8a8690', shirt: '#8a5a7a', trim: '#f2e3c6', mood: 'soft', apron: true },
  jonas: { skin: '#b98660', hair: '#1f1a24', style: 'shaggy', eye: '#2a2420', brow: '#1f1a24', shirt: '#4f7d9a', trim: '#f2e3c6', mood: 'soft' },
  alcides: { skin: '#e4b894', hair: '#8d8a94', style: 'old', eye: '#3a3040', brow: '#7a7782', shirt: '#7a6a52', trim: '#e9ecef', mood: 'soft', glasses: true },
  rute: { skin: '#f2c8a6', hair: '#8a3a2a', style: 'long', eye: '#3a2a22', brow: '#6a2a1e', shirt: '#6a4a8a', trim: '#f2e3c6', mood: 'soft' },
  menino: { skin: '#cfc4c4', hair: '#17131d', style: 'shaggy', eye: '#2a2833', brow: '#17131d', shirt: '#f1f0ea', trim: '#2f4a7d', mood: 'soft' },
  // Nobilis: pálido, olhar dourado e calmo, cabelo preto comprido; sorri pouco e só com a boca.
  nobilis: { skin: '#e9dcd8', hair: '#14101c', style: 'long', eye: '#c4a24a', brow: '#14101c', shirt: '#4a1f3d', trim: '#d4a84a', mood: 'grim', mask: true },
  elder: { skin: '#d9b99c', hair: '#c9c5d0', style: 'old', eye: '#4a3a30', brow: '#aaa6b4', shirt: '#6b5a4a', trim: '#a89a85', mood: 'grim', beard: true, veins: true },
};

export function bustTextures(scene) {
  for (const [name, look] of Object.entries(BUSTS)) paintGrid(scene, `bust-${name}`, drawBust(look));
}

// A textura de um rosto, pintada na primeira vez que aparece.
export function bustKey(scene, name, face = 'neutro', { blink = false, talk = false } = {}) {
  const key = face === 'neutro' && !blink && !talk ? `bust-${name}` : `bust-${name}-${face}-${+blink}${+talk}`;
  if (!scene.textures.exists(key)) paintGrid(scene, key, drawBust(BUSTS[name], face, { blink, talk }));
  return key;
}

// Quem fala em cada fala (o nome que aparece na caixa) e o busto dele.
export const BUST_OF = { Você: 'hero', Zack: 'zack', Emy: 'emy', Mãe: 'mom', Professora: 'teacher', '???': 'elder',
  Davi: 'davi', 'Seu Tomás': 'tomas', 'Dra. Helena': 'helena', Orlando: 'orlando', Bia: 'bia',
  Lia: 'lia', Marta: 'marta', Caio: 'caio', 'Seu Álvaro': 'alvaro', Nobilis: 'nobilis',
  Vera: 'vera', Renan: 'renan', 'Cláudio': 'claudio', 'Dona Cida': 'cida', Jonas: 'jonas', 'Professor Alcides': 'alcides', Rute: 'rute', Menino: 'menino',
};
