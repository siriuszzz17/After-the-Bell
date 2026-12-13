import { describe, expect, it } from 'vitest';
import { paintPart } from '../src/graphics/bossArt.js';
import { FOE_ART } from '../src/graphics/foeArt.js';

// Peça pintada numa tela maior que a caixa dela sai fora do eixo: o bicho aparece desmontado na arena.
describe('sombras na arena', () => {
  it('cada peça é pintada do tamanho da própria caixa', () => {
    for (const [id, art] of Object.entries(FOE_ART)) {
      for (const part of art.parts) {
        const s = paintPart(part);
        expect([id, part.id, s.w, s.h]).toEqual([id, part.id, part.w, part.h]);
      }
    }
  });
});
