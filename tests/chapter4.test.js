import { describe, expect, it } from 'vitest';
import {
  AFTER_NOBILIS, CHAPTER4_SPEAKERS, CHAPTER4_TALKS, CITY_INTERACTIONS, FOOD_NEEDED, foodCount, MEDICINE_NEEDED, medicineCount,
  RESCUE_NEEDED, rescuedCount,
} from '../src/data/chapter4.js';
import { readFileSync } from 'node:fs';
import { ENEMIES } from '../src/data/enemies.js';
import { createBattle, enemyAct, playerAct } from '../src/logic/battle.js';
import { choiceOf, nightsLeft, withChoice, KILLS_PER_NIGHT } from '../src/logic/moons.js';
import { INTERACTIONS, TALKS } from '../src/data/dialogues.js';
import { MAPS } from '../src/data/maps.js';
import { forest, SURVIVORS } from '../src/data/forest.js';
import { medDelivered, nobilisArrive } from '../src/data/chapter4.js';
import { AMBUSH } from '../src/data/chapter4.js';
import { BELL_FALL, BONDS_NEEDED, bondsOf, EPILOGUE, FINAL_CHOICES } from '../src/data/finale.js';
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
    for (const id of ['marta', 'caio', 'alvaro', 'nobilis', 'lia']) expect(CHARACTERS[id], id).toBeDefined();
  });

  it('só diz falas de quem existe', () => {
    for (const [name, talk] of Object.entries(CHAPTER4_TALKS)) {
      expect(TALKS[name], name).toBe(talk);
      const lines = typeof talk === 'function' ? talk({ ...late, choices: {} }) : talk;
      for (const line of lines) if (line.speaker) expect(BUST_OF[line.speaker] ?? line.speaker === 'Você', line.speaker).toBeTruthy();
    }
  });

  it('conta comida, remédio e sobreviventes pelo que já foi achado', () => {
    const s = { ...late, seen: ['food-a', 'food-b', 'med-a', 'rescue-marta', 'outra-coisa'] };
    expect([foodCount(s), medicineCount(s), rescuedCount(s)]).toEqual([2, 1, 1]);
    expect(foodCount({ ...late, seen: ids('food-', 9) })).toBe(FOOD_NEEDED);
  });

  it('dá comida e remédio suficientes, mas o melhor tem guarda', () => {
    const run = (names) => {
      let story = { ...late };
      for (const n of names) story = { ...story, ...(CITY_INTERACTIONS[n](story).set ?? {}) };
      return story;
    };
    // sem luta: só o carrinho e duas prateleiras; o resto é saque guardado por sombras (chapter4Script.lootAmbush)
    expect(foodCount(run(['avenueCart', 'marketShelf1', 'marketShelf3']))).toBe(3);
    const guarded = Object.entries(AMBUSH);
    for (const [name, loot] of guarded) {
      expect(CITY_INTERACTIONS[name](late).effect, name).toBe('lootAmbush');
      expect(ENEMIES[loot.enemy], name).toBeDefined();
      expect(CITY_INTERACTIONS[name]({ ...late, seen: [loot.id] }).effect, name).toBeUndefined();
    }
    const foodIds = ['food-cart', 'food-shelf1', 'food-shelf3', ...guarded.filter(([, l]) => l.kind === 'food').map(([, l]) => l.id)];
    expect(foodCount({ ...late, seen: foodIds })).toBe(FOOD_NEEDED);
    const medIds = ['med-cabinet1', 'med-desk', ...guarded.filter(([, l]) => l.kind === 'med').map(([, l]) => l.id)];
    expect(medicineCount({ ...late, seen: medIds })).toBe(MEDICINE_NEEDED);
  });
  it('resgata cada sobrevivente: Marta e Caio só depois da luta, o Álvaro na hora', () => {
    for (const [who, id] of [['martaTalk', 'marta'], ['caioTalk', 'caio']]) {
      const first = CITY_INTERACTIONS[who](late);
      expect(first.effect).toBe('guardFight');
      expect(first.set.seen).toContain(`met-${id}`);
      expect(first.set.seen).not.toContain(`rescue-${id}`);
      const retry = CITY_INTERACTIONS[who]({ ...late, seen: first.set.seen });
      expect(retry.effect).toBe('guardFight');
      const done = CITY_INTERACTIONS[who]({ ...late, seen: [...first.set.seen, `rescue-${id}`] });
      expect(done.effect).toBeUndefined();
    }
    const card = CITY_INTERACTIONS.alvaroTalk(late);
    expect(card.set.seen).toContain('rescue-alvaro');
    expect(card.effect).toBe('cardChoice');
  });

  it('só chama efeitos e acontecimentos que o script do capítulo 4 tem', () => {
    const source = ['chapter4Script', 'finalScript'].map((f) => readFileSync(`src/scenes/${f}.js`, 'utf8')).join('\n');
    for (const name of Object.values(CITY_INTERACTIONS).flatMap((fn) => [fn({ ...late, seen: [] }).effect, fn({ ...late, seen: ['med-fridge'] }).effect]).filter(Boolean)) {
      expect(source, name).toMatch(new RegExp(`\\n  ${name}\\(`));
    }
  });

  it('muda a conversa segundo as escolhas do jogador', () => {
    const lia = (v) => medDelivered(withChoice(late, 'insulina', v)).map((l) => l.text).join(' ');
    expect(lia('lia')).toContain('Contei três frascos');
    expect(lia('praca')).toContain('perguntou pela avó');
    expect(lia(null)).not.toContain('frascos, não quatro');
    expect(nobilisArrive(withChoice(late, 'cartao', 'guardar')).some((l) => l.text.includes('guardou o meu cartão'))).toBe(true);
    expect(nobilisArrive(withChoice(late, 'cartao', 'mostrar')).some((l) => l.text.includes('já tenho o seu cartão'))).toBe(true);
    expect(CITY_INTERACTIONS.caioSquare(withChoice(late, 'bolinha', 'prometer')).lines[0].text).toContain('Bolinha');
    expect(CITY_INTERACTIONS.caioSquare(withChoice(late, 'bolinha', 'verdade')).lines[0].text).toContain('verdade');
    expect(choiceOf(withChoice(late, 'x', 'y'), 'x')).toBe('y');
    expect(choiceOf(late, 'x')).toBeNull();
  });

  it('abre a Lia só depois de achar a insulina e pede a decisão', () => {
    expect(CITY_INTERACTIONS.clinicBedLia(late).effect).toBeUndefined();
    const withFridge = { ...late, seen: ['med-fridge'] };
    expect(CITY_INTERACTIONS.clinicBedLia(withFridge).effect).toBe('liaChoice');
    expect(CITY_INTERACTIONS.clinicBedLia({ ...withFridge, seen: ['med-fridge', 'lia-met'] }).effect).toBeUndefined();
  });

  it('conta as noites até Nobilis voltar pelas sombras derrubadas', () => {
    const gone = { ...late, ch4Done: true, moonBase: 10 };
    expect(nightsLeft(gone)).toBe(3);
    expect(nightsLeft({ ...gone, kills: { 'sombra-fraca': 10 + KILLS_PER_NIGHT } })).toBe(2);
    expect(nightsLeft({ ...gone, kills: { 'sombra-fraca': 10 + KILLS_PER_NIGHT * 3 + 4 } })).toBe(0);
    expect(nightsLeft({ ...late, kills: { 'sombra-fraca': 99 } })).toBe(3); // antes de Nobilis ir embora não conta
  });

  it('acorda a mãe no sofá e traz Nobilis de volta no fim da contagem', () => {
    const done = { ...late, ch4Open: true, ch4Food: true, ch4Med: true, ch4Rescued: true, ch4Done: true, moonBase: 0, seen: [] };
    expect(INTERACTIONS.sofaMom(done)).toMatchObject({ set: { momWoke: true } });
    expect(INTERACTIONS.sofaMom({ ...done, momWoke: true }).set).toBeUndefined();
    const old = ['square-arrive', 'square-awake', 'school-call', 'square-defend', 'nobilis-sight'];
    const woke = { ...done, momWoke: true };
    const square = (s) => pendingEvent(mapFor('square', s), at(14, 7), s)?.id;
    expect(square({ ...woke, seen: old })).toBeFalsy();
    const back = { ...woke, seen: old, kills: { 'sombra-fraca': KILLS_PER_NIGHT * 3 } };
    expect(square(back)).toBe('nobilis-back-sight');
    expect(mapFor('square', back).npcs.some((n) => n.id === 'nobilis')).toBe(true);
    expect(INTERACTIONS.nobilisSquare(back)).toMatchObject({ set: { nobilisBack: true }, effect: 'chapter4Return' });
    const gone = { ...back, nobilisBack: true };
    expect(mapFor('square', gone).npcs.some((n) => n.id === 'nobilis')).toBe(false);
  });
  it('mostra o objetivo da mãe e da contagem depois de Nobilis', () => {
    const goal = (s) => objectiveFor(s, 'square', { stage: 'neutro', rawEnergy: 0, items: {}, affinity: 'luz' });
    const done = { ...late, ch4Open: true, ch4Done: true, seen: [] };
    expect(goal(done)).toMatch(/mãe/);
    expect(goal({ ...done, momWoke: true })).toMatch(/Nobilis em 3 noites/);
    expect(goal({ ...done, momWoke: true, moonBase: 0, kills: { a: KILLS_PER_NIGHT * 3 } })).toMatch(/Fale com Nobilis/);
  });
  it('pede ao jogador táticas diferentes: carapaça e carga', () => {
    const swing = (enemyId, action) => playerAct(createBattle('neutro', { ...ENEMIES[enemyId], hp: 500 }, 'luz'), action, { rng: () => 0.5, timing: 1 });
    const plain = swing('sombra-densa', 'wave').lines[0];
    const armored = swing('sombra-carapaca', 'wave');
    const dmg = (s) => Number(/(\d+) de dano/.exec(s)[1]);
    expect(dmg(armored.lines[0])).toBeLessThan(dmg(plain));
    expect(armored.lines[1]).toContain('carapaça');
    // o poder atravessa a carapaça sem corte
    expect(dmg(swing('sombra-carapaca', 'power').lines[0])).toBe(dmg(swing('sombra-densa', 'power').lines[0]));

    let state = createBattle('neutro', ENEMIES['sombra-espreitadora'], null);
    const rng = () => 0.5;
    const first = enemyAct(state, { rng });
    expect(first.state.player.hp).toBeLessThan(state.player.hp); // turno 1: golpe normal
    const second = enemyAct(first.state, { rng });
    expect(second.state.player.hp).toBe(first.state.player.hp); // turno 2: junta Ícor
    expect(second.lines[0]).toContain('junta Ícor');
    const third = enemyAct(second.state, { rng });
    const normal = state.player.hp - first.state.player.hp;
    expect(first.state.player.hp - third.state.player.hp).toBeGreaterThan(normal * 2); // turno 3: descarrega
  });

  it('põe a Sentinela como guarda da clareira, com o Selo Cinza', () => {
    const sentinel = forest.objects.find((o) => o.enemy === 'sentinela-da-mata');
    expect(sentinel).toBeDefined();
    expect(ENEMIES['sentinela-da-mata'].drops[0].item).toBe('selo-cinza');
  });

  it('põe os sobreviventes e a Lia na praça depois do resgate', () => {
    const rescued = { ...late, ch4Rescued: true, ch4Med: true, choices: { insulina: 'lia' } };
    const square = mapFor('square', rescued);
    const ids = square.npcs.map((n) => n.id);
    for (const id of ['marta', 'caio', 'alvaro', 'lia']) expect(ids, id).toContain(id);
    for (const n of square.npcs) expect(isWalkable({ ...square, npcs: square.npcs.filter((o) => o !== n) }, n.x, n.y), n.id).toBe(true);
    expect(mapFor('square', { ...rescued, choices: {} }).npcs.map((n) => n.id)).not.toContain('lia');
  });

  it('encadeia o capítulo falando com a Dra. Helena, cara a cara', () => {
    const talk = (s) => INTERACTIONS.helenaTalk(s);
    let s = { ...late, seen: ['square-arrive', 'square-awake', 'school-call', 'square-defend'] };
    expect(talk(s).set.ch4Open).toBe(true);
    expect(pendingEvent(mapFor('square', s), at(14, 7), s)).toBeFalsy(); // ninguém fala de longe
    s = { ...s, ch4Open: true, seen: [...s.seen, 'ch4-call'] };
    expect(talk(s).lines.some((l) => /0\/5/.test(l.text))).toBe(true); // lembrete, sem entrega
    s = { ...s, seen: [...s.seen, ...ids('food-', FOOD_NEEDED)] };
    expect(talk(s)).toMatchObject({ set: { ch4Food: true }, effect: 'dayFood' });
    s = { ...s, ch4Food: true, seen: [...s.seen, ...ids('med-', MEDICINE_NEEDED)] };
    expect(talk(s)).toMatchObject({ set: { ch4Med: true }, effect: 'dayMed' });
    s = { ...s, ch4Med: true, seen: [...s.seen, ...ids('rescue-', RESCUE_NEEDED)] };
    expect(talk(s)).toMatchObject({ set: { ch4Rescued: true }, effect: 'dayRescue' });
    s = { ...s, ch4Rescued: true };
    expect(pendingEvent(mapFor('square', s), at(14, 7), s)?.id).toBe('nobilis-sight');
    expect(mapFor('square', s).npcs.some((n) => n.id === 'nobilis')).toBe(true);
    const arrive = INTERACTIONS.nobilisSquare(s);
    expect(arrive).toMatchObject({ set: { ch4Done: true }, effect: 'chapter4End' });
    s = { ...s, ch4Done: true, seen: [...s.seen, 'ch4-nobilis'] };
    expect(mapFor('square', s).npcs.some((n) => n.id === 'nobilis')).toBe(false);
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
    expect(goal(late)).toMatch(/Helena/);
    const open = { ...late, ch4Open: true };
    expect(goal(open)).toMatch(/comida.*0\/5/);
    expect(goal({ ...open, seen: ids('food-', 5) })).toMatch(/Leve a comida à Dra\. Helena/);
    expect(goal({ ...open, ch4Food: true })).toMatch(/remédio.*0\/3/);
    expect(goal({ ...open, ch4Food: true, ch4Med: true })).toMatch(/Floresta.*0\/3/);
    expect(goal({ ...open, ch4Food: true, ch4Med: true, ch4Rescued: true })).toMatch(/homem de máscara/);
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

  it('sombras da Floresta renascem (só a Sentinela não) e leva os sobreviventes à praça', () => {
    const first = forest.objects.find((o) => o.enemy);
    const down = { ...late, defeated: [first.id] };
    expect(mapFor('forest', down).objects.some((o) => o.id === first.id)).toBe(false);
    const sentinel = { ...late, seen: ['f6-down'] };
    expect(mapFor('forest', sentinel).objects.some((o) => o.id === 'f6')).toBe(false);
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

describe('Parte 2: o Salão do Sino e os finais', () => {
  const after = { ...late, ch4Open: true, ch4Food: true, ch4Med: true, ch4Rescued: true, ch4Done: true, momWoke: true, nobilisBack: true, seen: ['beat:claudio'] };
  const core = (stage) => ({ stage, rawEnergy: 0, items: {}, affinity: 'luz' });

  it('esconde o nome de Nobilis e mostra a máscara', () => {
    expect(CHARACTERS.nobilis.mask).toBe(true);
    expect(BUSTS.nobilis.mask).toBe(true);
    const text = [...nobilisArrive(late), ...BELL_FALL].map((l) => l.text).join(' ');
    expect(text).toMatch(/máscara/i);
    expect(text).toMatch(/Nada que o sino deixe repetir/);
  });

  it('só abre o Salão depois dos sinos e do cativeiro', () => {
    const arch = MAPS.wilds.doors.find((d) => d.targetMap === 'bellhall');
    expect(arch.requires).toContain('awakened');
    expect(MAPS.bellhall.doors.every((d) => d.targetMap === 'wilds')).toBe(true);
    expect(MAPS.wilds.objects.some((o) => o.type === 'bell-arch')).toBe(true);
  });

  it('guia pelos sinos e, desperto, até o Salão', () => {
    expect(objectiveFor(after, 'wilds', core('puro'))).toMatch(/sinos \(0\/4\)/);
    // desperto, ainda há o Vazio e a travessia antes do Salão
    expect(objectiveFor({ ...after, awakened: true }, 'wilds', core('puro'))).toBe('Volte à praça');
    const crossed = { ...after, awakened: true, seen: [...after.seen, 'beat:caderno-lido', 'beat:clara', ...['bolsos', 'vera-dorme', 'voce-nao-serve', 'noite-hospital', 'bolinha', 'fio-davi', 'travessia', 'sala-outra'].map((id) => `beat:${id}`)] };
    expect(objectiveFor(crossed, 'wilds', core('puro'))).toMatch(/Salão do Sino/);
    expect(objectiveFor({ ...after, ending: 'lacos' }, 'wilds', core('puro'))).toBe('');
  });

  it('conta os laços: só com dois ou mais aparece o terceiro final', () => {
    const none = { ...late, choices: {} };
    const two = { ...late, choices: { cartao: 'mostrar', insulina: 'lia' } };
    expect(bondsOf(none)).toBe(0);
    expect(bondsOf(two)).toBe(BONDS_NEEDED);
    expect(FINAL_CHOICES(none).map((c) => c.value)).toEqual(['selar', 'abrir']);
    expect(FINAL_CHOICES(two).map((c) => c.value)).toEqual(['selar', 'abrir', 'lacos']);
    expect(bondsOf({ ...late, choices: { cartao: 'guardar', insulina: 'praca', bolinha: 'verdade' } })).toBe(0);
  });

  it('tem epílogo, cena e conversa da mãe para cada final', () => {
    for (const kind of ['selar', 'abrir', 'lacos']) {
      expect(EPILOGUE[kind].length, kind).toBeGreaterThan(2);
      expect(INTERACTIONS.momEnding({ ending: kind }).lines.length, kind).toBeGreaterThan(2);
    }
    const awake = (ending) => mapFor('livingroom', { ...after, ending, carriedMom: true, seen: [] });
    // "abrir" agora é o final do irmão: ele traz a mãe de volta (story.md)
    for (const kind of ['selar', 'lacos', 'abrir']) {
      expect(awake(kind).npcs.map((n) => n.id), kind).toContain('mom');
      expect(awake(kind).objects.some((o) => o.type === 'sofa-mom'), kind).toBe(false);
    }
    expect(INTERACTIONS.sofaMom({ ...after, ending: 'abrir' }).lines.length).toBeGreaterThan(1);
  });

  it('põe as duas fases de Nobilis com as artes certas', () => {
    expect(ENEMIES['nobilis-1'].frames[0]).toBe('foe-nobilis-0');
    expect(ENEMIES['nobilis-2'].frames[0]).toBe('foe-nobilis-cracked-0');
    expect(ENEMIES['nobilis-2'].traits).toContain('carapaca');
    expect(ENEMIES['nobilis-1'].canFlee).toBe(false);
  });

  it('chama Nobilis ao ser falado, no Salão', () => {
    const npc = MAPS.bellhall.npcs.find((n) => n.id === 'nobilis');
    expect(CITY_INTERACTIONS[npc.interact](late).effect).toBe('bellTrial');
    expect(mapFor('bellhall', { ...after, ending: 'selar' }).npcs).toEqual([]);
    expect(pendingEvent(mapFor('bellhall', after), at(7, 11), after)?.id).toBe('bell-enter');
  });
});
