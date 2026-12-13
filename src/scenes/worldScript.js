import { placeName } from '../data/dungeons.js';
import { grant, LOST_ECHO_ICOR } from '../logic/icor.js';
import { audio } from '../audio/index.js';

const FADE_MS = 260;

// O mundo grande: passagens entre mapas, gente levada à praça e Ecos Perdidos. Métodos do MapScene.
export const worldScript = {
  // O nome do lugar, ao entrar numa ala ou zona.
  announcePlace() {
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

  takeLostEcho(target) {
    this.registry.set('core', grant(this.registry.get('core'), LOST_ECHO_ICOR));
    audio.play('icor');
    this.ui.toast(`+${LOST_ECHO_ICOR} de Ícor`);
    this.vanish(target);
  },
};
