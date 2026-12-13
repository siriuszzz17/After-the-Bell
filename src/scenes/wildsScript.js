import { mapFor } from '../logic/world.js';
import { MAPS } from '../data/maps.js';
import { isFarm, reborn, RESPAWN_CLEAR, RESPAWN_MS } from '../logic/spawns.js';
import {
  CORE_UP, DROP_LINES, ELDER_CRYSTAL, ELDER_FIRST, ELDER_LESSONS, ELDER_LOST, ELDER_READY, ELDER_SEND_HOME, elderGoHome, elderIdle,
  elderWaitEcho, elderWaitEnergy, elderWaitQuest, elderWaitItem, ITEM_HINTS, LESSON_CHOICE, LESSON_SWORD, LESSON_SWORD_DONE,
  FIRST_TRAINING, FIRST_TRAINING_DONE, FIRST_TRAINING_DUMMY, FIRST_TRAINING_LOST, LESSON_CONTROL, LESSON_CONTROL_DONE, LESSON_CONTROL_LOST, lessonChosen, LOST_BATTLE, ELDER_NO_WHITE, RITUAL_SHADOW, victoryLines,
} from '../data/dialogues.js';
import { enemyById, innerShadow } from '../data/enemies.js';
import { isPure } from '../logic/appearance.js';
import { rewardFor } from '../logic/battle.js';
import { BOSS_ICOR, tierOf } from '../logic/icor.js';
import { FALL_BACK } from '../data/dungeons.js';
import { foeFor } from '../data/foes.js';
import { nearbyEnemy, revealedEnemies } from '../logic/encounter.js';
import { isBasic } from '../logic/skirmish.js';
import { echoesFound, questLabel, questsMissing, refinementPlan } from '../logic/quests.js';
import { elderStep } from '../logic/elderFlow.js';
import { completeEvent } from '../logic/StoryState.js';
import {
  absorbEnergy, addItem, canRefine, chooseAffinity, createCore, ITEM_NAMES, missingForRefinement, REFINEMENTS, refineCore, STAGE_NAMES, stageIndexOf,
} from '../systems/CoreSystem.js';
import { AFFINITY_LABELS as AFFINITY_NAMES } from '../data/powers.js';
import { alert, burst } from './aftermathFx.js';
import { RIFT_GATE, WILDS_ENTRY } from '../data/wilds.js';
import { FOREST_ENTRY } from '../data/forest.js';
import { audio } from '../audio/index.js';
import { loseBag } from '../logic/survival.js';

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
    let rose = false;
    for (const spot of revealedEnemies(this.map, this.player, this.shown)) {
      this.shown.add(spot.id);
      if (!this.monsters.has(spot.monster)) continue;
      this.summonShadow(spot.monster);
      rose = true;
    }
    // um aviso só, mesmo que surjam várias no mesmo passo
    if (rose) alert(this, this.sprite);
  },

  // Sombra de farm derrubada renasce depois de um tempo, em outro canto e fora da vista.
  startRespawns() {
    const due = new Map();
    const base = MAPS[this.mapId];
    this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        if (this.frozen() || this.chased()) return;
        const [min, max] = RESPAWN_MS;
        for (const id of this.story.defeated) {
          const home = base.objects.find((o) => o.id === id);
          if (!home || !isFarm(this.mapId, home)) continue;
          if (!due.has(id)) due.set(id, this.time.now + min + Math.random() * (max - min));
          if (this.time.now < due.get(id)) continue;
          const next = reborn(this.story, id);
          const spot = mapFor(this.mapId, next, this.registry.get('core')?.affinity).objects.find((o) => o.id === id);
          if (!spot) continue;
          // caiu perto do herói: sorteia outro canto no próximo segundo
          if (Math.max(Math.abs(spot.x - this.player.x), Math.abs(spot.y - this.player.y)) < RESPAWN_CLEAR) {
            this.registry.set('story', { ...this.story, lives: next.lives });
            continue;
          }
          due.delete(id);
          this.engaged.delete(id);
          this.spared.delete(id);
          this.shown.delete(id);
          this.setStory(next);
          this.addMonster(spot).setAlpha(0);
        }
      },
    });
  },

  // Uma sombra percebeu o jogador? Devolve true se a batalha começou.
  checkEncounter() {
    const spot = nearbyEnemy(this.map, this.player, new Set([...this.spared, ...this.engaged]));
    if (!spot) return false;
    const enemy = enemyById(spot.enemy);
    // sombra básica: ela vem atrás, o herói segue livre
    if (isBasic(enemy)) {
      this.engage(spot, enemy);
      return false;
    }
    this.scripted = true;
    this.sprite.setTexture(this.heroTexture());
    this.faceMonster(spot.monster);
    this.time.delayedCall(Math.max(350, this.unborn(spot.monster) + 150), () => {
      if (!enemy.intro) return this.fight(enemy, (over) => this.afterBattle(spot, enemy, over));
      this.say(enemy.intro, () => this.fight(enemy, (over) => this.afterBattle(spot, enemy, over)));
    });
    return true;
  },

  // Toda luta é em tempo real: sombra básica no próprio mapa, o resto na arena.
  fight(enemy, onDone) {
    if (isBasic(enemy)) return this.skirmishFight(enemy, onDone);
    const core = this.registry.get('core');
    this.scene.setVisible(false, 'ui');
    this.scene.launch('arena', {
      foe: { ...foeFor(enemy), canFlee: enemy.canFlee, retry: enemy.retry },
      stage: core.stage,
      affinity: core.affinity,
      pure: isPure(core),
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

  // `quiet`: luta no mapa, sem caixa de conversa no meio.
  winAgainst(spot, enemy, quiet = false) {
    const core = this.registry.get('core');
    const rolled = rewardFor(enemy, core, Math.random, tierOf(this.mapId));
    // guardiões pagam Ícor inteiro além do que a sombra rende (logic/icor.js)
    const bonus = BOSS_ICOR[spot.enemy] ?? 0;
    // acalmar em vez de se alimentar: metade do Ícor, e a sombra descansa (logic/memories.js)
    const calm = this.story.mercy && !bonus;
    const reward = { ...rolled, energy: (calm ? Math.floor(rolled.energy / 2) : rolled.energy) + bonus };
    let next = absorbEnergy(core, reward.energy);
    for (const item of reward.items) next = addItem(next, item);
    this.registry.set('core', next);
    const down = spot.once ? completeEvent(this.story, `${spot.id}-down`) : { ...this.story, defeated: [...this.story.defeated, spot.id] };
    // As caçadas das missões contam as sombras derrubadas depois que a farm abriu.
    const story = this.story.farmOpen ? { ...down, kills: { ...down.kills, [spot.enemy]: (down.kills?.[spot.enemy] ?? 0) + 1 } } : down;
    this.setStory(calm ? { ...story, spared: (story.spared ?? 0) + 1 } : story);
    audio.play('icor', { delay: 0.4 });
    const monster = this.monsters.get(spot.monster);
    if (monster) {
      monster.twitch.remove();
      this.monsters.delete(spot.monster);
      burst(this, monster.sprite.x, monster.sprite.y - 20, 30);
      this.tweens.add({ targets: monster.sprite, alpha: 0, duration: 400, onComplete: () => monster.sprite.destroy() });
    }
    if (quiet) {
      const found = reward.items.map((id) => ` · ${ITEM_NAMES[id]}`).join('');
      this.ui.toast(`+${reward.energy} de Ícor${found}`);
      return this.autosave();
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
        const home = FALL_BACK(this.mapId);
        const city = home === 'square' || ['street', 'avenue', 'market', 'clinic', 'north'].includes(this.mapId);
        const back = city ? { mapId: 'square', x: 14, y: 7, facing: 'down' }
          : home === 'wilds' ? { mapId: 'wilds', x: RIFT_GATE.x, y: RIFT_GATE.y + 1, facing: 'down' }
            : this.mapId === 'forest' ? { mapId: 'forest', ...FOREST_ENTRY, facing: 'right' } : { mapId: 'wilds', x: WILDS_ENTRY.x, y: WILDS_ENTRY.y, facing: 'left' };
        // quem cai na expedição perde o que carregava
        if (this.story.survival) this.setStory({ ...this.story, survival: loseBag(this.story.survival) });
        this.scene.restart(back);
      });
    });
  },

  // ---- o velho ----
  elder() {
    const core = this.registry.get('core');
    const step = elderStep(this.story, core);
    const done = (id) => this.setStory(completeEvent(this.story, id));
    switch (step) {
      case 'meet':
        return this.say(ELDER_FIRST, () => {
          if (!core) this.registry.set('core', createCore());
          this.setStory({ ...this.story, metElder: true });
          this.ui.toast('Núcleo e itens: tecla I ou Esc');
          this.firstTraining();
        });
      case 'firstTraining':
        return this.firstTraining();
      case 'crystal':
        return this.say(ELDER_CRYSTAL, () => done('elder-crystal'));
      case 'idle':
        return this.say(core.stage === 'energizado' ? ELDER_NO_WHITE : elderIdle(STAGE_NAMES[core.stage]));
      case 'waitEcho':
        return this.say(elderWaitEcho(echoesFound(this.story)), () => this.refineTable());
      case 'lesson-licao-espada':
        return this.say(LESSON_SWORD, () => this.practice(() => this.forge(() => this.say(LESSON_SWORD_DONE, () => {
          done('licao-espada');
          this.resume();
        }))));
      case 'lesson-licao-afinidade':
        return this.say(LESSON_CHOICE, () => this.chooseAffinity());
      case 'lesson-licao-controle':
        return this.say(LESSON_CONTROL, () => this.training());
      case 'sendHome':
        return this.sendHome();
      case 'goHome':
        return this.say(elderGoHome);
      case 'waitQuest':
        return this.say(elderWaitQuest(questsMissing(this.story, core).map((id) => questLabel(this.story, id)).join('; ')), () => this.refineTable());
      case 'waitEnergy':
        return this.say(elderWaitEnergy(core, REFINEMENTS[core.stage].energy), () => this.refineTable());
      case 'waitItem': {
        const missing = missingForRefinement(core);
        const names = missing.items.map((id) => ITEM_NAMES[id]).join(' e ');
        return this.say(elderWaitItem(names, ITEM_HINTS[missing.items[0]]), () => this.refineTable());
      }
      default:
        return this.say(ELDER_READY, () => this.refineTable());
    }
  },

  // A mesa do refino mostra o caminho; o ritual só começa se o jogador confirmar.
  refineTable() {
    const plan = refinementPlan(this.story, this.registry.get('core'));
    if (!plan) return this.resume();
    this.scripted = true;
    this.scene.setVisible(false, 'ui');
    this.scene.launch('refine', {
      plan,
      onClose: (start) => {
        this.scene.setVisible(true, 'ui');
        if (start) this.ritual();
        else this.resume();
      },
    });
  },

  // O primeiro treino: sentir, soltar e usar contra uma sombra presa. Só depois disso o poder é dele.
  firstTraining() {
    this.scripted = true;
    this.say(FIRST_TRAINING, () => this.practice(() => this.say(FIRST_TRAINING_DUMMY, () => {
      this.scripted = true;
      this.fight(enemyById('sombra-treino'), (over) => {
        if (over !== 'won') return this.say(FIRST_TRAINING_LOST, () => this.resume());
        this.setStory(completeEvent(this.story, 'treino-onda'));
        this.say(FIRST_TRAINING_DONE, () => this.resume());
      });
    })));
  },

  // A espada da afinidade nasce na mão dele, em cena.
  forge(then) {
    this.scripted = true;
    this.scene.launch('forge', {
      affinity: this.registry.get('core').affinity,
      onDone: () => {
        this.scripted = false;
        then();
      },
    });
  },

  // Canalização calma, sem sombra no fim.
  practice(then) {
    this.scripted = true;
    const core = this.registry.get('core');
    const view = this.cameras.main;
    this.scene.launch('channeling', {
      level: stageIndexOf(core.stage),
      chest: { x: this.sprite.x - view.scrollX, y: this.sprite.y - 20 - view.scrollY },
      onDone: () => {
        this.scripted = false;
        then();
      },
    });
  },

  // Segunda lição, a meio do Corrompido: o jogador escolhe a afinidade.
  chooseAffinity() {
    this.scripted = true;
    this.scene.setVisible(false, 'ui');
    this.scene.launch('affinity', {
      onDone: (id) => {
        this.scene.setVisible(true, 'ui');
        const core = chooseAffinity(this.registry.get('core'), id);
        this.registry.set('core', core);
        this.setStory(completeEvent(this.story, 'licao-afinidade'));
        this.sprite.setTexture(this.heroTexture());
        this.say(lessonChosen(AFFINITY_NAMES[id]), () => this.resume());
      },
    });
  },

  // Terceira lição: uma sombra amarrada, para treinar o poder. Perder não custa nada.
  training() {
    this.scripted = true;
    this.fight(enemyById('sombra-treino'), (over) => {
      if (over === 'won') {
        this.setStory(completeEvent(this.story, 'licao-controle'));
        return this.say(LESSON_CONTROL_DONE, () => this.sendHome());
      }
      this.say(LESSON_CONTROL_LOST, () => this.resume());
    });
  },

  // Canalização e, depois dela, a luta contra a sombra interior.
  ritual() {
    this.scripted = true;
    const core = this.registry.get('core');
    const view = this.cameras.main;
    this.scene.launch('channeling', {
      level: stageIndexOf(core.stage),
      core: core.stage,
      chest: { x: this.sprite.x - view.scrollX, y: this.sprite.y - 20 - view.scrollY },
      onDone: () => this.say(RITUAL_SHADOW, () => this.fight(innerShadow(core.stage), (over) => this.afterRitual(over))),
    });
  },

  afterRitual(over) {
    if (over !== 'won') return this.say(ELDER_LOST, () => this.resume());
    const before = this.registry.get('core');
    if (!canRefine(before)) return this.resume();
    const core = refineCore(before);
    this.registry.set('core', core);
    audio.play('refine');
    this.sprite.setTexture(this.heroTexture());
    this.say([...CORE_UP(STAGE_NAMES[core.stage]), ...(ELDER_LESSONS[core.stage] ?? [])], () => {
      this.resume();
      // classe nova se salva sozinha: o Neutro não abre arco, e refazer o ritual seria perder a caçada
      if (!this.registry.get('nosave') && this.saveNow()) this.ui.saved();
    });
  },

  // Fechadas as lições, o velho manda o herói para casa: começa o capítulo seguinte.
  sendHome() {
    this.scripted = true;
    this.say(ELDER_SEND_HOME, () => {
      this.setStory({ ...this.story, homeward: true });
      this.resume();
    });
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
