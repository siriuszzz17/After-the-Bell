import Phaser from 'phaser';
import { AFFINITY_LABELS } from '../data/powers.js';
import {
  armLimbo, CHEATS_ENABLED, defaultCheats, finishQuests, forceRefine, giveAllItems, giveEnergy, nextAffinity, skipChapter3, skipToFarm, SPEEDS, TELEPORTS,
} from '../logic/cheats.js';
import { createCore, STAGE_NAMES } from '../systems/CoreSystem.js';
import { audio } from '../audio/index.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { FONT } from './UIScene.js';

const BOX = { x: 56, y: 16, w: 528, h: 448 };
const ROW = { x: 92, y: 108, step: 25 };

// Aba de Cheats do menu de pausa: atalhos só para testar o jogo (Ícor, refino, pular história, velocidade, batalha).
// Nada aqui vai para o save, exceto o que muda a história e o núcleo.
export class CheatsScene extends Phaser.Scene {
  constructor() {
    super('cheats');
  }

  create({ from, onClose }) {
    this.from = from;
    this.onClose = onClose;
    this.choice = 0;
    this.where = 0;
    this.cheats = { ...defaultCheats(), ...(this.registry.get('cheats') ?? {}) };
    this.add.rectangle(0, 0, 640, 480, 0x0b0612, 0.78).setOrigin(0);
    panel(this.add.graphics(), BOX.x, BOX.y, BOX.w, BOX.h, { accent: PAL.gold });
    this.add.text(320, BOX.y + 26, 'Cheats', { fontFamily: FONT, fontSize: '40px', color: TEXT.cream }).setOrigin(0.5);
    this.add.text(320, BOX.y + 54, 'só para testar o jogo', { fontFamily: FONT, fontSize: '19px', color: TEXT.gold }).setOrigin(0.5);
    this.status = this.add.text(320, BOX.y + 76, '', { fontFamily: FONT, fontSize: '19px', color: TEXT.dim }).setOrigin(0.5);

    this.texts = Array.from({ length: this.rows.length }, (_, i) =>
      this.add.text(ROW.x, ROW.y + i * ROW.step, '', { fontFamily: FONT, fontSize: '25px', color: TEXT.cream }));
    this.pointer = this.add.triangle(ROW.x - 24, ROW.y, 0, 0, 11, 7, 0, 14, PAL.gold).setOrigin(0);
    this.note = this.add.text(320, BOX.y + BOX.h - 16, '', { fontFamily: FONT, fontSize: '21px', color: TEXT.mint }).setOrigin(0.5);
    this.add.text(320, 470, 'Setas escolhem · E aplica · Esq/Dir troca o valor · Esc volta', { fontFamily: FONT, fontSize: '17px', color: TEXT.dim }).setOrigin(0.5);

    const key = (name, fn) => this.input.keyboard.on(`keydown-${name}`, (e) => !e.repeat && fn());
    for (const name of ['UP', 'W']) key(name, () => this.move(-1));
    for (const name of ['DOWN', 'S']) key(name, () => this.move(1));
    // Esq/Dir só trocam valores (velocidade, lugar); E aplica de verdade.
    for (const name of ['LEFT', 'A']) key(name, () => this.press(-1, false));
    for (const name of ['RIGHT', 'D']) key(name, () => this.press(1, false));
    for (const name of ['E', 'SPACE', 'ENTER']) key(name, () => this.press(1, true));
    key('ESC', () => this.close());
    key('I', () => this.close());
    this.paint();
  }

  get story() {
    return this.registry.get('story');
  }

  get core() {
    return this.registry.get('core') ?? createCore();
  }

  setStory(story) {
    this.from.setStory(story);
  }

  setCore(core) {
    this.registry.set('core', core);
  }

  setCheat(patch) {
    this.cheats = { ...this.cheats, ...patch };
    this.registry.set('cheats', this.cheats);
  }

