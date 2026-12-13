// Controles no navegador: guarda o que o jogador escolheu, traduz o teclado e desenha a tela de ajustes.
import { actionById, ACTIONS, adaptHint, defaultKeys, keyName, loadControls, rebind, translate } from './logic/controls.js';
import { editLayout, wantsTouch } from './touch.js';

const STORE = 'after-the-bell:controls';
const read = () => {
  try {
    return window.localStorage.getItem(STORE);
  } catch {
    return null;
  }
};
export const controls = loadControls(typeof window === 'undefined' ? null : read());
export const saveControls = () => {
  try {
    window.localStorage.setItem(STORE, JSON.stringify(controls));
  } catch { /* sem armazenamento: vale até fechar */ }
};
export const hint = (text) => adaptHint(text, { keys: controls.keys, touch: wantsTouch() });
export const labelOf = (id) => keyName(controls.keys[id]);

export function sendKey(type, spec) {
  const event = new KeyboardEvent(type, { key: spec.key, code: spec.code, bubbles: true, cancelable: true });
  // Alguns navegadores ignoram keyCode no construtor, e o Phaser lê só ele.
  Object.defineProperty(event, 'keyCode', { get: () => spec.keyCode });
  Object.defineProperty(event, 'which', { get: () => spec.keyCode });
  event.synthetic = true;
  window.dispatchEvent(event);
}

let listening = null; // a tela de ajustes está aberta: as teclas são dela
const held = new Map(); // tecla física -> o que foi mandado no lugar

function onKey(event) {
  if (event.synthetic) return;
  const swallow = () => {
    event.preventDefault();
    event.stopImmediatePropagation();
  };
  if (listening) {
    swallow();
    if (event.type === 'keydown' && !event.repeat) listening(event.code);
    return;
  }
  if (event.type === 'keyup' && held.has(event.code)) {
    swallow();
    sendKey('keyup', held.get(event.code));
    held.delete(event.code);
    return;
  }
  if (event.ctrlKey || event.metaKey) return;
  const id = translate(controls.keys, event.code);
  if (id === undefined) return;
  const spec = id && actionById(id).canon;
  if (spec && spec.code === event.code) return; // já é a tecla que o jogo espera
  swallow();
  if (!spec || event.type !== 'keydown' || event.repeat) return;
  held.set(event.code, spec);
  sendKey('keydown', spec);
}

export function mountKeyboard() {
  for (const type of ['keydown', 'keyup']) window.addEventListener(type, onKey, true);
}

const STYLE = `
.ctl { position: fixed; inset: 0; z-index: 30; background: rgba(11, 6, 18, .9); display: flex; align-items: center; justify-content: center; font: 22px/1.2 'VT323', monospace; color: #fff6e0; touch-action: pan-y; }
.ctl .box { width: min(560px, 94vw); max-height: 92vh; overflow-y: auto; background: #221836; border: 2px solid #c9a24a; border-radius: 10px; padding: 16px; }
.ctl h2 { margin: 0 0 10px; font-weight: 400; font-size: 32px; text-align: center; }
.ctl .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 6px 14px; }
.ctl .row { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.ctl button { font: inherit; color: inherit; background: #17101a; border: 2px solid #6a4f8a; border-radius: 6px; padding: 6px 12px; min-width: 92px; min-height: 40px; cursor: pointer; }
.ctl button:focus-visible, .ctl button.wait { border-color: #f2c14e; outline: none; color: #f2c14e; }
.ctl .foot { display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; margin-top: 14px; }
.ctl p { margin: 10px 0 0; text-align: center; color: #b9a8cc; font-size: 18px; }
`;

export function openControls({ onClose } = {}) {
  if (document.querySelector('.ctl')) return;
  const style = document.createElement('style');
  style.textContent = STYLE;
  const root = document.createElement('div');
  root.className = 'ctl';
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Controles');
  document.head.append(style);
  document.body.append(root);
  let waiting = null;

  const close = () => {
    listening = null;
    root.remove();
    style.remove();
    onClose?.();
  };
  const button = (label, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.addEventListener('click', fn);
    return b;
  };
  const paint = () => {
    const box = document.createElement('div');
    box.className = 'box';
    box.innerHTML = '<h2>Controles</h2><div class="list"></div><div class="foot"></div><p></p>';
    // no celular não há teclas para trocar: só os botões
    for (const action of wantsTouch() ? [] : ACTIONS) {
      const row = document.createElement('div');
      row.className = 'row';
      const name = document.createElement('span');
      name.textContent = action.label;
      const key = button(waiting === action.id ? 'aperte…' : labelOf(action.id), () => {
        waiting = action.id;
        paint();
      });
      if (waiting === action.id) key.className = 'wait';
      row.append(name, key);
      box.querySelector('.list').append(row);
    }
    const foot = box.querySelector('.foot');
    const touch = wantsTouch();
    if (touch) {
      foot.append(button('Editar botões da tela', () => {
        root.style.display = 'none';
        editLayout(() => { root.style.display = ''; });
      }));
    }
    if (!touch) foot.append(button('Restaurar teclas', () => {
      controls.keys = defaultKeys();
      waiting = null;
      saveControls();
      paint();
    }));
    foot.append(button('Fechar', close));
    box.querySelector('p').textContent = touch ? 'Mova os botões e ajuste o tamanho e a opacidade de cada um.' : 'Escolha uma ação e aperte a tecla nova. Esc fecha. Esc, Enter e as setas dos menus são fixas.';
    root.replaceChildren(box);
  };
  listening = (code) => {
    if (!waiting) {
      if (code === 'Escape') close();
      return;
    }
    if (code !== 'Escape') controls.keys = rebind(controls.keys, waiting, code);
    waiting = null;
    saveControls();
    paint();
  };
  paint();
}
