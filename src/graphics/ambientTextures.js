import { canvas, noise } from './pixels.js';

// Pano de fundo atrás das salas pequenas: índigo com um losango discreto e vinheta.
function backdrop(scene) {
  if (scene.textures.exists('backdrop')) return;
  const texture = scene.textures.createCanvas('backdrop', 640, 480);
  const ctx = texture.getContext();
  const fill = ctx.createLinearGradient(0, 0, 0, 480);
  fill.addColorStop(0, '#201633');
  fill.addColorStop(1, '#120a1e');
  ctx.fillStyle = fill;
  ctx.fillRect(0, 0, 640, 480);
  ctx.strokeStyle = 'rgba(120, 96, 160, 0.10)';
  ctx.lineWidth = 2;
  for (let x = -480; x < 640; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 480);
    ctx.lineTo(x + 480, 0);
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 480, 480);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(320, 240, 120, 320, 240, 420);
  glow.addColorStop(0, 'rgba(60, 40, 90, 0.35)');
  glow.addColorStop(1, 'rgba(8, 4, 16, 0.55)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 640, 480);
  texture.refresh();
}

// Vinheta suave para o dia lá fora: só escurece um pouco as bordas.
function softVignette(scene) {
  if (scene.textures.exists('vignette-soft')) return;
  const texture = scene.textures.createCanvas('vignette-soft', 640, 480);
  const ctx = texture.getContext();
  const fade = ctx.createRadialGradient(320, 240, 220, 320, 240, 430);
  fade.addColorStop(0, 'rgba(30, 20, 40, 0)');
  fade.addColorStop(1, 'rgba(30, 20, 40, 0.32)');
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, 640, 480);
  texture.refresh();
}

// Detalhes de chão, espalhados pelo mapa para a grama não parecer um carpete.
function groundDetails(scene) {
  canvas(scene, 'tuft-a', 8, 7, (r) => {
    r(1, 6, 6, 1, 'rgba(30,50,30,0.25)');
    for (const [x, h] of [[1, 3], [3, 5], [5, 4]]) {
      r(x, 6 - h, 1, h, '#3f7d3a');
      r(x + 1, 6 - h + 1, 1, h - 1, '#6fae52');
    }
  });
  canvas(scene, 'tuft-b', 8, 6, (r) => {
    r(1, 5, 6, 1, 'rgba(30,50,30,0.25)');
    for (const [x, h] of [[2, 4], [4, 3]]) {
      r(x, 5 - h, 1, h, '#3f7d3a');
      r(x + 1, 5 - h + 1, 1, h - 1, '#86bf62');
    }
  });
  canvas(scene, 'clover', 8, 8, (r) => {
    r(2, 5, 4, 2, '#3f7d3a');
    r(3, 4, 2, 1, '#6fae52');
    r(3, 3, 2, 2, '#f2f0e6');
    r(3, 3, 1, 1, '#f2c14e');
  });
  canvas(scene, 'pebble', 8, 5, (r) => {
    r(1, 3, 6, 1, 'rgba(30,18,24,0.25)');
    r(2, 1, 3, 2, '#8d8a94');
    r(2, 1, 3, 1, '#b3b0bb');
    r(5, 2, 2, 2, '#76737e');
  });
  canvas(scene, 'dry-tuft', 8, 6, (r) => {
    for (const [x, h] of [[1, 3], [3, 4], [5, 3]]) r(x, 5 - h, 1, h, '#7a6a4a');
    r(2, 3, 1, 1, '#9a875c');
  });
}

export function ambientTextures(scene) {
  backdrop(scene);
  softVignette(scene);
  groundDetails(scene);
}

// Sorteia, sem sair do lugar, onde cada detalhe cai. Devolve [{ x, y, key }] em pixels.
export function scatterGround(map, tileSize, covered, { density = 0.12, dry = false } = {}) {
  const found = [];
  map.rows.forEach((row, y) => {
    [...row].forEach((tile, x) => {
      if (tile !== 'g' && !(dry && tile === 'c')) return;
      const roll = noise(x * 17 + y * 31 + 3);
      if (roll > density || covered(x, y)) return;
      const pick = noise(x * 5 + y * 11);
      const keys = tile === 'c' ? ['dry-tuft', 'pebble'] : ['tuft-a', 'tuft-b', 'tuft-a', 'clover', 'pebble'];
      found.push({
        x: x * tileSize + 4 + Math.floor(noise(x + y * 3) * 16),
        y: y * tileSize + 8 + Math.floor(noise(x * 2 + y) * 16),
        key: keys[Math.floor(pick * keys.length)],
      });
    });
  });
  return found;
}
