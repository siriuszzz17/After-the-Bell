import { CORE_LOOK } from '../data/coreLook.js';
import { canvas, INK, noise, SHADOW } from './pixels.js';

const VOID = '#120a1e';
const GLOW = '#b46bff';

function grounds(scene) {
  const speckle = (r, count, colors, seed) => {
    for (let i = 0; i < count; i++) {
      r(Math.floor(noise(seed + i) * 15), Math.floor(noise(seed + i + 91) * 14), 1, 1 + (i % 2), colors[i % colors.length]);
    }
  };
  // trilha de terra batida
  canvas(scene, 'ground-d', 16, 16, (r) => {
    r(0, 0, 16, 16, '#9a7a56');
    speckle(r, 18, ['#876845', '#b08c64', '#7c5e3f'], 5);
  });
  // terra rachada perto da fenda, com veios roxos
  canvas(scene, 'ground-c', 16, 16, (r) => {
    r(0, 0, 16, 16, '#4c4a3e');
    speckle(r, 16, ['#3f3d33', '#5a574a'], 13);
    const crack = Math.floor(noise(2) * 6) + 3;
    for (let i = 0; i < 9; i++) r(crack + (i % 3) - 1 + Math.floor(i / 3), i + 3, 1, 1, '#2a1c3a');
    r(crack + 2, 6, 1, 2, '#7a4ac0');
  });
}

function scenery(scene) {
  // Pedra arredondada, com musgo e luz de cima.
  canvas(scene, 'rock', 16, 16, (r) => {
    r(2, 13, 14, 3, SHADOW);
    for (const [x, y, wd, h, c] of [[3, 7, 10, 7, INK], [4, 5, 8, 2, INK], [5, 4, 6, 1, INK], [2, 9, 12, 4, INK]]) r(x, y, wd, h, c);
    r(4, 8, 9, 5, '#7d7a86');
    r(5, 6, 7, 3, '#8e8b97');
    r(6, 5, 4, 2, '#a3a0ad');
    r(5, 6, 2, 1, '#c3c0cb');
    r(3, 11, 11, 2, '#65626f');
    r(11, 8, 2, 4, '#6c6976');
    r(5, 10, 3, 1, '#58724a');
    r(6, 9, 2, 1, '#6f9058');
    r(10, 11, 2, 1, '#58724a');
  });

  // A fenda vista de perto: um corte escuro no chão, com as bordas acesas.
  canvas(scene, 'fissure', 128, 48, (r) => {
    for (let y = 0; y < 48; y++) {
      const mid = 64 + Math.round((noise(y * 3) - 0.5) * 16);
      const half = Math.round(10 + 48 * Math.sin((y / 47) * Math.PI) * (0.55 + noise(y) * 0.45));
      r(mid - half - 2, y, half * 2 + 4, 1, '#3a1c5c');
      r(mid - half, y, half * 2, 1, VOID);
      if (y % 3 === 0) r(mid - half - 3, y, 2, 1, GLOW);
      if (y % 4 === 1) r(mid + half + 1, y, 2, 1, GLOW);
    }
    for (const [x, y, h] of [[60, 8, 14], [78, 18, 12], [48, 24, 10], [66, 30, 9]]) r(x, y, 1, h, '#8a5fc4');
  });

  // A casa do velho: pedra escura, telhado remendado e uma janela acesa. 80x64.
  canvas(scene, 'house-elder', 80, 64, (r) => {
    r(2, 59, 78, 5, SHADOW);
    r(4, 22, 72, 40, INK);
    r(5, 23, 70, 38, '#6b5f5a');
    for (let y = 26; y < 60; y += 6) r(5, y, 70, 1, '#574d49');
    for (let i = 0; i < 40; i++) r(6 + Math.floor(noise(i + 40) * 66), 24 + Math.floor(noise(i + 60) * 34), 3, 2, i % 2 ? '#7d716b' : '#5a504b');
    // telhado
    for (let i = 0; i < 20; i++) {
      r(1 + i, 2 + i, 78 - i * 2, 1, INK);
      r(2 + i, 3 + i, 76 - i * 2, 1, i % 4 === 0 ? '#5a4a6e' : '#463a58');
    }
    r(1, 21, 78, 3, INK);
    r(2, 21, 76, 1, '#6a5a80');
    r(58, 2, 8, 12, INK);
    r(59, 3, 6, 11, '#5f5260');
    // janela com luz roxa fraca
    r(10, 34, 14, 14, INK);
    r(11, 35, 12, 12, '#5b2a8c');
    r(12, 36, 10, 10, '#8a5fc4');
    r(16, 35, 2, 12, INK);
    r(11, 40, 12, 2, INK);
    // porta (o tile do meio)
    r(31, 40, 18, 22, INK);
    r(32, 41, 16, 21, '#4a2f27');
    r(34, 43, 5, 18, '#5e3d32');
    r(41, 43, 5, 18, '#5e3d32');
    r(43, 52, 2, 2, '#f2c14e');
    // veios roxos subindo pela parede
    for (const [x, y, h] of [[60, 28, 18], [62, 40, 14], [68, 30, 10], [56, 46, 12]]) r(x, y, 1, h, '#8a4fd0');
  });
}