  // Cada linha: rótulo (que mostra o valor atual) e o que fazer. `dir` é -1/+1 nas linhas com valor.
  get rows() {
    const place = TELEPORTS[this.where];
    return [
      { label: 'Ícor +500', run: () => this.give(500) },
      { label: 'Ícor +5000', run: () => this.give(5000) },
      { label: 'Refinar o núcleo agora (sobe uma classe)', run: () => this.refine() },
      { label: 'Cumprir as missões do refino atual', run: () => this.quests() },
      { label: 'Pular a história até a farm', run: () => this.farm() },
      { label: 'Pular o capítulo 3 (e pegar o Cristal Ciano)', run: () => this.chapter3() },
      { label: 'Um de cada item da história', run: () => this.items() },
      { label: `Afinidade: ${this.core.affinity ? AFFINITY_LABELS[this.core.affinity] : 'nenhuma'} (E troca)`, run: () => this.affinity() },
      { label: `Velocidade do jogo: ${this.cheats.speed}x`, value: true, run: (dir) => this.speed(dir) },
      { label: `Vida e foco infinitos: ${this.cheats.god ? 'sim' : 'não'}`, run: () => this.toggle('god', 'focus') },
      { label: `Inimigo cai com um golpe: ${this.cheats.oneHit ? 'sim' : 'não'}`, run: () => this.toggle('oneHit') },
      { label: 'O próximo golpe abre o limbo', run: () => this.limbo() },
      { label: `Ir para: ${place.label} (E vai)`, value: true, run: (dir, confirm) => this.go(dir, confirm) },
    ];
  }

  paint() {
    const core = this.core;
    this.status.setText(`${STAGE_NAMES[core.stage]}  ·  Ícor ${core.rawEnergy}  ·  golpes ${this.story.strikes ?? 0}`);
    this.rows.forEach(({ label }, i) => this.texts[i].setText(label).setColor(i === this.choice ? TEXT.gold : TEXT.cream));
    this.pointer.setY(ROW.y + this.choice * ROW.step + 6);
  }

  say(text) {
    this.note.setText(text);
    audio.play('menuSelect');
    this.paint();
  }

  move(step) {
    this.choice = (this.choice + step + this.rows.length) % this.rows.length;
    this.note.setText('');
    audio.play('menuMove');
    this.paint();
  }

  // `confirm`: foi E/Espaço/Enter. As setas só valem nas linhas que têm valor para trocar.
  press(dir, confirm) {
    const row = this.rows[this.choice];
    if (!confirm && !row.value) return;
    row.run(dir, confirm);
  }

  give(amount) {
    this.setCore(giveEnergy(this.core, amount));
    this.say(`+${amount} de Ícor.`);
  }

  refine() {
    const before = this.core.stage;
    this.setCore(forceRefine(this.core));
    this.say(before === this.core.stage ? 'Já é a última classe.' : `${STAGE_NAMES[this.core.stage]}.`);
  }

  quests() {
    this.setStory(finishQuests(this.story, this.core));
    this.say('Missões do refino cumpridas. Fale com o velho.');
  }

  farm() {
    this.setStory(skipToFarm(this.story));
    this.say('História pulada até a farm. Os Campos têm sombras.');
  }

  chapter3() {
    const result = skipChapter3(this.story, this.core);
    this.setStory(result.story);
    this.setCore(result.core);
    this.say('Capítulo 3 pulado. Cristal Ciano no inventário.');
  }

  items() {
    this.setCore(giveAllItems(this.core));
    this.say('Itens da história entregues.');
  }

  affinity() {
    this.setCore(nextAffinity(this.core));
    this.say(`Afinidade: ${AFFINITY_LABELS[this.core.affinity]}.`);
  }

  speed(dir) {
    const at = SPEEDS.indexOf(this.cheats.speed);
    this.setCheat({ speed: SPEEDS[(at + dir + SPEEDS.length) % SPEEDS.length] });
    this.say(`Velocidade ${this.cheats.speed}x.`);
  }

  toggle(...keys) {
    const on = !this.cheats[keys[0]];
    this.setCheat(Object.fromEntries(keys.map((k) => [k, on])));
    this.say(on ? 'Ligado.' : 'Desligado.');
  }

  limbo() {
    this.setStory(armLimbo(this.story));
    this.say('O próximo golpe numa luta abre o limbo.');
  }

  go(dir, confirm) {
    if (!confirm) {
      this.where = (this.where + dir + TELEPORTS.length) % TELEPORTS.length;
      return this.paint();
    }
    const { mapId, x, y, facing } = TELEPORTS[this.where];
    const map = this.from;
    this.scene.stop();
    this.onClose?.({ closeAll: true });
    map.scene.restart({ mapId, x, y, facing });
  }

  close() {
    this.scene.stop();
    this.onClose?.({ closeAll: false });
  }
}
