// Sistema de Núcleo. Só estado e regras, sem Phaser.
// O núcleo nasce Quebrado e sobe de classe pelo refino, que fica cada vez mais caro.
export const CORE_STAGES = ['quebrado', 'corrompido', 'neutro', 'energizado', 'puro', 'supremo'];
export const AFFINITIES = ['sombras', 'chamas', 'relampago', 'gelo'];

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
};

// Quanto de cada sombra o núcleo consegue aproveitar: cai a cada classe.
export const EFFICIENCY = { quebrado: 1, corrompido: 0.8, neutro: 0.6, energizado: 0.45, puro: 0.3, supremo: 0.2 };

// O que o velho exige para refinar o núcleo de cada classe. Os itens vêm da história
// e de missões difíceis.
export const REFINEMENTS = {
  quebrado: { energy: 300, items: {} },
  corrompido: { energy: 700, items: { 'selo-cinza': 1 } },
  neutro: { energy: 1500, items: { 'cristal-ciano': 1 } },
  energizado: { energy: 3500, items: { 'essencia-branca': 1 } },
  puro: { energy: 8000, items: { 'coracao-supremo': 1 } },
};

export const stageIndex = (core) => CORE_STAGES.indexOf(core.stage);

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
  const plan = REFINEMENTS[core.stage];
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
  const plan = REFINEMENTS[core.stage];
  const items = { ...core.items };
  for (const [id, count] of Object.entries(plan.items)) {
    items[id] -= count;
    if (items[id] <= 0) delete items[id];
  }
  return { ...core, stage: CORE_STAGES[stageIndex(core) + 1], rawEnergy: core.rawEnergy - plan.energy, items };
}

export const stageIndexOf = (stage) => CORE_STAGES.indexOf(stage);
