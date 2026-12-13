import { missingForRefinement } from '../systems/CoreSystem.js';
import { nextLesson, questsMissing } from './quests.js';

// O que o velho faz quando o jogador fala com ele. Sem Phaser, para poder testar.
// 'meet' | 'firstTraining' | 'crystal' | 'waitEcho' | 'lesson-<id>' | 'ritual' | 'sendHome' | 'goHome' | 'waitQuest' | 'waitEnergy' | 'waitItem' | 'idle'
export function elderStep(story, core) {
  if (!story.metElder) return 'meet';
  // Nada se usa sem treino: o primeiro é com ele, antes de qualquer missão.
  if (core.stage === 'quebrado' && !story.seen.includes('treino-onda')) return 'firstTraining';
  if ((core.items?.['cristal-ciano'] ?? 0) > 0 && !story.seen.includes('elder-crystal')) return 'crystal';
  const missing = missingForRefinement(core);
  if (!missing) return 'idle';
  if (core.stage === 'quebrado') return questsMissing(story, core).length ? 'waitEcho' : 'ritual';
  const lesson = nextLesson(story, core);
  if (lesson) return `lesson-${lesson}`;
  // fechadas as lições, o herói volta para casa ainda Corrompido: o Neutro fica para depois da farm
  if (core.stage === 'corrompido' && !story.homeward && !story.farmOpen) return 'sendHome';
  if (story.homeward && !story.farmOpen) return 'goHome';
  if (questsMissing(story, core).length) return 'waitQuest';
  if (missing.energy > 0) return 'waitEnergy';
  if (missing.items.length) return 'waitItem';
  return 'ritual';
}
