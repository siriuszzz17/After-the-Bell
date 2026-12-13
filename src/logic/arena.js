// Luta de chefe em tempo real, sem Phaser. step(estado, entrada, segundos) devolve o novo estado e o que aconteceu.
import { BARRAGE, HOMING, LANCE_SPEED, PULSES, skillsFor, steer } from '../data/skills.js';
import { CORE_STAGES } from '../systems/CoreSystem.js';
import { MOVES } from '../data/bossMoves.js';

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
      jumps: 2, dash: 0, dashCool: 0, swing: 0, swingCool: 0, swingDir: 0, invuln: 0, ward: 0, cool: skills.map(() => 0),
    },
    boss: { ...boss, x: 500, y: boss.home, vx: 0, vy: 0, maxHp: boss.hp, base: boss.rest, phase: 1, turn: 0, rest: boss.rest ?? 1.6, act: null, t: 0, hurt: 0 },
    shots: [],
    hazards: [],
    rings: [],
    pulls: [],
    fields: [],
  };
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const heroCenter = (h) => ({ x: h.x, y: h.y - 22 });
const overlaps = (z, h) => h.x + 9 > z.x && h.x - 9 < z.x + z.w && h.y - 4 > z.y && h.y - 40 < z.y + z.h;
const near = (ax, ay, bx, by, r) => (ax - bx) ** 2 + (ay - by) ** 2 <= r * r;

