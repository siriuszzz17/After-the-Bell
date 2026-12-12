import { describe, expect, it } from 'vitest';
import { advance, createDialogue, currentLine, isComplete, type, visibleText } from '../src/logic/dialogue.js';

const lines = [{ speaker: 'Mãe', text: 'Oi.' }, { text: 'Tchau.' }];

describe('dialogue', () => {
  it('reveals text gradually and never past the end', () => {
    const start = createDialogue(lines);
    expect(visibleText(start)).toBe('');
    expect(visibleText(type(start, 2))).toBe('Oi');
    expect(visibleText(type(start, 99))).toBe('Oi.');
    expect(isComplete(type(start, 99))).toBe(true);
  });

  it('finishes the line first, then moves to the next', () => {
    const skipped = advance(type(createDialogue(lines), 1));
    expect(visibleText(skipped)).toBe('Oi.');
    const next = advance(skipped);
    expect(currentLine(next)).toEqual(lines[1]);
    expect(visibleText(next)).toBe('');
  });

  it('closes after the last line', () => {
    let state = createDialogue([lines[1]]);
    state = advance(advance(state));
    expect(state).toBeNull();
  });
});

describe('fala maior que a caixa', () => {
  // quebra falsa: uma palavra por linha
  const wrap = (text) => text.split(' ');

  it('vira páginas de até 3 linhas, sem perder texto nem quem fala', () => {
    const { lines: pages } = createDialogue([{ speaker: 'Zack', text: 'a b c d e f g' }], wrap);
    expect(pages.map((p) => p.text)).toEqual(['a\nb\nc', 'd\ne\nf', 'g']);
    expect(pages.every((p) => p.speaker === 'Zack')).toBe(true);
  });

  it('a expressão continua na página seguinte e troca no lugar certo', () => {
    const { lines: pages } = createDialogue([{ text: '{medo}a b c d {triste}e' }], wrap);
    expect(pages[0].faces).toEqual([{ at: 0, face: 'medo' }]);
    expect(pages[1].faces).toEqual([{ at: 0, face: 'medo' }, { at: 2, face: 'triste' }]);
  });
});
