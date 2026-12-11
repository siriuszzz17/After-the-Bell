// Os vilões entram conforme a história. Cada entrada descreve um deles:
//   { id, map: 'wilds', x, y, when: (story) => boolean,
//     look: { type: 'distorted', frames: [...] },          // como aparece no mapa
//     enemy: { name, kind: 'human', hp, atk, canFlee, frames, scale, energy: [20, 40], intro } }
// `enemyById` (em enemies.js) encontra o inimigo pelo id; a batalha usa o resto.
// Ainda vazio: o vilão principal e os demais serão criados depois.
export const VILLAINS = [];