function strikeBoss(state, damage, events, kind, tick = false) {
  const boss = state.boss;
  if (boss.hp <= 0) return;
  boss.hp = Math.max(0, boss.hp - Math.round(damage));
  boss.hurt = 0.12;
  events.push({ type: 'hit', x: boss.x, y: boss.y, damage: Math.round(damage), kind, tick });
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

// Cada lança sai de um ponto em volta do herói. A teleguiada abre em leque e curva; a reta já sai mirada.
const LANES = [-16, 8, -34, 22];
function launch(state, s) {
  const from = heroCenter(state.hero);
  s.x = from.x;
  s.y = from.y + LANES[s.lane];
  const speed = 560 * (LANCE_SPEED[s.skill.affinity] ?? 1);
  const aim = Math.atan2(state.boss.y - s.y, state.boss.x - s.x) + (s.homing ? (s.lane % 2 ? 0.5 : -0.5) : 0);
  s.vx = Math.cos(aim) * speed;
  s.vy = Math.sin(aim) * speed;
  s.delay = 0;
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
  if (skill.kind === 'lance') {
    for (let i = 0; i < BARRAGE.count; i++) {
      state.shots.push({ x: from.x, y: from.y, vx: 0, vy: 0, r: 10, dmg: damage * BARRAGE.share, life: 1.6, foe: false, skill, lane: i, delay: i * BARRAGE.every, homing: HOMING.has(skill.affinity) });
    }
    state.shots.filter((s) => s.skill === skill && s.delay === 0).forEach((s) => launch(state, s));
  } else if (skill.kind === 'nova') {
    if (near(from.x, from.y, boss.x, boss.y, 170 + boss.r)) strikeBoss(state, damage, events, skill.id);
    state.shots = state.shots.filter((s) => !(s.foe && near(s.x, s.y, from.x, from.y, 170)));
    state.rings = [];
  } else if (skill.kind === 'beam') {
    strikeBoss(state, damage, events, skill.id);
  } else if (skill.kind === 'rain') {
    for (let i = -2; i <= 2; i++) state.shots.push({ x: boss.x + i * 34, y: -30 - Math.abs(i) * 60, vx: -i * 8, vy: 620, r: 16, dmg: damage / 3, life: 1.6, foe: false, skill, hidden: true });
  } else if (skill.kind === 'field' || skill.kind === 'ult') {
    const { ticks, every } = PULSES[skill.kind];
    // o campo nasce no chão, debaixo do alvo; a suprema alcança qualquer lugar
    state.fields.push({ x: boss.x, r: skill.kind === 'ult' ? WIDTH : 80, dmg: damage / ticks, ticks, every, clock: every, skill });
    if (skill.kind === 'ult') h.invuln = Math.max(h.invuln, 1.2);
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
  const stuck = state.hazards.some((z) => z.slow && z.tell <= 0 && overlaps(z, h));
  const axis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (axis && h.dash <= 0 && h.swing <= 0) h.face = axis;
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
    h.vy = stuck ? JUMP * 0.75 : JUMP;
    h.jumps--;
    events.push({ type: 'jump', x: h.x, y: h.y });
  }
  h.vx = h.dash > 0 ? h.face * DASH : axis * RUN * (stuck ? 0.4 : 1);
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
    // o golpe procura o chefe: vira para o lado dele e, se ele está por cima ou por baixo, a lâmina vai junto
    const [bx, by] = [state.boss.x - h.x, state.boss.y - heroCenter(h).y];
    if (bx) h.face = Math.sign(bx);
    const steep = Math.abs(by) > Math.abs(bx) + state.boss.r;
    h.swingDir = input.up || (steep && by < 0) ? -1 : (input.down || (steep && by > 0)) && h.y < FLOOR ? 1 : 0;
    events.push({ type: 'swing', ...heroCenter(h), dir: h.swingDir, face: h.face });
    const at = heroCenter(h);
    const reach = { x: at.x + (h.swingDir ? 0 : h.face * 38), y: at.y + h.swingDir * 40 };
    // colado no chefe também vale
    if (near(reach.x, reach.y, state.boss.x, state.boss.y, 34 + state.boss.r) || near(at.x, at.y, state.boss.x, state.boss.y, 30 + state.boss.r)) {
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

// O que um golpe precisa saber para nascer (data/bossMoves.js).
function caster(state) {
  const b = state.boss;
  const h = state.hero;
  const seed = Math.floor(state.time * 53);
  return {
    b, h, seed, time: state.time, turn: b.turn, p2: b.phase === 2, f: b.phase === 2 ? 1.25 : 1,
    rand: (i) => Math.abs(Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453) % 1,
    angle: () => Math.atan2(b.aim.y - b.y, b.aim.x - b.x),
    shot: (o) => state.shots.push({ vx: 0, vy: 0, r: 10, dmg: b.dmg, life: 5, age: 0, foe: true, ...o }),
    zone: (o) => state.hazards.push({ tell: 0.6, life: 0.3, age: 0, dmg: b.dmg, ...o, warn: o.tell ?? 0.6 }),
    ring: (o) => state.rings.push({ x: b.x, y: b.y, max: 640, age: 0, dmg: b.dmg, ...o }),
    pull: (o) => state.pulls.push({ age: 0, ...o }),
  };
}

// Cada ataque avisa antes (tell), age e descansa. O tempo do aviso é a chance de esquivar.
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
    state.hazards = [];
    state.rings = [];
    state.pulls = [];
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
    const move = MOVES[b.act];
    b.t += dt * fury;
    if (b.t < move.tell) {
      b.vx *= 0.86;
      b.vy = move.move === 'slam' ? -180 : b.vy * 0.86;
      if (move.move !== 'charge') b.aim = { x: h.x, y: h.y - 22 };
    } else if (!b.done) {
      b.done = true;
      events.push({ type: 'strike', attack: b.act, x: b.x, y: b.y });
      if (move.move === 'blink') {
        events.push({ type: 'blink', x: b.x, y: b.y });
        b.x = h.x + (h.x < WIDTH / 2 ? 110 : -110);
        b.y = b.low;
      }
      move.cast(caster(state));
      if (move.move === 'charge') {
        const at = Math.atan2((move.low ? b.low : b.aim.y) - b.y, b.aim.x - b.x);
        b.vx = Math.cos(at) * b.speed * 4.4;
        b.vy = Math.sin(at) * b.speed * 4.4;
      }
      if (move.move === 'slam') {
        b.vx = (h.x - b.x) * 2;
        b.vy = 900;
      }
      if (move.move === 'leap') {
        b.vx = (h.x - b.x) / 0.55;
        b.vy = -420;
      }
    } else if (move.move === 'slam' || move.move === 'leap') {
      if (move.move === 'leap') b.vy += 1500 * dt;
      if (b.y >= b.low && b.vy > 0) {
        b.y = b.low;
        events.push({ type: 'shock', x: b.x, y: FLOOR });
        const look = move.wave ?? 'shock';
        for (const dir of [-1, 1]) state.shots.push({ x: b.x, y: FLOOR - 12, vx: dir * 330, vy: 0, r: 14, dmg: b.dmg, life: 2, age: 0, foe: true, wave: true, look });
        b.act = null;
        b.rest = 1.1;
      }
    } else if (b.t > move.tell + move.dur) {
      b.act = null;
      b.rest = (b.phase === 2 ? 0.7 : 1) * (b.base ?? 1.15);
    }
  }
  b.x = clamp(b.x + b.vx * dt, b.r + 40, WIDTH - b.r - 40);
  b.y = clamp(b.y + b.vy * dt, b.home - 90, b.low);
  if (near(h.x, h.y - 22, b.x, b.y, b.r - 4)) hurtHero(state, b.dmg, events);
}

function pulse(state, dt, events) {
  for (const f of state.fields) {
    f.clock -= dt;
    if (f.clock > 0) continue;
    f.clock += f.every;
    f.ticks--;
    if (Math.abs(state.boss.x - f.x) <= f.r + state.boss.r) strikeBoss(state, f.dmg, events, f.skill.id, true);
    if (f.skill.kind === 'ult') {
      state.shots = state.shots.filter((s) => !s.foe);
      state.rings = [];
    }
  }
  state.fields = state.fields.filter((f) => f.ticks > 0);
}

// Projétil do chefe: pode esperar no ar, mirar, cair, deixar rastro no chão ou sair andando.
function moveFoeShot(state, s, dt) {
  const h = state.hero;
  s.age = (s.age ?? 0) + dt;
  if (s.delay > 0) {
    s.delay -= dt;
    if (s.delay <= 0 && s.aim) {
      const at = Math.atan2(h.y - 22 - s.y, h.x - s.x);
      s.vx = Math.cos(at) * s.aim;
      s.vy = Math.sin(at) * s.aim;
    }
    return false;
  }
  if (s.g) s.vy += s.g * dt;
  s.x += s.vx * dt;
  s.y += s.vy * dt;
  // ondula: bolha balança de lado, peixe e corvo sobem e descem
  if (s.sway && s.vx) s.y += Math.cos(s.age * 7) * s.sway * dt;
  else if (s.sway) s.x += Math.cos(s.age * 6) * s.sway * dt;
  if (s.vy > 0 && s.y >= FLOOR - s.r * 0.5) {
    if (s.crawl) {
      s.y = FLOOR - s.r * 0.6;
      s.vy = 0;
      s.g = 0;
      s.vx = (h.x >= s.x ? 1 : -1) * s.crawl;
    } else if (s.land) {
      state.hazards.push({ tell: 0, warn: 0, age: 0, dmg: s.dmg, ...s.land, x: s.x - s.land.w / 2, y: FLOOR - s.land.h });
      s.life = 0;
    }
  }
  return true;
}

function moveShots(state, dt, events) {
  const { boss: b, hero: h } = state;
  for (const s of state.shots) {
    s.life -= dt;
    if (s.life <= 0) continue;
    if (s.foe) {
      const live = moveFoeShot(state, s, dt);
      if (live && s.life > 0 && near(s.x, s.y, h.x, h.y - 20, s.r + 9) && h.invuln <= 0) {
        hurtHero(state, s.dmg, events);
        s.life = 0;
      }
      continue;
    }
    if (s.delay > 0) {
      s.life += dt;
      s.delay -= dt;
      if (s.delay <= 0) launch(state, s);
      continue;
    }
    if (s.homing) steer(s, b, 14 * dt);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    if (near(s.x, s.y, b.x, b.y, s.r + b.r - 8)) {
      strikeBoss(state, s.dmg, events, s.skill?.id);
      s.life = 0;
    }
  }
  state.shots = state.shots.filter((s) => s.life > 0 && s.y < 520 && s.x > -60 && s.x < WIDTH + 60);
  for (const z of state.hazards) {
    z.age = (z.age ?? 0) + dt;
    if (z.tell > 0) z.tell -= dt;
    else {
      z.life -= dt;
      if (z.vx) z.x += z.vx * dt;
      if (z.dmg > 0 && overlaps(z, h)) hurtHero(state, z.dmg, events);
    }
  }
  state.hazards = state.hazards.filter((z) => z.life > 0);
  for (const g of state.rings) {
    g.age += dt;
    g.r += g.vr * dt;
    if (g.r <= 0) continue;
    const at = Math.atan2(h.y - 22 - g.y, h.x - g.x);
    const off = Math.abs(Math.atan2(Math.sin(at - g.gap), Math.cos(at - g.gap)));
    if (Math.abs(Math.hypot(h.x - g.x, h.y - 22 - g.y) - g.r) < 14 && off > g.open) hurtHero(state, g.dmg, events);
  }
  state.rings = state.rings.filter((g) => g.r < g.max);
  for (const p of state.pulls) {
    p.age += dt;
    p.life -= dt;
    if (h.dash <= 0) h.x = clamp(h.x + Math.sign(p.x - h.x) * Math.min(Math.abs(p.x - h.x), p.force * dt), 16, WIDTH - 16);
  }
  state.pulls = state.pulls.filter((p) => p.life > 0);
}

export function step(previous, input, dt) {
  if (previous.over) return { state: previous, events: [] };
  const state = {
    ...previous, time: previous.time + dt,
    hero: { ...previous.hero }, boss: { ...previous.boss },
    shots: previous.shots.map((s) => ({ ...s })), hazards: previous.hazards.map((z) => ({ ...z })), fields: previous.fields.map((f) => ({ ...f })),
    rings: (previous.rings ?? []).map((g) => ({ ...g })), pulls: (previous.pulls ?? []).map((p) => ({ ...p })),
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
  pulse(state, dt, events);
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
