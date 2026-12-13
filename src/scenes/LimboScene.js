import Phaser from 'phaser';
import { LIMBO_LINES } from '../data/dialogues.js';
import { audio } from '../audio/index.js';
import { calm } from './aftermathFx.js';
import { paintCavern, paintCrystal, paintReflection, paintShard } from '../graphics/limboArt.js';
import { upload } from '../graphics/upload.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const CX = 320;
const BOX = { x: 40, y: 342, w: 560, h: 128 }; // cabem 3 linhas de fala
// Lascas que boiam em volta do cristal: [x, y, forma].
const SHARDS = [[150, 150, 1], [492, 120, 2], [132, 262, 3], [512, 250, 4], [206, 74, 5], [440, 58, 6]];

// O limbo: um lugar escuro, cristais sombrios e, no meio, um cristal enorme que reflete o protagonista
// como ele poderia ser. Sem clarão: a luz vem só de um halo violeta, baixo, que pulsa devagar.
export class LimboScene extends Phaser.Scene {
  constructor() {
    super('limbo');
  }

  create({ onDone }) {
    this.onDone = onDone;
    this.index = -1;
    this.typing = false;
    this.ready = false;
    this.reduced = calm();
    this.cameras.main.fadeIn(900, 3, 2, 8);
    this.paintTextures();
    this.add.image(0, 0, 'limbo-cavern').setOrigin(0);
    this.halo();
    this.shards();
    this.centerpiece();

    this.box = this.add.graphics().setDepth(20).setAlpha(0);
    panel(this.box, BOX.x, BOX.y, BOX.w, BOX.h, { accent: PAL.gold });
    this.who = this.add.text(BOX.x + 20, BOX.y + 10, '', { fontFamily: FONT, fontSize: '24px', color: TEXT.gold }).setDepth(21).setAlpha(0);
    this.line = this.add.text(BOX.x + 20, BOX.y + 34, '', { fontFamily: FONT, fontSize: '26px', color: TEXT.cream, wordWrap: { width: BOX.w - 40 }, lineSpacing: 2 }).setDepth(21);

    for (const key of ['E', 'SPACE', 'ENTER']) this.input.keyboard.on(`keydown-${key}`, (event) => !event.repeat && this.advance());
    this.input.on('pointerdown', () => this.advance());

    // o coração continua batendo, cada vez mais devagar, enquanto a cena aparece
    [0, 0.7, 1.5, 2.6, 4.2].forEach((at) => audio.play('heartbeat', { delay: at, volume: 1 - at * 0.12 }));
    this.time.delayedCall(this.reduced ? 800 : 4300, () => {
      this.ready = true;
      this.tweens.add({ targets: [this.box, this.who], alpha: 1, duration: 300 });
      this.advance();
    });
  }

  // Pintadas uma vez por código e guardadas; a cena só move as imagens.
  paintTextures() {
    const paint = (key, make) => this.textures.exists(key) || upload(this, key, make());
    paint('limbo-cavern', paintCavern);
    paint('limbo-crystal', paintCrystal);
    paint('limbo-reflex', paintReflection);
    for (const [, , n] of SHARDS) paint(`limbo-shard-${n}`, () => paintShard(n));
  }

  // Um brilho violeta bem baixo atrás do cristal, em círculos de pouca opacidade (sem modo de mistura).
  halo() {
    const g = this.add.graphics().setDepth(1);
    for (let i = 7; i >= 1; i -= 1) g.fillStyle(0x3a1f66, 0.035).fillEllipse(CX, 190, 200 + i * 40, 240 + i * 36);
    if (!this.reduced) this.tweens.add({ targets: g, alpha: 0.55, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  // Lascas soltas. Surgem uma a uma, no escuro, e boiam devagar.
  shards() {
    SHARDS.forEach(([x, y, n], i) => {
      const shard = this.add.image(x, y, `limbo-shard-${n}`).setDepth(3).setAlpha(0);
      this.tweens.add({ targets: shard, alpha: 1, duration: 900, delay: this.reduced ? 0 : 500 + i * 220 });
      if (!this.reduced) this.tweens.add({ targets: shard, y: y - 8 - (i % 3) * 3, duration: 2200 + i * 260, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
  }

  // O cristal grande é um espelho embaçado, com o reflexo dentro.
  centerpiece() {
    const crystal = this.add.image(CX, 178, 'limbo-crystal').setDepth(4).setAlpha(0);
    const reflection = this.add.image(CX, 178, 'limbo-reflex').setDepth(5).setAlpha(0);
    this.tweens.add({ targets: crystal, alpha: 1, duration: this.reduced ? 100 : 1400, delay: this.reduced ? 0 : 2000, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: reflection, alpha: 1, duration: this.reduced ? 100 : 1200, delay: this.reduced ? 0 : 3000 });
    if (!this.reduced) this.tweens.add({ targets: reflection, y: 175, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  advance() {
    if (!this.ready || this.leaving) return;
    if (this.typing) return this.finishTyping();
    this.index += 1;
    if (this.index >= LIMBO_LINES.length) return this.leave();
    audio.play('advance');
    this.show(LIMBO_LINES[this.index]);
  }

  show({ speaker, text }) {
    this.who.setText(speaker ?? '').setColor(speaker === 'Reflexo' ? TEXT.violet : TEXT.gold);
    this.full = text;
    this.shown = 0;
    this.typing = true;
    this.voice = speaker === 'Reflexo' ? 'limboVoice' : speaker ? 'talk' : 'talkSoft';
    this.timer?.remove();
    this.timer = this.time.addEvent({
      delay: 28, loop: true,
      callback: () => {
        this.shown += 1;
        this.line.setText(this.full.slice(0, this.shown));
        if (this.shown % 3 === 0 && this.full[this.shown - 1] !== ' ') audio.play(this.voice, { pitch: speaker === 'Reflexo' ? 0.8 : 1 });
        if (this.shown >= this.full.length) this.finishTyping();
      },
    });
  }

  finishTyping() {
    this.timer?.remove();
    this.line.setText(this.full);
    this.typing = false;
  }

  leave() {
    this.leaving = true;
    this.cameras.main.fadeOut(900, 3, 2, 8);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.stop();
      this.onDone?.();
    });
  }
}
