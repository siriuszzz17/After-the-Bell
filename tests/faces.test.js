import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { FACES, faceAt, parseFaces } from '../src/logic/faces.js';
import { createDialogue, currentLine } from '../src/logic/dialogue.js';
import { drawBust } from '../src/graphics/charArt.js';
import { BUSTS } from '../src/graphics/bustArt.js';

describe('marcas de expressão', () => {
  it('tira as marcas do texto e guarda onde cada rosto começa', () => {
    expect(parseFaces('{triste}Oi. {medo}Corre!')).toEqual({ text: 'Oi. Corre!', faces: [{ at: 0, face: 'triste' }, { at: 4, face: 'medo' }] });
    expect(parseFaces('Sem marca ${x}')).toEqual({ text: 'Sem marca ${x}', faces: [] });
  });
  it('o rosto muda conforme a fala é digitada, e é neutro sem marca', () => {
    const line = currentLine(createDialogue([{ speaker: 'Zack', text: '{feliz}Oi. {triste}Não.' }]));
    expect(line.text).toBe('Oi. Não.');
    expect(faceAt(line, 1)).toBe('feliz');
    expect(faceAt(line, 6)).toBe('triste');
    expect(faceAt({ text: 'x' }, 1)).toBe('neutro');
  });
  it('toda marca escrita nos dados é um rosto que existe', () => {
    for (const file of readdirSync('src/data', { recursive: true }).filter((f) => f.endsWith('.js'))) {
      for (const [, name] of readFileSync(`src/data/${file}`, 'utf8').matchAll(/(?<!\$)\{([a-z]+)\}/g)) {
        expect(FACES, `${file}: {${name}}`).toContain(name);
      }
    }
  });
});

describe('rosto desenhado', () => {
  const draw = (look, ...args) => drawBust(look, ...args).cells.join();
  it('cada expressão é diferente, e piscar e falar mudam o desenho', () => {
    for (const name of ['hero', 'zack', 'emy', 'mom', 'elder']) {
      const all = FACES.map((face) => draw(BUSTS[name], face));
      expect(new Set(all).size, name).toBe(FACES.length);
      expect(draw(BUSTS[name], 'neutro', { blink: true })).not.toBe(draw(BUSTS[name]));
      expect(draw(BUSTS[name], 'neutro', { talk: true })).not.toBe(draw(BUSTS[name]));
    }
  }, 20000); // pinta 55 bustos: lento quando a suíte inteira roda em paralelo
});
