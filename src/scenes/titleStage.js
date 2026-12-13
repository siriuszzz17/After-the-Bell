import { BOLT_H, BOLT_W, BOLTS } from '../graphics/titleArt.js';
import { HAIR_FRAMES, HERO } from '../graphics/heroTitleArt.js';
import { audio } from '../audio/index.js';

// O palco da tela de título: breu, o close do herói, vento, chuva e raios.
// Sem clarão de tela cheia e sem modos de mistura. Chuva, vento e cabelo andam sempre (pedido do autor);
// com "reduzir movimento" (`still`) não há raios nem o balanço da respiração.
const AT = { x: 232, y: 0 }; // canto do retrato na tela
const PX = HERO.scale;
const spot = ([x, y]) => [AT.x + x * PX, AT.y + y * PX];

// Uma gota inclinada como o vento a leva.
function drop(scene, key, length, width, color) {
  if (scene.textures.exists(key)) return;
  const lean = Math.round(length * 0.42);
  const g = scene.make.graphics({ add: false });
  g.lineStyle(width, color, 1).lineBetween(lean, 0, 0, length).generateTexture(key, lean + width, length + 1).destroy();
}

function rain(scene, key, depth, speed, frequency, alpha) {
  return scene.add.particles(0, 0, key, {
    x: { min: 0, max: 900 }, y: -30, speedX: -speed * 0.42, speedY: speed, lifespan: (540 / speed) * 1000,
    frequency, alpha, advance: 2000,
  }).setDepth(depth);
}

export function titleBackdrop(scene, still) {
  const { add, time, tweens } = scene;
  add.rectangle(0, 0, 640, 480, 0x020104).setOrigin(0);
  const glow = add.image(0, 0, 'title-glow').setDepth(1).setAlpha(0);
  const bolt = add.image(0, 0, 'title-bolt-0').setOrigin(0).setDepth(2).setAlpha(0);
  const mist = add.tileSprite(0, 290, 640, 192, 'fog').setOrigin(0).setDepth(3).setTint(0x38506a).setAlpha(0.22);

  drop(scene, 'title-drop-far', 9, 1, 0x4a5a86);
  drop(scene, 'title-drop', 15, 1, 0xaebcf0);
  drop(scene, 'title-drop-near', 30, 2, 0xc8d6ff);
  rain(scene, 'title-drop-far', 4, 420, 8, 0.75);

  const hero = add.image(AT.x, AT.y, 'title-hero-0').setOrigin(0).setScale(PX).setDepth(8);
  const rim = add.image(AT.x, AT.y, 'title-rim').setOrigin(0).setScale(PX).setDepth(9).setAlpha(0);
  const red = add.image(...spot(HERO.eye), 'title-glow').setDepth(9).setTint(0xff3040).setScale(0.14).setAlpha(0.14);

  rain(scene, 'title-drop', 11, 620, 20, 0.5);
  rain(scene, 'title-drop-near', 16, 920, 90, 0.34);

  // respingos onde a chuva bate nos ombros
  for (const shoulder of HERO.shoulders) {
    const [x, y] = spot(shoulder);
    add.particles(x, y, 'ash', {
      x: { min: -44, max: 44 }, y: { min: -10, max: 12 }, speedX: { min: -50, max: 20 }, speedY: { min: -70, max: -25 },
      gravityY: 420, lifespan: 260, frequency: 55, scale: { start: 0.45, end: 0.15 }, alpha: { start: 0.75, end: 0 }, tint: 0xc8d6ff,
    }).setDepth(12);
  }

  // o vento: folhas de cinza que atravessam a tela e riscos claros em cada rajada
  const debris = add.particles(0, 0, 'ash', {
    x: 660, y: { min: 20, max: 470 }, speedX: { min: -260, max: -130 }, speedY: { min: -30, max: 40 }, lifespan: 5200,
    scale: { min: 0.4, max: 1.3 }, rotate: { start: 0, end: -540 }, alpha: { values: [0, 0.75, 0.75, 0] }, frequency: 90, advance: 5000,
  }).setDepth(15);
  if (!scene.textures.exists('title-gust')) {
    const g = scene.make.graphics({ add: false });
    for (let x = 0; x < 160; x += 4) g.fillStyle(0xdfe8ff, Math.sin((x / 160) * Math.PI)).fillRect(x, Math.round(Math.sin(x / 34) * 3) + 4, 4, 1);
    g.generateTexture('title-gust', 160, 10).destroy();
  }
  const gust = () => {
    const strength = 0.6 + Math.random() * 0.8;
    for (let i = 0; i < 3 + Math.floor(Math.random() * 4); i++) {
      const y = 30 + Math.random() * 420;
      const streak = add.image(680 + Math.random() * 120, y, 'title-gust').setDepth(14).setAlpha(0.1 + 0.16 * strength).setScale(0.7 + Math.random(), 1);
      tweens.add({ targets: streak, x: -220, y: y + 10 + Math.random() * 24, duration: 900 / strength + Math.random() * 500, delay: i * 90, onComplete: () => streak.destroy() });
    }
    debris.explode(Math.round(10 * strength), 660, 80 + Math.random() * 320);
    time.delayedCall(1400 + Math.random() * 2600, gust);
  };
  time.delayedCall(500, gust);

  tweens.add({ targets: mist, tilePositionX: 512, duration: 16000, repeat: -1 });
  tweens.add({ targets: red, alpha: 0.3, duration: 2300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

  let tick = 0;
  let blink = 0;
  time.addEvent({
    delay: 90,
    loop: true,
    callback: () => {
      tick++;
      if (blink > 0) blink--;
      else if (Math.random() < 0.02) blink = 2;
      hero.setTexture(`title-hero-${blink ? 'shut-' : ''}${tick % HAIR_FRAMES}`);
    },
  });

  if (still) return;

  // respiração: dois pixels da tela para cima e para baixo
  time.addEvent({
    delay: 1900,
    loop: true,
    callback: () => {
      const y = hero.y === AT.y ? AT.y + 2 : AT.y;
      hero.setY(y);
      rim.setY(y);
    },
  });

  const strike = () => {
    const x = Math.random() * (640 - BOLT_W);
    bolt.setTexture(`title-bolt-${Math.floor(Math.random() * BOLTS)}`).setPosition(x, -6).setFlipX(Math.random() < 0.5);
    glow.setPosition(x + BOLT_W / 2, BOLT_H * 0.3).setScale(1.9, 1.5);
    // duas piscadas: o golpe e o repique
    for (const [target, peak] of [[bolt, 1], [glow, 0.4], [rim, 0.8]]) {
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
