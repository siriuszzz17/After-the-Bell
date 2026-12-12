import { noise } from './pixels.js';

// Texturas de atmosfera. Tudo em mistura normal: gradientes translúcidos, sem modos de mistura.
function paint(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, w, h);
  draw(texture.getContext());
  texture.refresh();
}

const radial = (ctx, x, y, inner, outer, stops) => {
  const g = ctx.createRadialGradient(x, y, inner, x, y, outer);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
};

const blade = (ctx, x, base, height, lean, width) => {
  ctx.beginPath();
  ctx.moveTo(x - width, base);
  ctx.quadraticCurveTo(x + lean * 0.3, base - height * 0.6, x + lean, base - height);
  ctx.quadraticCurveTo(x + lean * 0.4 + width, base - height * 0.5, x + width, base);
  ctx.fill();
};

export function moodTextures(scene) {
  // halo branco: a cena pinta com a cor da fonte de luz
  paint(scene, 'halo', 256, 256, (ctx) => {
    ctx.fillStyle = radial(ctx, 128, 128, 0, 128, [[0, 'rgba(255,255,255,0.55)'], [0.25, 'rgba(255,255,255,0.22)'], [0.65, 'rgba(255,255,255,0.06)'], [1, 'rgba(255,255,255,0)']]);
    ctx.fillRect(0, 0, 256, 256);
  });
  // o escuro em volta do herói: maior que a tela, para poder andar com ele
  paint(scene, 'shroud', 1400, 1040, (ctx) => {
    ctx.fillStyle = radial(ctx, 700, 520, 60, 420, [[0, 'rgba(4,3,12,0)'], [0.3, 'rgba(4,3,12,0.3)'], [0.68, 'rgba(4,3,12,0.82)'], [1, 'rgba(4,3,12,1)']]);
    ctx.fillRect(0, 0, 1400, 1040);
  });
  // névoa: manchas suaves que emendam nas laterais
  paint(scene, 'fog', 512, 192, (ctx) => {
    for (let i = 0; i < 38; i++) {
      const [x, y, r] = [noise(i + 1) * 512, 60 + noise(i + 40) * 80, 30 + noise(i + 90) * 46];
      for (const dx of [-512, 0, 512]) {
        ctx.fillStyle = radial(ctx, x + dx, y, 0, r, [[0, 'rgba(255,255,255,0.22)'], [1, 'rgba(255,255,255,0)']]);
        ctx.fillRect(x + dx - r, y - r, r * 2, r * 2);
      }
    }
  });
  // silhuetas em primeiro plano: fios caídos e galhos no alto, mato e vergalhões embaixo
  paint(scene, 'fringe', 640, 480, (ctx) => {
    ctx.fillStyle = '#05030b';
    ctx.strokeStyle = '#05030b';
    for (let i = 0; i < 90; i++) {
      const x = noise(i + 3) * 640;
      const edge = Math.abs(x - 320) / 320;
      blade(ctx, x, 482, 10 + edge * edge * 70 * noise(i + 7), (noise(i + 11) - 0.5) * 34, 2.5 + noise(i + 5) * 3);
    }
    for (const [x0, x1, sag, width] of [[-20, 250, 66, 3], [-20, 180, 108, 1.5], [430, 660, 82, 2.5], [520, 660, 120, 1.5]]) {
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x0, -4);
      ctx.quadraticCurveTo((x0 + x1) / 2, sag, x1, -4);
      ctx.stroke();
    }
  });
  paint(scene, 'ash', 6, 6, (ctx) => {
    ctx.fillStyle = '#c9c4d8';
    ctx.fillRect(1, 2, 4, 2);
    ctx.fillRect(2, 1, 2, 4);
  });
  paint(scene, 'spore', 10, 10, (ctx) => {
    ctx.fillStyle = radial(ctx, 5, 5, 0, 5, [[0, 'rgba(230,255,250,1)'], [0.4, 'rgba(160,240,230,0.7)'], [1, 'rgba(160,240,230,0)']]);
    ctx.fillRect(0, 0, 10, 10);
  });
}
