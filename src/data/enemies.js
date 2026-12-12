import { CORE_STAGES } from '../systems/CoreSystem.js';
import { VILLAINS } from './villains.js';

// Todo inimigo rende de 20 a 40 de energia (antes da eficiência do núcleo).
// frames: as duas imagens da animação; scale: tamanho na tela de batalha.
const frames = (name) => [`${name}-0`, `${name}-1`];

export const ENEMIES = {
  'sombra-fraca': {
    name: 'Sombra Errante', kind: 'shadow', hp: 30, atk: 6, canFlee: true,
    frames: frames('foe-errante'), scale: 2.2, energy: [20, 40],
  },
  'sombra-densa': {
    name: 'Sombra Densa', kind: 'shadow', hp: 60, atk: 11, canFlee: true,
    frames: frames('foe-densa'), scale: 2, energy: [20, 40],
  },
  // A terceira lição do velho: uma sombra amarrada que quase não machuca. Não rende energia.
  'sombra-treino': {
    name: 'Sombra Amarrada', kind: 'shadow', hp: 90, atk: 3, canFlee: false,
    frames: frames('foe-errante'), scale: 2.2, energy: [0, 0], intro: null,
  },
  // Missão secundária difícil: guarda o Selo Cinza e nunca volta depois de cair.
  'sombra-ancestral': {
    name: 'Sombra Ancestral', kind: 'shadow', hp: 140, atk: 18, canFlee: false,
    frames: frames('foe-ancestral'), scale: 1.8, energy: [20, 40], drops: [{ item: 'selo-cinza', chance: 1 }],
  },
};

// Da Floresta em diante: inimigos que pedem outra tática, não só mais vida.
// Carapaça: a Onda rende metade, só o poder de afinidade a atravessa. Carga: um turno junta Ícor, o golpe seguinte vale mais que o dobro.
ENEMIES['sombra-carapaca'] = {
  name: 'Sombra Carapaça', kind: 'shadow', hp: 80, atk: 10, canFlee: true, traits: ['carapaca'],
  frames: frames('foe-ancestral'), scale: 1.45, energy: [20, 40],
};
ENEMIES['sombra-espreitadora'] = {
  name: 'Sombra Espreitadora', kind: 'shadow', hp: 55, atk: 8, canFlee: true, traits: ['carga'],
  frames: frames('foe-densa'), scale: 1.85, energy: [20, 40],
};
// Guarda a clareira antes do acampamento: carapaça e carga juntas. Cai uma vez, deixa o Selo Cinza.
ENEMIES['sentinela-da-mata'] = {
  name: 'Sentinela da Mata', kind: 'shadow', hp: 150, atk: 13, canFlee: false, traits: ['carapaca', 'carga'],
  frames: frames('foe-ancestral'), scale: 1.8, energy: [20, 40], drops: [{ item: 'selo-cinza', chance: 1 }],
};

// Nobilis no Salão do Sino: duas fases (a máscara racha entre elas). Não rende Ícor e não dá para fugir.
ENEMIES['nobilis-1'] = {
  name: 'Nobilis', kind: 'villain', hp: 220, atk: 14, canFlee: false, traits: ['carga'],
  frames: frames('foe-nobilis'), scale: 1.5, energy: [0, 0],
};
ENEMIES['nobilis-2'] = {
  name: 'Nobilis', kind: 'villain', hp: 240, atk: 16, canFlee: false, traits: ['carapaca', 'carga'],
  frames: frames('foe-nobilis-cracked'), scale: 1.5, energy: [0, 0],
};

// A sombra que vive dentro do protagonista, no refino: cresce a cada classe.
export function innerShadow(stage) {
  const level = CORE_STAGES.indexOf(stage);
  return {
    name: 'Sombra Interior', kind: 'inner', hp: 70 + level * 50, atk: 8 + level * 5, canFlee: false,
    frames: frames('foe-interior'), scale: 2.2,
  };
}

// Inimigo pelo id: os da lista fixa e os vilões que entram com a história.
export const enemyById = (id) => ENEMIES[id] ?? VILLAINS.find((v) => v.id === id)?.enemy ?? null;
