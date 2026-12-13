import { POWERS } from '../data/powers.js';
import { SKILLS } from '../data/skills.js';
import { CORE_STAGES, controlOf, yieldOf } from '../systems/CoreSystem.js';

// Batalha por turnos, sem Phaser. Cada função devolve o novo estado e as falas do turno.
export const powerOf = (stage) => 12 + CORE_STAGES.indexOf(stage) * 7;
export const maxHpOf = (stage) => 45 + CORE_STAGES.indexOf(stage) * 20;

const FLEE_CHANCE = 0.55;

// Energia concentrada vale bem mais que energia solta: um poder de afinidade bate de 1,7 a 2,0 vezes a Onda
// (antes de `mult`, que vai de 1,2 a 1,4), e o controle do núcleo ainda soma.
const POWER_EDGE = (control) => 1.4 + control * 0.6;

// O cursor vai de 0 a 1; quanto mais perto do meio, mais forte o golpe.
export function timingMultiplier(cursor) {
  const away = Math.abs(cursor - 0.5);
  if (away < 0.06) return 1.8;
  if (away < 0.16) return 1.25;
  if (away < 0.3) return 0.8;
  return 0.4;
}

// Quantos poderes de afinidade cabem numa luta: sobe com a classe do núcleo.
export const maxFocusOf = (stage) => 1 + Math.floor(CORE_STAGES.indexOf(stage) / 1.5);

export function createBattle(stage, enemy, affinity = null) {
  const maxHp = maxHpOf(stage);
  const maxFocus = affinity ? maxFocusOf(stage) : 0;
  return {
    stage,
    affinity,
    player: { hp: maxHp, maxHp, guard: false, focus: maxFocus, maxFocus, evade: false },
    enemy: { ...enemy, maxHp: enemy.hp },
    over: null,
  };
}

const has = (enemy, trait) => Boolean(enemy.traits?.includes(trait));
const jitter = (rng, spread) => 1 - spread + rng() * spread * 2;

export function playerAct(state, action, { rng = Math.random, timing = 1, skill = null } = {}) {
  if (state.over) return { state, lines: [] };
  const { player, enemy } = state;

  if (action === 'guard') {
    const heal = Math.max(1, Math.round(player.maxHp * 0.08));
    const hp = Math.min(player.maxHp, player.hp + heal);
    const focus = Math.min(player.maxFocus, player.focus + 1);
    return { state: { ...state, player: { ...player, hp, guard: true, focus } }, lines: ['Você firma o núcleo e se protege.'] };
  }

  if (action === 'flee') {
    if (!enemy.canFlee) return { state, lines: ['Não há para onde fugir!'] };
    if (rng() < FLEE_CHANCE) return { state: { ...state, over: 'fled' }, lines: ['Você escapa.'] };
    return { state, lines: ['Não conseguiu fugir!'] };
  }

  if (action === 'power') return usePower(state, { rng, timing, skill });

  // A carapaça aguenta Ícor solto pela metade: só o poder da afinidade (energia concentrada) a atravessa.
  const armor = has(enemy, 'carapaca') ? 0.5 : 1;
  const damage = Math.max(1, Math.round(powerOf(state.stage) * timing * jitter(rng, 0.1) * armor));
  const hp = Math.max(0, enemy.hp - damage);
  const next = { ...state, player: { ...player, guard: false }, enemy: { ...enemy, hp } };
  const strike = timing >= 1.7 ? 'Golpe perfeito!' : timing < 0.5 ? 'A onda se dispersa...' : 'A onda acerta.';
  const lines = [`${strike} ${damage} de dano.`];
  if (armor < 1 && hp > 0) lines.push('A carapaça engole boa parte da onda.');
  return { state: hp === 0 ? { ...next, over: 'won' } : next, lines };
}

// Nunca custa mais do que o núcleo aguenta, para a técnica liberada sempre poder sair.
export const focusCost = (state, skill) => Math.min(skill.cost, state.player.maxFocus);

