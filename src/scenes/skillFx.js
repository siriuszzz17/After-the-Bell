import { drawBeam, drawNova, drawShot } from '../graphics/skillArt.js';
import { audio } from '../audio/index.js';

// Anima uma técnica na luta por turnos: prepara, viaja e estoura no alvo. `onHit` no momento do impacto.
export function castSkill(scene, skill, from, to, onHit) {
  const g = scene.add.graphics().setDepth(5);
  const reduced = scene.reduced;
  const home = scene.hero.x;
  let time = 0;
  const run = (duration, draw, done, ease = 'Linear') => {
    const state = { t: 0 };
    scene.tweens.add({
      targets: state, t: 1, duration, ease,
      onUpdate: () => {
        time += 0.016;
        g.clear();
        draw(state.t);
      },
      onComplete: () => done(),
    });
  };
  const burst = (at, radius) => {
    audio.play(skill.kind === 'ward' ? 'heal' : 'thud');
    if (!reduced && skill.kind !== 'ward') scene.cameras.main.shake(180 + skill.cost * 80, 0.004 * skill.cost);
    onHit();
    run(520, (p) => drawNova(g, skill, at.x, at.y, p, radius, time), () => g.destroy());
  };
  // Concentração: o Ícor se junta antes de sair.
  const charge = (next) => run(320, (p) => {
    g.fillStyle(skill.color, 0.3).fillCircle(from.x, from.y, 46 * (1 - p) + 8);
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + p * 4;
      const r = 64 * (1 - p) + 6;
      g.fillStyle(skill.light, p).fillCircle(from.x + Math.cos(a) * r, from.y + Math.sin(a) * r, 2 + p * 2);
    }
  }, next);
  audio.play('charge');
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  charge(() => {
    audio.play('wave');
    if (skill.kind === 'ward') return burst(from, 90);
    if (skill.kind === 'nova') return burst(to, 130);
    if (skill.kind === 'beam') {
      return run(520, (p) => drawBeam(g, skill, to.x, to.y + 30, p, time), () => burst(to, 90));
    }
    if (skill.kind === 'rain') {
      return run(620, (p) => {
        for (let i = 0; i < 5; i++) {
          const k = Math.min(1, Math.max(0, p * 1.8 - i * 0.18));
          if (k > 0 && k < 1) drawShot(g, skill, to.x - 80 + i * 40 - (1 - k) * 50, -20 + (to.y + 20) * k, 1.35, 13, time + i);
        }
      }, () => burst(to, 100));
    }
    if (skill.kind === 'dash') {
      scene.tweens.add({ targets: scene.hero, x: to.x - 90, duration: 200, yoyo: true, hold: 140, ease: 'Cubic.easeIn', onComplete: () => scene.hero.setX(home) });
      return run(240, (p) => {
        for (let i = 0; i < 6; i++) g.lineStyle(7 - i, i % 2 ? skill.color : skill.light, 0.8 - i * 0.1).strokePoints([{ x: from.x, y: from.y + (i - 3) * 9 }, { x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p + (i - 3) * 4 }]);
        drawShot(g, skill, from.x + (to.x - from.x) * p, from.y + (to.y - from.y) * p, angle, 18, time);
      }, () => burst(to, 80));
    }
    // projéteis em leque, cada um com a sua curva
    run(520, (p) => {
      for (let i = 0; i < 3; i++) {
        const k = Math.min(1, Math.max(0, p * 1.4 - i * 0.2));
        if (k <= 0) continue;
        const bend = (i - 1) * 70;
        const at = (q) => ({ x: from.x + (to.x - from.x) * q, y: from.y + (to.y - from.y) * q + Math.sin(q * Math.PI) * bend });
        const [now, before] = [at(k), at(Math.max(0, k - 0.05))];
        if (k < 1) drawShot(g, skill, now.x, now.y, Math.atan2(now.y - before.y, now.x - before.x), 12, time + i);
      }
    }, () => burst(to, 70), 'Quad.easeIn');
  });
}
