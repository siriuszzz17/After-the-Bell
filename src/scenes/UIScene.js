import Phaser from 'phaser';
import { advance, createDialogue, currentLine, isComplete, type, visibleText } from '../logic/dialogue.js';
import { CORE_LOOK } from '../data/coreLook.js';
import { BUST_OF } from '../graphics/bustArt.js';
import { isPure } from '../logic/appearance.js';
import { objectiveFor } from '../logic/StoryState.js';
import { meter, PAL, panel, tag, TEXT } from './uiKit.js';
import { missingForRefinement, REFINEMENTS, STAGE_NAMES } from '../systems/CoreSystem.js';

export const FONT = 'VT323';
const CHARS_PER_SECOND = 45;
const BOX = { x: 12, y: 352, w: 616, h: 116 };

export class UIScene extends Phaser.Scene {
  constructor() {
    super('ui');
    this.dialogue = null;
  }

  create() {
    const text = (x, y, size, color) => this.add.text(x, y, '', { fontFamily: FONT, fontSize: size, color });

    // objetivo atual, no canto superior esquerdo
    this.objectiveBox = this.add.graphics();
    this.objectiveIcon = this.add.graphics();
    this.objectiveLabel = text(38, 11, '15px', TEXT.gold).setText('OBJETIVO');
    this.objective = text(38, 24, '21px', TEXT.cream);

    // caixa de diálogo
    const frame = this.add.graphics();
    panel(frame, BOX.x, BOX.y, BOX.w, BOX.h);
    this.speakerTag = this.add.graphics();
    this.speaker = text(BOX.x + 34, BOX.y - 14, '22px', TEXT.ink);
    this.body = this.add.text(BOX.x + 26, BOX.y + 22, '', {
      fontFamily: FONT, fontSize: '27px', color: TEXT.cream, lineSpacing: 3, wordWrap: { width: BOX.w - 70 },
    });
    this.body.setShadow(2, 2, '#0b0612', 0, false, true);
    const [mx, my] = [BOX.x + BOX.w - 34, BOX.y + BOX.h - 28];
    this.more = this.add.triangle(mx, my, 0, 0, 14, 0, 7, 9, PAL.gold).setOrigin(0);
    this.tweens.add({ targets: this.more, y: my + 4, duration: 420, yoyo: true, repeat: -1 });

    this.drawCoreHud();
    this.cardFrame = this.add.graphics();
    this.cardImage = this.add.image(0, 0, 'bust-hero').setOrigin(0);
    this.card = this.add.container(0, 0, [this.cardFrame, this.cardImage]).setVisible(false);
    this.cardKey = null;
    this.window = this.add.container(0, 0, [frame, this.speakerTag, this.speaker, this.body, this.more]);
    this.window.setVisible(false);
    this.showObjective();
    this.registry.events.on('changedata-story', this.showObjective, this);
    this.registry.events.on('changedata-mapId', this.showObjective, this);
    this.showCore();
    this.registry.events.on('changedata-core', this.showCore, this);
  }

  // Canto superior direito: a classe do núcleo, a energia e o quanto falta para refinar.
  drawCoreHud() {
    this.coreFrame = this.add.graphics();
    this.coreRing = this.add.graphics();
    this.coreIcon = this.add.image(445, 43, 'core-quebrado').setScale(1.7);
    const label = (x, y, size, color) => this.add.text(x, y, '', { fontFamily: FONT, fontSize: size, color });
    this.coreName = label(476, 12, '23px', TEXT.cream);
    this.coreBar = this.add.graphics();
    this.energy = label(476, 50, '18px', TEXT.violet);
    this.extra = label(618, 50, '18px', TEXT.gold).setOrigin(1, 0);
    this.coreHud = this.add
      .container(0, 0, [this.coreFrame, this.coreRing, this.coreIcon, this.coreName, this.coreBar, this.energy, this.extra])
      .setVisible(false);
  }