// O poder da afinidade: custa um ponto de foco e rende mais quanto melhor o controle do núcleo.
function usePower(state, { rng, timing, skill }) {
  const { player, enemy, affinity } = state;
  const power = POWERS[affinity];
  const cost = skill ? focusCost(state, skill) : 1;
  if (!power || player.focus < cost) return { state, lines: ['O poder ainda não responde. Respire (Defender) e tente de novo.'] };
  const control = controlOf({ stage: state.stage });
  // A técnica inicial vale o poder da afinidade; as seguintes crescem a partir dela.
  const weight = skill ? skill.mult / SKILLS.find((s) => s.affinity === affinity).mult : 1;
  if (skill?.kind === 'ward') {
    const hp = Math.min(player.maxHp, player.hp + Math.round(player.maxHp * 0.35));
    return { state: { ...state, player: { ...player, hp, evade: true, guard: false, focus: player.focus - cost } }, lines: [`${skill.name}! O halo fecha as feridas e segura o próximo golpe.`] };
  }
  const damage = Math.max(1, Math.round(powerOf(state.stage) * power.mult * weight * POWER_EDGE(control) * timing * jitter(rng, 0.1)));
  const hp = Math.max(0, enemy.hp - damage);
  let me = { ...player, guard: false, focus: player.focus - cost };
  let foe = { ...enemy, hp };
  const lines = [`${skill?.name ?? power.name}! ${damage} de dano.`];
  const effects = {
    drain: () => { me = { ...me, hp: Math.min(me.maxHp, me.hp + Math.max(1, Math.round(damage * (0.15 + control * 0.25)))) }; },
    heal: () => { me = { ...me, hp: Math.min(me.maxHp, me.hp + Math.round(me.maxHp * (0.06 + control * 0.12))) }; },
    burn: () => { foe = { ...foe, burn: 2 + Math.floor(control * 2) }; },
    slow: () => { foe = { ...foe, slow: 1 + Math.floor(control * 1.5) }; },
    stun: () => { if (rng() < 0.3 + control * 0.5) foe = { ...foe, stun: 1 }; },
    evade: () => { me = { ...me, evade: true }; },
  };
  if (hp > 0) {
    effects[power.effect]();
    lines.push(power.line);
  }
  const next = { ...state, player: me, enemy: foe };
  return { state: hp === 0 ? { ...next, over: 'won' } : next, lines };
}

export function enemyAct(state, { rng = Math.random } = {}) {
  if (state.over) return { state, lines: [] };
  const { player } = state;
  let enemy = state.enemy;
  const lines = [];
  // Queimadura: o inimigo sofre antes de agir.
  if (enemy.burn > 0) {
    const burn = Math.max(1, Math.round(powerOf(state.stage) * 0.25));
    enemy = { ...enemy, hp: Math.max(0, enemy.hp - burn), burn: enemy.burn - 1 };
    lines.push(`A brasa queima ${enemy.name}: ${burn} de dano.`);
    if (enemy.hp === 0) return { state: { ...state, enemy, over: 'won' }, lines };
  }
  if (enemy.stun > 0) {
    lines.push(`${enemy.name} está paralisada e perde o turno.`);
    return { state: { ...state, enemy: { ...enemy, stun: enemy.stun - 1 } }, lines };
  }
  if (player.evade) {
    lines.push(`${enemy.name} ataca, mas o vento tira você do caminho!`);
    return { state: { ...state, enemy: { ...enemy, charged: false }, player: { ...player, evade: false, guard: false } }, lines };
  }
  // Quem carrega junta Ícor por um turno (sem golpe) e depois bate muito mais forte: é hora de Defender.
  if (has(enemy, 'carga') && !enemy.charged) {
    const turns = (enemy.turns ?? 0) + 1;
    if (turns % 2 === 0) {
      lines.push(`${enemy.name} junta Ícor num só ponto. O próximo golpe vai doer.`);
      return { state: { ...state, enemy: { ...enemy, turns, charged: true } }, lines };
    }
    enemy = { ...enemy, turns };
  }
  const heavy = Boolean(enemy.charged);
  const slowed = enemy.slow > 0;
  const base = Math.max(1, Math.round(enemy.atk * (heavy ? 2.2 : 1) * jitter(rng, 0.15)));
  const raw = slowed ? Math.max(1, Math.round(base / 2)) : base;
  const damage = player.guard ? Math.max(1, Math.round(raw / 2)) : raw;
  const hp = Math.max(0, player.hp - damage);
  const spent = { ...enemy, charged: false };
  const next = { ...state, enemy: slowed ? { ...spent, slow: enemy.slow - 1 } : spent, player: { ...player, hp, guard: false } };
  lines.push(`${enemy.name} ${heavy ? 'descarrega tudo' : 'ataca'}${slowed ? ' devagar' : ''}! ${damage} de dano${player.guard ? ' (defendido)' : ''}.`);
  return { state: hp === 0 ? { ...next, over: 'lost' } : next, lines };
}

// Energia (20 a 40 antes da eficiência do núcleo) e itens do que caiu.
// `tier`: o quanto o lugar é fundo (logic/icor.js); a mesma sombra rende mais longe da praça.
export function rewardFor(enemy, core, rng = Math.random, tier = 1) {
  const [low, high] = enemy.energy;
  const roll = Math.round((low + Math.floor(rng() * (high - low + 1))) * tier);
  const items = (enemy.drops ?? []).filter((drop) => rng() < drop.chance).map((drop) => drop.item);
  return { roll, energy: yieldOf(core, roll), items };
}
