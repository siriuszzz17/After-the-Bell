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
