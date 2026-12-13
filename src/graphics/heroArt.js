// O herói da arena em partes (dados puros, motor de sculpt.js), em pixels de tela. Cada parte olha para a direita,
// gira em torno de `pivot` e, nos membros, aponta para baixo. A rig pinta no dobro e reduz, para girar sem serrilhar.
import { crack, crystals, dot, ellipse, form, hash, line, MATERIALS as M, poly, studs, tube, tufts } from './sculpt.js';

const part = (w, h, pivot, paint) => ({ w, h, pivot, paint });
const PI = Math.PI;

// a pele fria da tela de título
const PALE_SKIN = { ramp: [0x46595c, 0x6c8283, 0x93a9aa, 0xcbdedf, 0xdcecec, 0xeef8f6], rim: 0xeef8f6, tex: () => 0 };

const SEAMLESS = { outline: false, shadow: false };

function looks(pure) {
  return {
    coat: pure ? M.wine : M.navy, coatLift: pure ? -0.14 : 0.3, skin: pure ? PALE_SKIN : M.skin, shirt: pure ? M.red : M.white, pants: pure ? M.black : M.iron,
    shoe: pure ? M.iron : M.darkfur, hair: pure ? M.whitefur : M.black, hairLift: pure ? 0.08 : 0.22, trim: pure ? M.red : M.gold,
  };
}