// A pedra de um Eco da fenda: monólito escuro com veios acesos. 16x32.
function echoStone(scene) {
  canvas(scene, 'echo-stone', 16, 32, (r) => {
    r(1, 28, 15, 4, SHADOW);
    r(3, 4, 10, 26, INK);
    r(4, 3, 8, 3, INK);
    r(4, 5, 8, 24, '#3d3548');
    r(4, 5, 3, 24, '#4d4560');
    r(10, 6, 2, 22, '#2a2335');
    r(5, 2, 6, 2, '#4d4560');
    for (const [x, y, h] of [[7, 8, 7], [8, 15, 5], [6, 21, 6], [9, 24, 3]]) r(x, y, 1, h, GLOW);
    r(7, 12, 2, 2, '#e7ccff');
    r(5, 18, 1, 1, '#8a5fc4');
    r(11, 10, 1, 1, '#8a5fc4');
  });
}

// Ícones do HUD: um por classe de núcleo.
function coreIcons(scene) {
  for (const [stage, look] of Object.entries(CORE_LOOK)) {
    canvas(scene, `core-${stage}`, 12, 12, (r) => {
      r(3, 0, 6, 12, look.ring);
      r(0, 3, 12, 6, look.ring);
      r(1, 1, 10, 10, look.ring);
      r(3, 1, 6, 10, look.inner);
      r(1, 3, 10, 6, look.inner);
      r(2, 2, 8, 8, look.inner);
      if (stage === 'quebrado') {
        for (const [x, y, w, h] of [[5, 2, 1, 3], [6, 4, 1, 2], [4, 6, 2, 1], [7, 7, 1, 3], [3, 8, 1, 2]]) r(x, y, w, h, look.mark);
      } else if (stage === 'energizado') {
        for (const [x, y] of [[6, 2], [5, 3], [6, 4], [5, 5], [6, 6], [7, 7]]) r(x, y, 1, 1, look.mark);
      } else if (stage === 'supremo') {
        for (const [x, y] of [[6, 2], [5, 3], [6, 4], [5, 5]]) r(x, y, 1, 1, look.mark);
        for (const [x, y] of [[7, 5], [6, 6], [7, 7], [6, 8]]) r(x, y, 1, 1, '#0d0a12');
      } else {
        r(4, 3, 2, 1, look.mark);
        r(3, 4, 1, 2, look.mark);
      }
    });
  }
}

export function wildsTextures(scene) {
  grounds(scene);
  scenery(scene);
  echoStone(scene);
  coreIcons(scene);
}
