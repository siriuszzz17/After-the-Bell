import { CORE_STAGES, stageIndex } from '../systems/CoreSystem.js';

// A partir do Núcleo Puro, o cabelo do protagonista fica branco e os olhos, vermelhos.
export const isPure = (core) => Boolean(core) && stageIndex(core) >= CORE_STAGES.indexOf('puro');

export function heroLook(story, core) {
  if (isPure(core)) return 'hero-pure';
  return story.isDressed ? 'hero-uniform' : 'hero-pajama';
}
