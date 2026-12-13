import { AFFINITY_ART } from './affinityArt.js';
import { CORE_ART } from './coreArt.js';
import { INDOOR_ART } from './indoorArt.js';
import { OUTDOOR_ART } from './outdoorArt.js';
import { REGION_ART } from './regionArt.js';
import { RIFT_ART } from './riftArt.js';
import { surface } from './sculpt.js';
import { upload } from './upload.js';

// Pinta, uma vez, o chão, as construções e os móveis dos mapas.
export function worldTextures(scene) {
  const named = (art, prefix) => Object.entries(art).map(([id, entry]) => [`${prefix}-${id}`, entry]);
  const all = [...Object.entries({ ...OUTDOOR_ART, ...INDOOR_ART, ...REGION_ART, ...RIFT_ART }), ...named(AFFINITY_ART, 'affinity'), ...named(CORE_ART, 'core')];
  for (const [key, [w, h, paint]] of all) {
    if (scene.textures.exists(key)) continue;
    const s = surface(w, h);
    paint(s);
    upload(scene, key, s);
  }
}
