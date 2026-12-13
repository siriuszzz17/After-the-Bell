import Phaser from 'phaser';
import { arcOf } from '../logic/arcs.js';
import { CHEATS_ENABLED } from '../logic/cheats.js';
import { dungeonExit } from '../logic/dungeonExit.js';
import { pauseItems } from '../logic/pauseMenu.js';
import { describeSave } from '../logic/saveGame.js';
import { audio } from '../audio/index.js';
import { openControls } from '../controls.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const BOX = { x: 150, y: 56, w: 340, h: 400 };
const ROW = { y: 204, step: 36 };
const hour = (ms) => new Date(ms).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

// Menu de pausa (Esc): continuar, salvar na hora, ligar ou desligar o som e voltar ao título.
// O mapa fica parado por baixo e volta exatamente de onde parou.
export class PauseScene extends Phaser.Scene {
  constructor() {
    super('pause');
  }

  create({ from, tab = null, fight = false }) {
    this.from = from;
    this.fight = fight; // aberto de dentro da arena: a luta é que fica parada
    this.choice = 0;
    this.armed = false; // "voltar ao título" pede confirmação
    this.closing = false;
    const story = from.story;
    const core = from.registry.get('core');

    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.62).setOrigin(0);
    panel(this.add.graphics(), BOX.x, BOX.y, BOX.w, BOX.h);
    this.add.text(320, BOX.y + 34, 'Pausa', { fontFamily: FONT, fontSize: '44px', color: TEXT.cream }).setOrigin(0.5);
    const place = describeSave({ where: { mapId: from.mapId }, core }).place;
    this.add.text(320, BOX.y + 70, arcOf(story, core).name, { fontFamily: FONT, fontSize: '24px', color: TEXT.gold }).setOrigin(0.5);
    this.add.text(320, BOX.y + 94, [place, core ? describeSave({ where: { mapId: from.mapId }, core }).core : ''].filter(Boolean).join('  ·  '), {
      fontFamily: FONT, fontSize: '19px', color: TEXT.dim,
    }).setOrigin(0.5);

