// Luta de chefe em tempo real, sem Phaser. step(estado, entrada, segundos) devolve o novo estado e o que aconteceu.
import { skillsFor } from '../data/skills.js';
import { CORE_STAGES } from '../systems/CoreSystem.js';

export const WIDTH = 640;
export const FLOOR = 408;
export const PLATFORMS = [{ x: 70, y: 310, w: 130 }, { x: 440, y: 310, w: 130 }, { x: 255, y: 224, w: 130 }];

const GRAVITY = 1600;
const RUN = 240;
const JUMP = -590;
const DASH = 640;

export function createArena({ boss, stage, affinity = null, allies = 0 }) {
  const rank = Math.max(0, CORE_STAGES.indexOf(stage));
  const hp = 90 + rank * 22;
  const focus = 3 + Math.floor(rank / 2);
  // Sem afinidade escolhida não há técnica: só o golpe.
  const skills = affinity ? skillsFor(affinity, stage) : [];
  return {
    time: 0, over: null, rank, affinity, skills, allies, allyClock: 3,
    hero: {
      x: 228, y: FLOOR, vx: 0, vy: 0, face: 1, hp, maxHp: hp, focus, maxFocus: focus, power: 22 + rank * 6,
      jumps: 2, dash: 0, dashCool: 0, swing: 0, swingCool: 0, swingDir: 0, invuln: 0, ward: 0, cool: [0, 0, 0],
    },
    boss: { ...boss, x: 500, y: boss.home, vx: 0, vy: 0, maxHp: boss.hp, base: boss.rest, phase: 1, turn: 0, rest: boss.rest ?? 1.6, act: null, t: 0, hurt: 0 },
    shots: [],
    hazards: [],
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const heroCenter = (h) => ({ x: h.x, y: h.y - 22 });
const near = (ax, ay, bx, by, r) => (ax - bx) ** 2 + (ay - by) ** 2 <= r * r;

function strikeBoss(state, damage, events, kind) {
  const boss = state.boss;
  if (boss.hp <= 0) return;
  boss.hp = Math.max(0, boss.hp - Math.round(damage));
  boss.hurt = 0.12;
  events.push({ type: 'hit', x: boss.x, y: boss.y, damage: Math.round(damage), kind });
}

function hurtHero(state, damage, events) {
  const h = state.hero;
  if (h.invuln > 0 || state.over) return;
  if (h.ward > 0) {
    h.ward = 0;
    h.invuln = 0.6;
    events.push({ type: 'block', ...heroCenter(h) });
    return;
  }
  h.hp = Math.max(0, h.hp - damage);
  h.invuln = 0.9;
  h.vy = -260;
  events.push({ type: 'hurt', ...heroCenter(h), damage });
}

function cast(state, index, events) {
  const h = state.hero;
  const skill = state.skills[index];
  if (!skill || h.cool[index] > 0 || h.focus < skill.cost) return;
  h.focus -= skill.cost;
  h.cool[index] = skill.cool;
  const from = heroCenter(h);
  const boss = state.boss;
  const damage = h.power * skill.mult;
  events.push({ type: 'cast', skill, ...from, tx: boss.x, ty: boss.y });
  if (skill.kind === 'shot') {
    const aim = Math.atan2(boss.y - from.y, boss.x - from.x);
    for (const spread of [-0.16, 0, 0.16]) {
      state.shots.push({ x: from.x, y: from.y, vx: Math.cos(aim + spread) * 520, vy: Math.sin(aim + spread) * 520, r: 10, dmg: damage / 2.2, life: 1.6, foe: false, skill, homing: skill.affinity === 'sombras' ? 5 : 0 });
    }
  } else if (skill.kind === 'nova') {
    if (near(from.x, from.y, boss.x, boss.y, 170 + boss.r)) strikeBoss(state, damage, events, skill.id);
    state.shots = state.shots.filter((s) => !(s.foe && near(s.x, s.y, from.x, from.y, 170)));
  } else if (skill.kind === 'beam') {
    strikeBoss(state, damage, events, skill.id);
  } else if (skill.kind === 'rain') {
    for (let i = -2; i <= 2; i++) state.shots.push({ x: boss.x + i * 34, y: -30 - Math.abs(i) * 60, vx: -i * 8, vy: 620, r: 16, dmg: damage / 3, life: 1.6, foe: false, skill });
  } else if (skill.kind === 'dash') {
    const dir = boss.x >= h.x ? 1 : -1;
    h.face = dir;
    h.dash = 0.24;
    h.invuln = 0.55;
    h.vy = clamp((boss.y + 22 - h.y) * 3, -480, 300);
    state.strikeDash = { dmg: damage, skill };
  } else {
    h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.3));
    h.ward = 6;
  }
}

