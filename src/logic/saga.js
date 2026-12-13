// A progressão dos atos 3 a 5 (sem Phaser).
import { CORE_STAGES } from '../systems/CoreSystem.js';
export const BELLS = ['hospital', 'metro', 'dam', 'drowned'];

export const restoreBell = (story, id) =>
  (story.bells?.includes(id) ? story : { ...story, bells: BELLS.filter((b) => b === id || story.bells?.includes(b)) });

export const bellCount = (story) => story.bells?.length ?? 0;

// Por que um sino ainda não abre (null: pode ir). Os sinos não vêm um atrás do outro: entre eles há o mapa do
// Seu Tomás (Bairro Norte), o núcleo Energizado (a Essência Branca chega com o 2º sino) e o badalo das Ruínas.
const DEEP = new Set(['dam', 'drowned']);
const ENERGIZED = 3; // índice em CORE_STAGES
export function bellGate(story, core, id) {
  if (story.bells?.includes(id)) return 'Este sino já toca.';
  const count = bellCount(story);
  if (count === 0 && story.nobilisBack && !story.seen.includes('beat:claudio')) return 'Os Vigias estão no portão. A praça precisa de você antes.';
  if (count >= 1 && !story.seen.includes('tomas-map')) return 'O caminho até lá está no mapa do Seu Tomás, que ficou na casa dele, no Bairro Norte.';
  if (DEEP.has(id) && CORE_STAGES.indexOf(core?.stage) < ENERGIZED) return 'O ar lá dentro esmaga um núcleo fraco. Pede núcleo Energizado.';
  if (count >= 3 && !story.seen.includes('guardiao-ruins-down')) return 'O último sino está sem badalo. O badalo antigo ficou nas Ruínas Suspensas.';
  return null;
}
export const betrayalReady = (story) => bellCount(story) === BELLS.length && !story.awakened;
export const actOf = (story) => (story.awakened ? 5 : bellCount(story) === BELLS.length ? 4 : story.nobilisBack ? 3 : story.ch4Open ? 2 : 1);

export function sagaObjective(story, core = null) {
  if (story.ending) return null;
  if (story.awakened) return 'Vá ao Salão do Sino, no arco a oeste dos Campos';
  if (betrayalReady(story)) return 'Volte à praça: algo está errado';
  // quando nenhum sino que falta abre, o objetivo é o que destrava o próximo
  const left = BELLS.filter((id) => !story.bells?.includes(id));
  if (left.length && left.every((id) => bellGate(story, core, id))) {
    const count = bellCount(story);
    if (!story.seen.includes('tomas-map')) return 'Pegue o mapa dos sinos na casa do Seu Tomás, no Bairro Norte';
    if (count >= 3) return 'Busque o badalo nas Ruínas Suspensas, pela fenda dos Campos';
    return 'Refine o núcleo até Energizado com o velho: a Represa e o Bairro Afogado pedem';
  }
  return `Restaure os sinos (${bellCount(story)}/4): toque a pedra da praça`;
}