export function heroParts(pure = false) {
  const c = looks(pure);
  const thigh = (lift) => part(12, 17, [6, 3], (s) => {
    form(s, tube([[6, 3], [6, 14]], [4.2, 3.2]), c.pants, { bevel: 4, lift: 0.04 + lift, seed: 2, ...SEAMLESS });
  });
  const shin = (lift) => part(16, 18, [6, 3], (s) => {
    form(s, tube([[6, 3], [6, 12]], [3.2, 2.6]), c.pants, { bevel: 3, lift: 0.04 + lift, seed: 3, ...SEAMLESS });
    form(s, poly([[2.6, 10], [9, 10], [10, 13], [15, 14.5], [15, 17], [2.6, 17]]), c.shoe, { bevel: 3, lift: 0.12 + lift, ...SEAMLESS });
    line(s, [[3, 16.5], [14.5, 16.5]], 0xd8d4ee, 1, true);
  });
  const upper = (lift) => part(11, 15, [5.5, 3], (s) => {
    form(s, tube([[5.5, 3.5], [5.5, 12]], [4, 3]), c.coat, { bevel: 4, lift: c.coatLift + lift, seed: 5, ...SEAMLESS });
  });
  const fore = (lift) => part(10, 17, [5, 2.5], (s) => {
    form(s, tube([[5, 2.5], [5, 9]], [3, 2.5]), c.coat, { bevel: 3, lift: c.coatLift + lift, seed: 6, ...SEAMLESS });
    form(s, tube([[5, 9], [5, 10]], [2.6, 2.6]), c.shirt, { bevel: 2, lift, ...SEAMLESS });
    form(s, ellipse(5, 13, 3, 3.2), c.skin, { bevel: 3, lift: 0.15 + lift, ...SEAMLESS });
    line(s, [[3.5, 13.5], [6.5, 13.5]], c.skin.ramp[1], 1, true);
  });
  return {
    thighF: thigh(0), thighB: thigh(-0.2), shinF: shin(0), shinB: shin(-0.2),
    upperF: upper(0), upperB: upper(-0.22), foreF: fore(0), foreB: fore(-0.22),

    torso: part(22, 26, [11, 21], (s) => {
      form(s, poly([[4.5, 5], [10, 2.5], [16, 4], [18, 10], [16, 17], [17, 24], [5, 24], [6, 17], [3.5, 10]]), c.coat, { bevel: 7, lift: c.coatLift, seed: 7 });
      form(s, poly([[10, 3], [16.5, 4.5], [14.5, 13], [13, 16]]), c.shirt, { bevel: 3 });
      // gravata, lapela, botões e o cinto
      line(s, [[13.5, 5], [13.2, 8], [14, 13]], pure ? 0x200508 : 0xb02a3a, 2, true);
      line(s, [[9.5, 3], [12, 12], [13, 17], [13.5, 23]], c.coat.ramp[5], 1, true);
      for (const y of [17.5, 21]) studs(s, [[14.8, y]], c.trim, 0.9);
      form(s, tube([[5.5, 22.5], [16.5, 22.5]], [1.4, 1.4]), M.darkfur, { bevel: 1, lift: 0.1 });
      studs(s, [[13, 22.5]], M.gold, 1.2);
      if (pure) {
        form(s, poly([[6.5, 1.5], [11, 5], [16.5, 1.5], [17, 7], [6.5, 7]]), M.black, { bevel: 2 });
        line(s, [[6.5, 1.8], [11, 5], [16.5, 1.8]], 0xe8cfd0, 1, true);
      } else studs(s, [[6.5, 10]], M.gold, 1.4); // o brasão da escola no peito
    }),

    head: part(30, 30, [13, 24], (s) => {
      // mechas de trás (desperto: liso, até abaixo do queixo, frio na sombra)
      if (pure) form(s, poly([[4.5, 9], [13, 5], [13, 25], [11, 22], [9.5, 28], [8, 23], [5.5, 26]]), M.scale, { bevel: 3, lift: 0.12 });
      else tufts(s, [[9, 9], [8, 13], [9, 17], [11, 19]], PI * 0.92, 8, c.hair, 4, 2.6);
      form(s, tube([[13, 19], [13, 24]], [2.8, 2.8]), c.skin, { bevel: 3, lift: 0.05 });
      form(s, poly([[9, 8], [19, 7], [23, 12], [22.5, 18], [19, 22], [14, 22], [10, 18]]), c.skin, { bevel: 6, lift: pure ? 0.38 : 0.2 });
      form(s, ellipse(12, 15, 2, 2.6), c.skin, { bevel: 2, lift: 0.08 });
      // olho, sobrancelha, nariz e boca
      if (pure) {
        form(s, ellipse(19.5, 14.6, 2.4, 1.7), M.porcelain, { bevel: 1, shadow: false, outline: false });
        for (const [x, y] of [[19.6, 14.4], [20.2, 14.4], [19.6, 15], [20.2, 15]]) dot(s, x * s.k, y * s.k, 0xd83022);
        line(s, [[17.2, 13], [22, 12.8]], M.iron.ramp[2], 1);
      } else {
        form(s, ellipse(19.6, 14.6, 1.5, 2.2), M.black, { bevel: 1, shadow: false, lift: 0.1, outline: false });
        line(s, [[19.2, 13.6], [19.6, 13.6]], 0xffffff, 1);
      }
      line(s, [[17.5, 11.8], [21.8, 11.4]], c.hair.ramp[pure ? 2 : 0], 1, true);
      line(s, [[19.5, 19.2], [21.6, 18.8]], c.skin.ramp[1], 1, true);
      // tapa-olho: de perfil para a direita é este o olho coberto
      const patch = () => {
        line(s, [[9, 12.5], [17, 13], [22.5, 12.5]], 0x2a1018, 2, true);
        form(s, poly([[17, 12.6], [22.6, 12.6], [22.2, 16.4], [19.6, 17.4], [17, 15.6]]), M.red, { bevel: 2, outline: false, shadow: false });
        for (let y = 13; y < 16.5; y += 0.5) for (let x = 17.5; x < 22; x += 0.5) dot(s, x * s.k, y * s.k, 0x9c352c);
        studs(s, [[18.2, 14.2]], M.iron, 0.8);
      };
      // o cabelo: calota, franja e pontas
      form(s, poly([[6, 14], [6.5, 6], [12, 2], [20, 2.5], [24, 8], [23.5, 11], [19, 8.5], [15, 9], [12, 11], [11, 16], [8, 17]]), c.hair, { bevel: 6, lift: c.hairLift, seed: 9 });
      for (const [x, y, a, l] of pure ? [[18, 6, 1.4, 8], [21, 6, 1.3, 7], [14, 7, 1.7, 7]] : [[18, 5, 1, 8], [15, 6, 1.45, 7], [21.5, 6, 0.85, 7], [11, 5, -2.7, 7], [15, 3, -1.9, 5], [21, 3.5, -0.5, 6], [9, 9, 2.7, 6]]) {
        form(s, poly([[x - 2.6, y], [x + 2.6, y - 0.5], [x + Math.cos(a) * l, y + Math.sin(a) * l]]), c.hair, { bevel: 2, lift: c.hairLift + hash(x, y) * 0.1, seed: x });
      }
      for (const [from, to] of [[[9, 7], [16, 4]], [[12, 9], [19, 5]]]) line(s, [from, to], c.hair.ramp[pure ? 5 : 4], 1, true);
      if (pure) {
        // a mecha comprida que cai na frente do rosto e a da têmpora, como na tela de título
        form(s, poly([[14, 5], [19, 5], [19.5, 11], [18, 13.5], [16.5, 10]]), c.hair, { bevel: 2, lift: 0.12, seed: 4 });
        form(s, poly([[7, 9], [12, 8], [12.5, 18], [11, 22], [10, 18], [8, 23], [7, 16]]), c.hair, { bevel: 3, lift: 0.08, seed: 8 });
        patch();
      }
    }),
  };
}

