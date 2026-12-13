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

// Os guardiões das masmorras e das zonas da fenda: lutam na arena, caem uma vez e pagam Ícor (logic/icor.js).
const narra = (text) => ({ text });
const guardian = (id, name, hp, atk, intro, extra = {}) => {
  ENEMIES[`guardiao-${id}`] = { name, kind: 'shadow', hp, atk, canFlee: false, retry: true, traits: ['carga'], frames: frames('foe-ancestral'), scale: 1.8, energy: [20, 40], intro, ...extra };
};
// sombras das cenas da história (data/story)
for (const [id, name, hp, atk, intro] of [
  ['sombra-alcides', 'Sombra entre as Macas', 70, 9, 'Ela anda devagar entre os colchões, como quem passa conferindo a turma.'],
  ['sombra-portao', 'O que os Sinos Chamaram', 110, 12, 'Os sininhos lá fora param um por um. Alguma coisa vem atender.'],
]) ENEMIES[id] = { name, kind: 'shadow', hp, atk, canFlee: false, retry: true, traits: [], frames: frames('foe-ancestral'), scale: 1.5, energy: [20, 40], intro: [narra(intro)] };

guardian('hospital', 'O Maqueiro', 100, 12, [narra('Uma maca vem rolando pelo corredor sozinha. Em cima dela, alguma coisa se senta.'), narra('Tem braços de quem carregou gente a vida inteira. Agora carrega só a sombra.')]);
guardian('metro', 'O Bilheteiro', 110, 12, [narra('A catraca gira. Atrás do vidro da bilheteria, uma carapaça se mexe e bate três vezes no balcão.'), narra('"Passagem", ela pede, com a voz de todos que passaram por aqui.')], { traits: ['carapaca'] });
guardian('dam', 'O Comporteiro', 120, 13, [narra('A comporta range. Quem a guarda é feito de ferrugem e de água parada.'), narra('Ele não quer que nada passe. Nem a água, nem você.')]);
guardian('drowned', 'O Vizinho de Ninguém', 130, 13, [narra('Alguém abre a porta de uma casa e acena para você, como quem reconhece um velho conhecido.'), narra('Não tem rosto. Tem a sua voz, chamando você para entrar.')]);
guardian('glass', 'O Jardineiro de Vidro', 110, 12, [narra('Uma das árvores se levanta. As raízes são dedos, e os galhos ainda tilintam.'), narra('Ela poda tudo que cresce errado. Hoje, você cresceu errado.')]);
guardian('ruins', 'O Guardião do Badalo', 160, 15, [narra('No fim da torre caída, uma sombra antiga abraça um badalo de bronze do tamanho de uma criança.'), narra('Ela não ataca para matar. Ataca para não soltar.')], { drops: [{ item: 'badalo', chance: 1 }] });
guardian('ash', 'A Mãe das Cinzas', 190, 16, [narra('A cinza sobe e toma forma de mulher, com os braços cheios de coisas queimadas.'), narra('"Essas são minhas", ela diz. "Tudo que esqueceram é meu."')]);
guardian('cathedral', 'O Primeiro Sineiro', 260, 18, [narra('Diante do molde, um homem de bronze rachado ergue um martelo de fundição.'), narra('Tocou até as mãos sangrarem. Depois tocou mais. Depois virou isto.'), narra('Ele não sabe que acabou. Ninguém contou.')], { traits: ['carapaca', 'carga'], drops: [{ item: 'coracao-supremo', chance: 1 }] });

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
