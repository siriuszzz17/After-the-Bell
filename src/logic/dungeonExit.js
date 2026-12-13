// Sair de uma área funda de uma vez, pelo menu de pausa: sem subir andar por andar (sem Phaser).
import { FALL_BACK } from '../data/dungeons.js';
import { RIFT_GATE } from '../data/wilds.js';

// Para onde se sai; null fora das áreas fundas.
export const dungeonExit = (mapId) => ({
  square: { mapId: 'square', x: 14, y: 7, facing: 'down' },
  wilds: { mapId: 'wilds', x: RIFT_GATE.x, y: RIFT_GATE.y + 1, facing: 'down' },
}[FALL_BACK(mapId)] ?? null);
