// Mapas que ficam no alto: a torre do relógio e o telhado da escola. Quem passa por uma porta que
// entra neles sobe a escada; quem sai deles desce. Sem Phaser, para poder testar.
export const UPSTAIRS = ['clocktower', 'schoolroof'];

// 'up', 'down' ou null (porta comum).
export function stairsOf(fromMap, door) {
  if (UPSTAIRS.includes(door.targetMap)) return 'up';
  if (UPSTAIRS.includes(fromMap)) return 'down';
  return null;
}
