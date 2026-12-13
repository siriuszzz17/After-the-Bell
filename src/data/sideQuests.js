// Missões secundárias que o velho cobra antes de cada refino, do Neutro em diante.
// O refino fica como uma missão constante: caçadas contam as sombras derrubadas (`story.kills`),
// recados contam conversas na praça (`story.seen`). Só dados, sem Phaser.
//
// kind 'hunt': derrubar `count` sombras de `enemy`, somando todas as caçadas desde que a farm abriu.
// kind 'seen': cumprida quando o acontecimento `id` já foi visto.
export const SIDE_QUESTS = {
  'cacada-primeira': { name: 'Provar que aguenta a mata', kind: 'hunt', enemy: 'sombra-fraca', count: 8 },
  'cacada-errantes': { name: 'Caçar Sombras Errantes', kind: 'hunt', enemy: 'sombra-fraca', count: 10 },
  'cacada-densas': { name: 'Caçar Sombras Densas', kind: 'hunt', enemy: 'sombra-densa', count: 4 },
  'recado-orlando': { name: 'O recado do Orlando', kind: 'seen' },
  'cacada-densas-2': { name: 'Limpar a mata das Sombras Densas', kind: 'hunt', enemy: 'sombra-densa', count: 14 },
  'recado-bia': { name: 'O recado da Bia', kind: 'seen' },
  'cacada-ancestral': { name: 'Derrubar a Sombra Ancestral', kind: 'hunt', enemy: 'sombra-ancestral', count: 1 },
  'cacada-errantes-2': { name: 'Esvaziar a trilha das Sombras Errantes', kind: 'hunt', enemy: 'sombra-fraca', count: 30 },
  'recado-helena': { name: 'O recado da Dra. Helena', kind: 'seen' },
};

// O que cada classe de núcleo precisa ter cumprido para pedir o refino seguinte.
export const SIDE_QUESTS_FOR = {
  corrompido: ['cacada-primeira'],
  neutro: ['cacada-errantes', 'cacada-densas', 'recado-orlando'],
  energizado: ['cacada-densas-2', 'recado-bia', 'cacada-ancestral'],
  puro: ['cacada-errantes-2', 'recado-helena'],
};
