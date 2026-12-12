// Expressões dos retratos. Na fala, uma marca como {triste} troca o rosto dali em diante,
// enquanto o texto é digitado; a marca não aparece na caixa. Sem marca, o rosto é neutro.
export const FACES = ['neutro', 'sorriso', 'feliz', 'triste', 'choro', 'preocupado', 'medo', 'susto', 'serio', 'raiva', 'dor'];

export function parseFaces(raw) {
  const faces = [];
  let text = '';
  let from = 0;
  for (const match of raw.matchAll(/(?<!\$)\{([a-z]+)\}/g)) {
    text += raw.slice(from, match.index);
    faces.push({ at: text.length, face: match[1] });
    from = match.index + match[0].length;
  }
  return { text: text + raw.slice(from), faces };
}

// `shown` é quantas letras já apareceram: vale a última marca já alcançada.
export function faceAt(line, shown) {
  return line.faces?.findLast((f) => f.at < Math.max(shown, 1))?.face ?? 'neutro';
}
