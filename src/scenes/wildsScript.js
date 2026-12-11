import {
  CORE_UP, DROP_LINES, ELDER_FIRST, ELDER_LESSONS, ELDER_LOST, ELDER_READY, elderIdle, elderWaitEcho, elderWaitEnergy,
  elderWaitItem, ITEM_HINTS, LOST_BATTLE, PURE_CHANGE, victoryLines,
} from '../data/dialogues.js';
import { enemyById, innerShadow } from '../data/enemies.js';
import { isPure, heroLook } from '../logic/appearance.js';
import { rewardFor } from '../logic/battle.js';
import { nearbyEnemy, revealedEnemies } from '../logic/encounter.js';
import { echoesFound, questsMissing } from '../logic/quests.js';
import { completeEvent } from '../logic/StoryState.js';
import {
  absorbEnergy, addItem, canRefine, ITEM_NAMES, missingForRefinement, REFINEMENTS, refineCore, STAGE_NAMES, stageIndexOf,
} from '../systems/CoreSystem.js';
import { alert, burst } from './aftermathFx.js';
import { WILDS_ENTRY } from '../data/wilds.js';

const LOSS = 0.2; // quanto da energia se perde ao desmaiar

// Campos da Fenda, o velho e o espelho: batalhas, refino e retrato. São métodos do MapScene.
export const wildsScript = {
  // Nos Campos as sombras ficam escondidas até o jogador chegar perto.
  hideShadows() {
    this.shown = new Set();
    for (const [id, { sprite }] of this.monsters) {
      if (this.map.objects.some((o) => o.id === id && o.enemy)) sprite.setAlpha(0);
    }
    this.revealNear();
  },

  revealNear() {
    if (!this.shown) return;
    for (const spot of revealedEnemies(this.map, this.player, this.shown)) {
      this.shown.add(spot.id);
      const monster = this.monsters.get(spot.monster);
      if (!monster) continue;
      this.tweens.add({ targets: monster.sprite, alpha: 1, duration: 450 });
      alert(this, this.sprite);
    }
  },

  // Uma sombra percebeu o jogador? Devolve true se a batalha começou.
  checkEncounter() {
    const spot = nearbyEnemy(this.map, this.player, this.spared);
    if (!spot) return false;
    this.scripted = true;
    this.sprite.setTexture(this.heroTexture());
    this.faceMonster(spot.monster);
    const enemy = enemyById(spot.enemy);
    this.time.delayedCall(350, () => {
      if (!enemy.intro) return this.fight(enemy, (over) => this.afterBattle(spot, enemy, over));
      this.say(enemy.intro, () => this.fight(enemy, (over) => this.afterBattle(spot, enemy, over)));
    });
    return true;
  },

  fight(enemy, onDone) {
    const core = this.registry.get('core');
    this.scene.setVisible(false, 'ui');
    this.scene.launch('battle', {
      enemy,
      stage: core.stage,
      look: heroLook(this.story, core),
      onDone: (over) => {
        this.scene.setVisible(true, 'ui');
        onDone(over);
      },
    });
  },

  afterBattle(spot, enemy, over) {
    if (over === 'fled') {
      this.spared.add(spot.id);
      return this.resume();
    }
    if (over === 'lost') return this.faint();
    this.winAgainst(spot, enemy);
  },

  winAgainst(spot, enemy) {
    const core = this.registry.get('core');
    const reward = rewardFor(enemy, core);
    let next = absorbEnergy(core, reward.energy);
    for (const item of reward.items) next = addItem(next, item);
    this.registry.set('core', next);
    const story = spot.once ? completeEvent(this.story, `${spot.id}-down`) : { ...this.story, defeated: [...this.story.defeated, spot.id] };
    this.setStory(story);
    const monster = this.monsters.get(spot.monster);
    if (monster) {
      monster.twitch.remove();
      this.monsters.delete(spot.monster);
      burst(this, monster.sprite.x, monster.sprite.y - 20, 30);
      this.tweens.add({ targets: monster.sprite, alpha: 0, duration: 400, onComplete: () => monster.sprite.destroy() });
    }
    const drops = reward.items.flatMap((id) => DROP_LINES(ITEM_NAMES[id]));
    this.time.delayedCall(450, () => this.say([...victoryLines(enemy, reward), ...drops], () => this.resume()));
  },

  // Perder custa parte da energia e leva de volta à entrada dos Campos.
  faint() {
    const core = this.registry.get('core');
    this.registry.set('core', { ...core, rawEnergy: core.rawEnergy - Math.floor(core.rawEnergy * LOSS) });
    this.say(LOST_BATTLE, () => {
      this.cameras.main.fadeOut(400);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.restart({ mapId: 'wilds', x: WILDS_ENTRY.x, y: WILDS_ENTRY.y, facing: 'left' });
      });
    });
  },

  // ---- o velho ----
  elder() {
    const core = this.registry.get('core');
    const story = this.story;
    if (!story.metElder) {
      return this.say(ELDER_FIRST, () => {
        this.setStory({ ...this.story, metElder: true });
      });
    }
    const missing = missingForRefinement(core);
    if (!missing) return this.say(elderIdle(STAGE_NAMES[core.stage]));
    if (questsMissing(story, core).length) return this.say(elderWaitEcho(echoesFound(story)));
    if (missing.energy > 0) return this.say(elderWaitEnergy(core, REFINEMENTS[core.stage].energy));
    if (missing.items.length) {
      const names = missing.items.map((id) => ITEM_NAMES[id]).join(' e ');
      return this.say(elderWaitItem(names, ITEM_HINTS[missing.items[0]]));
    }
    this.say(ELDER_READY, () => this.ritual());
  },

  // Canalização e, depois dela, a luta contra a sombra interior.
  ritual() {
    this.scripted = true;
    const core = this.registry.get('core');
    const view = this.cameras.main;
    this.scene.launch('channeling', {
      level: stageIndexOf(core.stage),
      chest: { x: this.sprite.x - view.scrollX, y: this.sprite.y - 20 - view.scrollY },
      onDone: () => this.fight(innerShadow(core.stage), (over) => this.afterRitual(over)),
    });
  },

  afterRitual(over) {
    if (over !== 'won') return this.say(ELDER_LOST, () => this.resume());
    const before = this.registry.get('core');
    if (!canRefine(before)) return this.resume();
    const core = refineCore(before);
    this.registry.set('core', core);
    this.sprite.setTexture(this.heroTexture());
    const change = isPure(core) && !isPure(before) ? PURE_CHANGE : [];
    this.say([...CORE_UP(STAGE_NAMES[core.stage]), ...change, ...(ELDER_LESSONS[core.stage] ?? [])], () => this.resume());
  },

  // ---- o espelho ----
  portrait() {
    this.scripted = true;
    this.scene.setVisible(false, 'ui');
    this.scene.launch('portrait', {
      pure: isPure(this.registry.get('core')),
      onDone: () => {
        this.scene.setVisible(true, 'ui');
        this.resume();
      },
    });
  },
};
