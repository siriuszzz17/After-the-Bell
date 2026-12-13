// O núcleo vivo na tela. Cada quadro é pintado só na primeira vez que aparece (depois fica guardado
// como textura), então abrir a tela não trava. Com "reduzir movimento", a energia anda bem devagar:
// é o que há dentro do cristal que se mexe, a tela não se desloca.
import { CORE_ART, CORE_FRAMES } from '../graphics/coreArt.js';
import { surface } from '../graphics/sculpt.js';
import { upload } from '../graphics/upload.js';
import { calm } from './aftermathFx.js';

const FPS = 18;
const CALM_FPS = 7;

function frameKey(scene, stage, frame) {
  if (!frame) return `core-${stage}`;
  const key = `core-${stage}-${frame}`;
  if (!scene.textures.exists(key)) {
    const [w, h, paint] = CORE_ART[stage];
    const s = surface(w, h);
    paint(s, frame);
    upload(scene, key, s);
  }
  return key;
}

export function liveCore(scene, x, y, stage) {
  const image = scene.add.image(x, y, `core-${stage}`);
  let frame = 0;
  const clock = scene.time.addEvent({
    delay: 1000 / (calm() ? CALM_FPS : FPS),
    loop: true,
    callback: () => {
      frame = (frame + 1) % CORE_FRAMES;
      image.setTexture(frameKey(scene, stage, frame));
    },
  });
  image.once('destroy', () => clock.remove());
  return image;
}
