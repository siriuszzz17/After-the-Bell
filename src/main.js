import '@fontsource/vt323/400.css';
import Phaser from 'phaser';
import { audio } from './audio/index.js';
import { BootScene } from './scenes/BootScene.js';
import { ChannelingScene } from './scenes/ChannelingScene.js';
import { ForgeScene } from './scenes/ForgeScene.js';
import { AffinityScene } from './scenes/AffinityScene.js';
import { RefineScene } from './scenes/RefineScene.js';
import { ArenaScene } from './scenes/ArenaScene.js';
import { StoryScene } from './scenes/StoryScene.js';
import { CutsceneScene } from './scenes/CutsceneScene.js';
import { MapScene } from './scenes/MapScene.js';
import { InventoryScene } from './scenes/InventoryScene.js';
import { LimboScene } from './scenes/LimboScene.js';
import { CheatsScene } from './scenes/CheatsScene.js';
import { ChoiceScene } from './scenes/ChoiceScene.js';
import { JournalScene } from './scenes/JournalScene.js';
import { PauseScene } from './scenes/PauseScene.js';
import { PortraitScene } from './scenes/PortraitScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { UIScene } from './scenes/UIScene.js';
import { mountTouchControls } from './touch.js';
import { hint, mountKeyboard } from './controls.js';

// Antes do Phaser: a tecla escolhida pelo jogador chega às cenas já traduzida.
mountKeyboard();

// Os avisos ("aperte E") falam do botão de toque ou da tecla escolhida.
const setText = Phaser.GameObjects.Text.prototype.setText;
Phaser.GameObjects.Text.prototype.setText = function adapted(value) {
  return setText.call(this, hint(value));
};

// Texto nítido: o canvas é 640x480 e o FIT amplia para a janela. Texto desenhado em 1x vira borrão
// (ou serrilhado irregular) nessa ampliação. Aqui todo texto nasce em resolução 2x, com filtro suave
// na redução, e com a posição arredondada para não cair entre dois pixels.
const makeText = Phaser.GameObjects.GameObjectFactory.prototype.text;
Phaser.GameObjects.GameObjectFactory.prototype.text = function crispText(x, y, content, style) {
  const text = makeText.call(this, Math.round(x), Math.round(y), hint(content), { resolution: 2, ...style });
  text.texture.setFilter(Phaser.Textures.FilterMode.LINEAR);
  return text;
};

// Navegadores só liberam o som depois de um gesto do jogador; a tecla M liga e desliga.
for (const type of ['keydown', 'pointerdown']) window.addEventListener(type, () => audio.unlock());
window.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() === 'm' && !event.repeat) audio.toggleMute();
});

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 640,
  height: 480,
  backgroundColor: '#17101a',
  pixelArt: true,
  roundPixels: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // A ordem importa: o minigame cobre o mapa e a UI desenha por cima de tudo.
  scene: [BootScene, TitleScene, MapScene, CutsceneScene, ChannelingScene, ForgeScene, ArenaScene, StoryScene, AffinityScene, PortraitScene, RefineScene, UIScene, PauseScene, InventoryScene, LimboScene, CheatsScene, ChoiceScene, JournalScene],
});

// Cheat de velocidade (aba Cheats): acelera tweens e relógios de todas as cenas, sem mexer no som.
game.events.on(Phaser.Core.Events.PRE_STEP, () => {
  const speed = game.registry.get('cheats')?.speed ?? 1;
  for (const scene of game.scene.scenes) {
    if (scene.tweens) scene.tweens.timeScale = speed;
    if (scene.time) scene.time.timeScale = speed;
  }
});

mountTouchControls(game);

// Só no desenvolvimento, para inspecionar o jogo pelo console.
if (import.meta.env.DEV) Object.assign(window, { game, audio });
