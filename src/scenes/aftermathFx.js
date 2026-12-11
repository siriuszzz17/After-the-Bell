import { audio } from '../audio/index.js';
// Efeitos do mundo pós-fenda. Só desenho: nenhuma regra do jogo mora aqui.
// Regra de ouro: nada de clarão nem de mistura aditiva em tela cheia. O roxo
// sugere perigo sem atrapalhar a leitura da cena.
export const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function shake(scene, duration, force) {
  if (force >= 0.006) audio.play('thud', { volume: Math.min(1, force * 55) });
  if (!calm()) scene.cameras.main.shake(duration, force);
}

// O clima de cada hora: a cor e a opacidade do véu, e se há partículas no ar.
// O véu é uma camada translúcida comum. Modos de mistura (MULTIPLY, ADD) variam entre
// placas de vídeo e já deixaram a tela toda opaca, então ficam de fora.
const MOODS = {
  rift: { tint: 0x2a1450, veil: 0.34, motes: true },
  night: { tint: 0x0c1440, veil: 0.5, motes: false },
};

// Véu translúcido, vinheta e, no clima da fenda, poucas partículas escuras subindo devagar.
export function atmosphere(scene, mood = 'rift', lights = []) {
  const { width, height } = scene.scale;
  const { tint, veil, motes } = MOODS[mood];
  scene.add.rectangle(0, 0, width, height, tint, veil).setOrigin(0).setScrollFactor(0).setDepth(9000);
  scene.add.image(0, 0, 'vignette').setOrigin(0).setScrollFactor(0).setDepth(9003);

  // Luz quente do abajur: círculos sobrepostos e bem fracos formam um degradê.
  for (const { x, y } of lights) {
    const glow = scene.add.graphics().setDepth(9002);
    for (let radius = 150; radius > 20; radius -= 14) glow.fillStyle(0xffb86b, 0.025).fillCircle(x, y, radius);
  }

  if (!motes) return;
  scene.add
    .particles(0, 0, 'mote', {
      x: { min: 0, max: width },
      y: { min: 40, max: height },
      lifespan: 5000,
      speedY: { min: -14, max: -5 },
      speedX: { min: -4, max: 4 },
      scale: { min: 0.6, max: 1 },
      alpha: { values: [0, 0.45, 0] },
      frequency: calm() ? 700 : 260,
      advance: 5000,
    })
    .setScrollFactor(0)
    .setDepth(9001);
}

// Onde fica a cabeça de cada adormecido na textura (em pixels da arte, que a tela amplia 2x): tipo -> [x, y, altura da textura].
const HEADS = { sofa: [13, 11, 30], bed: [16, 15, 52] };
const FALLEN_HEAD = [6, 6, 16]; // todo "fallen-*": cabeça à esquerda do corpo deitado
const SCALE = 2;

export function headOf(object, tile) {
  const { type, x, y, h = 1 } = object;
  const spot = type.startsWith('fallen-') ? FALLEN_HEAD : type === 'sofa-mom' ? HEADS.sofa : type === 'bed-nina' ? HEADS.bed : null;
  if (!spot) return null;
  const [hx, hy, texH] = spot;
  return { x: x * tile + hx * SCALE, y: (y + h) * tile - texH * SCALE + hy * SCALE };
}

// Fiapos de Ícor roxo saem devagar da cabeça de quem está desmaiado, como se a fenda os sugasse.
// Poucos, lentos e translúcidos: sem clarão e sem mistura aditiva.
export function sleepWisps(scene, objects, tile) {
  const reduced = calm();
  for (const object of objects) {
    const head = headOf(object, tile);
    if (!head) continue;
    scene.add
      .particles(head.x, head.y, 'mote', {
        x: { min: -5, max: 5 },
        speedY: { min: -34, max: -16 },
        speedX: reduced ? 0 : { min: -6, max: 6 },
        quantity: 2,
        lifespan: 2600,
        scale: { start: 2.2, end: 0.6 },
        alpha: { values: [0, 0.8, 0] },
        tint: [0xb48cff, 0x8f5fd8, 0xd2b6ff],
        frequency: reduced ? 1400 : 300 + Math.floor(Math.random() * 200),
        advance: 2600,
      })
      .setDepth((object.y + (object.h ?? 1)) * tile + 3);
  }
}

