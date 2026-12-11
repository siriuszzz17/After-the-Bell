import { describe, expect, it } from 'vitest';
import { stairsOf } from '../src/logic/stairs.js';

describe('escadas', () => {
  it('sobe ao entrar na torre ou no telhado e desce ao sair', () => {
    expect(stairsOf('square', { targetMap: 'clocktower' })).toBe('up');
    expect(stairsOf('street', { targetMap: 'schoolroof' })).toBe('up');
    expect(stairsOf('clocktower', { targetMap: 'square' })).toBe('down');
    expect(stairsOf('schoolroof', { targetMap: 'street' })).toBe('down');
  });
  it('porta comum não é escada', () => {
    expect(stairsOf('street', { targetMap: 'kitchen' })).toBeNull();
  });
});
