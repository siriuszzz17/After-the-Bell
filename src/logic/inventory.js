import { AFFINITY_LABELS } from '../data/powers.js';
import { controlOf, ITEM_NAMES, planOf, REFINEMENTS, STAGE_NAMES } from '../systems/CoreSystem.js';
import { ECHOES, echoesFound, LESSON_NAMES, LESSONS, questDone, questLabel, sideQuestsOf } from './quests.js';

// O que o inventário mostra do núcleo. Só existe depois que o velho (???) explicou o poder. Sem Phaser.
export const LOCKED_HINT = 'Algo quente pulsa no seu peito desde a escola. Talvez alguém saiba explicar.';

export function inventoryView(story, core) {
  if (!core || !story.metElder) return { locked: true, hint: LOCKED_HINT };
  const plan = planOf(core);
  const requirements = [];
  if (core.stage === 'quebrado') {
    const found = echoesFound(story);
    requirements.push({ label: `Ecos da Fenda ${found}/${ECHOES.length}`, done: found === ECHOES.length });
  }
  if (core.stage === 'corrompido') {
    for (const id of LESSONS) requirements.push({ label: LESSON_NAMES[id], done: story.seen.includes(id) });
  }
  for (const id of plan ? sideQuestsOf(core) : []) requirements.push({ label: questLabel(story, id), done: questDone(story, id) });
  if (plan && !plan.free) requirements.push({ label: `Ícor ${core.rawEnergy}/${plan.energy}`, done: core.rawEnergy >= plan.energy });
  for (const [id, count] of Object.entries(plan?.items ?? {})) {
    requirements.push({ label: ITEM_NAMES[id], done: (core.items[id] ?? 0) >= count });
  }
  return {
    locked: false,
    stage: core.stage,
    name: STAGE_NAMES[core.stage],
    energy: core.rawEnergy,
    free: Boolean(plan?.free),
    last: core.stage === 'supremo' || Boolean(REFINEMENTS[core.stage]?.locked),
    note: core.stage === 'energizado' ? 'O Branco o velho não ensina.' : null,
    affinity: core.affinity ? AFFINITY_LABELS[core.affinity] : null,
    control: controlOf(core),
    requirements,
    items: Object.entries(core.items ?? {}).map(([id, count]) => ({ id, name: ITEM_NAMES[id], count })),
  };
}