// Alerta de perigo: "!" sobre o protagonista e um pulso discreto nas bordas.
export function alert(scene, sprite) {
  audio.play('alert');
  const mark = scene.add.image(sprite.x, sprite.y - 52, 'alert').setOrigin(0.5, 1).setDepth(10001);
  scene.tweens.add({ targets: mark, y: mark.y - 8, duration: 110, yoyo: true, repeat: 1 });
  scene.time.delayedCall(800, () => mark.destroy());

  const { width, height } = scene.scale;
  const edge = scene.add.graphics().setScrollFactor(0).setDepth(9500);
  edge.lineStyle(10, 0x8f4fd0, 0.45).strokeRect(5, 5, width - 10, height - 10);
  edge.lineStyle(24, 0x8f4fd0, 0.12).strokeRect(12, 12, width - 24, height - 24);
  scene.tweens.add({ targets: edge, alpha: 0, duration: 700, onComplete: () => edge.destroy() });
}

export function burst(scene, x, y, count = 40) {
  audio.play('poof', { volume: Math.min(1, count / 40) });
  const emitter = scene.add
    .particles(x, y, 'mote', {
      speed: { min: 40, max: 200 },
      lifespan: { min: 300, max: 800 },
      scale: { start: 1.6, end: 0 },
      alpha: { start: 0.85, end: 0 },
      emitting: false,
    })
    .setDepth(9600);
  emitter.explode(count);
  scene.time.delayedCall(1000, () => emitter.destroy());
}

// A onda: arcos finos que se abrem a partir do peito, na direção do alvo.
export function releaseWave(scene, from, to, onHit) {
  audio.play('wave');
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const wave = scene.add.graphics().setDepth(9600);
  const arc = (radius, thickness, color, alpha, spread) => {
    wave.lineStyle(thickness, color, alpha);
    wave.beginPath();
    wave.arc(from.x, from.y, Math.max(radius, 1), angle - spread, angle + spread);
    wave.strokePath();
  };
  burst(scene, from.x, from.y, 18);
  scene.tweens.addCounter({
    from: 0,
    to: distance,
    duration: 420,
    ease: 'Quad.easeIn',
    onUpdate: (tween) => {
      const radius = tween.getValue();
      wave.clear();
      arc(radius, 12, 0x4a1f7a, 0.55, 0.7);
      arc(radius, 5, 0x8f63cf, 0.95, 0.6);
      arc(radius, 2, 0xc9b0f0, 0.9, 0.45);
      arc(radius - 20, 4, 0x6a3fa8, 0.4, 0.5);
    },
    onComplete: () => {
      scene.tweens.add({ targets: wave, alpha: 0, duration: 200, onComplete: () => wave.destroy() });
      onHit();
    },
  });
}

// A Energia Bruta sai do que sobrou do monstro e entra no protagonista.
export function absorb(scene, from, sprite, onDone) {
  audio.play('absorb');
  const COUNT = 7;
  let arrived = 0;
  for (let i = 0; i < COUNT; i++) {
    const angle = (i / COUNT) * Math.PI * 2;
    const orb = scene.add.image(from.x, from.y, 'raw-orb').setDepth(9600);
    scene.tweens.chain({
      targets: orb,
      tweens: [
        { x: from.x + Math.cos(angle) * 46, y: from.y + Math.sin(angle) * 30, duration: 380, ease: 'Quad.easeOut' },
        { x: sprite.x, y: sprite.y - 22, scale: 0.4, delay: 200 + i * 80, duration: 420, ease: 'Quad.easeIn' },
      ],
      onComplete: () => {
        orb.destroy();
        sprite.setTint(0xb89ae0);
        scene.time.delayedCall(70, () => sprite.clearTint());
        if (++arrived === COUNT) onDone();
      },
    });
  }
}
