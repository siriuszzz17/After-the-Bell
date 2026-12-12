import { CORE_STAGES } from '../systems/CoreSystem.js';

// O limbo: no 15º golpe, somando todas as lutas (e o tutorial), o protagonista cai de joelhos,
// o coração bate na cabeça e ele vai parar diante do reflexo. Acontece uma vez só. Sem Phaser.
export const LIMBO_AT = 15;
export const LIMBO_EVENT = 'limbo';

// Conta mais um golpe. `limbo` é true quando é a hora da cena.
export function addStrike(story) {
  const strikes = (story.strikes ?? 0) + 1;
  const limbo = strikes >= LIMBO_AT && !story.seen.includes(LIMBO_EVENT);
  const next = { ...story, strikes };
  return { story: limbo ? { ...next, seen: [...next.seen, LIMBO_EVENT] } : next, limbo };
}

// Saves de antes do contador não sabem quantos golpes já foram dados. Estima pelo caminho percorrido:
// do Corrompido em diante já houve o ritual, a lição de controle e mais lutas do que 15, então o
// próximo golpe já abre a cena; antes disso, só os golpes do tutorial.
export function estimateStrikes(story, core) {
  if (core && CORE_STAGES.indexOf(core.stage) >= CORE_STAGES.indexOf('corrompido')) return LIMBO_AT;
  return story.coreAwakened ? 4 : 0;
}