function moveHero(state, input, dt, events) {
  const h = state.hero;
  const axis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (axis && h.dash <= 0) h.face = axis;
  for (const key of ['dash', 'dashCool', 'swing', 'swingCool', 'invuln', 'ward']) h[key] = Math.max(0, h[key] - dt);
  h.cool = h.cool.map((c) => Math.max(0, c - dt));
  if (input.dash && h.dashCool <= 0) {
    h.dash = 0.16;
    h.dashCool = 0.55;
    h.invuln = Math.max(h.invuln, 0.3);
    h.vy = 0;
    events.push({ type: 'dash', x: h.x, y: h.y });
  }
  if (input.jump && h.jumps > 0) {
    h.vy = JUMP;
    h.jumps--;
    events.push({ type: 'jump', x: h.x, y: h.y });
  }
  h.vx = h.dash > 0 ? h.face * DASH : axis * RUN;
  if (h.dash <= 0) h.vy += GRAVITY * dt;
  const before = h.y;
  h.x = clamp(h.x + h.vx * dt, 16, WIDTH - 16);
  h.y += h.vy * dt;
  let ground = FLOOR;
  if (h.vy >= 0 && !input.down) {
    for (const p of PLATFORMS) if (before <= p.y && h.y >= p.y && h.x > p.x - 6 && h.x < p.x + p.w + 6) ground = p.y;
  }
  if (h.y >= ground) {
    h.y = ground;
    h.vy = 0;
    h.jumps = 2;
  } else if (h.jumps === 2) h.jumps = 1;

  if (input.attack && h.swingCool <= 0) {
    h.swing = 0.16;
    h.swingCool = 0.3;
    h.swingDir = input.up ? -1 : input.down && h.y < FLOOR ? 1 : 0;
    events.push({ type: 'swing', ...heroCenter(h), dir: h.swingDir, face: h.face });
    const at = heroCenter(h);
    const reach = { x: at.x + (h.swingDir ? 0 : h.face * 38), y: at.y + h.swingDir * 40 };
    if (near(reach.x, reach.y, state.boss.x, state.boss.y, 34 + state.boss.r)) {
      // a carapaça engole metade do golpe comum: só a técnica atravessa
      strikeBoss(state, state.boss.traits?.includes('carapaca') ? h.power / 2 : h.power, events, 'slash');
      h.focus = Math.min(h.maxFocus, h.focus + 0.34);
      // golpe para baixo quica no inimigo, como manda o ofício
      if (h.swingDir === 1) {
        h.vy = JUMP * 0.7;
        h.jumps = 1;
      }
    }
    for (const s of state.shots) if (s.foe && near(reach.x, reach.y, s.x, s.y, 30 + s.r)) s.life = 0;
  }
  if (input.skill !== undefined && input.skill !== null) cast(state, input.skill, events);
}

const fire = (state, x, y, angle, speed, r, extra = {}) =>
  state.shots.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r, dmg: state.boss.dmg, life: 4, foe: true, ...extra });

// Cada ataque avisa antes (tell), age e descansa. O tempo do aviso é a chance de esquivar.
const TELL = { aimed: 0.55, ring: 0.7, rain: 0.8, charge: 0.65, slam: 0.6, sweep: 0.9 };

function moveBoss(state, dt, events) {
  const b = state.boss;
  const h = state.hero;
  b.hurt = Math.max(0, b.hurt - dt);
  if (b.phase === 1 && b.hp <= b.maxHp / 2) {
    b.phase = 2;
    b.turn = 0;
    b.act = null;
    b.rest = 1.2;
    state.shots = state.shots.filter((s) => !s.foe);
    events.push({ type: 'phase', x: b.x, y: b.y });
  }
  const fury = b.phase === 2 ? 1.3 : 1;
  if (!b.act) {
    // flutua de um lado ao outro, sempre em frente ao herói
    const goal = { x: h.x < WIDTH / 2 ? 470 : 170, y: b.home + Math.sin(state.time * 1.7) * 14 };
    const dx = goal.x - b.x;
    const dy = goal.y - b.y;
    const len = Math.hypot(dx, dy) || 1;
    const speed = Math.min(b.speed * fury, len * 3);
    b.vx = (dx / len) * speed;
    b.vy = (dy / len) * speed;
    b.rest -= dt * fury;
    if (b.rest <= 0) {
      const list = b.phases[b.phase - 1];
      b.act = list[b.turn % list.length];
      b.turn++;
      b.t = 0;
      b.done = false;
      b.aim = { x: h.x, y: h.y - 22 };
      events.push({ type: 'tell', attack: b.act, x: b.x, y: b.y });
    }
  } else {
    b.t += dt * fury;
    const tell = TELL[b.act];
    if (b.t < tell) {
      b.vx *= 0.86;
      b.vy = b.act === 'slam' ? -180 : b.vy * 0.86;
      if (b.act !== 'charge') b.aim = { x: h.x, y: h.y - 22 };
    } else if (!b.done) {
      b.done = true;
      events.push({ type: 'strike', attack: b.act, x: b.x, y: b.y });
      const at = Math.atan2(b.aim.y - b.y, b.aim.x - b.x);
      if (b.act === 'aimed') for (const s of b.phase === 2 ? [-0.3, -0.1, 0.1, 0.3] : [-0.2, 0, 0.2]) fire(state, b.x, b.y, at + s, 300 * fury, 9);
      if (b.act === 'ring') {
        const n = b.phase === 2 ? 18 : 12;
        for (let i = 0; i < n; i++) fire(state, b.x, b.y, (i / n) * Math.PI * 2 + state.time, 180 * fury, 8);
      }
      if (b.act === 'rain') for (let i = 0; i < (b.phase === 2 ? 10 : 7); i++) fire(state, 40 + ((i * 97 + Math.floor(state.time * 53)) % 560), -20 - (i % 3) * 70, Math.PI / 2, 290, 10);
      if (b.act === 'sweep') state.hazards.push({ x: 0, y: h.y - 34, w: WIDTH, h: 26, tell: 0.45, life: 0.3, dmg: b.dmg * 1.4 });
      if (b.act === 'charge') {
        b.vx = Math.cos(at) * b.speed * 4.4;
        b.vy = Math.sin(at) * b.speed * 4.4;
      }
      if (b.act === 'slam') {
        b.vx = (h.x - b.x) * 2;
        b.vy = 900;
      }
    } else if (b.act === 'slam' && b.y >= b.low) {
      b.y = b.low;
      events.push({ type: 'shock', x: b.x, y: FLOOR });
      for (const dir of [-1, 1]) fire(state, b.x, FLOOR - 12, dir > 0 ? 0 : Math.PI, 330, 14, { wave: true, life: 2 });
      b.act = null;
      b.rest = 1.1;
    } else if (b.t > tell + (b.act === 'charge' ? 0.42 : 0.55) && b.act !== 'slam') {
      b.act = null;
      b.rest = (b.phase === 2 ? 0.7 : 1) * (b.base ?? 1.15);
    }
  }
  b.x = clamp(b.x + b.vx * dt, b.r + 40, WIDTH - b.r - 40);
  b.y = clamp(b.y + b.vy * dt, b.home - 90, b.low);
  if (near(h.x, h.y - 22, b.x, b.y, b.r - 4)) hurtHero(state, b.dmg, events);
}

