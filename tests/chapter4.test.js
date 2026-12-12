import { describe, expect, it } from 'vitest';
import {
  AFTER_NOBILIS, CHAPTER4_SPEAKERS, CHAPTER4_TALKS, CITY_INTERACTIONS, FOOD_NEEDED, foodCount, MEDICINE_NEEDED, medicineCount,
  RESCUE_NEEDED, rescuedCount,
} from '../src/data/chapter4.js';
import { INTERACTIONS, TALKS } from '../src/data/dialogues.js';
import { MAPS } from '../src/data/maps.js';
import { forest, SURVIVORS } from '../src/data/forest.js';
import { CHARACTERS } from '../src/graphics/TextureGenerator.js';
import { BUST_OF, BUSTS } from '../src/graphics/bustArt.js';
import { VOICES } from '../src/audio/recipes.js';
import { createStoryState, objectiveFor } from '../src/logic/StoryState.js';
import { arcOf } from '../src/logic/arcs.js';
import { interact, tryStep } from '../src/logic/interaction.js';
import { mapFor, pendingEvent } from '../src/logic/world.js';
import { isWalkable } from '../src/logic/map.js';

const late = { ...createStoryState(), riftOpened: true, dayTwo: true, metElder: true, homeward: true, reunited: true, plazaOpen: true, towerDone: true, farmOpen: true, schoolOpen: true, roofDone: true, plazaDefended: true };
const ids = (prefix, n) => Array.from({ length: n }, (_, i) => `${prefix}${i}`);
const at = (x, y, facing = 'down') => ({ x, y, facing });

