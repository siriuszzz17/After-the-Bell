// Controles na tela para celular: botões que mandam as mesmas teclas que o teclado manda,
// então nenhuma cena precisa saber se o jogador usa toque ou teclado. O jogador move, redimensiona
// e muda a opacidade de cada um pela tela de Controles.
import { actionById, BUTTONS, clampButton, DEFAULT_LAYOUT } from './logic/controls.js';
import { controls, saveControls, sendKey } from './controls.js';

const ESC = { key: 'Escape', code: 'Escape', keyCode: 27 };
const specOf = (name) => (name === 'menu' ? ESC : actionById(name === 'bag' ? 'inventory' : name).canon);

export const wantsTouch = () =>
  typeof window !== 'undefined' && Boolean(window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

let editing = false;
let root = null;

function bind(button, name) {
  const spec = specOf(name);
  const down = new Set();
  const release = (event) => {
    if (!down.delete(event.pointerId)) return;
    if (!down.size) {
      button.classList.remove('on');
      sendKey('keyup', spec);
    }
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (editing) return;
    button.setPointerCapture?.(event.pointerId);
    if (!down.size) {
      button.classList.add('on');
      sendKey('keydown', spec);
      navigator.vibrate?.(8);
    }
    down.add(event.pointerId);
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, release);
  button.addEventListener('contextmenu', (event) => event.preventDefault());
}

const STYLE = `
.touch { position: fixed; inset: 0; pointer-events: none; z-index: 10; user-select: none; -webkit-user-select: none;
  -webkit-touch-callout: none; touch-action: none; --s: min(19vw, 15vh, 92px); }
.touch .ctl-btn { position: absolute; transform: translate(-50%, -50%); }
.touch button { pointer-events: auto; touch-action: none; font: 22px/1 'VT323', monospace; color: #fff6e0;
  background: rgba(34, 24, 54, .72); border: 2px solid #c9a24a; border-radius: 14px;
  box-shadow: 0 3px 0 rgba(8, 4, 16, .6); -webkit-tap-highlight-color: transparent; padding: 0; }
.touch button.on { background: rgba(120, 82, 170, .85); box-shadow: 0 1px 0 rgba(8, 4, 16, .6); }
.touch .pad { width: calc(var(--s) * 2.7 * var(--k)); height: calc(var(--s) * 2.7 * var(--k)); }
.touch .pad button { position: absolute; width: 37%; height: 37%; font-size: calc(34px * var(--k)); }
.touch .pad .up { left: 31.5%; top: 0; }
.touch .pad .down { left: 31.5%; bottom: 0; }
.touch .pad .left { left: 0; top: 31.5%; }
.touch .pad .right { right: 0; top: 31.5%; }
.touch button.ctl-btn { border-radius: 50%; width: calc(var(--s) * var(--w) * var(--k)); height: calc(var(--s) * var(--w) * var(--k)); font-size: calc(22px * var(--k)); }
.touch .attack { --w: 1.15; border-color: #f2c14e; }
.touch .interact { --w: .95; }
.touch .jump, .touch .dash { --w: .9; }
.touch button.jump, .touch button.dash { display: none; }
.touch .menu, .touch .bag { --w: .75; }
.touch.fight button.jump, .touch.fight button.dash, .touch.editing button.jump, .touch.editing button.dash { display: block; }
.touch.editing { z-index: 40; pointer-events: auto; background: rgba(11, 6, 18, .75); }
.touch.editing .ctl-btn { outline: 2px dashed #b9a8cc; pointer-events: auto; cursor: move; }
.touch.editing .pad button { pointer-events: none; }
.touch.editing .ctl-btn.sel { outline: 3px solid #f2c14e; }
.tune { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); width: min(340px, 70vw); background: #221836; border: 2px solid #c9a24a;
  border-radius: 10px; padding: 8px 12px; color: #fff6e0; font: 20px/1.2 'VT323', monospace; text-align: center; pointer-events: auto; }
.tune label { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
.tune label span { width: 82px; text-align: left; }
.tune input { flex: 1; accent-color: #f2c14e; height: 28px; }
.touch .tune button { margin: 6px 4px 0; padding: 6px 14px; min-height: 36px; }
.rotate { display: none; position: fixed; inset: 0; z-index: 60; background: #17101a; color: #fff6e0; text-align: center;
  font: 30px/1.3 'VT323', monospace; align-items: center; justify-content: center; flex-direction: column; gap: 18px; padding: 24px; }
.rotate .phone { width: 54px; height: 88px; border: 4px solid #c9a24a; border-radius: 10px; animation: turn 2.4s ease-in-out infinite; }
@keyframes turn { 0%, 25% { transform: rotate(0); } 60%, 100% { transform: rotate(-90deg); } }
@media (prefers-reduced-motion: reduce) { .rotate .phone { animation: none; transform: rotate(-90deg); } }
.rotate.on { display: flex; }
.touch.hide { display: none; }
`;

function place() {
  for (const id of Object.keys(BUTTONS)) {
    const el = root.querySelector(`[data-id="${id}"]`);
    const { x, y, size, opacity } = controls.layout[id];
    el.style.left = `${x * 100}%`;
    el.style.top = `${y * 100}%`;
    el.style.opacity = opacity;
    el.style.setProperty('--k', size);
  }
}

// Celular na vertical: a tela de "gire o celular" cobre tudo, o jogo para de desenhar e volta
// na horizontal sem recarregar. O tamanho do canvas é refeito depois que a rotação assenta
// (o navegador manda eventos de tamanho em sequência, e o primeiro costuma estar errado).
const isPortrait = () => window.innerHeight > window.innerWidth;

function orientationGate(game, rotate) {
  let asleep = false;
  const sync = () => {
    const wait = isPortrait();
    rotate.classList.toggle('on', wait);
    root.classList.toggle('hide', wait);
    if (wait && !asleep) {
      game.loop.sleep();
      asleep = true;
    } else if (!wait && asleep) {
      game.loop.wake(true);
      asleep = false;
    }
    game.scale.refresh();
  };
  const settle = () => {
    sync();
    setTimeout(sync, 150);
    setTimeout(sync, 450);
  };
  for (const type of ['resize', 'orientationchange']) window.addEventListener(type, settle);
  window.visualViewport?.addEventListener('resize', settle);
  screen.orientation?.addEventListener?.('change', settle);
  game.events.once('ready', sync);
}

// Desenha o controle só em aparelhos de toque. Em computador não aparece nada.
export function mountTouchControls(game) {
  if (!wantsTouch() || document.querySelector('.touch')) return;
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);

  root = document.createElement('div');
  root.className = 'touch';
  const single = Object.entries(BUTTONS).filter(([id]) => id !== 'pad');
  root.innerHTML = `
    <div class="ctl-btn pad" data-id="pad">
      <button class="up" aria-label="Cima">▲</button>
      <button class="left" aria-label="Esquerda">◀</button>
      <button class="right" aria-label="Direita">▶</button>
      <button class="down" aria-label="Baixo">▼</button>
    </div>
    ${single.map(([id, label]) => `<button class="ctl-btn ${id}" data-id="${id}">${label}</button>`).join('')}`;
  document.body.append(root);
  const rotate = document.createElement('div');
  rotate.className = 'rotate';
  rotate.innerHTML = '<div class="phone"></div><div>Gire o celular para jogar</div>';
  document.body.append(rotate);
  place();
  orientationGate(game, rotate);

  // Primeiro toque: tela cheia e trava na horizontal, onde o navegador deixar.
  const goLandscape = () => {
    const el = document.documentElement;
    (el.requestFullscreen?.() ?? Promise.resolve())
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {});
  };
  window.addEventListener('pointerdown', goLandscape, { once: true });
  for (const name of ['up', 'down', 'left', 'right']) bind(root.querySelector(`.pad .${name}`), name);
  for (const [name] of single) bind(root.querySelector(`.${name}`), name);

  // Pulo e esquiva só na arena.
  game?.events.on('poststep', () => root.classList.toggle('fight', game.scene.isActive('arena')));
  // Solta tudo se a aba perde o foco, para o herói não andar sozinho.
  window.addEventListener('blur', () => root.querySelectorAll('.on').forEach((b) => b.dispatchEvent(new PointerEvent('pointercancel'))));
}

