// Toca as cenas de data/story, um passo por vez. São métodos do MapScene.
import { markBeat, pendingBeat, resolve } from '../logic/beats.js';
import { speakersOf } from './storyActors.js';

export const beatScript = {
  // Dispara a cena do lugar (ou da conversa `talk`). Devolve true se começou uma.
  startBeat(talk = null) {
    // nada de cena com uma sombra atrás ou com outra coisa na tela
    if (!talk && (this.scripted || this.ui.isOpen || this.leaving || this.seated || this.chased())) return false;
    const beat = pendingBeat(this.story, this.registry.get('core'), this.mapId, talk);
    if (!beat) return false;
    this.scripted = true;
    this.actors = new Map();
    this.playSteps(beat.steps, () => {
      this.dismissActors();
      this.setStory(markBeat(this.story, beat.id));
      this.sprite.setTexture(this.heroTexture());
      if (beat.restart) return this.scene.restart(beat.restart);
      this.resume();
      this.startBeat();
    });
    return true;
  },

  playSteps(steps, done) {
    const [step, ...rest] = steps;
    if (!step) return done();
    this.scripted = true;
    const next = () => this.playSteps(rest, done);
    const core = this.registry.get('core');
    if (step.when) return this.playSteps(step.when(this.story, core) ? [...step.steps, ...rest] : rest, done);
    if (step.say) {
      const lines = resolve(step.say, this.story, core);
      const wait = this.stageActors(speakersOf(lines));
      if (!wait) return this.say(lines, next);
      return this.time.delayedCall(wait + 150, () => this.say(lines, next));
    }
    if (step.show) return this.cutscene(resolve(step.show, this.story, core), next);
    if (step.ask) return this.choose(step.ask.id, step.ask.prompt, resolve(step.ask.options, this.story, core), next);
    if (step.fight) {
      this.dismissActors();
      return this.fightThen(step.fight, next);
    }
    if (step.run) {
      const out = step.run(this.story, core) ?? {};
      if (out.core) this.registry.set('core', out.core);
      if (out.story) this.setStory({ ...this.story, ...out.story });
    }
    return next();
  },
};
