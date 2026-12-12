import { INDOOR_ART } from './indoorArt.js';
import { OUTDOOR_ART } from './outdoorArt.js';
import { surface } from './sculpt.js';
import { upload } from './upload.js';

// Pinta, uma vez, o chão, as construções e os móveis dos mapas.
export function worldTextures(scene) {
  for (const [key, [w, h, paint]] of Object.entries({ ...OUTDOOR_ART, ...INDOOR_ART })) {
    if (scene.textures.exists(key)) continue;
    const s = surface(w, h);
    paint(s);
    upload(scene, key, s);
  }
}
