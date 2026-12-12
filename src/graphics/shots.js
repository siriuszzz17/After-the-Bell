// O roteiro das cutscenes de Ícor: cada plano tem duração, legenda e como se pinta. Sem Phaser.
import { dissolve, easeInOut, easeOut, faceShot, handsShot } from './cinemaArt.js';
import { SWORD_NAMES, swordShot } from './elementArt.js';

export const FADE = 0.4;

export const shotAt = (shots, time) => {
  let start = 0;
  for (let index = 0; index < shots.length - 1; index++) {
    if (time < start + shots[index].seconds) return { index, local: time - start, start };
    start += shots[index].seconds;
  }
  return { index: shots.length - 1, local: time - start, start };
};

// Pinta o instante `time`, dissolvendo do plano anterior no começo de cada um.
export function paintShots(frame, spare, shots, time) {
  const { index, local } = shotAt(shots, time);
  shots[index].paint(frame, local);
  if (index > 0 && local < FADE) {
    const before = shots[index - 1];
    before.paint(spare, before.seconds + local);
    dissolve(frame, spare, local / FADE);
  }
  return index;
}

// Antes do minigame: o rosto, depois as mãos subindo com o Ícor escapando.
export const ballIntro = ({ look, affinity, sleeve, calm }) => [
  {
    seconds: 2.4,
    caption: 'O Ícor acorda no peito. Ele precisa caber entre as mãos.',
    paint: (f, t) => faceShot(f, { t, look, face: 'serio', affinity, light: 0.15 + easeOut(t / 2.4) * 0.45, zoom: easeInOut(t / 2.8), calm }),
  },
  {
    seconds: 3,
    caption: 'Mas ele não fica. Escapa pelos vãos dos dedos.',
    paint: (f, t) => handsShot(f, { t: t + 2.4, progress: 0.06, leak: easeOut((t - 0.9) / 0.8), rise: t / 1.4, affinity, sleeve, calm }),
  },
];

// Depois: a esfera fechada, e o rosto de quem conseguiu.
export const ballOutro = ({ look, affinity, sleeve, calm }) => [
  {
    seconds: 2.2,
    caption: 'Os vãos se fecham. A esfera fica.',
    paint: (f, t) => handsShot(f, { t, progress: 1, leak: 0, affinity, sleeve, calm }),
  },
  {
    seconds: 1.8,
    caption: '',
    paint: (f, t) => faceShot(f, { t, look, face: 'sorriso', affinity, light: 0.75, zoom: easeOut(t / 1.8) * 0.6, calm }),
  },
];

const CREEP_LINES = {
  sombras: 'As sombras sobem pela mão como tinta na água.',
  luz: 'A luz corre pelas veias dos dedos.',
  chamas: 'A brasa sobe pela pele, e não queima.',
  gelo: 'O gelo toma os dedos, um por um.',
  relampago: 'Os estalos pulam para o pulso.',
  vento: 'O vento se enrola nos dedos.',
};

// A forja da espada. O último plano fica parado até o jogador seguir.
export const forgeShots = ({ look, affinity, sleeve, calm }) => {
  const sword = (f, t, grow, creep) => swordShot(f, { t, affinity, grow, creep, sleeve, calm });
  return [
    {
      seconds: 2.8,
      caption: 'Agora não é uma esfera. É uma coisa para segurar.',
      paint: (f, t) => faceShot(f, { t, look, face: 'serio', affinity, light: 0.2 + easeOut(t / 2.8) * 0.55, zoom: easeInOut(t / 3.2), calm }),
    },
    {
      seconds: 2.6,
      caption: 'A esfera se estica.',
      sound: 'charge',
      paint: (f, t) => handsShot(f, { t, progress: 1, leak: 0, stretch: (t - 0.6) / 1.7, affinity, sleeve, calm }),
    },
    {
      seconds: 3,
      caption: 'O cabo nasce dentro do punho. A lâmina vem atrás.',
      sound: 'forge',
      focus: true,
      paint: (f, t) => sword(f, t, easeInOut((t - 0.5) / 2.2), 0),
    },
    {
      seconds: 3.4,
      caption: CREEP_LINES[affinity],
      focus: true,
      paint: (f, t) => sword(f, t + 3, 1, easeInOut(t / 3.2) * 0.62),
    },
    {
      seconds: 2.4,
      caption: 'Ela obedece.',
      paint: (f, t) => faceShot(f, { t, look, face: t < 1.1 ? 'susto' : 'sorriso', affinity, light: 0.85, zoom: 0.4 + easeOut(t / 2.4) * 0.6, calm }),
    },
    {
      seconds: Infinity,
      caption: '',
      title: SWORD_NAMES[affinity],
      sound: 'channelDone',
      paint: (f, t) => sword(f, t + 6, 1, 0.62),
    },
  ];
};