describe('capítulo 4: Os Dias Contados', () => {
  it('faz cada falante ter retrato, voz e personagem', () => {
    for (const who of CHAPTER4_SPEAKERS) {
      expect(BUSTS[BUST_OF[who]], who).toBeDefined();
      expect(VOICES[who], who).toBeDefined();
    }
    for (const id of ['marta', 'caio', 'alvaro', 'nobilis']) expect(CHARACTERS[id], id).toBeDefined();
  });

  it('só diz falas de quem existe', () => {
    for (const [name, lines] of Object.entries(CHAPTER4_TALKS)) {
      expect(TALKS[name], name).toBe(lines);
      for (const line of lines) if (line.speaker) expect(BUST_OF[line.speaker] ?? line.speaker === 'Você', line.speaker).toBeTruthy();
    }
  });

  it('conta comida, remédio e sobreviventes pelo que já foi achado', () => {
    const s = { ...late, seen: ['food-a', 'food-b', 'med-a', 'rescue-marta', 'outra-coisa'] };
    expect([foodCount(s), medicineCount(s), rescuedCount(s)]).toEqual([2, 1, 1]);
    expect(foodCount({ ...late, seen: ids('food-', 9) })).toBe(FOOD_NEEDED);
  });

  it('dá comida suficiente no Mercado e na Avenida, e remédio suficiente no Posto', () => {
    const found = (names) => names.filter((n) => typeof CITY_INTERACTIONS[n] === 'function');
    const run = (names) => {
      let story = { ...late };
      for (const n of names) story = { ...story, ...(CITY_INTERACTIONS[n](story).set ?? {}) };
      return story;
    };
    const foodSpots = found(['avenueCart', 'marketShelf1', 'marketShelf2', 'marketShelf3', 'marketFridge', 'marketCrate']);
    expect(foodCount(run(foodSpots))).toBe(FOOD_NEEDED);
    const medSpots = ['clinicCabinet1', 'clinicCabinet2', 'clinicDesk', 'clinicFridge'];
    expect(medicineCount(run(medSpots))).toBeGreaterThanOrEqual(MEDICINE_NEEDED);
    // buscar duas vezes não conta em dobro
    const twice = run([...foodSpots, ...foodSpots]);
    expect(twice.seen.length).toBe(foodSpots.length);
  });

  it('resgata cada sobrevivente uma vez e muda a fala depois', () => {
    for (const [who, key] of [['martaTalk', 'rescue-marta'], ['caioTalk', 'rescue-caio'], ['alvaroTalk', 'rescue-alvaro']]) {
      const first = CITY_INTERACTIONS[who](late);
      expect(first.set.seen).toContain(key);
      const again = CITY_INTERACTIONS[who]({ ...late, seen: first.set.seen });
      expect(again.set).toBeUndefined();
      expect(again.lines.length).toBeLessThan(first.lines.length);
    }
  });

  it('encadeia os acontecimentos da praça na ordem certa', () => {
    const square = (s) => pendingEvent(mapFor('square', s), at(14, 7), s)?.id;
    let s = { ...late, seen: ['square-arrive', 'square-awake', 'school-call', 'square-defend'] };
    expect(square(s)).toBe('ch4-call');
    s = { ...s, ch4Open: true, seen: [...s.seen, 'ch4-call'] };
    expect(square(s)).toBeUndefined();
    s = { ...s, seen: [...s.seen, ...ids('food-', FOOD_NEEDED)] };
    expect(square(s)).toBe('ch4-food');
    s = { ...s, ch4Food: true, seen: [...s.seen, 'ch4-food', ...ids('med-', MEDICINE_NEEDED)] };
    expect(square(s)).toBe('ch4-med');
    s = { ...s, ch4Med: true, seen: [...s.seen, 'ch4-med', ...ids('rescue-', RESCUE_NEEDED)] };
    expect(square(s)).toBe('ch4-rescue');
    s = { ...s, ch4Rescued: true, seen: [...s.seen, 'ch4-rescue'] };
    expect(square(s)).toBe('ch4-nobilis');
    expect(mapFor('square', s).npcs.some((n) => n.id === 'nobilis')).toBe(true);
    s = { ...s, ch4Done: true, seen: [...s.seen, 'ch4-nobilis'] };
    expect(mapFor('square', s).npcs.some((n) => n.id === 'nobilis')).toBe(false);
    expect(square(s)).toBeUndefined();
  });

  it('abre a Avenida, o Posto e a Floresta uma de cada vez', () => {
    const gate = MAPS.square.doors.find((d) => d.targetMap === 'avenue');
    const step = (map, door, story) => tryStep({ ...map, doors: [door] }, at(door.x - 1, door.y, 'right'), 'right', story);
    expect(step(MAPS.square, gate, late).moved).toBe(false);
    expect(step(MAPS.square, gate, { ...late, ch4Open: true }).door).toBeTruthy();
    const clinicDoor = MAPS.avenue.doors.find((d) => d.targetMap === 'clinic');
    expect(clinicDoor.requires).toContain('ch4Food');
    const forestDoor = MAPS.avenue.doors.find((d) => d.targetMap === 'forest');
    expect(forestDoor.requires).toContain('ch4Med');
  });

  it('guia o jogador de um passo ao outro', () => {
    const goal = (s, map = 'avenue') => objectiveFor(s, map, { stage: 'neutro', rawEnergy: 0, items: {}, affinity: 'luz' });
    expect(goal(late)).toMatch(/praça/i);
    const open = { ...late, ch4Open: true };
    expect(goal(open)).toMatch(/comida.*0\/5/);
    expect(goal({ ...open, seen: ids('food-', 5) })).toMatch(/Leve a comida/);
    expect(goal({ ...open, ch4Food: true })).toMatch(/remédio.*0\/3/);
    expect(goal({ ...open, ch4Food: true, ch4Med: true })).toMatch(/Floresta.*0\/3/);
    expect(goal({ ...open, ch4Food: true, ch4Med: true, ch4Rescued: true })).toMatch(/praça/i);
    expect(goal({ ...open, ch4Food: true, ch4Med: true, ch4Rescued: true, ch4Done: true })).not.toMatch(/Floresta|Leve/);
  });

  it('marca os arcos novos para o salvamento', () => {
    expect(arcOf({ ...late, ch4Open: true }).id).toBe('dias');
    expect(arcOf({ ...late, ch4Open: true, ch4Done: true }).id).toBe('convidado');
  });

  it('muda a fala dos moradores depois de Nobilis', () => {
    const before = INTERACTIONS.helenaTalk({ ...late, seen: [] }).lines;
    const after = INTERACTIONS.helenaTalk({ ...late, ch4Done: true, seen: [] }).lines;
    expect(after).toBe(AFTER_NOBILIS.helena);
    expect(after).not.toBe(before);
  });

  it('tem sobreviventes e sombras livres na Floresta', () => {
    for (const s of SURVIVORS) {
      expect(INTERACTIONS[s.interact], s.id).toBeTypeOf('function');
      expect(CHARACTERS[s.id], s.id).toBeDefined();
      expect(isWalkable({ ...forest, npcs: [] }, s.x, s.y), s.id).toBe(true);
    }
    const enemies = forest.objects.filter((o) => o.enemy);
    expect(enemies.length).toBeGreaterThan(2);
    for (const e of enemies) expect(isWalkable({ ...forest, objects: forest.objects.filter((o) => o !== e) }, e.x, e.y), e.id).toBe(true);
    // a trilha liga a entrada ao acampamento
    const open = (x, y) => isWalkable({ ...forest, npcs: [] }, x, y);
    const seen = new Set(['1,23']);
    const queue = [[1, 23]];
    while (queue.length) {
      const [x, y] = queue.shift();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const key = `${x + dx},${y + dy}`;
        if (!seen.has(key) && open(x + dx, y + dy)) { seen.add(key); queue.push([x + dx, y + dy]); }
      }
    }
    for (const s of SURVIVORS) expect(seen.has(`${s.x},${s.y}`), s.id).toBe(true);
  });

  it('derruba sombras da Floresta para sempre e leva os sobreviventes à praça', () => {
    const first = forest.objects.find((o) => o.enemy);
    const down = { ...late, seen: [`${first.id}-down`] };
    expect(mapFor('forest', down).objects.some((o) => o.id === first.id)).toBe(false);
    expect(mapFor('forest', late).objects.some((o) => o.id === first.id)).toBe(true);
    expect(mapFor('forest', { ...late, ch4Rescued: true }).npcs).toEqual([]);
  });

  it('procura de verdade nas prateleiras e armários do mapa', () => {
    const wanted = (map) => map.objects.filter((o) => o.interact).map((o) => o.interact);
    for (const id of ['market', 'clinic', 'avenue', 'forest']) {
      for (const name of wanted(MAPS[id])) expect(INTERACTIONS[name], `${id}:${name}`).toBeTypeOf('function');
    }
    const shelf = MAPS.market.objects.find((o) => o.interact === 'marketShelf1');
    const player = { x: shelf.x, y: shelf.y + 2, facing: 'up' };
    const result = interact(MAPS.market, player, late);
    expect(result.story.seen.some((id) => id.startsWith('food-'))).toBe(true);
  });
});
