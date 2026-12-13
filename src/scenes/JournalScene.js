import Phaser from 'phaser';
import { journal } from '../logic/missions.js';
import { keepsakes, keepsakeTitle, lostMemories, notebook } from '../logic/memories.js';
import { objectiveFor } from '../logic/StoryState.js';
import { audio } from '../audio/index.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const BOX = { x: 28, y: 20, w: 584, h: 440 };
const PAGE = 3; // missões por página

// O diário (tecla Q ou menu): o objetivo da história no alto e as missões aceitas no mural, passo a passo.
// Setas trocam a página; Esc, Q ou E fecham.
export class JournalScene extends Phaser.Scene {
  constructor() {
    super('journal');
  }

  create({ story, core, mapId, onClose }) {
    this.story = story;
    this.core = core;
    this.book = false;
    this.onClose = onClose;
    this.closing = false;
    this.page = 0;
    this.view = journal(story);
    this.goal = objectiveFor(story, mapId, core);
    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.72).setOrigin(0);
    panel(this.add.graphics(), BOX.x, BOX.y, BOX.w, BOX.h);
    this.text(320, BOX.y + 28, 'Diário', '38px').setOrigin(0.5);
    this.layer = this.add.container(0, 0);
    this.draw();

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const name of ['ESC', 'Q', 'E', 'SPACE', 'ENTER']) key(name, () => this.close());
    for (const name of ['LEFT', 'A', 'UP', 'W']) key(name, () => this.turn(-1));
    for (const name of ['RIGHT', 'D', 'DOWN', 'S']) key(name, () => this.turn(1));
    key('TAB', () => this.flip());
    key('N', () => this.flip());
    key('C', () => this.toggleMercy());
    this.input.keyboard.addCapture('TAB');
    this.input.on('pointerdown', () => this.flip());
    audio.play('dialogueOpen');
  }

  text(x, y, value, size = '22px', color = TEXT.cream) {
    return this.add.text(x, y, value, { fontFamily: FONT, fontSize: size, color });
  }

  flip() {
    this.book = !this.book;
    audio.play('menuMove');
    this.draw();
  }

  // Acalmar só existe depois que o velho conta o que são as sombras.
  toggleMercy() {
    if (!this.story.seen.includes('beat:bolsos')) return;
    this.story = { ...this.story, mercy: !this.story.mercy };
    this.registry.set('story', this.story);
    audio.play('menuSelect');
    this.draw();
  }

  drawBook() {
    const put = (thing) => this.layer.add(thing) && thing;
    const column = (x, title, items) => {
      put(this.text(x, BOX.y + 62, title, '20px', TEXT.gold));
      let y = BOX.y + 90;
      for (const item of items.length ? items : ['nada ainda']) {
        const line = put(this.text(x, y, item, '18px', items.length ? TEXT.cream : TEXT.dim).setWordWrapWidth(170));
        y += line.height + 4;
      }
    };
    column(BOX.x + 24, 'Caderno', notebook(this.story));
    column(BOX.x + 208, keepsakeTitle(this.story), keepsakes(this.story));
    column(BOX.x + 392, 'O que você esqueceu', lostMemories(this.story, this.core).map((m) => m.label));
    if (this.story.seen.includes('beat:bolsos')) {
      put(this.text(320, BOX.y + BOX.h - 52, `C · sombras: ${this.story.mercy ? 'acalmar (metade do Ícor)' : 'absorver'}`, '20px', TEXT.violet).setOrigin(0.5));
    }
    put(this.text(320, BOX.y + BOX.h - 26, 'N ou toque: voltar ao diário · Esc: sair', '17px', TEXT.dim).setOrigin(0.5));
  }

  // Tudo o que muda com a página fica numa camada só, refeita a cada virada.
  draw() {
    this.layer.removeAll(true);
    if (this.book) return this.drawBook();
    const put = (thing) => this.layer.add(thing) && thing;
    const left = BOX.x + 30;
    const width = BOX.w - 60;
    let y = BOX.y + 58;
    put(this.text(left, y, 'A história', '20px', TEXT.gold));
    y += 24;
    const goal = put(this.text(left, y, this.goal || 'Nada urgente agora.', '21px', TEXT.violet).setWordWrapWidth(width));
    y += goal.height + 12;
    const rule = put(this.add.graphics());
    rule.fillStyle(PAL.edge, 0.6).fillRect(left, y, width, 2);
    y += 12;

    const { active, waiting, claimed, total } = this.view;
    const pages = Math.max(1, Math.ceil(active.length / PAGE));
    this.pages = pages;
    put(this.text(left, y, active.length ? `Missões aceitas (${active.length})` : 'Nenhuma missão aceita', '20px', TEXT.gold));
    if (pages > 1) put(this.text(BOX.x + BOX.w - 30, y, `${this.page + 1}/${pages}  ◂ ▸`, '18px', TEXT.dim).setOrigin(1, 0));
    y += 28;
    for (const m of active.slice(this.page * PAGE, this.page * PAGE + PAGE)) {
      put(this.text(left, y, m.ready ? `${m.title}  ·  pronta para entregar` : m.title, '22px', m.ready ? TEXT.mint : TEXT.cream));
      put(this.text(BOX.x + BOX.w - 30, y + 2, m.giver, '18px', TEXT.dim).setOrigin(1, 0));
      y += 24;
      for (const step of m.steps) {
        put(this.text(left + 14, y, `${step.done ? '■' : '□'} ${step.label}`, '19px', step.done ? TEXT.mint : TEXT.dim));
        y += 20;
      }
      put(this.text(left + 14, y, `Recompensa: ${m.reward}`, '17px', TEXT.violet));
      y += 28;
    }
    if (!active.length) {
      put(this.text(left, y, 'Os pedidos de quem mora na praça ficam no mural, perto da padaria.', '19px', TEXT.dim).setWordWrapWidth(width));
    }
    const foot = `No mural: ${waiting} ${waiting === 1 ? 'pedido novo' : 'pedidos novos'}  ·  entregues: ${claimed}/${total}`;
    put(this.text(320, BOX.y + BOX.h - 50, foot, '18px', TEXT.dim).setOrigin(0.5));
    put(this.text(320, BOX.y + BOX.h - 26, 'N ou toque: caderno · Esc ou Q: voltar', '17px', TEXT.dim).setOrigin(0.5));
  }

  turn(step) {
    if (this.pages <= 1) return;
    this.page = (this.page + step + this.pages) % this.pages;
    audio.play('menuMove');
    this.draw();
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    audio.play('menuSelect');
    this.scene.stop();
    this.onClose?.();
  }
}
