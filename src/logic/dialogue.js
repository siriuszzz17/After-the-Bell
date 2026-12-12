import { parseFaces } from './faces.js';

// As marcas de expressão saem do texto aqui, uma vez, e viram `faces` na fala.
const withFaces = (line) => {
  const { text, faces } = parseFaces(line.text);
  return faces.length ? { ...line, text, faces } : line;
};

export const PAGE_LINES = 3; // linhas que cabem na caixa

// Fala maior que a caixa vira páginas. `wrap` devolve as linhas já medidas na fonte do jogo.
function paginate(line, wrap) {
  const rows = wrap(line.text).map((row) => row.trimEnd());
  const pages = [];
  let start = 0;
  for (let i = 0; i < rows.length; i += PAGE_LINES) {
    const text = rows.slice(i, i + PAGE_LINES).join('\n');
    const page = { ...line, text };
    if (line.faces) {
      // a página herda o rosto em que a anterior parou e ganha as marcas que caem nela
      const carried = line.faces.findLast((f) => f.at <= start);
      const inside = line.faces.filter((f) => f.at > start && f.at <= start + text.length);
      page.faces = [...(carried ? [{ ...carried, at: 0 }] : []), ...inside.map((f) => ({ ...f, at: f.at - start }))];
    }
    pages.push(page);
    start += text.length + 1;
  }
  return pages;
}

export function createDialogue(lines, wrap) {
  const parsed = lines.map(withFaces);
  return { lines: wrap ? parsed.flatMap((line) => paginate(line, wrap)) : parsed, index: 0, shown: 0 };
}

export const currentLine = (state) => state.lines[state.index];
export const visibleText = (state) => currentLine(state).text.slice(0, Math.floor(state.shown));
export const isComplete = (state) => state.shown >= currentLine(state).text.length;

export function type(state, chars) {
  return { ...state, shown: Math.min(state.shown + chars, currentLine(state).text.length) };
}

// Completa a fala atual; se já completa, vai para a próxima. null = fechou.
export function advance(state) {
  if (!isComplete(state)) return { ...state, shown: currentLine(state).text.length };
  if (state.index + 1 >= state.lines.length) return null;
  return { ...state, index: state.index + 1, shown: 0 };
}
