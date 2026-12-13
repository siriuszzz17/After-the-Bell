// A pedra da praça viva: pulsa sozinha, acende quando o herói chega perto e termina de sair do chão. Métodos do MapScene.
import { speakersOf } from './storyActors.js';
import { TALKS } from '../data/dialogues.js';
import { STONE_H, STONE_SHOWN } from '../graphics/stoneArt.js';
import { STONE_FULL } from '../logic/stone.js';
import { completeEvent } from '../logic/StoryState.js';
import { calm, shake } from './aftermathFx.js';
import { TILE } from './grid.js';
import { audio } from '../audio/index.js';

const VIOLET = 0xa064ff;
const NEAR = 3.5; // tiles: daqui o Ícor do herói já a alcança

export const stoneFx = {
  lightStone(object, image) {
    const stage = Number(object.type.slice('stone-'.length));
    const [cx, floor] = [(object.x + object.w / 2) * TILE, (object.y + object.h) * TILE];
    const depth = image.depth;
    const veins = this.add.image(image.x, image.y, `stone-veins-${stage}`).setOrigin(0, 1).setDepth(depth + 0.1);
    const halo = this.add.image(cx, floor - 24 - STONE_SHOWN[stage] / 2, 'halo').setTint(VIOLET)
      .setScale(0.45 + stage * 0.2).setDepth(depth + 0.2);
    const wisps = this.add.particles(0, 0, 'mote', {
      lifespan: 900, frequency: -1, quantity: 1, scale: { start: 1.4, end: 0.4 }, alpha: { start: 0.9, end: 0 }, tint: 0x7a3fd0,
    }).setDepth(9004);
    this.stone = { image, veins };
    let [near, beat, spark] = [0, 0, 0];
    const pulse = (_, delta) => {
      const hero = this.sprite;
      const reach = hero && stage && Math.hypot(hero.x - cx, hero.y - floor) < NEAR * TILE ? 1 : 0;
      near += (reach - near) * Math.min(1, delta / 260);
      beat += calm() ? 0 : delta / (380 - near * 210);
      const wave = calm() ? 0.6 : (Math.sin(beat) + 1) / 2;
      veins.setAlpha(0.35 + wave * 0.35 + near * 0.3);
      halo.setAlpha(0.06 + stage * 0.03 + wave * 0.08 + near * (0.14 + wave * 0.12));
      // o Ícor sai do peito do herói e vai para a pedra
      if (near < 0.5 || calm() || (spark -= delta) > 0) return;
      spark = 140;
      const [x, y] = [hero.x, hero.y - 26];
      wisps.emitParticleAt(x, y);
      const mote = this.add.image(x, y, 'mote').setTint(VIOLET).setDepth(9004);
      this.tweens.add({ targets: mote, x: cx, y: floor - 20 - STONE_SHOWN[stage] * 0.6, alpha: 0.2, duration: 700, ease: 'Sine.easeIn', onComplete: () => mote.destroy() });
    };
    this.events.on('update', pulse);
    this.events.once('shutdown', () => this.events.off('update', pulse));
  },

  // Nobilis pediu os sinos: a pedra sobe o que faltava, e todos vêm ver.
  stoneRise({ id, lines, gather, spots }) {
    this.setStory(completeEvent(this.story, id));
    const { image, veins } = this.stone;
    const [base, hidden] = [image.y, STONE_SHOWN[STONE_FULL] - STONE_SHOWN[STONE_FULL - 1]];
    const sink = (k) => {
      const down = Math.round(hidden * (1 - k));
      for (const part of [image, veins]) part.setY(base + down).setCrop(0, 0, part.width, STONE_H - down);
    };
    const talk = () => {
      const back = this.gatherNpcs(gather, spots);
      const wait = this.stageActors(speakersOf(TALKS[lines]).filter((n) => !gather.includes(n)));
      this.time.delayedCall(Math.max(wait + 150, back ? 900 : 200), () => this.say(TALKS[lines], () => {
        back?.();
        this.dismissActors();
        this.resume();
      }));
    };
    audio.play('rumble');
    if (calm()) return talk();
    sink(0);
    shake(this, 2400, 0.006);
    this.tweens.addCounter({ from: 0, to: 1, duration: 2400, ease: 'Sine.easeInOut', onUpdate: (t) => sink(t.getValue()), onComplete: () => this.time.delayedCall(400, talk) });
  },
};