// Arrastar os botões e ajustar tamanho e opacidade do escolhido.
export function editLayout(onDone) {
  if (!root || editing) return onDone?.();
  editing = true;
  root.classList.add('editing');
  const tune = document.createElement('div');
  tune.className = 'tune';
  tune.innerHTML = `<div class="who"></div>
    <label><span>Tamanho</span><input type="range" class="size" min="0.6" max="1.8" step="0.05"></label>
    <label><span>Opacidade</span><input type="range" class="opacity" min="0.2" max="1" step="0.05"></label>
    <button class="reset">Padrão</button><button class="done">Pronto</button>`;
  root.append(tune);
  let selected = 'attack';
  let drag = null;
  const select = (id) => {
    selected = id;
    root.querySelectorAll('.ctl-btn').forEach((el) => el.classList.toggle('sel', el.dataset.id === id));
    tune.querySelector('.who').textContent = `${BUTTONS[id]}: arraste para mover`;
    for (const key of ['size', 'opacity']) tune.querySelector(`input.${key}`).value = controls.layout[id][key];
  };
  const change = (patch) => {
    controls.layout = { ...controls.layout, [selected]: clampButton({ ...controls.layout[selected], ...patch }) };
    place();
  };
  const down = (event) => {
    const el = event.target.closest('.ctl-btn');
    if (!el) return;
    event.preventDefault();
    select(el.dataset.id);
    const at = controls.layout[selected];
    drag = { id: event.pointerId, dx: at.x - event.clientX / window.innerWidth, dy: at.y - event.clientY / window.innerHeight };
  };
  const move = (event) => {
    if (drag?.id === event.pointerId) change({ x: event.clientX / window.innerWidth + drag.dx, y: event.clientY / window.innerHeight + drag.dy });
  };
  const up = () => { drag = null; };
  root.addEventListener('pointerdown', down);
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
  for (const key of ['size', 'opacity']) tune.querySelector(`input.${key}`).addEventListener('input', (e) => change({ [key]: Number(e.target.value) }));
  tune.querySelector('.reset').addEventListener('click', () => {
    controls.layout = { ...DEFAULT_LAYOUT };
    place();
    select(selected);
  });
  tune.querySelector('.done').addEventListener('click', () => {
    saveControls();
    root.removeEventListener('pointerdown', down);
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    tune.remove();
    root.querySelectorAll('.sel').forEach((el) => el.classList.remove('sel'));
    root.classList.remove('editing');
    editing = false;
    onDone?.();
  });
  select(selected);
}