// ---------- a espada de cada afinidade: punho no pivô, lâmina para baixo ----------
const BLADES = {
  none: { mat: M.corrupt, core: 0x9a5cc4, edge: 0xd9b3ff, shape: [[-2.2, 0], [2.2, 0], [1.6, 24], [0, 31], [-1.6, 24]] },
  sombras: { mat: M.corrupt, core: 0x08040e, edge: 0xc47aff, shape: [[-3, 0], [3, 0], [3, 7], [6, 11], [3, 13], [3, 20], [5.5, 25], [2.5, 27], [0, 42], [-2.5, 30], [-2.5, 0]] },
  luz: { mat: M.gold, core: 0xffffff, edge: 0xfffbe6, shape: [[-3.2, 0], [3.2, 0], [2.6, 34], [0, 43], [-2.6, 34]] },
  chamas: { mat: M.redfur, core: 0xffd84a, edge: 0xffb060, shape: [[-3, 0], [3, 0], [5, 8], [2.5, 14], [5.5, 21], [2, 27], [4, 33], [0, 43], [-4, 32], [-2, 27], [-5, 20], [-2.5, 13], [-4.5, 7]] },
  gelo: { mat: M.steel, core: 0xe8fbff, edge: 0x9ffff0, shape: [[-3, 0], [3, 0], [3, 9], [6, 13], [3.5, 16], [3, 28], [5, 31], [0, 43], [-4.5, 26], [-2.5, 23], [-5.5, 10], [-3, 8]] },
  relampago: { mat: M.gold, core: 0xffffff, edge: 0xfff27a, shape: [[-2, 0], [2.5, 0], [6, 13], [1.5, 14], [6.5, 27], [2, 28], [1, 43], [-3, 27], [1, 26], [-5, 14], [0, 13]] },
  vento: { mat: M.scale, core: 0xecfff6, edge: 0x8fe0c0, shape: [[-2.5, 0], [2.5, 0], [6.5, 13], [8, 24], [7, 34], [1, 43], [2, 30], [1, 18], [-2.5, 8]] },
};

export const swordOf = (affinity) => BLADES[affinity] ?? BLADES.none;
// onde a ponta fica, a partir do punho (para o rastro e as fagulhas)
export const reachOf = (affinity) => 7 + Math.max(...swordOf(affinity).shape.map((p) => p[1]));

export function swordPart(affinity) {
  const blade = swordOf(affinity);
  const length = reachOf(affinity);
  return part(22, length + 12, [11, 8], (s) => {
    const shape = blade.shape.map(([x, y]) => [11 + x, 15 + y]);
    form(s, poly(shape), blade.mat, { bevel: 4, lift: 0.24, seed: 3 });
    line(s, [[11, 16], [11, 12 + (length - 10)]], blade.core, 1, true);
    line(s, [[9.5, 17], [10, 12 + (length - 12)]], blade.edge, 1, true);
    if (affinity === 'sombras') for (const y of [20, 29, 38]) dot(s, 11 * s.k, y * s.k, 0xd9b3ff);
    if (affinity === 'gelo') for (const [x, y] of [[8, 22], [14, 30], [12, 40]]) line(s, [[x, y], [x + 2, y - 3]], 0xffffff, 1, true);
    if (affinity === 'chamas') crack(s, 11, 46, -PI / 2, 26, 0xffe08a, 5);
    if (!affinity) crystals(s, 11, 16, PI / 2, 2, 9, M.corrupt, 4);
    // guarda, cabo trançado e pomo
    form(s, poly([[3, 14.5], [8, 12], [14, 12], [19, 14.5], [15.5, 16.5], [11, 15], [6.5, 16.5]]), M.gold, { bevel: 2.5 });
    form(s, ellipse(11, 14, 2.2, 2.2), blade.mat, { bevel: 2, lift: 0.4 });
    form(s, tube([[11, 3], [11, 12]], [2, 2]), M.black, { bevel: 2, lift: 0.3 });
    for (let y = 4; y < 12; y += 2.4) line(s, [[9.3, y + 1.4], [12.7, y]], M.wine.ramp[4], 1, true);
    form(s, ellipse(11, 2.6, 2.6, 2.6), M.gold, { bevel: 2.5 });
  });
}
