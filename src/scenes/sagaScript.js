import { AWAKE_RETURN, BETRAYAL_END, CAPTIVITY, CORRUPTION, REGIONS } from '../data/saga.js';
import { BELLS, restoreBell } from '../logic/saga.js';
import { createSurvival } from '../logic/survival.js';
import { heroLook } from '../logic/appearance.js';
import { audio } from '../audio/index.js';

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

  openBells() {
    this.scripted = true;
    this.scene.launch('choice', {
      prompt: 'Qual sino?',
      options: [
        ...BELLS.filter((id) => !this.story.bells?.includes(id)).map((id) => ({ label: REGIONS[id].name, value: id })),
        { label: 'Ficar na praça', value: 'stay' },
      ],
      onPick: (id) => (id === 'stay' ? this.resume() : this.travel(id)),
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

  bellBoss() {
    const region = REGIONS[this.mapId];
    this.bossFight(region.boss, () => {
      this.setStory(restoreBell(this.story, this.mapId));
      audio.play('schoolBell');
      // o que Zack e Emy têm a dizer fica para a praça
      this.registry.set('nightReport', region.back);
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
    this.cutscene([...BETRAYAL_END, ...CAPTIVITY], () => this.awakenHero());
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
