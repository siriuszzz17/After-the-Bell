import { placeName } from '../data/dungeons.js';
import { MISSIONS } from '../data/missions.js';
import { accept, available, claim, journal, rewardLabel } from '../logic/missions.js';
import { grant, LOST_ECHO_ICOR } from '../logic/icor.js';
import { audio } from '../audio/index.js';

const FADE_MS = 260;
// Quem pede no mural e quem é na praça (o id do NPC).
const GIVER_NPC = {
  'Dra. Helena': 'helena', Orlando: 'orlando', Bia: 'bia', 'Seu Tomás': 'tomas', Davi: 'davi',
  Marta: 'marta', Caio: 'caio', 'Seu Álvaro': 'alvaro', Lia: 'lia',
};

// O mundo grande: passagens entre mapas, gente levada à praça e Ecos Perdidos. Métodos do MapScene.
export const worldScript = {
  // O nome do lugar, ao entrar numa ala ou zona. Toda visita fica marcada (missões de ir até um lugar).
  announcePlace() {
    const visited = this.story.visited ?? [];
    if (!visited.includes(this.mapId)) this.registry.set('story', { ...this.story, visited: [...visited, this.mapId] });
    const name = placeName(this.mapId);
    if (name) this.time.delayedCall(400, () => this.ui.toast(name));
  },

  // Passagem: leva ao tile diante da passagem do outro lado (data/dungeons.js, linkPassages).
  passage(target) {
    if (!target.to) return;
    this.leaving = true;
    audio.play('door');
    this.cameras.main.fadeOut(FADE_MS);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ ...target.to }));
  },

  // O objeto some da tela (a história já o tirou do mapa).
  vanish(target) {
    const image = this.objectImages.get(target.id);
    if (!image) return;
    this.objectImages.delete(target.id);
    this.tweens.add({ targets: image, alpha: 0, duration: 450, onComplete: () => image.destroy() });
  },

  // O mural da praça: entregar o que está pronto, aceitar pedido novo, abrir o diário.
  openBoard() {
    this.scripted = true;
    const ready = journal(this.story).active.filter((m) => m.ready).slice(0, 3);
    const fresh = available(this.story).slice(0, 4);
    this.scene.launch('choice', {
      prompt: ready.length || fresh.length ? 'O mural da praça. Bilhetes presos com prego.' : 'O mural da praça. Nenhum pedido novo por enquanto.',
      options: [
        ...ready.map((m) => ({ label: `Entregar: ${m.title}`, value: `claim:${m.id}` })),
        ...fresh.map((m) => ({ label: `${m.giver}: ${m.title}`, value: `take:${m.id}` })),
        { label: 'Ver o diário', value: 'journal' },
        { label: 'Sair', value: 'stay' },
      ],
      onPick: (value) => {
        const [what, id] = value.split(':');
        if (what === 'take') return this.takeMission(id);
        if (what === 'claim') return this.claimMission(id);
        if (what === 'journal') return this.openJournal(true);
        return this.resume();
      },
    });
  },

  takeMission(id) {
    const m = MISSIONS[id];
    const lines = [{ text: `Um bilhete de ${m.giver}.` }, ...m.ask, { text: `Recompensa: ${rewardLabel(m.reward)}.` }];
    this.say(lines, () => {
      this.setStory(accept(this.story, id));
      this.ui.toast(`Missão aceita: ${m.title}`);
      this.resume();
    });
  },

  // Quem pediu vem até o herói para agradecer, se estiver na praça.
  claimMission(id) {
    const m = MISSIONS[id];
    const out = claim(this.story, this.registry.get('core'), id);
    if (!out) return this.resume();
    const back = this.gatherNpcs([GIVER_NPC[m.giver]].filter(Boolean));
    this.time.delayedCall(back ? 900 : 100, () => this.say([...m.done, { text: `Recebido: ${rewardLabel(m.reward)}.` }], () => {
      back?.();
      this.setStory(out.story);
      this.registry.set('core', out.core);
      audio.play('icor');
      this.resume();
    }));
  },

  // O diário por cima do mapa. `fromBoard`: veio do mural, então a cena já estava presa.
  openJournal(fromBoard = false) {
    if (!fromBoard && (this.ui.isOpen || this.scripted || this.leaving || this.seated || this.cornered())) return;
    audio.play('menuSelect');
    this.ui.hideDetails?.();
    this.scene.setVisible(false, 'ui');
    this.scene.launch('journal', {
      story: this.story, core: this.registry.get('core'), mapId: this.mapId,
      onClose: () => {
        this.scene.setVisible(true, 'ui');
        this.scene.resume();
        if (fromBoard) this.resume();
      },
    });
    this.scene.pause();
  },

  takeLostEcho(target) {
    this.registry.set('core', grant(this.registry.get('core'), LOST_ECHO_ICOR));
    audio.play('icor');
    this.ui.toast(`+${LOST_ECHO_ICOR} de Ícor`);
    this.vanish(target);
  },
};
