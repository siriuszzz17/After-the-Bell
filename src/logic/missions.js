// As regras do mural de missões (sem Phaser): aceitar, contar cada passo, entregar e pagar.
import { isGiverAlive, MISSIONS } from '../data/missions.js';
import { createSurvival } from './survival.js';
import { grant } from './icor.js';
import { addItem } from '../systems/CoreSystem.js';

const EMPTY = { taken: {}, claimed: [] };
const book = (story) => story.missions ?? EMPTY;
const totalKills = (kills = {}) => Object.values(kills).reduce((a, b) => a + b, 0);
const killsOf = (story, enemy) => (enemy ? story.kills?.[enemy] ?? 0 : totalKills(story.kills));

export const isTaken = (story, id) => Boolean(book(story).taken[id]);
export const isClaimed = (story, id) => book(story).claimed.includes(id);

// O que aparece no mural para aceitar agora.
export function available(story) {
  return Object.entries(MISSIONS)
    .map(([id, m]) => ({ id, ...m }))
    .filter((m) => !isTaken(story, m.id) && !isClaimed(story, m.id))
    .filter((m) => m.opens(story) && (!m.after || isClaimed(story, m.after)) && isGiverAlive(m, story));
}

// Aceitar guarda a contagem de cada caçada: só vale o que cair depois.
export function accept(story, id) {
  const m = MISSIONS[id];
  const base = Object.fromEntries(m.steps.filter((s) => s.kind === 'hunt').map((s) => [s.enemy ?? '*', killsOf(story, s.enemy)]));
  const missions = book(story);
  return { ...story, missions: { ...missions, taken: { ...missions.taken, [id]: { base } } } };
}

function have(story, id, step) {
  const stock = story.survival ?? createSurvival();
  switch (step.kind) {
    case 'hunt': return killsOf(story, step.enemy) - (book(story).taken[id]?.base?.[step.enemy ?? '*'] ?? 0);
    case 'seen': return story.seen.includes(step.id) ? 1 : 0;
    case 'many': return story.seen.filter((s) => s.startsWith(step.prefix) && (step.prefix !== 'guardiao-' || s.endsWith('-down'))).length;
    case 'visit': return story.visited?.includes(step.map) ? 1 : 0;
    case 'stock': return stock[step.what] ?? 0;
    case 'bells': return story.bells?.length ?? 0;
    default: return 0;
  }
}

const needOf = (step) => step.count ?? 1;

// Cada passo com o quanto já foi feito e um rótulo pronto para a tela.
export function progress(story, mission, id = Object.keys(MISSIONS).find((k) => MISSIONS[k] === mission)) {
  return mission.steps.map((step) => {
    const need = needOf(step);
    const got = Math.max(0, Math.min(need, have(story, id, step)));
    return { have: got, need, done: got >= need, label: need > 1 ? `${step.label} ${got}/${need}` : step.label };
  });
}

export const ready = (story, id) => isTaken(story, id) && !isClaimed(story, id) && isGiverAlive(MISSIONS[id], story) && progress(story, MISSIONS[id], id).every((s) => s.done);

// Entregar: Ícor inteiro no núcleo, mantimentos na praça, itens no inventário. null se não dá.
export function claim(story, core, id) {
  if (!ready(story, id)) return null;
  const { reward } = MISSIONS[id];
  let nextCore = grant(core, reward.icor);
  for (const item of reward.items ?? []) nextCore = addItem(nextCore, item);
  const s = story.survival ?? createSurvival();
  const survival = { ...s, food: s.food + (reward.food ?? 0), medicine: s.medicine + (reward.medicine ?? 0), scrap: s.scrap + (reward.scrap ?? 0) };
  const missions = book(story);
  const taken = { ...missions.taken };
  delete taken[id];
  return { story: { ...story, survival, missions: { taken, claimed: [...missions.claimed, id] } }, core: nextCore };
}

export function rewardLabel({ icor, food, medicine, scrap, items }) {
  return [
    `${icor} de Ícor`,
    food && `${food} de comida`, medicine && `${medicine} de remédio`, scrap && `${scrap} de sucata`,
    ...(items ?? []),
  ].filter(Boolean).join(' · ');
}

// O diário: as aceitas (prontas primeiro), quantas novas há no mural e quantas já foram entregues.
export function journal(story) {
  const active = Object.keys(book(story).taken).filter((id) => isGiverAlive(MISSIONS[id], story)).map((id) => ({
    id, title: MISSIONS[id].title, giver: MISSIONS[id].giver, ready: ready(story, id),
    steps: progress(story, MISSIONS[id], id), reward: rewardLabel(MISSIONS[id].reward),
  })).sort((a, b) => Number(b.ready) - Number(a.ready));
  return { active, waiting: available(story).length, claimed: book(story).claimed.length, total: Object.keys(MISSIONS).length };
}
