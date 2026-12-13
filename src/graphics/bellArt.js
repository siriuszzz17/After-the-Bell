import { chain, crack, ellipse, form, line, MATERIALS as M, poly, studs, surface, tube } from './sculpt.js';

// O sino rachado, a marca do jogo. Desenhado em 128x128 e esculpido no tamanho pedido (logo grande ou ícone).
const VIOLET = 0x9a5cf0;
const LILAC = 0xe7ccff;

export function paintBell(size) {
  const s = surface(size, size, size / 128);
  const big = size > 64;

  // cabeçote de madeira com ferragens, e a alça
  form(s, poly([[14, 8], [26, 3], [102, 3], [114, 8], [112, 19], [16, 19]]), M.fur, { bevel: 6, seed: 3 });
  for (const x of [28, 92]) form(s, poly([[x, 1], [x + 8, 1], [x + 8, 22], [x, 22]]), M.iron, { bevel: 3 });
  for (const x of [52, 76]) form(s, tube([[x, 18], [x, 27], [64, 32]], [4, 4, 4]), M.gold, { bevel: 4, lift: -0.08 });
  form(s, ellipse(64, 25, 8, 8), M.gold, { bevel: 4 });

  // o badalo, por trás da boca
  form(s, tube([[64, 92], [66, 112]], [3, 3]), M.iron, { bevel: 3 });
  form(s, ellipse(66, 116, 9, 10), M.iron, { bevel: 8, seed: 5 });

  // o corpo: ombro redondo, cintura e a boca que se abre
  const profile = [[14, 31], [21, 35], [25, 44], [27, 62], [31, 78], [37, 88], [47, 96], [50, 103]];
  const outline = [...profile.map(([w, y]) => [64 + w, y]), ...[...profile].reverse().map(([w, y]) => [64 - w, y])];
  form(s, poly(outline), M.gold, { bevel: 26, seed: 7 });
  form(s, ellipse(64, 34, 17, 6), M.gold, { bevel: 4, lift: 0.08 });

  // cintas em relevo
  for (const [y, half, thick] of [[46, 26, 3], [80, 33, 3], [98, 49, 4.5]]) {
    form(s, tube([[64 - half, y - 1], [64, y + 3], [64 + half, y - 1]], [thick, thick, thick]), M.gold, { bevel: thick, lift: 0.06, seed: y });
  }
  form(s, ellipse(64, 105, 46, 5), M.iron, { bevel: 4, lift: -0.2, shadow: false });

  if (big) {
    studs(s, [-22, -11, 0, 11, 22].map((dx) => [64 + dx, 89 - (dx * dx) / 160]), M.gold, 2.4);
    // o sinal gravado: arcos de som dos dois lados
    for (const r of [7, 11]) {
      for (const way of [-1, 1]) {
        line(s, [-0.8, -0.3, 0.3, 0.8].map((a) => [64 + way * Math.cos(a) * r - way * 2, 63 + Math.sin(a) * r]), 0x4d2d0c, 1, true);
      }
    }
    form(s, ellipse(61, 63, 3, 3), M.iron, { bevel: 2 });
    line(s, [[43, 52], [85, 52]], 0xffe08a, 1, true);
  }

  // a fenda atravessa o bronze de cima a baixo e arranca um pedaço da boca
  const path = [[71, 29], [64, 44], [74, 55], [66, 69], [78, 80], [72, 92], [80, 108]];
  const notch = poly([[72, 112], [76, 94], [81, 101], [86, 96], [90, 112]]);
  const [x0, y0, x1, y1] = notch.box;
  for (let y = Math.floor(y0 * s.k); y < y1 * s.k; y++) {
    for (let x = Math.floor(x0 * s.k); x < x1 * s.k; x++) if (notch.has((x + 0.5) / s.k, (y + 0.5) / s.k)) s.px[y * s.w + x] = -1;
  }
  const shift = (dx) => path.map(([x, y]) => [x + dx / s.k, y]);
  for (const dx of big ? [-2, -1, 2] : [-1]) line(s, shift(dx), 0x1a0f2e, 1, true);
  line(s, shift(0), VIOLET, 1, true);
  line(s, shift(1), big ? LILAC : VIOLET, 1, true);
  if (big) {
    crack(s, 74, 55, 0.35, 20, VIOLET, 4);
    crack(s, 66, 69, 2.6, 22, VIOLET, 9);
    crack(s, 64, 44, 3.5, 14, VIOLET, 2);
    chain(s, [18, 19], [14, 62], M.iron, 3.6);
    chain(s, [110, 19], [116, 44], M.iron, 3.6);
  }
  return s;
}
