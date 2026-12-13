// Luta contra sombras básicas no próprio mapa, em tempo real e sem Phaser.
// Posições em tiles (o centro do tile x é o próprio x). O herói continua andando pela grade: aqui só
// chegam onde ele está e para onde olha.
import { foeFor } from '../data/foes.js';
import { BARRAGE, HOMING, LANCE_SPEED, PULSES, skillsFor, steer } from '../data/skills.js';
import { CORE_STAGES } from '../systems/CoreSystem.js';
import { DIRECTIONS } from './player.js';

const BASIC = new Set(['Sombra Errante', 'Sombra Densa', 'Sombra Espreitadora', 'Sombra Carapaça']);
export const isBasic = (enemy) => BASIC.has(enemy.name);

// speed em tiles/s; lunge: distância a partir da qual dá o bote.
const MOVES = {
  'Sombra Errante': { speed: 1.8, lunge: 1.7 },
  'Sombra Densa': { speed: 1.5, lunge: 1.9 },
  'Sombra Espreitadora': { speed: 2.8, lunge: 3.2 },
  'Sombra Carapaça': { speed: 1.2, lunge: 1.5 },
};
export const WINDUP = 0.55;
const LUNGE_TIME = 0.28;
const LUNGE_SPEED = 7;
const REST = 1;
export const LEASH = 9; // mais longe que isto, a sombra desiste
const SWING = 0.35;
const REACH = 1.6;
const TOUCH = 0.6;

export function createSkirmish({ stage, affinity = null }) {
  const rank = Math.max(0, CORE_STAGES.indexOf(stage));
  const hp = 90 + rank * 22;
  const focus = 3 + Math.floor(rank / 2);
  const skills = affinity ? skillsFor(affinity, stage) : [];
  return {
    affinity, skills, foes: [], shots: [], fields: [],
    hero: { hp, maxHp: hp, focus, maxFocus: focus, power: 22 + rank * 6, swingCool: 0, invuln: 0, ward: 0, cool: skills.map(() => 0) },
  };
}

// `bound`: luta da história, a sombra não desiste.
export function addFoe(state, { id, enemy, x, y, bound = false, born = 0 }) {
  const look = foeFor(enemy);
  const foe = {
    id, x, y, bound, born, name: enemy.name, hp: look.hp, maxHp: look.hp, dmg: look.dmg * 2,
    armored: Boolean(enemy.traits?.includes('carapaca')),
    ...MOVES[enemy.name], mode: 'chase', t: 0, vx: 0, vy: 0, hurt: 0, slow: 0,
  };
  return { ...state, foes: [...state.foes, foe] };
}

