import { noise } from './pixels.js';
import { drawSprite } from './charArt.js';

// Tela de título: céu rachado pela fenda, a cidade em ruínas em três planos, a torre do sino e o herói desperto de costas.
export function titleTextures(scene) {
  if (scene.textures.exists('title-bg')) return;
  const texture = scene.textures.createCanvas('title-bg', 640, 480);
  const ctx = texture.getContext();
  const gradient = (stops, x0, y0, x1, y1) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    return g;
  };
  const fill = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const shape = (color, points) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };
  fill(gradient([[0, '#06040f'], [0.45, '#181439'], [0.75, '#2b3a66'], [1, '#4d6f8c']], 0, 0, 0, 400), 0, 0, 640, 480);
  for (let i = 0; i < 130; i++) fill(`rgba(220,230,255,${0.15 + noise(i + 5) * 0.5})`, Math.floor(noise(i + 1) * 640), Math.floor(noise(i + 2) * 240), 1, 1);

  // a fenda: halo, rasgo e ramos
  const spine = [[548, -10], [520, 40], [536, 66], [486, 112], [502, 134], [452, 190], [462, 208], [430, 262]];
  for (const [width, color] of [[70, 'rgba(130,70,210,0.10)'], [34, 'rgba(150,90,230,0.18)'], [14, 'rgba(190,140,255,0.5)'], [6, '#d9c2ff'], [2, '#ffffff']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'bevel';
    for (const path of [spine, [spine[3], [446, 104], [424, 128], [392, 122]], [spine[5], [492, 214], [500, 246]], [spine[1], [578, 70], [598, 108]]]) {
      ctx.lineWidth = path === spine ? width : width * 0.45;
      ctx.beginPath();
      path.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.stroke();
    }
  }

  // prédios quebrados: quanto mais perto, mais escuro
  const city = (base, color, seed, minH, maxH, window) => {
    for (let x = -20, i = 0; x < 660; i++) {
      const w = 26 + noise(seed + i) * 52;
      const h = minH + noise(seed + i * 3 + 1) * (maxH - minH);
      const top = base - h;
      shape(color, [[x, base], [x, top + noise(seed + i + 9) * 18], [x + w * 0.3, top], [x + w * 0.45, top + 14], [x + w * 0.7, top + 4], [x + w, top + 20 * noise(seed + i + 4)], [x + w, base]]);
      if (window) for (let k = 0; k < 7; k++) if (noise(seed + i * 11 + k) > 0.8) fill(window, x + 6 + (k % 3) * (w / 4), top + 26 + Math.floor(k / 3) * 18, 3, 5);
      x += w + 2;
    }
    fill(color, 0, base - 2, 640, 480 - base + 2);
  };
  city(344, '#27365c', 3, 36, 110);
  city(376, '#1a2244', 40, 30, 96, 'rgba(255,196,110,0.55)');

  // torre do sino
  shape('#0f1230', [[92, 420], [98, 214], [88, 214], [112, 172], [116, 150], [120, 172], [144, 214], [134, 214], [140, 420]]);
  shape('#2b3a66', [[104, 262], [104, 238], [110, 230], [122, 230], [128, 238], [128, 262]]);
  shape('#f2c14e', [[111, 252], [113, 243], [119, 243], [121, 252]]);
  city(420, '#0f1028', 77, 18, 58);

  // o monte em primeiro plano, mato e o herói
  shape('#05040c', [[0, 480], [0, 428], [70, 418], [150, 440], [260, 446], [380, 436], [458, 398], [520, 384], [590, 398], [640, 390], [640, 480]]);
  ctx.strokeStyle = '#05040c';
  for (let i = 0; i < 240; i++) {
    const x = noise(i + 20) * 640;
    const base = x > 440 ? 402 : 446;
    ctx.lineWidth = 1 + noise(i) * 2;
    ctx.beginPath();
    ctx.moveTo(x, base + 8);
    ctx.quadraticCurveTo(x + 2, base - 4, x + (noise(i + 33) - 0.5) * 18, base - 6 - noise(i + 8) * 14);
    ctx.stroke();
  }
  const hero = drawSprite({ hair: '#ecebf4', pure: true, shaggy: true, coat: true, shirt: '#14101f', trim: '#8a1f2c', pants: '#0c0913', shoes: '#05040c' }, 'up', 0);
  hero.cells.forEach((color, i) => {
    if (color) fill(color, 500 + (i % 32) * 2, 300 + Math.floor(i / 32) * 2, 2, 2);
  });
  texture.refresh();
}
