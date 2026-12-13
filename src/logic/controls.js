// Teclas e botões que o jogador escolhe (sem Phaser e sem DOM).
// As cenas escutam sempre as mesmas teclas; quem muda é a tradução da tecla apertada para a ação.
const ARROW = { Left: 37, Up: 38, Right: 39, Down: 40 };
const move = (id, label, dir, code) => ({ id, label, code, canon: { key: `Arrow${dir}`, code: `Arrow${dir}`, keyCode: ARROW[dir] } });
const letter = (id, label, char) => ({ id, label, code: `Key${char}`, canon: { key: char.toLowerCase(), code: `Key${char}`, keyCode: char.charCodeAt(0) } });
const digit = (n) => ({ id: `skill${n}`, label: `Técnica ${n}`, code: `Digit${n}`, canon: { key: String(n), code: `Digit${n}`, keyCode: 48 + n } });

export const ACTIONS = [
  move('up', 'Cima', 'Up', 'KeyW'), move('down', 'Baixo', 'Down', 'KeyS'), move('left', 'Esquerda', 'Left', 'KeyA'), move('right', 'Direita', 'Right', 'KeyD'),
  letter('attack', 'Golpear', 'J'), letter('interact', 'Interagir', 'E'),
  { id: 'jump', label: 'Pular', code: 'Space', canon: { key: ' ', code: 'Space', keyCode: 32 } },
  letter('dash', 'Esquivar', 'K'), letter('inventory', 'Inventário', 'I'), letter('journal', 'Diário', 'Q'),
  letter('details', 'Passo a passo', 'U'), letter('mute', 'Som', 'M'), letter('flee', 'Fugir', 'F'),
  ...[1, 2, 3, 4, 5, 6].map(digit), letter('ult', 'Suprema', 'R'),
];
export const actionById = (id) => ACTIONS.find((a) => a.id === id);
const FIXED = ['Escape', 'Enter', 'NumpadEnter'];

export const defaultKeys = () => Object.fromEntries(ACTIONS.map((a) => [a.id, a.code]));

export function rebind(keys, id, code) {
  if (FIXED.includes(code) || !actionById(id)) return keys;
  const next = { ...keys };
  const other = Object.keys(next).find((k) => k !== id && next[k] === code);
  if (other) next[other] = next[id];
  next[id] = code;
  return next;
}

// id da ação; null = tecla que perdeu o papel (engolir); undefined = deixar passar como está.
export function translate(keys, code) {
  const id = Object.keys(keys).find((k) => keys[k] === code);
  if (id) return id;
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'dash';
  return ACTIONS.some((a) => a.code === code) ? null : undefined;
}

export function keyName(code) {
  const names = { Space: 'Espaço', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', ShiftLeft: 'Shift', ShiftRight: 'Shift dir.', ControlLeft: 'Ctrl', ControlRight: 'Ctrl dir.', AltLeft: 'Alt', AltRight: 'Alt Gr' };
  return names[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num ');
}

// Troca "E", "J" e afins nos avisos pelo botão (toque) ou pela tecla escolhida. Só mexe em frases de aviso:
// "E" sozinho também é a conjunção do português.
export function adaptHint(text, { keys, touch = false }) {
  if (typeof text !== 'string' || !/[EIJSU]/.test(text)) return text;
  const act = touch ? 'Ação' : keyName(keys.interact);
  const hit = touch ? 'Golpe' : keyName(keys.attack);
  let out = text
    .replace(/E ou J golpear/g, touch ? 'Golpe para atacar' : `${act} ou ${hit} golpear`)
    .replace(/\b([Aa]perte|[Ss]egure) E\b/g, (_, verb) => `${verb} ${act}`)
    .replace(/\[E\]/g, `[${act}]`)
    .replace(/(^|· |\()E(?=: | (ou Esc\b|ou Enter\b|para (tentar|continuar|soltar)|começar|confirma|seleciona|aplica|troca|vai\b|▸))/g, (_, lead) => `${lead}${act}`)
    .replace(/\bU: detalhes/g, touch ? 'toque: detalhes' : `${keyName(keys.details)}: detalhes`)
    .replace(/tecla I ou Esc/g, touch ? 'botão Bolsa' : `tecla ${keyName(keys.inventory)} ou Esc`);
  if (touch) out = out.replace(/setas ou toque/g, 'botões ou toque').replace(/Setas/g, '▲▼').replace(/\bEsc\b/g, 'Menu').replace(/ · M liga\/desliga o som/g, '');
  return out;
}

// ---------- botões de toque: centro em fração da tela, tamanho e opacidade ----------
const spot = (x, y) => ({ x, y, size: 1, opacity: 0.8 });
export const BUTTONS = { pad: 'Direcional', attack: 'Golpe', interact: 'Ação', jump: 'Pulo', dash: 'Esquiva', menu: 'Menu', bag: 'Bolsa' };
export const DEFAULT_LAYOUT = {
  pad: spot(0.13, 0.73), attack: spot(0.91, 0.81), interact: spot(0.8, 0.86), jump: spot(0.93, 0.57), dash: spot(0.82, 0.66), menu: spot(0.95, 0.09), bag: spot(0.87, 0.09),
};

const clamp = (v, lo, hi, or) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : or);
export const clampButton = (b) => ({ x: clamp(b.x, 0.03, 0.97, 0.5), y: clamp(b.y, 0.03, 0.97, 0.5), size: clamp(b.size, 0.6, 1.8, 1), opacity: clamp(b.opacity, 0.2, 1, 0.8) });

export function loadControls(raw) {
  let data = {};
  try {
    data = JSON.parse(raw) ?? {};
  } catch { /* salvamento estragado: padrão */ }
  let keys = defaultKeys();
  for (const a of ACTIONS) if (typeof data.keys?.[a.id] === 'string') keys = rebind(keys, a.id, data.keys[a.id]);
  const layout = Object.fromEntries(Object.entries(DEFAULT_LAYOUT).map(([id, d]) => [id, data.layout?.[id] ? clampButton({ ...d, ...data.layout[id] }) : d]));
  return { keys, layout };
}
