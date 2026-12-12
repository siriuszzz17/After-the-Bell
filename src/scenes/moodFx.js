import { lightsOf, moodFor } from '../data/mood.js';
import { calm } from './aftermathFx.js';
import { TILE } from './grid.js';

const FALL = {
  ash: { speedY: { min: 8, max: 24 }, speedX: { min: -16, max: -4 }, lifespan: 9000, frequency: 110, alpha: 0.55 },
  spore: { speedY: { min: -12, max: 6 }, speedX: { min: -8, max: 8 }, lifespan: 6000, frequency: 200, alpha: 0.85 },
  mote: { speedY: { min: -10, max: -3 }, speedX: { min: -4, max: 4 }, lifespan: 6000, frequency: 320, alpha: 0.45 },
};

// Monta o clima do mapa. Devolve a função que mantém o escuro centrado no herói.
export function applyMood(scene, mapId, story) {
  const mood = moodFor(mapId, story);
  const { width, height } = scene.scale;
  const fixed = (thing, depth) => thing.setScrollFactor(0).setDepth(depth);

  fixed(scene.add.rectangle(0, 0, width, height, mood.tint, mood.veil).setOrigin(0), 9000);

  for (const light of lightsOf(scene.map)) {
    const size = (light.radius * 2) / 256;
    const glow = scene.add.image(light.x * TILE, light.y * TILE, 'halo').setTint(light.color).setScale(size * (mood.dark ? 1 : 0.5)).setDepth(9002);
    glow.setAlpha(mood.dark ? 0.75 : 0.25);
    if (light.flicker && !calm()) {
      scene.tweens.add({ targets: glow, alpha: glow.alpha * 0.65, scale: glow.scale * 0.93, duration: 140 + Math.random() * 220, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
  }

  if (mood.fog) {
    for (const [y, alpha, drift] of [[height - 150, mood.fog, 46000], [40, mood.fog * 0.6, 70000]]) {
      const fog = fixed(scene.add.tileSprite(0, y, width, 192, 'fog').setOrigin(0).setTint(mood.fogTint).setAlpha(alpha), 9001);
      if (!calm()) scene.tweens.add({ targets: fog, tilePositionX: 512, duration: drift, repeat: -1 });
    }
  }

  const fall = FALL[mood.particle];
  fixed(scene.add.particles(0, 0, mood.particle, {
    x: { min: 0, max: width + 80 },
    y: mood.particle === 'ash' ? { min: -20, max: height } : { min: 30, max: height },
    speedX: fall.speedX,
    speedY: fall.speedY,
    lifespan: fall.lifespan,
    scale: { min: 0.5, max: 1.1 },
    alpha: { values: [0, fall.alpha, fall.alpha, 0] },
    frequency: calm() ? fall.frequency * 4 : fall.frequency,
    advance: fall.lifespan,
  }), 9003);

  if (mood.fringe) fixed(scene.add.image(0, 0, 'fringe').setOrigin(0), 9005);
  if (!mood.dark) {
    fixed(scene.add.image(0, 0, 'vignette-soft').setOrigin(0), 9004);
    return () => {};
  }
  const shroud = fixed(scene.add.image(0, 0, 'shroud').setAlpha(mood.dark), 9004);
  const follow = () => {
    const camera = scene.cameras.main;
    shroud.setPosition(scene.sprite.x - camera.scrollX, scene.sprite.y - 20 - camera.scrollY);
  };
  follow();
  return follow;
}
