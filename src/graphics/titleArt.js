import { boltPath } from '../logic/storm.js';
import { paintBell } from './bellArt.js';
import { HAIR_FRAMES, paintHero, paintHeroBody, rimOf } from './heroTitleArt.js';
import { upload } from './upload.js';

// Tela de título: o close do herói no breu, o brilho, os raios e o sino.
export const BOLTS = 6;
export const BOLT_W = 220;
export const BOLT_H = 330;


function canvas(scene, key, w, h, draw) {
  const texture = scene.textures.createCanvas(key, w, h);
  draw(texture.getContext());
  texture.refresh();
}

function path(ctx, points) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

export function titleTextures(scene) {
  if (scene.textures.exists('title-hero-0')) return;
  canvas(scene, 'title-glow', 256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, 'rgba(205,215,255,0.9)');
    g.addColorStop(0.4, 'rgba(150,130,230,0.35)');
    g.addColorStop(1, 'rgba(90,60,170,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });
  for (let n = 0; n < BOLTS; n++) {
    canvas(scene, `title-bolt-${n}`, BOLT_W, BOLT_H, (ctx) => {
      const paths = boltPath(n + 1, BOLT_W, BOLT_H);
      ctx.lineJoin = 'bevel';
      for (const [width, color] of [[11, 'rgba(150,120,240,0.16)'], [5, 'rgba(180,170,255,0.45)'], [2, '#ffffff']]) {
        ctx.strokeStyle = color;
        paths.forEach((points, i) => {
          ctx.lineWidth = i ? width * 0.5 : width;
          path(ctx, points);
          ctx.stroke();
        });
      }
    });
  }
  // o corpo é pintado uma vez (aberto e de olho fechado); só o cabelo muda de um quadro para o outro
  const [open, shut] = [paintHeroBody(), paintHeroBody(true)];
  for (let f = 0; f < HAIR_FRAMES; f++) {
    upload(scene, `title-hero-${f}`, paintHero(f, false, open));
    upload(scene, `title-hero-shut-${f}`, paintHero(f, true, shut));
  }
  upload(scene, 'title-rim', rimOf(paintHero(0, false, open)));
  upload(scene, 'title-bell', paintBell(128));
}
