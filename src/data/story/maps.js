// Dois lugares novos: o quarteirão dos Vigias e a Vila do Sino, do outro lado da fenda.
import { createMap } from '../../logic/map.js';

const room = (w, h) => ['#'.repeat(w), '#'.repeat(w), ...Array(h - 3).fill(`#${'.'.repeat(w - 2)}#`), '#'.repeat(w)];
// ninguém dorme deitado: cada um numa cadeira, com o sininho na mão
const rows = (list) => list.map(([x, y]) => ({ type: x < 10 ? 'chair-right' : 'chair-left', x, y, interact: 'vigiaSleeper' }));

export const quarter = createMap({
  floor: 'hall',
  wall: 'wallpaper-green',
  rows: room(20, 14),
  objects: [
    { type: 'window', x: 4, y: 1, w: 2, solid: false },
    { type: 'window', x: 13, y: 1, w: 2, solid: false },
    ...rows([[2, 4], [6, 4], [12, 4], [16, 4], [2, 8], [16, 8]]),
  ],
  doors: [{ x: 9, y: 13, targetMap: 'square', targetX: 14, targetY: 7, facingDirection: 'down' }],
});

export const vila = createMap({
  floor: 'hall',
  wall: 'wallpaper-blue',
  rows: room(20, 15),
  objects: [
    { type: 'window', x: 4, y: 1, w: 2, solid: false },
    { type: 'desk', x: 3, y: 4, w: 2, interact: 'vilaDesk' },
    { type: 'tower-bell', x: 9, y: 2, w: 2, h: 2, interact: 'vilaBell' },
    { type: 'sofa', x: 13, y: 5, w: 3, interact: 'vilaHouse' },
    { type: 'table', x: 4, y: 9, w: 3, h: 2, interact: 'vilaHouse' },
  ],
  doors: [{ x: 9, y: 14, targetMap: 'square', targetX: 14, targetY: 7, facingDirection: 'down' }],
});

export const STORY_MAPS = { quarter, vila };
const narra = (text) => () => ({ lines: [{ text }] });
export const STORY_INTERACTIONS = {
  vigiaSleeper: narra('Alguém dorme sentado, com um sininho na mão. A mão treme, mas não cai.'),
  vilaDesk: narra('Um diário de classe. Todos os nomes riscados, menos um.'),
  vilaBell: narra('Um sino de sombra. O bronze de verdade está no fundo da Maré.'),
  vilaHouse: narra('A mesa posta. O café ainda solta fumaça, sem cheiro.'),
};
