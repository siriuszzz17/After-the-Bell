export function createDialogue(lines) {
  return { lines, index: 0, shown: 0 };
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
