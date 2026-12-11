export const TILE = 32;
export const STEP_MS = 150;

// Personagens têm 32x48 e ficam ancorados nos pés.
export const feet = (x, y) => [x * TILE + TILE / 2, (y + 1) * TILE - 2];