  showCore() {
    const core = this.registry.get('core');
    const awake = Boolean(core);
    if (awake && !this.coreHud.visible) {
      this.coreHud.setAlpha(0);
      this.tweens.add({ targets: this.coreHud, alpha: 1, duration: 600 });
    }
    this.coreHud.setVisible(awake);
    this.showObjective();
    if (!awake) return;
    const look = CORE_LOOK[core.stage];
    panel(this.coreFrame.clear(), 412, 8, 218, 72, { accent: look.border });
    this.coreRing.clear().fillStyle(PAL.void).fillCircle(445, 43, 21).fillStyle(look.border, 0.9).fillCircle(445, 43, 19).fillStyle(PAL.ink).fillCircle(445, 43, 17);
    this.coreIcon.setTexture(`core-${core.stage}`);
    this.coreName.setText(STAGE_NAMES[core.stage].replace('Núcleo ', 'Núcleo '));
    const plan = REFINEMENTS[core.stage];
    const missing = missingForRefinement(core);
    const ready = Boolean(missing) && !missing.energy && !missing.items.length;
    const ratio = plan ? core.rawEnergy / plan.energy : 1;
    meter(this.coreBar.clear(), 476, 36, 142, 9, ratio, ready ? PAL.gold : look.border === 0x6b5a80 ? 0x8a6fb0 : look.border, ready ? 0xffe9a8 : 0xe7ccff);
    this.energy.setText(plan ? `${core.rawEnergy} / ${plan.energy}` : `${core.rawEnergy}`).setColor(look.text);
    const items = Object.keys(core.items ?? {}).length;
    this.extra.setText(ready ? 'Pronto' : items ? `Itens ${items}` : '');
  }

  showObjective() {
    const goal = objectiveFor(this.registry.get('story'), this.registry.get('mapId'), this.registry.get('core'));
    this.objective.setText(goal);
    this.objectiveBox.clear();
    this.objectiveIcon.clear();
    this.objectiveLabel.setVisible(Boolean(goal));
    if (!goal) return;
    panel(this.objectiveBox, 8, 6, this.objective.width + 52, 46, { studs: false });
    // losango dourado
    this.objectiveIcon.fillStyle(PAL.void).fillTriangle(24, 20, 17, 29, 24, 38).fillTriangle(24, 20, 31, 29, 24, 38);
    this.objectiveIcon.fillStyle(PAL.gold).fillTriangle(24, 23, 20, 29, 24, 35).fillTriangle(24, 23, 28, 29, 24, 35);
  }

  get isOpen() {
    return this.dialogue !== null;
  }

  // atTop evita que a caixa esconda o personagem na parte de baixo da tela.
  open(lines, onClose, atTop = false, cardRight = false) {
    this.window.y = atTop ? 90 - BOX.y : 0;
    this.cardTop = atTop ? 216 : 172;
    this.cardRight = cardRight;
    this.cardKey = null;
    this.onClose = onClose;
    this.dialogue = createDialogue(lines);
    this.startLine();
    this.window.setVisible(true);
  }

  next() {
    const line = this.dialogue.index;
    this.dialogue = advance(this.dialogue);
    if (this.dialogue) {
      if (this.dialogue.index !== line) this.startLine();
      else this.render();
      return;
    }
    this.window.setVisible(false);
    this.card.setVisible(false);
    const done = this.onClose;
    this.onClose = null;
    done?.();
  }

  startLine() {
    const { speaker = '', text } = currentLine(this.dialogue);
    // Quebra as linhas antes de digitar, para a palavra não pular de linha no meio.
    this.wrapped = this.body.getWrappedText(text).map((l) => l.trimEnd()).join('\n');
    this.speaker.setText(speaker);
    this.showBust(speaker);
    this.speakerTag.clear();
    if (speaker) tag(this.speakerTag, BOX.x + 18, BOX.y - 20, this.speaker.width + 32, 28);
    this.render();
  }

  // Quem fala aparece num retrato ilustrado, acima da caixa. Narração não tem retrato.
  showBust(speaker) {
    let name = BUST_OF[speaker];
    if (name === 'hero' && isPure(this.registry.get('core'))) name = 'hero-pure';
    if (!name) {
      this.card.setVisible(false);
      this.cardKey = null;
      return;
    }
    if (name === this.cardKey) return;
    this.cardKey = name;
    const [w, h, y] = [140, 176, this.cardTop ?? 172];
    const x = this.cardRight ? 640 - 24 - w : 24;
    panel(this.cardFrame.clear(), x, y, w, h, { tone: PAL.mid });
    this.cardFrame.fillStyle(PAL.ink, 0.7).fillRect(x + 6, y + 6, w - 12, h - 12);
    this.cardFrame.fillStyle(PAL.edge, 0.35).fillRect(x + 6, y + 6, w - 12, 46);
    this.cardFrame.fillStyle(PAL.edge, 0.2).fillRect(x + 6, y + 52, w - 12, 46);
    this.cardImage.setTexture(`bust-${name}`).setPosition(x + 6, y + 8);
    this.card.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.card, alpha: 1, duration: 180 });
  }

  render() {
    this.body.setText(this.wrapped.slice(0, visibleText(this.dialogue).length));
    this.more.setVisible(isComplete(this.dialogue));
  }

  update(_, delta) {
    if (!this.dialogue || isComplete(this.dialogue)) return;
    this.dialogue = type(this.dialogue, (delta / 1000) * CHARS_PER_SECOND);
    this.render();
  }
}
