import Phaser from 'phaser';
import { audio } from '../audio/index.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const ROW = 38;
const ARM_MS = 260; // ignora a tecla que acabou de fechar a conversa

// Uma decisão: pergunta e de duas a três respostas, no estilo da caixa de diálogo.
// Setas escolhem, E confirma. Não há "certo": cada resposta deixa uma marca na história.
export class ChoiceScene extends Phaser.Scene {
  constructor() {
    super('choice');
  }

  create({ prompt, options, onPick }) {
    this.options = options;
    this.onPick = onPick;
    this.at = 0;
    this.armedAt = this.time.now + ARM_MS;
    this.done = false;
    // a pergunta pode ter mais de uma linha: a caixa cresce com ela
    const question = this.add.text(40, 0, prompt, {
      fontFamily: FONT, fontSize: '27px', color: TEXT.cream, wordWrap: { width: 546 },
    }).setDepth(1);
    const top = 16 + question.height + 8; // onde começam as respostas
    const h = top + 22 + options.length * ROW;
    const y = 468 - h;
    const box = { x: 12, y, w: 616, h };
    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.35).setOrigin(0);
    panel(this.add.graphics(), box.x, box.y, box.w, box.h);
    question.setY(box.y + 16);
    this.top = box.y + top;
    this.rows = options.map((option, i) =>
      this.add.text(box.x + 62, this.top + i * ROW, option.label, { fontFamily: FONT, fontSize: '27px', color: TEXT.cream }));
    this.pointer = this.add.triangle(box.x + 36, this.top + 8, 0, 0, 12, 7, 0, 14, PAL.gold).setOrigin(0);
    this.paint();

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const name of ['UP', 'W']) key(name, () => this.move(-1));
    for (const name of ['DOWN', 'S']) key(name, () => this.move(1));
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.pick());
  }

  paint() {
    this.rows.forEach((row, i) => row.setColor(i === this.at ? TEXT.gold : TEXT.cream));
    this.pointer.setY(this.top + this.at * ROW + 9);
  }

  move(step) {
    if (this.done) return;
    this.at = (this.at + step + this.options.length) % this.options.length;
    audio.play('menuMove');
    this.paint();
  }

  pick() {
    if (this.done || this.time.now < this.armedAt) return;
    this.done = true;
    audio.play('menuSelect');
    const { value } = this.options[this.at];
    this.scene.stop();
    this.onPick(value);
  }
}
