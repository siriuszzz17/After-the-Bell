import Phaser from 'phaser';
import { START } from '../data/maps.js';
import { describeSave, restore } from '../logic/saveGame.js';
import { arcOf } from '../logic/arcs.js';
import { createStoryState } from '../logic/StoryState.js';
import { saves } from './saveStore.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';

const when = (ms) =>
  new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });

// Tela de título: continuar o save, começar de novo ou apagar o save.
export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title');
  }

  create() {
    this.scene.setVisible(false, 'ui');
    audio.ambience([]);
    this.loaded = restore(saves.read());
    this.items = [
      ...(this.loaded ? [{ id: 'continue', label: 'Continuar' }] : []),
      { id: 'new', label: 'Novo jogo' },
      ...(this.loaded ? [{ id: 'erase', label: 'Apagar save' }] : []),
    ];
    this.choice = 0;
    this.armed = null; // ação destrutiva esperando confirmação

    this.add.image(0, 0, 'title-bg').setOrigin(0);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fog = this.add.tileSprite(0, 300, 640, 192, 'fog').setOrigin(0).setTint(0x8fa8d8).setAlpha(0.3);
    if (!still) this.tweens.add({ targets: fog, tilePositionX: 512, duration: 60000, repeat: -1 });
    this.add.particles(0, 0, 'ash', {
      x: { min: 0, max: 720 }, y: { min: -10, max: 480 }, speedX: { min: -18, max: -6 }, speedY: { min: 8, max: 22 },
      lifespan: 9000, scale: { min: 0.4, max: 1 }, alpha: { values: [0, 0.6, 0] }, frequency: still ? 800 : 130, advance: 9000,
    });
    this.add.image(320, 30, 'sym-sino').setScale(1.2);
    const title = this.add
      .text(320, 92, 'After the Bell', { fontFamily: FONT, fontSize: '76px', color: TEXT.cream, stroke: '#0b0612', strokeThickness: 8 })
      .setOrigin(0.5);
    this.add.text(320, 150, 'um RPG narrativo', { fontFamily: FONT, fontSize: '26px', color: TEXT.dim }).setOrigin(0.5);
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.tweens.add({ targets: title, y: 98, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }

    const height = 36 + this.items.length * 40 + (this.loaded ? 44 : 0);
    const frame = this.add.graphics();
    panel(frame, 200, 220, 240, height, { alpha: 0.82 });
    this.texts = this.items.map((item, i) =>
      this.add.text(240, 238 + i * 40, item.label, { fontFamily: FONT, fontSize: '32px', color: TEXT.cream }),
    );
    this.pointer = this.add.triangle(220, 250, 0, 0, 12, 7, 0, 14, PAL.gold).setOrigin(0);
    this.note = this.add.text(320, 232 + height + 10, '', { fontFamily: FONT, fontSize: '22px', color: TEXT.gold }).setOrigin(0.5);
    if (this.loaded) {
      const info = describeSave(this.loaded);
      const line = [info.place, info.core, info.savedAt && when(info.savedAt)].filter(Boolean).join('  ·  ');
      this.add.text(320, 218 + height - 30, line, { fontFamily: FONT, fontSize: '19px', color: TEXT.dim }).setOrigin(0.5);
    }
    this.add.text(320, 460, 'Setas para escolher · E ou Enter para confirmar · M liga/desliga o som', { fontFamily: FONT, fontSize: '18px', color: TEXT.dim }).setOrigin(0.5);

    // símbolos da história ao pé da tela: fenda, Ícor, Eco e selo
    ['sym-fenda', 'sym-icor', 'sym-eco', 'sym-selo'].forEach((k, i) => this.add.image(262 + i * 38, 436, k).setScale(0.75).setAlpha(0.8));
    const sound = this.add.text(626, 10, audio.muted ? 'Som desligado' : '', { fontFamily: FONT, fontSize: '18px', color: TEXT.dim }).setOrigin(1, 0);
    const stop = audio.onChange((muted) => sound.setText(muted ? 'Som desligado' : ''));
    this.events.once('shutdown', stop);
    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (event) => !event.repeat && fn());
    for (const name of ['UP', 'W']) key(name, () => this.move(-1));
    for (const name of ['DOWN', 'S']) key(name, () => this.move(1));
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.confirm());
    this.paint();
    this.cameras.main.fadeIn(500, 11, 6, 18);
  }

  move(step) {
    this.choice = (this.choice + step + this.items.length) % this.items.length;
    this.armed = null;
    this.note.setText('');
    audio.play('menuMove');
    this.paint();
  }

  paint() {
    this.texts.forEach((t, i) => t.setColor(i === this.choice ? TEXT.gold : TEXT.cream));
    this.pointer.setY(244 + this.choice * 40);
  }

  confirm() {
    const { id } = this.items[this.choice];
    if (id === 'continue') {
      audio.play('menuSelect');
      return this.play(this.loaded.story, this.loaded.core, this.loaded.where, false);
    }
    // Quem já tem save confirma antes de perder o progresso.
    if (this.loaded && this.armed !== id) {
      this.armed = id;
      audio.play('menuWarn');
      this.note.setText(id === 'erase' ? 'Apagar o save? Aperte de novo.' : 'O save atual será trocado. Aperte de novo.');
      return;
    }
    if (id === 'erase') {
      saves.clear();
      audio.play('erase');
      return this.scene.restart();
    }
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
