import {
  AMBUSH, BOLINHA_PROMISE, BOLINHA_TRUTH, CARD_KEEP, CARD_PROMPT, CARD_SHOW, CHAPTER4_END, foodCount, medicineCount, GUARDS, LIA_GIVE, LIA_KEEP,
  LIA_PROMPT, PART1_END, SAVED_LINES,
} from '../data/chapter4.js';
import { enemyById } from '../data/enemies.js';
import { calendarDay } from '../logic/survival.js';
import { completeEvent } from '../logic/StoryState.js';
import { totalKills, withChoice } from '../logic/moons.js';
import { audio } from '../audio/index.js';
import { shake } from './aftermathFx.js';

// de volta ao lado da pedra, que termina de sair (atrás dela o herói sumiria)
const SQUARE_BACK = { mapId: 'square', x: 10, y: 14, facing: 'right' };

// O capítulo 4: os dias de procura, as decisões e Nobilis. São métodos do MapScene.
export const chapter4Script = {
  // Um cartão de dia depois de cada entrega à praça.
  dayCard() {
    this.scripted = true;
    this.showCard(`Dia ${calendarDay(this.story)}`, 1600, () => this.scene.restart(SQUARE_BACK));
  },
  dayFood() { this.dayCard(); },
  dayMed() { this.dayCard(); },
  dayRescue() { this.dayCard(); },

  // Uma decisão do jogador: a escolha fica em story.choices e muda falas mais adiante.
  choose(id, prompt, options, then) {
    this.scripted = true;
    this.scene.launch('choice', {
      prompt,
      options,
      onPick: (value) => {
        this.setStory(withChoice(this.story, id, value));
        then(value);
      },
    });
  },

  // Um achado depois da luta: soma a recompensa e segue.
  fightThen(enemyId, next, lost = () => this.faint()) {
    const enemy = enemyById(enemyId);
    this.scripted = true;
    this.fight(enemy, (over) => {
      if (over === 'won') return this.collectWave(enemy, next);
      if (over === 'lost') return lost();
      this.say([{ text: 'Você recua. A sombra continua ali, esperando.' }], () => this.resume());
    });
  },

  // Saquear tem dono: prateleiras, geladeiras e armários guardados por sombras. A luta vem antes do achado.
  lootAmbush(target) {
    const loot = AMBUSH[target.interact];
    this.fightThen(loot.enemy, () => {
      this.setStory({ ...this.story, seen: [...this.story.seen, loot.id] });
      const progress = loot.kind === 'food' ? `Comida para a praça: ${foodCount(this.story)}/5.` : `Remédio para a praça: ${medicineCount(this.story)}/3.`;
      this.say([...loot.found, { text: progress }], () => this.resume());
    });
  },

  // Resgate: Marta e Caio estão cercados por uma sombra. Derrubá-la é o resgate.
  guardFight(target) {
    const id = target.id;
    this.fightThen(GUARDS[id], () => {
      this.setStory({ ...this.story, seen: [...this.story.seen, `rescue-${id}`] });
      this.say(SAVED_LINES[id], () => (id === 'caio' ? this.bolinhaChoice() : this.resume()));
    });
  },

  bolinhaChoice() {
    this.choose('bolinha', 'O Caio pergunta pelo Bolinha, o gato dele.', [
      { label: 'Prometer que vai procurar', value: 'prometer' },
      { label: 'Dizer a verdade: talvez não volte', value: 'verdade' },
    ], (value) => this.say(value === 'prometer' ? BOLINHA_PROMISE : BOLINHA_TRUTH, () => this.resume()));
  },

  cardChoice() {
    this.choose('cartao', CARD_PROMPT, [
      { label: 'Mostrar à Dra. Helena', value: 'mostrar' },
      { label: 'Guardar para você', value: 'guardar' },
    ], (value) => this.say(value === 'mostrar' ? CARD_SHOW : CARD_KEEP, () => this.resume()));
  },

  liaChoice() {
    this.choose('insulina', LIA_PROMPT, [
      { label: 'Dar um frasco à Lia', value: 'lia' },
      { label: 'Levar os quatro à praça', value: 'praca' },
    ], (value) => {
      this.setStory(completeEvent(this.story, 'lia-met'));
      this.say(value === 'lia' ? LIA_GIVE : LIA_KEEP, () => this.resume());
    });
  },

  // Fim da conversa com Nobilis: ele se vai, o sino bate de novo e a contagem das noites começa.
  chapter4End() {
    this.scripted = true;
    this.setStory({ ...this.story, moonBase: totalKills(this.story) });
    const him = this.npcs.get('nobilis');
    audio.play('schoolBell');
    shake(this, 400, 0.006);
    if (him) this.tweens.add({ targets: him, alpha: 0, duration: 900 });
    this.time.delayedCall(1200, () => this.showCard(CHAPTER4_END, 2800, () => this.scene.restart(SQUARE_BACK)));
  },

  // As três noites passaram: Nobilis volta, não luta e deixa o próximo destino.
  chapter4Return() {
    this.scripted = true;
    const him = this.npcs.get('nobilis');
    audio.play('schoolBell');
    shake(this, 500, 0.007);
    if (him) this.tweens.add({ targets: him, alpha: 0, duration: 1000 });
    this.time.delayedCall(1300, () => this.showCard(PART1_END, 3000, () => this.scene.restart(SQUARE_BACK)));
  },
};
