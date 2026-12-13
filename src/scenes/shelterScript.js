import { shelterStatus } from '../data/shelter.js';
import { calendarDay, createSurvival, endDay, reinforce, SCRAP_PER_LEVEL } from '../logic/survival.js';
import { audio } from '../audio/index.js';

// A pedra da praça: ver as contas, reforçar a barricada ou encerrar o dia. Métodos do MapScene.
export const shelterScript = {
  openShelter() {
    this.scripted = true;
    this.scene.launch('choice', {
      prompt: `A Pedra · Dia ${calendarDay(this.story)}`,
      options: [
        ...(this.story.nobilisBack && !this.story.awakened && (this.story.bells?.length ?? 0) < 4 ? [{ label: 'Ir atrás dos sinos', value: 'bells' }] : []),
        { label: 'Ver as contas', value: 'status' },
        { label: `Reforçar a barricada (${SCRAP_PER_LEVEL} de sucata)`, value: 'barricade' },
        { label: 'Encerrar o dia e dormir', value: 'sleep' },
        { label: 'Voltar', value: 'back' },
      ],
      onPick: (value) => this.shelterPick(value),
    });
  },

  shelterPick(value) {
    const s = this.story.survival ?? createSurvival();
    if (value === 'bells') return this.openBells();
    if (value === 'status') return this.say(shelterStatus(this.story), () => this.resume());
    if (value === 'barricade') {
      const next = reinforce(s);
      this.setStory({ ...this.story, survival: next });
      if (next !== s) audio.play('door');
      return this.say([{ text: next === s ? 'Falta sucata. Procure nos entulhos da Avenida do Leste.' : `Você prega as chapas. Barricada: ${next.barricade}.` }], () => this.resume());
    }
    if (value !== 'sleep') return this.resume();
    const night = endDay(s, this.story);
    this.cameras.main.fadeOut(600);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      // as patrulhas voltam com o novo dia
      this.setStory({ ...this.story, survival: night.state, defeated: [] });
      this.registry.set('nightReport', [{ text: `Dia ${calendarDay(this.story)}.` }, ...night.report.map((text) => ({ text }))]);
      this.scene.restart({ mapId: this.mapId, x: this.player.x, y: this.player.y, facing: 'down' });
    });
  },

  // Depois de dormir, o mapa reabre e conta o que a noite levou.
  tellNight() {
    const report = this.registry.get('nightReport');
    if (!report) return false;
    this.registry.set('nightReport', null);
    this.scripted = true;
    this.say(report, () => {
      this.resume();
      this.checkEvents();
    });
    return true;
  },

  drawSupplies() {
    if (!this.story.ch4Open) return;
    const text = this.add.text(628, 60, '', { fontFamily: 'VT323', fontSize: '22px', color: '#e8e4f6', stroke: '#05030b', strokeThickness: 5 })
      .setOrigin(1, 0).setScrollFactor(0).setDepth(9800);
    let shown = null;
    const paint = () => {
      const s = this.story.survival ?? createSurvival();
      const line = `Dia ${calendarDay(this.story)} · Mochila ${s.bag.food + s.bag.medicine + s.bag.scrap}/6`;
      if (line !== shown) text.setText((shown = line));
    };
    paint();
    this.events.on('update', paint);
    this.events.once('shutdown', () => this.events.off('update', paint));
  },
};
