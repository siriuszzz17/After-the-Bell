import Phaser from 'phaser';
import { CORE_LOOK } from '../data/coreLook.js';
import { CORE_STAGES, STAGE_NAMES } from '../systems/CoreSystem.js';
import { audio } from '../audio/index.js';
import { calm } from './aftermathFx.js';
import { liveCore } from './coreFx.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const short = (stage) => STAGE_NAMES[stage].replace('Núcleo ', '');

// A mesa do refino: a escada das seis classes, o núcleo de agora, o próximo e o que ainda falta.
export class RefineScene extends Phaser.Scene {
  constructor() {
    super('refine');
  }

  create({ plan, onClose }) {
    this.plan = plan;
    this.onClose = onClose;
    this.closing = false;
    const text = (x, y, value, size, color = TEXT.cream) => this.add.text(x, y, value, { fontFamily: FONT, fontSize: size, color });
    this.add.rectangle(0, 0, 640, 480, 0x07040c, 0.9).setOrigin(0);
    panel(this.add.graphics(), 24, 20, 592, 440, { accent: PAL.violet });
    text(320, 46, 'Refino do núcleo', '34px').setOrigin(0.5);

    // a escada: o que já foi, onde está e o que vem
    const at = CORE_STAGES.indexOf(plan.stage);
    const g = this.add.graphics();
    CORE_STAGES.forEach((stage, i) => {
      const x = 80 + i * 96;
      if (i < CORE_STAGES.length - 1) g.fillStyle(i < at ? PAL.violet : PAL.mid).fillRect(x + 26, 100, 44, 3);
      g.fillStyle(PAL.void).fillCircle(x, 101, 27).lineStyle(2, i === at ? PAL.gold : i < at ? PAL.violet : PAL.edge).strokeCircle(x, 101, 27);
      const gem = this.add.image(x, 101, `core-${stage}`).setScale(0.36);
      if (i > at + 1) gem.setTintFill(0x241a38);
      else if (i > at) gem.setAlpha(0.55);
      text(x, 140, i > at + 1 ? '?' : short(stage), '17px', i === at ? TEXT.gold : TEXT.dim).setOrigin(0.5);
    });

    // agora e depois, lado a lado
    const big = (x, stage, label) => {
      const gem = liveCore(this, x, 232, stage);
      if (!calm()) this.tweens.add({ targets: gem, y: 227, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      text(x, 306, label, '22px', CORE_LOOK[stage].text).setOrigin(0.5);
    };
    big(124, plan.stage, short(plan.stage));
    big(280, plan.next, short(plan.next));
    g.fillStyle(PAL.gold).fillTriangle(188, 222, 214, 232, 188, 242);

    text(356, 166, 'O que o velho pede', '23px', TEXT.gold);
    let y = 196;
    for (const need of plan.needs) {
      g.fillStyle(PAL.void).fillRect(356, y + 2, 15, 15).fillStyle(need.done ? PAL.mint : PAL.mid).fillRect(358, y + 4, 11, 11);
      if (need.done) g.lineStyle(3, PAL.void).strokePoints([{ x: 360, y: y + 9 }, { x: 363, y: y + 13 }, { x: 368, y: y + 6 }]);
      const line = text(380, y - 1, need.label, '19px', need.done ? TEXT.mint : TEXT.cream).setWordWrapWidth(226).setLineSpacing(-2);
      y += line.height + 6;
    }

    g.fillStyle(PAL.edge, 0.6).fillRect(52, 340, 536, 2);
    text(320, 370, plan.ready ? 'Tudo pronto. Depois da canalização, a sua sombra vai se levantar.' : 'Ainda falta. O núcleo não muda pela metade.', '22px', plan.ready ? TEXT.violet : TEXT.dim).setOrigin(0.5);
    text(320, 420, plan.ready ? 'E começar o ritual  ·  Esc voltar' : 'E ou Esc voltar', '22px', TEXT.cream).setOrigin(0.5);

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.close(plan.ready));
    key('ESC', () => this.close(false));
    audio.play('dialogueOpen');
  }

  close(start) {
    if (this.closing) return;
    this.closing = true;
    audio.play(start ? 'menuSelect' : 'dialogueClose');
    this.scene.stop();
    this.onClose(start);
  }
}
