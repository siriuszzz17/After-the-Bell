import Phaser from 'phaser';
import { START } from '../data/maps.js';
import { describeSave, restore } from '../logic/saveGame.js';
import { arcOf } from '../logic/arcs.js';
import { createStoryState } from '../logic/StoryState.js';
import { back, confirm, createMenu, mainItems, move, side } from '../logic/titleMenu.js';
import { saves } from './saveStore.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { titleBackdrop } from './titleStage.js';
import { audio } from '../audio/index.js';

const LABEL = { continue: 'Continuar', new: 'Novo jogo', load: 'Carregar jogo' };
const when = (ms) =>
  new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

// Tela de título: continuar, começar de novo ou carregar um dos espaços de save.
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    this.scene.setVisible(false, 'ui');
    audio.ambience([]);
    this.slots = saves.list();
    this.menu = createMenu();
    // A chuva e o vento andam mesmo com "reduzir movimento"; `still` só tira raios e balanços.
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    titleBackdrop(this, still);
    this.logo(still);

    this.box = this.add.container(0, 0).setDepth(20);
    this.note = this.text(200, 448, '', 22, TEXT.gold).setOrigin(0.5).setStroke('#0b0612', 5);
    this.help = this.text(320, 468, '', 18, TEXT.dim).setOrigin(0.5).setStroke('#0b0612', 4);
    const sound = this.text(632, 8, audio.muted ? 'Som desligado' : '', 18, TEXT.dim).setOrigin(1, 0);
    const stop = audio.onChange((muted) => sound.setText(muted ? 'Som desligado' : ''));
    this.events.once('shutdown', stop);

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (event) => !event.repeat && fn());
    for (const name of ['UP', 'W']) key(name, () => this.step(() => move(this.menu, -1, this.slots)));
    for (const name of ['DOWN', 'S']) key(name, () => this.step(() => move(this.menu, 1, this.slots)));
    for (const name of ['LEFT', 'A']) key(name, () => this.step(() => side(this.menu, -1, this.slots)));
    for (const name of ['RIGHT', 'D']) key(name, () => this.step(() => side(this.menu, 1, this.slots)));
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.act());
    key('ESC', () => back(this.menu) && this.step());
    this.draw();
    this.cameras.main.fadeIn(700, 11, 6, 18);
  }

  text(x, y, content, size, color = TEXT.cream) {
    return this.add.text(x, y, content, { fontFamily: FONT, fontSize: `${size}px`, color }).setDepth(21);
  }

  logo(still) {
    const bell = this.add.image(128, 4, 'title-bell').setOrigin(0.5, 0).setDepth(19);
    const title = this.text(128, 158, 'After the Bell', 44).setOrigin(0.5).setStroke('#0b0612', 9).setShadow(0, 5, '#4a2a80', 0, true, true);
    const rule = this.add.graphics().setDepth(20);
    rule.fillStyle(PAL.gold, 0.9).fillRect(8, 191, 46, 2).fillRect(202, 191, 46, 2);
    this.text(128, 192, 'o sino tocou', 22, TEXT.gold).setOrigin(0.5).setStroke('#0b0612', 5);
    if (still) return;
    this.tweens.add({ targets: bell, angle: { from: -3.5, to: 3.5 }, duration: 2400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: title, y: 161, duration: 2600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  step(change) {
    change?.();
    this.note.setText('');
    audio.play('menuMove');
    this.draw();
  }

  // Redesenha o menu inteiro: é pequeno e muda pouco.
  draw() {
    const { screen, choice, col } = this.menu;
    this.box.removeAll(true);
    const frame = this.add.graphics();
    this.box.add(frame);
    const label = (x, y, content, size, color) => {
      const t = this.text(x, y, content, size, color);
      this.box.add(t);
      return t;
    };
    const hit = (x, y, w, h, row, column = 0) => {
      const zone = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => {
        Object.assign(this.menu, { choice: row, col: column });
        this.act();
      });
      this.box.add(zone);
    };
    const mark = (x, y) => this.box.add(this.add.triangle(x, y, 0, 0, 11, 7, 0, 14, PAL.gold).setOrigin(0));

    if (screen === 'main') {
      const items = mainItems(this.slots);
      panel(frame, 16, 220, 226, 24 + items.length * 40, { alpha: 0.86 });
      items.forEach((id, i) => {
        label(60, 232 + i * 40, LABEL[id], 32, i === choice ? TEXT.gold : TEXT.cream);
        hit(16, 230 + i * 40, 226, 40, i);
      });
      mark(38, 242 + choice * 40);
      this.help.setText('Setas para escolher · E ou Enter para confirmar · M liga/desliga o som');
      return;
    }

    this.slots.forEach((save, i) => {
      const y = 212 + i * 62;
      const on = i === choice;
      const erasable = screen === 'load' && save;
      frame.fillStyle(0x0d0916, on ? 0.95 : 0.8).fillRect(30, y, 340, 56).lineStyle(1, PAL.gold, on ? 0.9 : 0.35).strokeRect(30.5, y + 0.5, 339, 55);
      if (on) {
        const [bx, bw] = col === 1 ? [292, 74] : [34, erasable ? 254 : 332];
        frame.lineStyle(2, PAL.gold, 1).strokeRect(bx, y + 4, bw, 48);
      }
      label(46, y + 6, `Espaço ${i + 1}`, 28, on ? TEXT.gold : TEXT.cream);
      if (save) {
        const info = describeSave(restore(save));
        label(144, y + 12, info.place, 19, TEXT.dim);
        label(46, y + 32, [info.savedAt && when(info.savedAt), info.core].filter(Boolean).join(' · '), 18, TEXT.dim);
      } else {
        label(46, y + 32, 'vazio', 19, TEXT.dim);
      }
      if (erasable) {
        label(302, y + 28, 'Apagar', 20, on && col === 1 ? TEXT.gold : TEXT.dim);
        hit(292, y, 74, 56, i, 1);
      }
      hit(30, y, erasable ? 260 : 340, 56, i);
    });
    const last = this.slots.length;
    panel(frame, 140, 400, 120, 32, { alpha: choice === last ? 0.95 : 0.78 });
    label(200, 416, 'Voltar', 24, choice === last ? TEXT.gold : TEXT.cream).setOrigin(0.5);
    hit(140, 400, 120, 32, last);
    if (choice === last) mark(150, 409);
    this.help.setText(screen === 'new' ? 'Escolha onde guardar o novo jogo · Esc volta' : 'Cima e baixo: espaço · lados: apagar · Esc volta');
  }

  act() {
    const effect = confirm(this.menu, this.slots);
    this.note.setText('');
    if (!effect) {
      audio.play('menuSelect');
      return this.draw();
    }
    if (effect.type === 'warn') {
      audio.play('menuWarn');
      this.note.setText(effect.message);
      return this.draw();
    }
    if (effect.type === 'erase') {
      saves.erase(effect.slot);
      audio.play('erase');
      this.slots = saves.list();
      Object.assign(this.menu, { col: 0, armed: null });
      return this.draw();
    }
    saves.use(effect.slot);
    if (effect.type === 'play') {
      const loaded = restore(this.slots[effect.slot]);
      audio.play('menuSelect');
      return this.play(loaded.story, loaded.core, loaded.where, false);
    }
    saves.erase(effect.slot);
    audio.play('start');
    this.play(createStoryState(), null, START, true);
  }

  play(story, core, where, waking) {
    this.registry.set('story', story);
    this.registry.set('core', core);
    this.registry.set('mapId', where.mapId);
    // O arco já salvo: só um arco novo dispara o próximo salvamento automático.
    this.registry.set('savedArc', arcOf(story, core).id);
    this.scene.setVisible(true, 'ui');
    this.scene.start('map', { ...where, waking });
  }
}
