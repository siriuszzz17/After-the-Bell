// Controles na tela para celular: botões que mandam as mesmas teclas que o teclado manda,
// então nenhuma cena precisa saber se o jogador usa toque ou teclado.
const KEYS = {
  up: { key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 },
  down: { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 },
  left: { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 },
  right: { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 },
  action: { key: ' ', code: 'Space', keyCode: 32 },
  menu: { key: 'Escape', code: 'Escape', keyCode: 27 },
  bag: { key: 'i', code: 'KeyI', keyCode: 73 },
};

export const wantsTouch = () =>
  typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

function send(type, spec) {
  const event = new KeyboardEvent(type, { key: spec.key, code: spec.code, bubbles: true, cancelable: true });
  // Alguns navegadores ignoram keyCode no construtor, e o Phaser lê só ele.
  Object.defineProperty(event, 'keyCode', { get: () => spec.keyCode });
  Object.defineProperty(event, 'which', { get: () => spec.keyCode });
  window.dispatchEvent(event);
}

function bind(button, name) {
  const spec = KEYS[name];
  const down = new Set();
  const release = (event) => {
    if (!down.delete(event.pointerId)) return;
    if (!down.size) {
      button.classList.remove('on');
      send('keyup', spec);
    }
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    if (!down.size) {
      button.classList.add('on');
      send('keydown', spec);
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
.touch button { pointer-events: auto; touch-action: none; font: 22px/1 'VT323', monospace; color: #fff6e0;
  background: rgba(34, 24, 54, .72); border: 2px solid #c9a24a; border-radius: 14px;
  box-shadow: 0 3px 0 rgba(8, 4, 16, .6); -webkit-tap-highlight-color: transparent; padding: 0; }
.touch button.on { background: rgba(120, 82, 170, .85); transform: translateY(2px); box-shadow: 0 1px 0 rgba(8, 4, 16, .6); }
.touch .pad { position: absolute; left: max(12px, env(safe-area-inset-left)); bottom: max(14px, env(safe-area-inset-bottom));
  width: calc(var(--s) * 2.7); height: calc(var(--s) * 2.7); }
.touch .pad button { position: absolute; width: var(--s); height: var(--s); font-size: 34px; }
.touch .pad .up { left: 50%; top: 0; margin-left: calc(var(--s) / -2); }
.touch .pad .down { left: 50%; bottom: 0; margin-left: calc(var(--s) / -2); }
.touch .pad .left { left: 0; top: 50%; margin-top: calc(var(--s) / -2); }
.touch .pad .right { right: 0; top: 50%; margin-top: calc(var(--s) / -2); }
.touch .acts { position: absolute; right: max(12px, env(safe-area-inset-right)); bottom: max(14px, env(safe-area-inset-bottom));
  width: calc(var(--s) * 2.3); height: calc(var(--s) * 2.3); }
.touch .acts button { position: absolute; border-radius: 50%; }
.touch .act { right: 0; bottom: 0; width: calc(var(--s) * 1.3); height: calc(var(--s) * 1.3); font-size: 30px; border-color: #f2c14e; }
.touch .menu, .touch .bag { width: calc(var(--s) * .8); height: calc(var(--s) * .8); font-size: 20px; }
.touch .menu { left: 0; top: 0; }
.touch .bag { left: 0; bottom: 0; }
.rotate { display: none; position: fixed; inset: 0; z-index: 20; background: #17101a; color: #fff6e0; text-align: center;
  font: 30px/1.3 'VT323', monospace; align-items: center; justify-content: center; flex-direction: column; gap: 18px; padding: 24px; }
.rotate .phone { width: 54px; height: 88px; border: 4px solid #c9a24a; border-radius: 10px; animation: turn 2.4s ease-in-out infinite; }
@keyframes turn { 0%, 25% { transform: rotate(0); } 60%, 100% { transform: rotate(-90deg); } }
@media (prefers-reduced-motion: reduce) { .rotate .phone { animation: none; transform: rotate(-90deg); } }
@media (orientation: portrait) { .rotate { display: flex; } .touch { display: none; } }
@media (orientation: landscape) { .touch button { opacity: .8; } }
`;

// Desenha o controle só em aparelhos de toque. Em computador não aparece nada.
export function mountTouchControls() {
  if (!wantsTouch() || document.querySelector('.touch')) return;
  const style = document.createElement('style');
  style.textContent = STYLE;
  document.head.append(style);

  const root = document.createElement('div');
  root.className = 'touch';
  root.innerHTML = `
    <div class="pad">
      <button class="up" aria-label="Cima">▲</button>
      <button class="left" aria-label="Esquerda">◀</button>
      <button class="right" aria-label="Direita">▶</button>
      <button class="down" aria-label="Baixo">▼</button>
    </div>
    <div class="acts">
      <button class="menu" aria-label="Menu">Menu</button>
      <button class="bag" aria-label="Inventário">Bolsa</button>
      <button class="act" aria-label="Ação">Ação</button>
    </div>`;
  document.body.append(root);
  const hint = document.createElement('div');
  hint.className = 'rotate';
  hint.innerHTML = '<div class="phone"></div><div>Gire o celular para jogar</div>';
  document.body.append(hint);

  // Primeiro toque: tela cheia e trava na horizontal, onde o navegador deixar.
  const goLandscape = () => {
    const el = document.documentElement;
    (el.requestFullscreen?.() ?? Promise.resolve())
      .then(() => screen.orientation?.lock?.('landscape'))
      .catch(() => {});
  };
  window.addEventListener('pointerdown', goLandscape, { once: true });
  for (const name of ['up', 'down', 'left', 'right']) bind(root.querySelector(`.${name}`), name);
  bind(root.querySelector('.act'), 'action');
  bind(root.querySelector('.menu'), 'menu');
  bind(root.querySelector('.bag'), 'bag');

  // Solta tudo se a aba perde o foco, para o herói não andar sozinho.
  window.addEventListener('blur', () => root.querySelectorAll('.on').forEach((b) => b.dispatchEvent(new PointerEvent('pointercancel'))));
}