    this.exit = this.fight ? null : dungeonExit(from.mapId);
    // com uma linha a mais, o menu aperta um pouco
    this.step = Math.min(ROW.step, 214 / (this.items.length - 1));
    this.texts = this.items.map((_, i) =>
      this.add.text(BOX.x + 62, ROW.y + i * this.step - 14, '', { fontFamily: FONT, fontSize: this.items.length > 7 ? '26px' : '30px', color: TEXT.cream }));
    this.pointer = this.add.triangle(BOX.x + 38, ROW.y, 0, 0, 12, 7, 0, 14, PAL.gold).setOrigin(0);
    this.note = this.add.text(320, BOX.y + BOX.h - 28, '', { fontFamily: FONT, fontSize: '21px', color: TEXT.mint }).setOrigin(0.5);
    this.add.text(320, 468, 'Setas escolhem · E confirma · Esc volta ao jogo', { fontFamily: FONT, fontSize: '18px', color: TEXT.dim }).setOrigin(0.5);
    this.bell = this.add.image(BOX.x + BOX.w - 38, BOX.y + 34, 'sym-sino').setAlpha(0.8);

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const name of ['UP', 'W']) key(name, () => this.move(-1));
    for (const name of ['DOWN', 'S']) key(name, () => this.move(1));
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.press());
    key('ESC', () => this.resume());
    this.stopSound = audio.onChange(() => this.paint());
    this.events.once('shutdown', this.stopSound);
    this.paint();
    // Tecla I abre direto o inventário e, ao fechar, volta para o jogo.
    if (tab === 'inventory') this.inventory(true);
  }

  get items() {
    return pauseItems({ fight: this.fight, cheats: CHEATS_ENABLED, muted: audio.muted, exit: this.exit });
  }

  paint() {
    this.items.forEach(({ label }, i) => this.texts[i].setText(label).setColor(i === this.choice ? TEXT.gold : TEXT.cream));
    this.pointer.setY(ROW.y + this.choice * this.step - 7);
  }

  say(text, color = TEXT.mint) {
    this.note.setText(text).setColor(color);
  }

  move(step) {
    if (this.closing) return;
    this.choice = (this.choice + step + this.items.length) % this.items.length;
    this.armed = false;
    this.say('');
    audio.play('menuMove');
    this.paint();
  }

  press() {
    if (this.closing) return;
    const { id } = this.items[this.choice];
    if (id === 'resume') return this.resume();
    if (id === 'sound') return audio.toggleMute();
    if (id === 'controls') return this.controls();
    if (id === 'inventory') return this.inventory(false);
    if (id === 'journal') return this.journal();
    if (id === 'cheats') return this.cheats();
    audio.play('menuSelect');
    if (id === 'save') return this.save();
    if (id === 'exit') return this.getOut();
    this.leave();
  }

  // O inventário abre por cima; o menu espera parado. `direct`: veio da tecla I, então fecha tudo ao sair.
  inventory(direct) {
    this.scene.pause();
    this.scene.setVisible(false);
    this.scene.launch('inventory', {
      story: this.from.story,
      core: this.from.registry.get('core'),
      onClose: () => {
        this.scene.setVisible(true);
        this.scene.resume();
        if (direct) this.resume();
      },
    });
  }

  // A tela de controles é HTML por cima do jogo; o menu espera parado.
  controls() {
    audio.play('menuSelect');
    this.scene.pause();
    openControls({ onClose: () => this.scene.resume() });
  }

  journal() {
    this.scene.pause();
    this.scene.setVisible(false);
    this.scene.launch('journal', {
      story: this.from.story,
      core: this.from.registry.get('core'),
      mapId: this.from.mapId,
      onClose: () => {
        this.scene.setVisible(true);
        this.scene.resume();
      },
    });
  }

  // A aba de cheats abre por cima; o menu espera parado. Ao ir para outro lugar, fecha tudo.
  cheats() {
    this.scene.pause();
    this.scene.setVisible(false);
    this.scene.launch('cheats', {
      from: this.from,
      onClose: ({ closeAll }) => {
        this.scene.setVisible(true);
        this.scene.resume();
        if (closeAll) {
          this.closing = true;
          this.scene.setVisible(true, 'ui');
          this.scene.stop();
        }
      },
    });
  }

  save() {
    if (this.from.registry.get('nosave')) return this.say('Salvar indisponível no modo de teste.', TEXT.gold);
    if (!this.from.saveNow()) return this.say('Não foi possível salvar neste aparelho.', TEXT.gold);
    audio.play('save');
    this.say(`Jogo salvo às ${hour(Date.now())}.`);
    this.tweens.add({ targets: this.bell, angle: { from: -12, to: 12 }, duration: 140, yoyo: true, repeat: 2, onComplete: () => this.bell.setAngle(0) });
  }

  // Sai da área funda direto, de qualquer andar.
  getOut() {
    this.closing = true;
    this.scene.setVisible(true, 'ui');
    this.scene.resume('map');
    this.from.leaveTo(this.exit);
    this.scene.stop();
  }

  // Voltar ao título perde o que veio depois do último save: pede para apertar de novo.
  leave() {
    if (!this.armed) {
      this.armed = true;
      audio.play('menuWarn');
      return this.say('O que veio depois do último save se perde. Aperte de novo.', TEXT.gold);
    }
    this.closing = true;
    if (this.fight) this.scene.stop('arena');
    this.scene.stop('map');
    this.scene.stop();
    this.scene.start('title');
  }

  resume() {
    if (this.closing) return;
    this.closing = true;
    audio.play('menuMove');
    if (this.fight) this.scene.resume('arena');
    else {
      this.scene.setVisible(true, 'ui');
      this.scene.resume('map');
    }
    this.scene.stop();
  }
}
