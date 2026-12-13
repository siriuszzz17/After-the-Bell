import { BOLT_H, BOLT_W, BOLTS, FIRES } from '../graphics/titleArt.js';
import { CAPE, CAPE_FRAMES } from '../graphics/capeArt.js';
import { HAIR_FRAMES, HERO } from '../graphics/heroTitleArt.js';
import { audio } from '../audio/index.js';

// O palco da tela de título: camadas, capa ao vento, chuva, fogos e raios.
// Sem clarão de tela cheia e sem modos de mistura; com "reduzir movimento" o céu fica quieto.
const AT = { x: 372, y: 100 }; // canto do herói na tela

export function titleBackdrop(scene, still) {
  const { add, time, tweens } = scene;
  add.image(0, 0, 'title-sky').setOrigin(0);
  const clouds = add.tileSprite(0, 0, 640, 256, 'title-clouds').setOrigin(0).setDepth(1);
  const glow = add.image(0, 0, 'title-glow').setDepth(2).setAlpha(0);
  const bolt = add.image(0, 0, 'title-bolt-0').setOrigin(0).setDepth(3).setAlpha(0);
  add.image(0, 0, 'title-city').setOrigin(0).setDepth(4);

  const fires = FIRES.map(([x, y]) => {
    add.particles(x, y, 'ash', {
      speedY: { min: -26, max: -10 }, speedX: { min: -12, max: 4 }, lifespan: 2200, frequency: still ? 900 : 260,
      scale: { start: 0.8, end: 0.2 }, alpha: { start: 0.85, end: 0 }, tint: [0xffb060, 0xff6a30],
    }).setDepth(5);
    return add.image(x, y, 'title-glow').setDepth(5).setTint(0xff8a3c).setScale(0.22).setAlpha(0.45);
  });
  const fog = add.tileSprite(0, 320, 640, 192, 'fog').setOrigin(0).setDepth(6).setTint(0x8fa8d8).setAlpha(0.28);

  // um halo frio atrás do herói, para o casaco escuro não sumir na cidade
  add.image(AT.x + 120, AT.y + 150, 'title-glow').setDepth(7).setScale(1.2, 1.5).setAlpha(0.3).setTint(0x9a78ff);
  add.image(0, 400, 'title-ledge').setOrigin(0).setDepth(8);
  const [nx, ny] = HERO.neck;
  const cape = add.image(AT.x + nx - CAPE.anchor[0], AT.y + ny - CAPE.anchor[1], 'title-cape-0').setOrigin(0).setDepth(9);
  add.image(AT.x, AT.y, 'title-body').setOrigin(0).setDepth(10);
  const head = add.image(AT.x, AT.y, 'title-head-0').setOrigin(0).setDepth(11);
  const rim = add.image(AT.x, AT.y, 'title-rim').setOrigin(0).setDepth(12).setAlpha(0);

  add.particles(0, 0, 'ash', {
    x: { min: 0, max: 760 }, y: { min: -10, max: 480 }, speedX: { min: -40, max: -14 }, speedY: { min: 6, max: 24 },
    lifespan: 8000, scale: { min: 0.4, max: 1 }, alpha: { values: [0, 0.6, 0] }, frequency: still ? 900 : 110, advance: 8000,
  }).setDepth(13);

  if (still) return;

  if (!scene.textures.exists('title-drop')) {
    const g = scene.make.graphics({ add: false });
    g.lineStyle(1, 0xaebcf0, 1).lineBetween(5, 0, 0, 13).generateTexture('title-drop', 6, 14).destroy();
  }
  add.particles(0, 0, 'title-drop', {
    x: { min: 0, max: 820 }, y: -20, speedX: -190, speedY: { min: 480, max: 600 }, lifespan: 1000, frequency: 22, quantity: 2, alpha: 0.28,
  }).setDepth(14);

  tweens.add({ targets: clouds, tilePositionX: 512, duration: 70000, repeat: -1 });
  tweens.add({ targets: fog, tilePositionX: 512, duration: 45000, repeat: -1 });
  let tick = 0;
  time.addEvent({
    delay: 70,
    loop: true,
    callback: () => {
      tick++;
      cape.setTexture(`title-cape-${tick % CAPE_FRAMES}`);
      if (tick % 2 === 0) head.setTexture(`title-head-${(tick / 2) % HAIR_FRAMES}`);
      for (const fire of fires) fire.setAlpha(0.35 + Math.random() * 0.25);
    },
  });

  const strike = () => {
    const x = Math.random() * (640 - BOLT_W);
    bolt.setTexture(`title-bolt-${Math.floor(Math.random() * BOLTS)}`).setPosition(x, -6).setFlipX(Math.random() < 0.5);
    glow.setPosition(x + BOLT_W / 2, BOLT_H * 0.3).setScale(1.9, 1.5);
    // duas piscadas: o golpe e o repique
    for (const [target, peak] of [[bolt, 1], [glow, 0.5], [rim, 0.75]]) {
      tweens.chain({
        targets: target,
        tweens: [
          { alpha: peak, duration: 40 },
          { alpha: peak * 0.15, duration: 90 },
          { alpha: peak * 0.85, duration: 50 },
          { alpha: 0, duration: 420, ease: 'Quad.easeOut' },
        ],
      });
    }
    time.delayedCall(250 + Math.random() * 600, () => audio.play('thunder'));
    time.delayedCall(2600 + Math.random() * 4600, strike);
  };
  time.delayedCall(900, strike);
}
