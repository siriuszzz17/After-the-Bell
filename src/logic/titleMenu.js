// Menu do título, sem Phaser. `slots` é a lista de saves (null = espaço vazio).
// Telas: main (Continuar, Novo jogo, Carregar), new e load (os espaços e "Voltar").
export const createMenu = () => ({ screen: 'main', choice: 0, col: 0, armed: null });

export const mainItems = (slots) => (slots.some(Boolean) ? ['continue', 'new', 'load'] : ['new']);

export function latestSlot(slots) {
  return slots.reduce((best, save, i) => (save && (best < 0 || (save.savedAt ?? 0) > (slots[best].savedAt ?? 0)) ? i : best), -1);
}

const rows = (menu, slots) => (menu.screen === 'main' ? mainItems(slots).length : slots.length + 1);

function open(menu, screen) {
  Object.assign(menu, { screen, choice: 0, col: 0, armed: null });
  return null;
}

export function move(menu, step, slots) {
  const n = rows(menu, slots);
  menu.choice = (((menu.choice + step) % n) + n) % n;
  menu.col = 0;
  menu.armed = null;
}

// Para o lado: só na tela de carregar, entre o save e o seu "Apagar".
export function side(menu, step, slots) {
  if (menu.screen !== 'load' || !slots[menu.choice]) return;
  menu.col = Math.max(0, Math.min(1, menu.col + step));
  menu.armed = null;
}

export const back = (menu) => menu.screen !== 'main' && (open(menu, 'main'), true);

// Ação perigosa: a primeira vez só avisa, a segunda executa.
function guard(menu, key, message, effect) {
  if (menu.armed === key) return effect;
  menu.armed = key;
  return { type: 'warn', message };
}

export function confirm(menu, slots) {
  const { screen, choice, col } = menu;
  if (screen === 'main') {
    const id = mainItems(slots)[choice];
    if (id === 'continue') return { type: 'play', slot: latestSlot(slots) };
    return open(menu, id);
  }
  if (choice === slots.length) return open(menu, 'main');
  const filled = Boolean(slots[choice]);
  if (screen === 'new') {
    const start = { type: 'start', slot: choice };
    return filled ? guard(menu, `new-${choice}`, `O Espaço ${choice + 1} será apagado. Aperte de novo.`, start) : start;
  }
  if (!filled) return null;
  if (col === 0) return { type: 'play', slot: choice };
  return guard(menu, `erase-${choice}`, `Apagar o Espaço ${choice + 1}? Aperte de novo.`, { type: 'erase', slot: choice });
}
