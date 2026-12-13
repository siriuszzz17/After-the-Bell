import Phaser from 'phaser';
import { CORE_LOOK } from '../data/coreLook.js';
import { inventoryView } from '../logic/inventory.js';
import { audio } from '../audio/index.js';
import { liveCore } from './coreFx.js';
import { meter, PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const BOX = { x: 36, y: 24, w: 568, h: 432 };

// Inventário: o núcleo, a afinidade, o que falta para refinar e os itens. Só abre por Esc/I,
// nunca fica na tela. Antes de o velho (???) explicar o poder, mostra só uma dica.
export class InventoryScene extends Phaser.Scene {
  constructor() {
    super('inventory');
  }

  create({ story, core, onClose }) {
    this.onClose = onClose;
    this.closing = false;
    const view = inventoryView(story, core);
    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.7).setOrigin(0);
    const look = view.locked ? null : CORE_LOOK[view.stage];
    panel(this.add.graphics(), BOX.x, BOX.y, BOX.w, BOX.h, look ? { accent: look.border } : {});
    const text = (x, y, value, size = '24px', color = TEXT.cream) => this.add.text(x, y, value, { fontFamily: FONT, fontSize: size, color });
    text(320, BOX.y + 30, 'Inventário', '40px').setOrigin(0.5);

    if (view.locked) this.lockedPage(view, text);
    else this.corePage(view, look, text);
    text(320, 432, 'Esc ou I para voltar', '18px', TEXT.dim).setOrigin(0.5);

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const name of ['ESC', 'I', 'E', 'SPACE', 'ENTER']) key(name, () => this.close());
    audio.play('dialogueOpen');
  }

  lockedPage(view, text) {
    text(320, 200, view.hint, '26px', TEXT.dim).setOrigin(0.5).setWordWrapWidth(420).setAlign('center');
    text(320, 300, 'Itens: nenhum', '22px', TEXT.dim).setOrigin(0.5);
  }

  corePage(view, look, text) {
    const g = this.add.graphics();
    // o núcleo, num anel da cor da classe
    g.fillStyle(PAL.void).fillCircle(112, 140, 46).fillStyle(look.border, 0.9).fillCircle(112, 140, 43).fillStyle(PAL.ink).fillCircle(112, 140, 40);
    liveCore(this, 112, 140, view.stage).setScale(0.72);

    // nome, Ícor, afinidade e controle
    text(190, 84, view.name, '32px', look.text);
    this.add.image(204, 140, 'sym-icor').setScale(0.7);
    text(220, 128, view.free ? `${view.energy} de Ícor · refino livre` : `${view.energy} de Ícor`, '23px', TEXT.violet);
    text(190, 160, `Afinidade: ${view.affinity ?? 'ainda sem'}`, '23px');
    text(190, 192, 'Controle do poder', '19px', TEXT.dim);
    meter(g, 190, 216, 260, 10, view.control, look.border === 0x6b5a80 ? 0x8a6fb0 : look.border, 0xe7ccff);

    g.fillStyle(PAL.edge, 0.6).fillRect(BOX.x + 28, 252, BOX.w - 56, 2);

    // o que falta para o próximo refino
    text(BOX.x + 30, 266, view.last ? 'Último núcleo' : 'Próximo refino', '22px', TEXT.gold);
    if (view.last) text(BOX.x + 30, 298, 'Nada mais a refinar.', '21px', TEXT.dim);
    if (view.note) text(BOX.x + 30, 298, view.note, '21px', TEXT.dim);
    view.requirements.forEach((req, i) => {
      const y = 298 + i * 30;
      g.fillStyle(PAL.void).fillRect(BOX.x + 30, y + 4, 16, 16).fillStyle(req.done ? PAL.mint : PAL.mid).fillRect(BOX.x + 32, y + 6, 12, 12);
      if (req.done) g.fillStyle(PAL.void).fillRect(BOX.x + 35, y + 11, 6, 3);
      text(BOX.x + 54, y - 2, req.label, '21px', req.done ? TEXT.mint : TEXT.cream);
    });

    // itens
    text(372, 266, 'Itens', '22px', TEXT.gold);
    if (!view.items.length) text(372, 298, 'Nenhum item ainda.', '21px', TEXT.dim);
    view.items.forEach((item, i) => text(372, 298 + i * 30, `${item.name}${item.count > 1 ? ` x${item.count}` : ''}`, '23px'));
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    audio.play('dialogueClose');
    this.scene.stop();
    this.onClose();
  }
}
