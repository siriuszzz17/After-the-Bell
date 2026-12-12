// Contorno suave de um terreno da grade: cada tile vale metade ele mesmo e metade a vizinhança, e o valor
// é interpolado entre os centros. Escadas viram diagonais, quinas viram curvas e um tile só vira mancha redonda.
export function terrainField(rows, tile, size = 32) {
  const [w, h] = [rows[0].length, rows.length];
  const own = (x, y) => (rows[Math.max(0, Math.min(h - 1, y))][Math.max(0, Math.min(w - 1, x))] === tile ? 1 : 0);
  const value = (x, y) => {
    let blur = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) blur += own(x + dx, y + dy) * (2 - Math.abs(dx)) * (2 - Math.abs(dy));
    return (own(x, y) + blur / 16) / 2;
  };
  const cache = new Map();
  const at = (x, y) => {
    const key = y * (w + 4) + x;
    if (!cache.has(key)) cache.set(key, value(x, y));
    return cache.get(key);
  };
  return (px, py) => {
    const [u, v] = [px / size - 0.5, py / size - 0.5];
    const [x, y] = [Math.floor(u), Math.floor(v)];
    const [fx, fy] = [u - x, v - y];
    const top = at(x, y) + (at(x + 1, y) - at(x, y)) * fx;
    const bottom = at(x, y + 1) + (at(x + 1, y + 1) - at(x, y + 1)) * fx;
    return top + (bottom - top) * fy;
  };
}

// Há algo deste terreno no retângulo de tiles (ou encostado nele)?
export function touches(rows, tile, x0, y0, side) {
  for (let y = y0 - 1; y <= y0 + side; y++) for (let x = x0 - 1; x <= x0 + side; x++) if (rows[y]?.[x] === tile) return true;
  return false;
}
