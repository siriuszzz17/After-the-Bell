import '@fontsource/vt323/400.css';
import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene.js';
import { ChannelingScene } from './scenes/ChannelingScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { CutsceneScene } from './scenes/CutsceneScene.js';
import { MapScene } from './scenes/MapScene.js';
import { PortraitScene } from './scenes/PortraitScene.js';
import { TitleScene } from './scenes/TitleScene.js';
import { UIScene } from './scenes/UIScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 640,
  height: 480,
  backgroundColor: '#17101a',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  // A ordem importa: o minigame cobre o mapa e a UI desenha por cima de tudo.
  scene: [BootScene, TitleScene, MapScene, CutsceneScene, ChannelingScene, BattleScene, PortraitScene, UIScene],
});

// Só no desenvolvimento, para inspecionar o jogo pelo console.
if (import.meta.env.DEV) window.game = game;
