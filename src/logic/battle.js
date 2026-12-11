import { CORE_STAGES, yieldOf } from '../systems/CoreSystem.js';

// Batalha por turnos, sem Phaser. Cada função devolve o novo estado e as falas do turno.
export const powerOf = (stage) => 12 + CORE_STAGES.indexOf(stage) * 7;
export const maxHpOf = (stage) => 45 + CORE_STAGES.indexOf(stage) * 20;

const FLEE_CHANCE = 0.55;

// O cursor vai de 0 a 1; quanto mais perto do meio, mais forte o golpe.
export function timingMultiplier(cursor) {
  const away = Math.abs(cursor - 0.5);
  if (away < 0.06) return 1.8;
  if (away < 0.16) return 1.25;
  if (away < 0.3) return 0.8;
  return 0.4;
}

export function createBattle(stage, enemy) {
  const maxHp = maxHpOf(stage);
  return {
    stage,
    player: { hp: maxHp, maxHp, guard: false },
    enemy: { ...enemy, maxHp: enemy.hp },
    over: null,
  };
}

const jitter = (rng, spread) => 1 - spread + rng() * spread * 2;

export function playerAct(state, action, { rng = Math.random, timing = 1 } = {}) {
  if (state.over) return { state, lines: [] };
  const { player, enemy } = state;

  if (action === 'guard') {
    const heal = Math.max(1, Math.round(player.maxHp * 0.08));
    const hp = Math.min(player.maxHp, player.hp + heal);
    return { state: { ...state, player: { ...player, hp, guard: true } }, lines: ['Você firma o núcleo e se protege.'] };
  }

  if (action === 'flee') {
    if (!enemy.canFlee) return { state, lines: ['Não há para onde fugir!'] };
    if (rng() < FLEE_CHANCE) return { state: { ...state, over: 'fled' }, lines: ['Você escapa.'] };
    return { state, lines: ['Não conseguiu fugir!'] };
  }

  const damage = Math.max(1, Math.round(powerOf(state.stage) * timing * jitter(rng, 0.1)));
  const hp = Math.max(0, enemy.hp - damage);
  const next = { ...state, player: { ...player, guard: false }, enemy: { ...enemy, hp } };
  const strike = timing >= 1.7 ? 'Golpe perfeito!' : timing < 0.5 ? 'A onda se dispersa...' : 'A onda acerta.';
  return {
    state: hp === 0 ? { ...next, over: 'won' } : next,
    lines: [`${strike} ${damage} de dano.`],
  };
}

export function enemyAct(state, { rng = Math.random } = {}) {
  if (state.over) return { state, lines: [] };
  const { player, enemy } = state;
  const raw = Math.max(1, Math.round(enemy.atk * jitter(rng, 0.15)));
  const damage = player.guard ? Math.max(1, Math.round(raw / 2)) : raw;
  const hp = Math.max(0, player.hp - damage);
  const next = { ...state, player: { ...player, hp, guard: false } };
  const lines = [`${enemy.name} ataca! ${damage} de dano${player.guard ? ' (defendido)' : ''}.`];
  return { state: hp === 0 ? { ...next, over: 'lost' } : next, lines };
}

// Energia (20 a 40 antes da eficiência do núcleo) e itens do que caiu.
export function rewardFor(enemy, core, rng = Math.random) {
  const [low, high] = enemy.energy;
  const roll = low + Math.floor(rng() * (high - low + 1));
  const items = (enemy.drops ?? []).filter((drop) => rng() < drop.chance).map((drop) => drop.item);
  return { roll, energy: yieldOf(core, roll), items };
}
