// Sistema de Núcleo. Só estado e regras, sem Phaser.
// O núcleo nasce Quebrado e sobe de classe pelo refino, que fica cada vez mais caro.
export const CORE_STAGES = ['quebrado', 'corrompido', 'neutro', 'energizado', 'puro', 'supremo'];
// As afinidades que o velho oferece no meio do Núcleo Corrompido.
export const AFFINITIES = ['sombras', 'luz', 'chamas', 'gelo', 'relampago', 'vento'];

export const STAGE_NAMES = {
  quebrado: 'Núcleo Quebrado',
  corrompido: 'Núcleo Corrompido',
  neutro: 'Núcleo Neutro',
  energizado: 'Núcleo Energizado',
  puro: 'Núcleo Puro',
  supremo: 'Núcleo Supremo',
};

export const ITEM_NAMES = {
  'selo-cinza': 'Selo Cinza',
  'cristal-ciano': 'Cristal Ciano',
  'essencia-branca': 'Essência Branca',
  'coracao-supremo': 'Coração Supremo',
  badalo: 'Badalo Antigo',
};

// Quanto de cada sombra o núcleo consegue aproveitar: cai a cada classe.
export const EFFICIENCY = { quebrado: 1, corrompido: 0.8, neutro: 0.6, energizado: 0.45, puro: 0.3, supremo: 0.2 };

// O que o velho exige para refinar o núcleo de cada classe. Os itens vêm da história
// e de missões difíceis.
// Só o primeiro refino é de graça (`free`): o velho cobra os Ecos, não farm.
// Do Corrompido em diante é preciso energia: das sombras (mais nos lugares fundos), das missões, dos chefes e dos Ecos Perdidos.
export const REFINEMENTS = {
  quebrado: { energy: 0, free: true, items: {} },
  corrompido: { energy: 2000, items: {} },
  neutro: { energy: 5000, items: { 'cristal-ciano': 1 } },
  // o Puro não se refina: só vem no cativeiro (scenes/sagaScript.awakenHero), junto com o cabelo branco
  // `locked`: o Supremo é do fim do fim do jogo, que o autor ainda vai escrever
  puro: { energy: 15000, items: { 'coracao-supremo': 1 }, locked: true },
};

export const stageIndex = (core) => CORE_STAGES.indexOf(core.stage);

// O refino que vem depois desta classe, ou null se não há (ou ainda está trancado).
export const planOf = (core) => (REFINEMENTS[core.stage]?.locked ? null : (REFINEMENTS[core.stage] ?? null));

// O refino desta classe não cobra energia nem item?
export const isFreeRefinement = (core) => Boolean(REFINEMENTS[core.stage]?.free);

// Quanto do poder o protagonista consegue controlar: cresce a cada classe do núcleo (0 a 1).
export const CONTROL = { quebrado: 0.25, corrompido: 0.5, neutro: 0.65, energizado: 0.8, puro: 0.9, supremo: 1 };
export const controlOf = (core) => CONTROL[core.stage] ?? 0;

// Escolhe a afinidade (uma vez só, a partir do Corrompido).
export function chooseAffinity(core, id) {
  if (!AFFINITIES.includes(id) || core.affinity || stageIndex(core) < 1) return core;
  return { ...core, affinity: id };
}

export function createCore() {
  return { stage: CORE_STAGES[0], rawEnergy: 0, refinedEnergy: 0, affinity: null, items: {} };
}

export function absorbEnergy(core, amount) {
  if (!(amount > 0)) return core;
  return { ...core, rawEnergy: core.rawEnergy + amount };
}

// O primeiro despertar, no corredor da escola.
export const awakenCore = (energy) => absorbEnergy(createCore(), energy);

export const yieldOf = (core, roll) => Math.max(1, Math.round(roll * EFFICIENCY[core.stage]));

export function addItem(core, item, count = 1) {
  return { ...core, items: { ...core.items, [item]: (core.items[item] ?? 0) + count } };
}

// O que ainda falta para o próximo refino. null quando não há mais classes.
export function missingForRefinement(core) {
  const plan = planOf(core);
  if (!plan) return null;
  const items = Object.entries(plan.items)
    .filter(([id, count]) => (core.items[id] ?? 0) < count)
    .map(([id]) => id);
  return { energy: Math.max(0, plan.energy - core.rawEnergy), items };
}

export function canRefine(core) {
  const missing = missingForRefinement(core);
  return Boolean(missing) && missing.energy === 0 && missing.items.length === 0;
}

export function refineCore(core) {
  if (!canRefine(core)) return core;
  const plan = planOf(core);
  const items = { ...core.items };
  for (const [id, count] of Object.entries(plan.items)) {
    items[id] -= count;
    if (items[id] <= 0) delete items[id];
  }
  return { ...core, stage: CORE_STAGES[stageIndex(core) + 1], rawEnergy: plan.free ? core.rawEnergy : 0, items };
}

export const stageIndexOf = (stage) => CORE_STAGES.indexOf(stage);
