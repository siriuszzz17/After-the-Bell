import {
  BELL_CRACK, BELL_FALL, BELL_FIGHT_START, BONDS_NEEDED, bondsOf, END_CARD, END_CREDITS, ENDING_OPEN, ENDING_SEAL, ENDING_THREAD,
  ENDING_KITCHEN, ENDING_MORNING, ENDING_OLD, ENDING_VIGIL, EPILOGUE, FINAL_CHOICES, FINAL_PROMPT, LOCKED_HINT, rollCallLines,
} from '../data/finale.js';
import { fateOf } from '../logic/endings.js';
import { NOBILIS_TRUE, REFLEX_OFFER, ZACK_RETURNS } from '../data/saga.js';
import { audio } from '../audio/index.js';

const LIVING = { mapId: 'livingroom', x: 6, y: 8, facing: 'up' };
const SCENES = {
  selar: ENDING_SEAL, abrir: ENDING_OPEN, lacos: ENDING_THREAD,
  manha: ENDING_MORNING, vigia: ENDING_VIGIL, velho: ENDING_OLD, cozinha: ENDING_KITCHEN,
};

// A Parte 2: o duelo com Nobilis no Salão do Sino, a decisão final e os três epílogos. São métodos do MapScene.
export const finalScript = {
  // Nobilis em duas formas e, por último, o Reflexo. Quem criou laços não luta sozinho.
  bellTrial() {
    this.scripted = true;
    const bonded = bondsOf(this.story) >= BONDS_NEEDED;
    const reflex = () => this.say(REFLEX_OFFER, () => this.bossFight('reflexo', () => this.finalChoice()));
    const second = () => this.say([...NOBILIS_TRUE, ...(bonded && this.story.choices?.['zack-volta'] !== 'nao' ? ZACK_RETURNS : [])], () =>
      this.bossFight('nobilis2', () => this.say(BELL_FALL, reflex), { allies: bonded ? 2 : 1 }));
    this.say(BELL_FIGHT_START, () => this.bossFight('nobilis1', () => this.say(BELL_CRACK, second), { allies: 1 }));
  },

  finalChoice() {
    const pick = () => this.choose('final', FINAL_PROMPT, FINAL_CHOICES(this.story), (kind) => this.ending(kind));
    const call = () => this.say(rollCallLines(this.story), pick);
    if (bondsOf(this.story) >= BONDS_NEEDED) return call();
    this.say([{ text: LOCKED_HINT }], call);
  },

  ending(choice) {
    const fate = choice === 'selar' ? fateOf(this.story, this.registry.get('core')) : null;
    const kind = fate ?? choice;
    this.scripted = true;
    this.setStory({ ...this.story, ending: kind });
    this.say(SCENES[kind], () => {
      if (kind === 'selar' || kind === 'manha') {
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