function moveShots(state, dt, events) {
  const { boss: b, hero: h } = state;
  for (const s of state.shots) {
    if (s.homing) {
      s.vx += (b.x - s.x) * s.homing * dt;
      s.vy += (b.y - s.y) * s.homing * dt;
    }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (s.life <= 0) continue;
    if (s.foe) {
      if (near(s.x, s.y, h.x, h.y - 20, s.r + 9) && h.invuln <= 0) {
        hurtHero(state, s.dmg, events);
        s.life = 0;
      }
    } else if (near(s.x, s.y, b.x, b.y, s.r + b.r - 8)) {
      strikeBoss(state, s.dmg, events, s.skill?.id);
      s.life = 0;
    }
  }
  state.shots = state.shots.filter((s) => s.life > 0 && s.y < 520 && s.x > -40 && s.x < WIDTH + 40);
  for (const z of state.hazards) {
    if (z.tell > 0) z.tell -= dt;
    else {
      z.life -= dt;
      if (h.y - 4 > z.y && h.y - 44 < z.y + z.h) hurtHero(state, z.dmg, events);
    }
  }
  state.hazards = state.hazards.filter((z) => z.life > 0);
}

export function step(previous, input, dt) {
  if (previous.over) return { state: previous, events: [] };
  const state = {
    ...previous, time: previous.time + dt,
    hero: { ...previous.hero }, boss: { ...previous.boss },
    shots: previous.shots.map((s) => ({ ...s })), hazards: previous.hazards.map((z) => ({ ...z })),
  };
  const events = [];
  moveHero(state, input, dt, events);
  if (state.strikeDash) {
    if (near(state.hero.x, state.hero.y - 22, state.boss.x, state.boss.y, state.boss.r + 24)) {
      strikeBoss(state, state.strikeDash.dmg, events, state.strikeDash.skill.id);
      if (state.affinity === 'sombras') state.hero.hp = Math.min(state.hero.maxHp, state.hero.hp + Math.round(state.hero.maxHp * 0.15));
      state.strikeDash = null;
    } else if (state.hero.dash <= 0) state.strikeDash = null;
  }
  moveBoss(state, dt, events);
  if (state.allies) {
    state.allyClock -= dt;
    if (state.allyClock <= 0) {
      state.allyClock = 4 / state.allies;
      const at = Math.atan2(state.boss.y - 300, state.boss.x - 20);
      state.shots.push({ x: 20, y: 300, vx: Math.cos(at) * 430, vy: Math.sin(at) * 430, r: 9, dmg: state.hero.power * 0.7, life: 2, foe: false });
      events.push({ type: 'ally', x: 20, y: 300 });
    }
  }
  moveShots(state, dt, events);
  state.hero.focus = Math.min(state.hero.maxFocus, state.hero.focus + dt * 0.14);
  if (state.boss.hp <= 0) {
    state.over = 'won';
    events.push({ type: 'won', x: state.boss.x, y: state.boss.y });
  } else if (state.hero.hp <= 0) {
    state.over = 'lost';
    events.push({ type: 'lost', ...heroCenter(state.hero) });
  }
  return { state, events };
}
