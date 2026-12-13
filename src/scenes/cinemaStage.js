// A tela das cutscenes: um quadro 320x240 pintado por código, ampliado, com barras e legenda.
import { createFrame, H, W } from '../graphics/cinemaArt.js';
import { TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const FRAME_MS = 1000 / 30; // cadência de vídeo

export function createStage(scene, key, { top = 40, bottom = 62 } = {}) {
  if (scene.textures.exists(key)) scene.textures.remove(key);
  const texture = scene.textures.createCanvas(key, W, H);
  const image = texture.getContext().createImageData(W, H);
  const frame = createFrame();
  const view = scene.add.image(320, 240, key).setScale(2);
  scene.add.rectangle(0, 0, 640, top, 0x05030a).setOrigin(0).setDepth(5);
  scene.add.rectangle(0, 480 - bottom, 640, bottom, 0x05030a).setOrigin(0).setDepth(5);
  const caption = scene.add.text(320, 480 - bottom / 2, '', { fontFamily: FONT, fontSize: '26px', color: TEXT.cream, align: 'center', wordWrap: { width: 600 } }).setOrigin(0.5).setDepth(6);
  let wait = 0;
  return {
    spare: createFrame(),
    caption(value) {
      if (caption.text === value) return;
      caption.setText(value).setAlpha(0);
      scene.tweens.add({ targets: caption, alpha: 1, duration: 260 });
    },
    // zoom em torno de um ponto do quadro, como uma câmera que se aproxima
    camera(zoom, fx = 160, fy = 120) {
      view.setScale(2 * zoom).setPosition(320 - (fx - 160) * 2 * (zoom - 1), 240 - (fy - 120) * 2 * (zoom - 1));
    },
    // `paint(frame)` só roda na cadência do vídeo
    draw(delta, paint) {
      wait -= delta;
      if (wait > 0) return;
      wait = Math.max(0, wait + FRAME_MS);
      paint(frame);
      image.data.set(frame.data);
      texture.getContext().putImageData(image, 0, 0);
      texture.refresh();
    },
  };
}
