import { CAPTIVE_STEPS } from '../data/story/act5.js';
import { AWAKE_RETURN, BETRAYAL_END, CAPTIVITY, CORRUPTION, ESSENCE_GIVEN, REGIONS } from '../data/saga.js';
import { bellCount, bellGate, BELLS, restoreBell } from '../logic/saga.js';
import { BOSS_ICOR, grant } from '../logic/icor.js';
import { addItem } from '../systems/CoreSystem.js';
import { createSurvival } from '../logic/survival.js';
import { heroLook } from '../logic/appearance.js';
import { audio } from '../audio/index.js';
import { TILE } from './grid.js';

const SQUARE = { mapId: 'square', x: 14, y: 7, facing: 'down' };

// Atos 3 e 4: as regiões dos sinos, os chefes, a traição, o cativeiro e o despertar. Métodos do MapScene.
export const sagaScript = {
  // Chefe em tempo real. O mapa para enquanto a arena roda.
  bossFight(boss, next, { allies = 0 } = {}) {
    this.scripted = true;
    const core = this.registry.get('core');
    this.scene.setVisible(false, 'ui');
    this.scene.launch('arena', {
      boss, allies, stage: core?.stage ?? 'quebrado', affinity: core?.affinity,
      pure: heroLook(this.story, core) === 'hero-pure',
      onDone: () => {
        this.scene.setVisible(true, 'ui');
        this.scene.resume();
        next();
      },
    });
    this.scene.pause();
  },

  // Os sinos que faltam; os que ainda não abrem mostram por quê (logic/saga.js, bellGate).
  openBells() {
    this.scripted = true;
    const core = this.registry.get('core');
    const left = BELLS.filter((id) => !this.story.bells?.includes(id));
    this.scene.launch('choice', {
      prompt: 'Qual sino?',
      options: [
        ...left.map((id) => ({ label: bellGate(this.story, core, id) ? `${REGIONS[id].name} (fechado)` : REGIONS[id].name, value: id })),
        { label: 'Ficar na praça', value: 'stay' },
      ],
      onPick: (id) => {
        if (id === 'stay') return this.resume();
        const why = bellGate(this.story, core, id);
        if (why) return this.say([{ text: why }], () => this.resume());
        return this.travel(id);
      },
    });
  },

  travel(id) {
    const { x, y } = REGIONS[id].entry;
    this.cameras.main.fadeOut(500);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.registry.set('arriving', id);
      this.scene.restart({ mapId: id, x, y, facing: 'up' });
    });
  },

  // A primeira fala ao chegar numa região.
  tellArrival() {
    const id = this.registry.get('arriving');
    if (id !== this.mapId) return;
    this.registry.set('arriving', null);
    this.scripted = true;
    this.say(REGIONS[id].arrive, () => this.resume());
  },

  leaveRegion() {
    this.cameras.main.fadeOut(400);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart(SQUARE));
  },

  // O sino fica na Ala 3 (`hospital-3`): a região é o começo do nome do mapa.
  // O sino toca, o círculo acende e puxa o herói para dentro; só então a luta abre.
  bellBoss(target) {
    this.scripted = true;
    const part = (type) => this.map.objects.find((o) => o.type === type && o.interact === target.interact);
    const at = part('seal-mark');
    const [image, ring] = [this.lootImages.get(part('tower-bell')), this.lootImages.get(at)];
    const [x, y] = [(at.x + 1) * TILE, at.y * TILE + 34];
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    audio.play('schoolBell');
    if (!still) {
      this.tweens.add({ targets: image, x: image.x + 3, duration: 70, yoyo: true, repeat: 7 });
      this.tweens.add({ targets: ring, alpha: 0.5, duration: 180, yoyo: true, repeat: 3 });
    }
    const [sx, sy] = [this.sprite.scaleX, this.sprite.scaleY];
    this.tweens.chain({
      targets: this.sprite,
      tweens: [
        { x, y, duration: 650, ease: 'Sine.easeInOut', onUpdate: () => this.placeDepth() },
        { scaleX: still ? sx : 0.05, scaleY: still ? sy : 0.05, angle: still ? 0 : 540, alpha: 0, duration: 650, ease: 'Cubic.easeIn' },
      ],
      onComplete: () => {
        this.sprite.setScale(sx, sy).setAngle(0).setAlpha(1);
        this.ringFight();
      },
    });
  },

  ringFight() {
    const id = this.mapId.split('-')[0];
    const region = REGIONS[id];
    this.bossFight(region.boss, () => {
      this.setStory(restoreBell(this.story, id));
      let core = grant(this.registry.get('core'), BOSS_ICOR[region.boss] ?? 0);
      // o segundo sino devolve ao velho uma lembrança, e ele manda a Essência Branca pela Emy
      const second = bellCount(this.story) === 2;
      if (second) core = addItem(core, 'essencia-branca');
      this.registry.set('core', core);
      audio.play('schoolBell');
      this.ui.toast(`+${BOSS_ICOR[region.boss] ?? 0} de Ícor`);
      // o que Zack e Emy têm a dizer fica para a praça
      this.registry.set('nightReport', second ? [...region.back, ...ESSENCE_GIVEN] : region.back);
      this.say(region.restored, () => this.leaveRegion());
    });
  },

  // Quadros pintados por cima do mapa, que fica parado até o fim.
  cutscene(panels, next) {
    this.scripted = true;
    this.scene.setVisible(false, 'ui');
    this.scene.launch('story', {
      panels,
      onDone: () => {
        this.scene.setVisible(true, 'ui');
        this.scene.resume();
        next();
      },
    });
    this.scene.pause();
  },

  // Ato 4: Zack abre o portão, Nobilis o corrompe, o herói é levado, e volta outro.
  betrayal() {
    this.cutscene(CORRUPTION, () => this.bossFight('zack', () => this.captivity()));
  },

  captivity() {
    this.cutscene(BETRAYAL_END, () => this.playSteps(CAPTIVE_STEPS, () => this.cutscene(CAPTIVITY, () => this.awakenHero())));
  },

  awakenHero() {
    const core = this.registry.get('core');
    this.registry.set('core', { ...core, stage: core?.stage === 'supremo' ? 'supremo' : 'puro' });
    const survival = this.story.survival ?? createSurvival();
    const dead = [...new Set([...survival.dead, 'cida', 'jonas'])];
    this.setStory({ ...this.story, awakened: true, survival: { ...survival, dead, day: survival.day + 9 } });
    this.registry.set('nightReport', AWAKE_RETURN);
    this.scene.restart(SQUARE);
  },
};
