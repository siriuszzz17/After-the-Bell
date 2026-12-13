// O que prende as peças dos chefes (dados puros): pescoços, cinturas, tendões e raízes. Sem isto, cabeça e membro
// parecem boiar. As medidas são as do chefe (a mesma conta de `at` em bossArt.js), então se desenha direto nelas.
import { crack, crystals, ellipse, form, line, MATERIALS as M, poly, studs, tube, tufts } from './sculpt.js';

// uma peça de junção: caixa [x0, y0, x1, y1] e o desenho, que recebe `p(x, y)` para converter as medidas
function join(id, z, [x0, y0, x1, y1], follow, paint) {
  return {
    id, z, follow, w: x1 - x0, h: y1 - y0, at: [x0, y0], pivot: [0, 0],
    paint: (s) => paint(s, (x, y) => [x - x0, y - y0]),
  };
}

// músculo: um feixe com fibras correndo ao longo
function sinew(s, pts, radii, mat, fiber, seed = 1) {
  form(s, tube(pts, radii), mat, { bevel: radii[0] * 0.8, seed });
  for (const off of [-0.45, 0, 0.45]) line(s, pts.map(([x, y], i) => [x, y + off * radii[Math.min(i, radii.length - 1)]]), fiber, 1, true);
}

export const JOINS = {
  enfermeira: [
    join('cintura', 1.5, [-22, 2, 66, 48], 'pernas-frente', (s, p) => {
      sinew(s, [p(-4, 26), p(20, 28), p(48, 20)], [15, 11, 14], M.chitin, M.chitin.ramp[4], 3);
      for (const x of [8, 20, 32]) form(s, tube([p(x, 15), p(x + 3, 28), p(x, 40)], [2.2, 2.2]), M.pale, { bevel: 2, lift: -0.2 });
      tufts(s, [p(6, 38), p(24, 39), p(40, 32)], Math.PI / 2, 8, M.chitin, 4, 1.5);
    }),
  ],
  condutor: [
    join('pescoco', 3.5, [-104, -84, 20, 30], 'corpo', (s, p) => {
      sinew(s, [p(-68, -40), p(-48, -36), p(-30, -34)], [25, 27, 24], M.fur, M.fur.ramp[1], 7);
      tufts(s, [p(-66, -60), p(-50, -64), p(-34, -64), p(-18, -60)], -1.3, 17, M.fur, 8, 4);
      tufts(s, [p(-62, -18), p(-46, -6), p(-28, 0)], 1.9, 16, M.fur, 9, 3.5);
      for (const [x, y] of [[-48, -30], [-36, -18]]) crack(s, ...p(x, y), 0.3, 22, M.red.ramp[3], x);
    }),
    join('queixada', 4.8, [-92, -36, -44, 16], 'cabeca', (s, p) => {
      sinew(s, [p(-60, -22), p(-66, -12), p(-74, -1)], [11, 9, 8], M.flesh, M.flesh.ramp[5], 4);
      studs(s, [p(-73, -1)], M.bone, 3.4);
    }),
  ],
  afogada: [
    join('membrana', 2.6, [0, -4, 52, 48], 'peixe', (s, p) => {
      form(s, poly([p(10, 10), p(34, 2), p(46, 24), p(40, 36), p(18, 42), p(26, 26)]), M.scale, { bevel: 7, seed: 5, lift: -0.12 });
      for (const y of [12, 22, 32]) sinew(s, [p(12, y), p(28, y + 2), p(42, y - 1)], [2.6, 2.6, 2], M.flesh, M.flesh.ramp[4], y);
    }),
    join('talo', 3.5, [-32, -84, 36, -22], 'moca', (s, p) => {
      sinew(s, [p(1, -34), p(0, -50), p(3, -72)], [8, 7, 5], M.pale, M.flesh.ramp[2], 9);
      for (const side of [-1, 1]) {
        form(s, tube([p(2 + side * 6, -56), p(2 + side * 16, -40), p(2 + side * 28, -34)], [4, 1]), M.scale, { bevel: 3 });
        form(s, tube([p(2 + side * 3, -64), p(2 + side * 12, -48), p(2 + side * 18, -30)], [2.4, 0.6]), M.pale, { bevel: 2, lift: -0.25 });
      }
    }),
  ],
  zack: [
    join('pescoco', 3, [-60, -112, 36, -22], 'tronco', (s, p) => {
      sinew(s, [p(-34, -78), p(-18, -69), p(-6, -60)], [14, 17, 18], M.fur, M.fur.ramp[1], 3);
      tufts(s, [p(-28, -92), p(-14, -86), p(0, -76), p(12, -66)], -0.9, 19, M.redfur, 4, 4.5);
      tufts(s, [p(-32, -66), p(-20, -54), p(-8, -44)], 2.2, 11, M.fur, 5, 3);
      crack(s, ...p(-28, -72), 0.7, 30, M.corrupt.ramp[4], 6);
    }),
  ],
  sineiro: [
    join('gorjal', 3.5, [-52, -96, 44, -44], 'torso', (s, p) => {
      for (let i = 0; i < 3; i++) form(s, poly([p(-40 + i * 4, -82 + i * 10), p(26 - i * 4, -84 + i * 10), p(20 - i * 4, -72 + i * 10), p(-34 + i * 4, -70 + i * 10)]), M.iron, { bevel: 5, seed: i });
      studs(s, [p(-30, -76), p(16, -78), p(-22, -56), p(10, -57)], M.gold, 2.4);
    }),
  ],
  nobilis1: [
    join('pescoco', 2.5, [-24, -80, 24, -24], 'casaco', (s, p) => {
      sinew(s, [p(-1, -70), p(0, -52), p(0, -34)], [9, 10, 15], M.black, M.black.ramp[4], 5);
      for (let i = 0; i < 3; i++) form(s, tube([p(-10 - i, -54 + i * 7), p(0, -50 + i * 7), p(10 + i, -54 + i * 7)], [2, 2]), M.gold, { bevel: 2 });
    }),
    join('manga', 1.7, [2, -54, 96, 22], 'casaco', (s, p) => {
      sinew(s, [p(16, -34), p(62, -40), p(74, -18), p(80, 10)], [12, 9, 8, 6], M.wine, M.wine.ramp[4], 8);
      form(s, tube([p(78, 4), p(81, 12)], [7, 7]), M.gold, { bevel: 4 });
    }),
  ],
  nobilis2: [
    join('tendoes', 2.6, [-66, -86, 66, -34], 'torso', (s, p) => {
      for (const side of [-1, 1]) {
        sinew(s, [p(side * 6, -70), p(side * 22, -58), p(side * 52, -52)], [5, 3.5, 6], M.corrupt, M.corrupt.ramp[5], side + 3);
        line(s, [p(side * 4, -78), p(side * 34, -44)], M.bone.ramp[2], 2);
      }
    }),
  ],
  reflexo: [
    join('raiz', 0.5, [-66, -128, 94, 24], 'asas', (s, p) => {
      // galhos de cristal que seguram cada lâmina ao mesmo tronco
      for (const [tx, ty] of [[52, 6], [92, 28], [99, 68], [82, 112], [20, 2]]) {
        for (const side of [-1, 1]) {
          const [x, y] = [14 + side * tx, -140 + ty];
          sinew(s, [p(14 + side * 10, -42), p(14 + (x - 14) * 0.5, -44 + (y + 44) * 0.45), p(14 + (x - 14) * 0.7, -44 + (y + 44) * 0.68)], [9, 5, 1.5], M.corrupt, M.corrupt.ramp[5], tx);
        }
      }
      form(s, ellipse(...p(14, -44), 30, 36), M.corrupt, { bevel: 18, seed: 4, lift: -0.08 });
      crystals(s, ...p(14, -66), -Math.PI / 2, 5, 26, M.corrupt, 8);
    }),
    join('quadril', 2.5, [-28, -12, 40, 26], 'torso', (s, p) => {
      form(s, poly([p(-14, -6), p(26, -6), p(34, 16), p(12, 10), p(2, 20), p(-22, 14)]), M.black, { bevel: 9, seed: 6, lift: 0.14 });
      form(s, tube([p(-14, -2), p(26, -4)], [3, 3]), M.iron, { bevel: 3 });
      studs(s, [p(6, -3)], M.gold, 3);
    }),
  ],
};

// quem acompanha quem, para o balanço não abrir fresta
export const FOLLOW = {
  enfermeira: { cabeca: 'torso', braco: 'torso' },
  condutor: { mandibula: 'cabeca' },
  afogada: { isca: 'peixe', mandibula: 'peixe', barbatana: 'peixe', moca: 'peixe' },
  zack: { cabeca: 'tronco' },
  sineiro: { cabeca: 'torso', ombro: 'torso' },
  nobilis1: { cabeca: 'casaco', 'bracos-tras': 'casaco', bengala: 'casaco' },
  nobilis2: { cranio: 'torso', 'braco-frente': 'torso', 'braco-tras': 'torso' },
  reflexo: { cabeca: 'torso', lamina: 'torso', asas: 'torso' },
};
