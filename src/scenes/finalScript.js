import {
  BELL_CRACK, BELL_FALL, BELL_FIGHT_START, BELL_STAGE, BONDS_NEEDED, bondsOf, END_CARD, END_CREDITS, ENDING_OPEN, ENDING_SEAL, ENDING_THREAD,
  EPILOGUE, FINAL_CHOICES, FINAL_PROMPT, LOCKED_HINT,
} from '../data/finale.js';
import { enemyById } from '../data/enemies.js';
import { stageIndexOf } from '../systems/CoreSystem.js';
import { audio } from '../audio/index.js';
import { shake } from './aftermathFx.js';

const BELL_BACK = { mapId: 'wilds', x: 2, y: 5, facing: 'down' };
const LIVING = { mapId: 'livingroom', x: 6, y: 8, facing: 'up' };
const SCENES = { selar: ENDING_SEAL, abrir: ENDING_OPEN, lacos: ENDING_THREAD };

// A Parte 2: o duelo com Nobilis no Salão do Sino, a decisão final e os três epílogos. São métodos do MapScene.
export const finalScript = {
  bellTrial() {
    const core = this.registry.get('core');
    if (!core || stageIndexOf(core.stage) < stageIndexOf(BELL_STAGE)) {
      return this.say([{ speaker: 'Nobilis', text: 'Ainda não. A porta tem o tamanho de um núcleo Energizado, no mínimo.' }, { speaker: 'Você', text: 'Eu volto.' }], () => this.resume());
    }
    this.scripted = true;
    this.say(BELL_FIGHT_START, () => this.duel('nobilis-1', () => this.say(BELL_CRACK, () => this.duel('nobilis-2', () => this.say(BELL_FALL, () => this.finalChoice())))));
  },

  // Uma fase do duelo. Perder não custa Ícor: volta à entrada do Salão, com o fôlego curto.
  duel(enemyId, next) {
    this.scripted = true;
    this.fight(enemyById(enemyId), (over) => {
      if (over === 'won') {
        shake(this, 350, 0.007);
        return this.time.delayedCall(500, next);
      }
      this.say([{ speaker: 'Nobilis', text: 'Descanse. Eu espero. Eu sempre espero.' }], () => {
        this.cameras.main.fadeOut(500);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart(BELL_BACK));
      });
    });
  },

  finalChoice() {
    const pick = () => this.choose('final', FINAL_PROMPT, FINAL_CHOICES(this.story), (kind) => this.ending(kind));
    if (bondsOf(this.story) >= BONDS_NEEDED) return pick();
    this.say([{ text: LOCKED_HINT }], pick);
  },

  ending(kind) {
    this.scripted = true;
    this.setStory({ ...this.story, ending: kind });
    this.say(SCENES[kind], () => {
      if (kind === 'selar') {
        const core = this.registry.get('core');
        if (core) this.registry.set('core', { ...core, stage: 'quebrado', rawEnergy: 0, affinity: core.affinity });
      }
      audio.play('schoolBell');
      this.epilogue(EPILOGUE[kind], kind);
    });
  },

  // Os cartões do epílogo, um depois do outro, e o FIM.
  epilogue(cards, kind) {
    const [first, ...rest] = cards;
    if (!first) {
      return this.showCard(END_CARD, 2600, () => this.showCard(END_CREDITS, 2800, () => {
        this.scene.restart(LIVING);
      }));
    }
    this.showCard(first, 2200, () => this.epilogue(rest, kind));
  },
};