// Até onde o avanço leva o herói: o último tile livre em linha reta.
export function dashTile(walkable, from, { dx, dy }, steps) {
  let at = { x: Math.round(from.x), y: Math.round(from.y) };
  for (let i = 0; i < steps && walkable(at.x + dx, at.y + dy); i++) at = { x: at.x + dx, y: at.y + dy };
  return at;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (foes, at) => foes.filter((f) => f.hp > 0).sort((a, b) => dist(a, at) - dist(b, at))[0] ?? null;

// O tile onde ela já está nunca a prende (há sombras que começam sobre um corpo caído).
function move(foe, dx, dy, open) {
  const [x0, y0] = [Math.round(foe.x), Math.round(foe.y)];
  const walkable = (x, y) => (x === x0 && y === y0) || open(x, y);
  if (walkable(Math.round(foe.x + dx), Math.round(foe.y))) foe.x += dx;
  if (walkable(Math.round(foe.x), Math.round(foe.y + dy))) foe.y += dy;
}

// Dá para ir em linha reta, sem esbarrar em nada?
function clear(a, b, walkable) {
  const steps = Math.ceil(dist(a, b) / 0.25);
  const [ax, ay] = [Math.round(a.x), Math.round(a.y)];
  for (let i = 1; i < steps; i++) {
    const [x, y] = [Math.round(a.x + ((b.x - a.x) * i) / steps), Math.round(a.y + ((b.y - a.y) * i) / steps)];
    if ((x !== ax || y !== ay) && !walkable(x, y)) return false;
  }
  return true;
}

// Sem linha reta, o próximo tile do caminho mais curto até o herói (busca em largura, perto dela).
function detour(from, to, walkable) {
  const start = { x: Math.round(from.x), y: Math.round(from.y) };
  const [gx, gy] = [Math.round(to.x), Math.round(to.y)];
  const seen = new Set([`${start.x},${start.y}`]);
  const queue = [{ ...start, first: null }];
  for (let i = 0; i < queue.length; i++) {
    const at = queue[i];
    if (at.x === gx && at.y === gy) return at.first;
    for (const { dx, dy } of Object.values(DIRECTIONS)) {
      const [x, y] = [at.x + dx, at.y + dy];
      const key = `${x},${y}`;
      if (seen.has(key) || Math.abs(x - start.x) > LEASH || Math.abs(y - start.y) > LEASH) continue;
      seen.add(key);
      if ((x === gx && y === gy) || walkable(x, y)) queue.push({ x, y, first: at.first ?? { x, y } });
    }
  }
  return null;
}

function strike(foe, damage, events, kind, tick = false) {
  if (foe.hp <= 0 || foe.born > 0) return;
  const dealt = Math.round(damage);
  foe.hp = Math.max(0, foe.hp - dealt);
  foe.hurt = 0.15;
  events.push({ type: 'hit', id: foe.id, x: foe.x, y: foe.y, damage: dealt, kind, tick });
  if (foe.hp === 0) events.push({ type: 'down', id: foe.id, x: foe.x, y: foe.y });
}

// A sombra mais perto que ainda pode apanhar.
const mark = (state, at) => {
  const foe = nearest(state.foes.filter((f) => !(f.born > 0)), at);
  return foe && dist(foe, at) <= LEASH ? foe : null;
};

// Cada lança procura o alvo na hora em que sai: se a primeira derrubar, as outras vão na próxima.
const LANES = [-0.3, 0.3, -0.6, 0.6];
function launch(state, s, hero) {
  const dir = DIRECTIONS[hero.face];
  const target = mark(state, hero);
  const across = LANES[s.lane];
  s.x = hero.x - dir.dy * across;
  s.y = hero.y + dir.dx * across;
  const speed = 12 * (LANCE_SPEED[s.skill.affinity] ?? 1);
  const aim = (target ? Math.atan2(target.y - s.y, target.x - s.x) : Math.atan2(dir.dy, dir.dx)) + (s.homing && target ? across : 0);
  s.vx = Math.cos(aim) * speed;
  s.vy = Math.sin(aim) * speed;
  s.delay = 0;
}

function cast(state, index, hero, events, walkable) {
  const me = state.hero;
  const skill = state.skills[index];
  if (!skill || me.cool[index] > 0 || me.focus < skill.cost) return;
  me.focus -= skill.cost;
  me.cool[index] = skill.cool;
  const dir = DIRECTIONS[hero.face];
  const target = nearest(state.foes, hero);
  const aim = target && dist(target, hero) <= LEASH ? target : { x: hero.x + dir.dx * 4, y: hero.y + dir.dy * 4 };
  const damage = me.power * skill.mult;
  events.push({ type: 'cast', skill, x: hero.x, y: hero.y, tx: aim.x, ty: aim.y });
  const around = (at, radius, amount) => state.foes.forEach((f) => dist(f, at) <= radius && strike(f, amount, events, skill.id));
  if (skill.kind === 'lance') {
    for (let i = 0; i < BARRAGE.count; i++) {
      const shot = { x: hero.x, y: hero.y, vx: 0, vy: 0, life: 0.9, dmg: damage * BARRAGE.share, skill, lane: i, delay: i * BARRAGE.every, homing: HOMING.has(skill.affinity) };
      if (i === 0) launch(state, shot, hero);
      state.shots.push(shot);
    }
  } else if (skill.kind === 'nova') around(hero, 3.2, damage);
  else if (skill.kind === 'beam') around(aim, 1.2, damage);
  else if (skill.kind === 'rain') around(aim, 2.6, damage);
  else if (skill.kind === 'field' || skill.kind === 'ult') {
    const { ticks, every } = PULSES[skill.kind];
    const ult = skill.kind === 'ult';
    const at = ult ? hero : aim;
    state.fields.push({ x: at.x, y: at.y, r: ult ? LEASH : 2.2, dmg: damage / ticks, ticks, every, clock: every, skill });
    if (ult) me.invuln = Math.max(me.invuln, 1.2);
  } else if (skill.kind === 'ward') {
    me.hp = Math.min(me.maxHp, me.hp + Math.round(me.maxHp * 0.3));
    me.ward = 6;
  } else {
    const to = dashTile(walkable, hero, dir, 3);
    const length = dist(hero, to);
    for (const f of state.foes) {
      const along = (f.x - hero.x) * dir.dx + (f.y - hero.y) * dir.dy;
      const off = Math.abs((f.x - hero.x) * dir.dy - (f.y - hero.y) * dir.dx);
      if (along < -0.4 || along > length + 1 || off > 1) continue;
      strike(f, damage, events, skill.id);
      if (state.affinity === 'sombras') me.hp = Math.min(me.maxHp, me.hp + Math.round(me.maxHp * 0.15));
    }
    me.invuln = Math.max(me.invuln, 0.5);
    events.push({ type: 'blink', ...to });
  }
}

function hurt(state, foe, events) {
  const me = state.hero;
  if (me.invuln > 0 || me.hp <= 0) return;
  if (me.ward > 0) {
    me.ward = 0;
    me.invuln = 0.6;
    events.push({ type: 'block' });
    return;
  }
  me.hp = Math.max(0, me.hp - foe.dmg);
  me.invuln = 1;
  events.push({ type: 'hurt', damage: foe.dmg });
  if (me.hp === 0) events.push({ type: 'lost' });
}

// input: { hero: {x, y, face}, attack, skill }. walkable(x, y) diz onde uma sombra pode pisar.
export function stepSkirmish(previous, input, dt, walkable) {
  const state = {
    ...previous,
    hero: { ...previous.hero, cool: [...previous.hero.cool] },
    foes: previous.foes.map((f) => ({ ...f })),
    shots: previous.shots.map((s) => ({ ...s })),
    fields: previous.fields.map((f) => ({ ...f })),
  };
  const events = [];
  const me = state.hero;
  const { hero } = input;
  for (const key of ['swingCool', 'invuln', 'ward']) me[key] = Math.max(0, me[key] - dt);
  me.cool = me.cool.map((c) => Math.max(0, c - dt));
  me.focus = Math.min(me.maxFocus, me.focus + dt * (state.foes.length ? 0.14 : 0.5));

  if (input.attack && me.swingCool <= 0) {
    me.swingCool = SWING;
    // o golpe procura a sombra mais próxima ao alcance, para qualquer lado
    const near = state.foes.filter((f) => f.hp > 0 && dist(f, hero) <= REACH).sort((a, b) => dist(a, hero) - dist(b, hero))[0];
    const [ox, oy] = near ? [near.x - hero.x, near.y - hero.y] : [0, 0];
    const face = !ox && !oy ? hero.face : Math.abs(ox) >= Math.abs(oy) ? (ox < 0 ? 'left' : 'right') : oy < 0 ? 'up' : 'down';
    const { dx, dy } = DIRECTIONS[face];
    events.push({ type: 'swing', x: hero.x, y: hero.y, face });
    for (const f of state.foes) {
      const along = (f.x - hero.x) * dx + (f.y - hero.y) * dy;
      // quem está colado apanha de qualquer lado
      if (dist(f, hero) <= REACH && (along >= -0.2 || dist(f, hero) <= TOUCH)) {
        strike(f, f.armored ? me.power / 2 : me.power, events, 'slash');
        me.focus = Math.min(me.maxFocus, me.focus + 0.34);
      }
    }
  }
  if (input.skill !== null && input.skill !== undefined) cast(state, input.skill, hero, events, walkable);

  for (const s of state.shots) {
    if (s.delay > 0) {
      s.delay -= dt;
      if (s.delay <= 0) launch(state, s, hero);
      continue;
    }
    if (s.homing) {
      const foe = mark(state, s);
      if (foe) steer(s, foe, 16 * dt);
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    const target = state.foes.find((f) => f.hp > 0 && dist(f, s) <= 0.7);
    if (target) {
      strike(target, s.dmg, events, s.skill.id);
      s.life = 0;
    }
  }
  state.shots = state.shots.filter((s) => s.life > 0);

  for (const field of state.fields) {
    field.clock -= dt;
    if (field.clock > 0) continue;
    field.clock += field.every;
    field.ticks--;
    for (const f of state.foes) {
      if (dist(f, field) > field.r) continue;
      strike(f, field.dmg, events, field.skill.id, true);
      f.slow = 0.4; // o que está no campo arrasta os pés
    }
  }
  state.fields = state.fields.filter((f) => f.ticks > 0);

  for (const f of state.foes) {
    if (f.hp <= 0) continue;
    f.hurt = Math.max(0, f.hurt - dt);
    // ainda se montando: não anda, não avisa, não ataca
    if (f.born > 0) {
      f.born = Math.max(0, f.born - dt);
      continue;
    }
    const away = dist(f, hero);
    if (!f.bound && away > LEASH) {
      events.push({ type: 'gave', id: f.id });
      f.gone = true;
      continue;
    }
    f.slow = Math.max(0, f.slow - dt);
    f.t += dt;
    const [ux, uy] = away ? [(hero.x - f.x) / away, (hero.y - f.y) / away] : [0, 0];
    if (f.mode === 'chase') {
      const direct = clear(f, hero, walkable);
      const goal = direct ? hero : detour(f, hero, walkable);
      const gap = goal ? dist(f, goal) : 0;
      if (gap > (direct ? TOUCH : 0.05)) {
        const pace = Math.min(f.speed * (f.slow > 0 ? 0.4 : 1) * dt, gap);
        move(f, ((goal.x - f.x) / gap) * pace, ((goal.y - f.y) / gap) * pace, walkable);
      }
      if (direct && away <= f.lunge) {
        f.mode = 'windup';
        f.t = 0;
        events.push({ type: 'tell', id: f.id });
      }
    } else if (f.mode === 'windup') {
      if (f.t >= WINDUP) {
        f.mode = 'lunge';
        f.t = 0;
        [f.vx, f.vy] = [ux * LUNGE_SPEED, uy * LUNGE_SPEED];
      }
    } else if (f.mode === 'lunge') {
      move(f, f.vx * dt, f.vy * dt, walkable);
      if (dist(f, hero) <= TOUCH) hurt(state, f, events);
      if (f.t >= LUNGE_TIME) {
        f.mode = 'rest';
        f.t = 0;
      }
    } else if (f.t >= REST) {
      f.mode = 'chase';
      f.t = 0;
    }
  }
  state.foes = state.foes.filter((f) => f.hp > 0 && !f.gone);
  return { state, events };
}
