import Phaser from 'phaser';
import { advance, createDialogue, currentLine, isComplete, type, visibleText } from '../logic/dialogue.js';
import { BUST_OF, bustKey } from '../graphics/bustArt.js';
import { faceAt } from '../logic/faces.js';
import { isPure } from '../logic/appearance.js';
import { objectiveFor } from '../logic/StoryState.js';
import { missionDetails } from '../logic/missionDetails.js';
import { calm } from './aftermathFx.js';
import { PAL, panel, tag, TEXT } from './uiKit.js';
import { audio } from '../audio/index.js';
import { voiceFor } from '../audio/recipes.js';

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
    this.detailsHint = text(0, 11, '15px', TEXT.dim).setText('U: detalhes').setOrigin(1, 0);
    // tocar no objetivo abre o mesmo painel da tecla U
    this.objectiveZone = this.add.zone(8, 6, 1, 46).setOrigin(0).setInteractive();
    this.objectiveZone.on('pointerdown', () => !this.isOpen && this.toggleDetails());
    this.detailsBox = null;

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

    this.cardFrame = this.add.graphics();
    this.cardImage = this.add.image(0, 0, 'bust-hero').setOrigin(0);
    this.card = this.add.container(0, 0, [this.cardFrame, this.cardImage]).setVisible(false);
    this.cardKey = null;
    this.window = this.add.container(0, 0, [frame, this.speakerTag, this.speaker, this.body, this.more]);
    this.window.setVisible(false);
    this.showObjective();
    this.registry.events.on('changedata-story', this.showObjective, this);
    this.registry.events.on('changedata-mapId', this.showObjective, this);
    // O núcleo não fica na tela: ele mora no inventário (tecla I ou Esc), e só depois que o velho o explica.
    this.registry.events.on('changedata-core', this.showObjective, this);
    audio.onChange((muted) => this.toast(muted ? 'Som desligado' : 'Som ligado'));
  }

  showObjective() {
    const goal = objectiveFor(this.registry.get('story'), this.registry.get('mapId'), this.registry.get('core'));
    this.objective.setText(goal);
    // Comprido demais para a tela: fica a meta principal (as missões estão no inventário).
    if (this.objective.width > 560) this.objective.setText(goal.split(' · ')[0]);
    this.objectiveBox.clear();
    this.objectiveIcon.clear();
    this.objectiveLabel.setVisible(Boolean(goal));
    this.details = goal ? missionDetails(goal, this.registry.get('story'), this.registry.get('core')) : [];
    this.detailsHint.setVisible(this.details.length > 0);
    this.objectiveZone.setSize(0, 46);
    if (this.detailsBox) this.drawDetails();
    if (!goal) return;
    const hint = this.details.length ? this.objectiveLabel.width + this.detailsHint.width + 60 : 0;
    const width = Math.max(this.objective.width + 52, hint);
    this.detailsHint.setX(width - 6);
    this.objectiveZone.setSize(width, 46);
    panel(this.objectiveBox, 8, 6, width, 46, { studs: false });
    // losango dourado
    this.objectiveIcon.fillStyle(PAL.void).fillTriangle(24, 20, 17, 29, 24, 38).fillTriangle(24, 20, 31, 29, 24, 38);
    this.objectiveIcon.fillStyle(PAL.gold).fillTriangle(24, 23, 20, 29, 24, 35).fillTriangle(24, 23, 28, 29, 24, 35);
  }

  // Tecla U: o passo a passo da missão, logo abaixo do objetivo.
  toggleDetails() {
    if (this.detailsBox) return this.hideDetails();
    if (!this.details?.length) return;
    audio.play('dialogueOpen');
    this.drawDetails();
  }

  hideDetails() {
    this.detailsBox?.destroy();
    this.detailsBox = null;
  }

  drawDetails() {
    this.hideDetails();
    if (!this.details.length) return;
    const body = this.add.text(16, 36, this.details.map((line) => `- ${line}`).join('\n'), {
      fontFamily: FONT, fontSize: '20px', color: TEXT.cream, lineSpacing: 4, wordWrap: { width: 420 },
    });
    const title = this.add.text(16, 10, 'COMO CUMPRIR', { fontFamily: FONT, fontSize: '17px', color: TEXT.gold });
    const frame = this.add.graphics();
    panel(frame, 0, 0, 452, body.height + 50, { studs: false });
    this.detailsBox = this.add.container(8, 64, [frame, title, body]).setDepth(40);
  }

  // Autosave: o sino rachado (símbolo do jogo) aparece no canto, brilha e some.
  saved() {
    audio.play('save');
    this.saveBox?.destroy();
    const word = this.add.text(22, 0, 'Salvo', { fontFamily: FONT, fontSize: '22px', color: TEXT.gold }).setOrigin(0, 0.5);
    const w = word.width + 62;
    const frame = this.add.graphics();
    panel(frame, 0, -22, w, 44, { studs: false });
    const pulse = this.add.graphics();
    const bell = this.add.image(24, 0, 'sym-sino');
    word.setX(46);
    this.saveBox = this.add.container(630 - w, 96, [frame, pulse, bell, word]).setDepth(50).setAlpha(0);
    const box = this.saveBox;
    const still = calm();
    if (!still) {
      // anel violeta que se abre ao redor do sino, como a fenda respirando
      const ring = { r: 8, a: 0.7 };
      this.tweens.add({
        targets: ring, r: 26, a: 0, duration: 900, repeat: 1,
        onUpdate: () => pulse.clear().lineStyle(2, PAL.violet, ring.a).strokeCircle(24, 0, ring.r),
      });
      this.tweens.add({ targets: bell, angle: { from: -12, to: 12 }, duration: 160, yoyo: true, repeat: 3, ease: 'Sine.easeInOut', onComplete: () => bell.setAngle(0) });
    }
    this.tweens.add({
      targets: box, alpha: 1, y: 100, duration: 220, hold: 1500, yoyo: true,
      onComplete: () => box.destroy(),
    });
  }

  // Aviso curto no alto da tela.
  toast(message) {
    this.toastBox?.destroy();
    const label = this.add.text(0, 0, message, { fontFamily: FONT, fontSize: '20px', color: TEXT.cream }).setOrigin(0.5);
    const w = label.width + 40;
    const frame = this.add.graphics();
    panel(frame, -w / 2, -17, w, 34, { studs: false });
    this.toastBox = this.add.container(320, 326, [frame, label]).setDepth(50).setAlpha(0);
    this.tweens.add({
      targets: this.toastBox,
      alpha: 1,
      duration: 200,
      hold: 1100,
      yoyo: true,
      onComplete: () => this.toastBox?.destroy(),
    });
  }

  get isOpen() {
    return this.dialogue !== null;
  }

  // atTop evita que a caixa esconda o personagem na parte de baixo da tela.
  open(lines, onClose, atTop = false, cardRight = false) {
    this.hideDetails();
    this.window.y = atTop ? 90 - BOX.y : 0;
    this.cardTop = atTop ? 216 : 172;
    this.cardRight = cardRight;
    this.cardKey = null;
    audio.play('dialogueOpen');
    this.onClose = onClose;
    // Quebra antes de digitar, para a palavra não pular de linha no meio.
    this.dialogue = createDialogue(lines, (text) => this.body.getWrappedText(text));
    this.calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.startLine();
    this.window.setVisible(true);
    this.animateFace(this.time.now);
  }

  next() {
    const line = this.dialogue.index;
    this.dialogue = advance(this.dialogue);
    if (this.dialogue) {
      if (this.dialogue.index !== line) {
        audio.play('advance');
        this.startLine();
      }
      else this.render();
      return;
    }
    audio.play('dialogueClose');
    this.window.setVisible(false);
    this.card.setVisible(false);
    const done = this.onClose;
    this.onClose = null;
    done?.();
  }

  startLine() {
    const { speaker = '' } = currentLine(this.dialogue);
    this.speaker.setText(speaker);
    this.voice = voiceFor(speaker);
    this.blipAt = 0;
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
    this.face = null;
    if (name === this.cardKey) return;
    this.cardKey = name;
    const [w, h, y] = [140, 176, this.cardTop ?? 172];
    const x = this.cardRight ? 640 - 24 - w : 24;
    panel(this.cardFrame.clear(), x, y, w, h, { tone: PAL.mid });
    this.cardFrame.fillStyle(PAL.ink, 0.7).fillRect(x + 6, y + 6, w - 12, h - 12);
    this.cardFrame.fillStyle(PAL.edge, 0.35).fillRect(x + 6, y + 6, w - 12, 46);
    this.cardFrame.fillStyle(PAL.edge, 0.2).fillRect(x + 6, y + 52, w - 12, 46);
    this.cardY = y + 8;
    this.cardImage.setPosition(x + 6, this.cardY);
    this.card.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.card, alpha: 1, duration: 180 });
  }

  // O rosto acompanha a fala: troca na marca, mexe a boca enquanto digita e pisca.
  animateFace(time) {
    if (!this.cardKey) return;
    const line = currentLine(this.dialogue);
    const face = faceAt(line, visibleText(this.dialogue).length);
    const talk = !isComplete(this.dialogue) && line.speaker !== undefined && Math.floor(time / 110) % 2 === 0;
    const blink = (time + 900) % 3400 < 130;
    this.cardImage.setTexture(bustKey(this, this.cardKey, face, { talk, blink }));
    if (this.face === face) return;
    // um pequeno solavanco marca a mudança de expressão
    if (this.face && !this.calm) this.tweens.add({ targets: this.cardImage, y: { from: this.cardY - 5, to: this.cardY }, duration: 220, ease: 'Back.easeOut' });
    this.face = face;
  }

  render() {
    this.body.setText(visibleText(this.dialogue));
    this.more.setVisible(isComplete(this.dialogue));
  }

  update(time, delta) {
    if (!this.dialogue) return;
    this.animateFace(time);
    if (isComplete(this.dialogue)) return;
    this.dialogue = type(this.dialogue, (delta / 1000) * CHARS_PER_SECOND);
    this.render();
    // um tique de voz a cada poucas letras, no tom de quem fala
    const text = visibleText(this.dialogue);
    const shown = text.length;
    if (shown - this.blipAt >= 3) {
      this.blipAt = shown;
      if (!/\s/.test(text[shown - 1] ?? ' ')) audio.play(this.voice.name, { pitch: this.voice.pitch });
    }
  }
}
