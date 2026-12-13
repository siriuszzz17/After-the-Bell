// As alas dos sinos e as zonas que vieram com a fenda: mapas gerados por semente (saem iguais sempre).
// Só dados e texto. A planta vem de logic/dungeon.js; a arte, de graphics/regionArt.js e graphics/riftArt.js.
//
// Cada mapa tem uma passagem de volta (na primeira sala) e, se houver, uma para a frente (na última).
// As passagens se ligam em data/maps.js (`linkPassages`), depois que todos os mapas existem.
import { carve, rng } from '../logic/dungeon.js';
import { createMap } from '../logic/map.js';

const narra = (text) => ({ text });
const eu = (text) => ({ speaker: 'Você', text });
const velho = (text) => ({ speaker: '???', text });

const open = (t) => t !== '#' && t !== '~';
const near = (a, b, d = 1) => Math.abs(a[0] - b[0]) <= d && Math.abs(a[1] - b[1]) <= d;

// Miolo de sala: os oito vizinhos são chão. Um objeto aí nunca fecha passagem (ver logic/dungeon.js).
function innerCells(rows) {
  const cells = [];
  rows.forEach((row, y) => [...row].forEach((t, x) => {
    if (!open(t)) return;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (!open(rows[y + dy]?.[x + dx] ?? '#')) return;
    cells.push([x, y]);
  }));
  return cells;
}

// Abre um retângulo de chão (só tira parede e água: nunca corta caminho).
const openBlock = (rows, x0, y0, w, h) => rows.map((row, y) => (y < y0 || y >= y0 + h ? row
  : [...row].map((t, x) => (x >= x0 && x < x0 + w && !open(t) ? '.' : t)).join('')));

// Lugar para um objeto (`wide`: dois tiles deitados), longe de tudo que já foi posto.
function placer(rows, seed, reserved = []) {
  const random = rng(seed);
  const inner = innerCells(rows);
  const isInner = new Set(inner.map(([x, y]) => `${x},${y}`));
  const taken = [...reserved];
  return (room, wide = false) => {
    const fits = ([x, y]) => {
      const cells = wide ? [[x, y], [x + 1, y]] : [[x, y]];
      return cells.every((c) => isInner.has(`${c[0]},${c[1]}`) && !taken.some((t) => near(t, c)));
    };
    const inRoom = ([x, y]) => !room || (x >= room.x && x < room.x + room.w - (wide ? 1 : 0) && y >= room.y && y < room.y + room.h);
    let options = inner.filter((c) => inRoom(c) && fits(c));
    if (!options.length) options = inner.filter(fits);
    if (!options.length) return null;
    const at = options[Math.floor(random() * options.length)];
    taken.push(at, ...(wide ? [[at[0] + 1, at[1]]] : []));
    return at;
  };
}

// Sombras comuns em cada lugar (as quatro básicas lutam no mapa).
const MIXES = {
  light: ['sombra-fraca', 'sombra-densa', 'sombra-fraca', 'sombra-espreitadora'],
  mid: ['sombra-densa', 'sombra-espreitadora', 'sombra-carapaca', 'sombra-fraca'],
  deep: ['sombra-carapaca', 'sombra-espreitadora', 'sombra-densa', 'sombra-carapaca'],
};

// O que enfeita cada tema (tipo, quantos, largo?).
const DECOR = {
  hospital: [['hospital-bed', 8], ['med-cabinet', 3], ['rubble', 4], ['fire-barrel', 3]],
  metro: [['crate', 6], ['rubble', 6], ['fire-barrel', 4]],
  dam: [['crate', 4], ['rubble', 6], ['fire-barrel', 4]],
  drowned: [['rubble', 6], ['crate', 3], ['fire-barrel', 4]],
  glass: [['glass-tree', 14, true], ['crystal-cluster', 8]],
  ruins: [['broken-pillar', 10], ['floating-rock', 6, true], ['crystal-cluster', 5]],
  ash: [['bone-pile', 10], ['ash-mound', 6, true], ['broken-pillar', 4], ['fire-barrel', 3]],
  cathedral: [['cathedral-pillar', 12], ['crystal-cluster', 6], ['broken-pillar', 3]],
};

// Um mapa gerado. `goal`: o que fica na última sala ('passage' para a frente, 'bell' o sino, 'guardian' só o guardião).
function build(id, z) {
  let { rows, rooms } = carve({ width: z.size[0], height: z.size[1], seed: z.seed, rooms: z.rooms, pools: z.pools ?? 0, axis: z.axis ?? 'x', min: z.min ?? 5, max: z.max ?? 10 });
  const [first, last] = [rooms[0], rooms[rooms.length - 1]];
  // o altar: sino em cima, círculo colado embaixo, com chão livre em volta
  const altar = z.bell && { x: last.cx - 1, y: Math.max(2, Math.min(rows.length - 7, last.cy - 2)) };
  if (altar) rows = openBlock(rows, altar.x - 1, altar.y - 1, 4, 6);
  const place = placer(rows, z.seed + 17, altar ? [altar.x, altar.x + 1].flatMap((x) => [0, 1, 2, 3].map((dy) => [x, altar.y + dy])) : []);
  const middle = rooms.slice(1, -1);
  const objects = [];
  const put = (type, room, extra = {}, wide = false) => {
    const at = place(room, wide);
    if (!at) return null;
    const o = { type, x: at[0], y: at[1], ...(wide ? { w: 2 } : {}), ...extra };
    objects.push(o);
    return o;
  };
  const back = put('passage', first, { id: `pass-${id}-back`, interact: 'passage', toMap: z.back[0], toPass: z.back[1], say: 'O caminho de volta.' });
  if (z.next) {
    put('passage', last, {
      id: `pass-${id}-next`, interact: 'passage', toMap: z.next[0], toPass: z.next[1],
      say: z.nextSay ?? 'A passagem desce mais fundo.', need: z.nextNeed, hint: z.nextHint,
    });
  }
  if (z.bell) {
    const at = { x: altar.x, w: 2, h: 2, interact: `bell-${z.bell}` };
    objects.push({ type: 'tower-bell', ...at, y: altar.y }, { type: 'seal-mark', ...at, y: altar.y + 2, solid: false });
  }
  if (z.guardian) put('distorted', z.bell || z.next ? last : middle[0] ?? last, { id: z.guardian, enemy: z.guardian, monster: z.guardian, once: true });
  // memórias e Ecos Perdidos nas salas do meio, longe da entrada
  const spread = (i) => middle.length ? middle[(i * 3 + 1) % middle.length] : last;
  (z.memories ?? []).forEach((interact, i) => put('memory-knot', spread(i), { interact }));
  for (let i = 0; i < (z.echoes ?? 0); i++) put('lost-echo', spread(i + 2), { id: `echo-${id}-${i}`, interact: 'lostEcho', goneIf: `echo-${id}-${i}` });
  for (let i = 0; i < (z.survivors ?? 0); i++) {
    put(i % 2 ? 'fallen-adult-b' : 'fallen-adult-a', spread(i + 1), { id: `carry-${id}-${i}`, interact: 'rescue', goneIf: `carry-${id}-${i}` }, true);
  }
  (z.loot ?? []).forEach((kind, i) => put(kind === 'scrap' ? 'rubble' : 'crate', null, { id: `loot-${id}-${i}`, interact: 'loot', kind }));
  const mix = MIXES[z.danger ?? 'mid'];
  const rooms2 = rooms.slice(1);
  for (let i = 0; i < (z.enemies ?? 0); i++) {
    const mid = `${id}-s${i}`;
    put('distorted', rooms2[i % rooms2.length], { id: mid, enemy: mix[i % mix.length], monster: mid, patrol: true, needs: z.needs });
  }
  for (const [type, count, wide] of DECOR[z.theme]) for (let i = 0; i < count; i++) put(type, null, {}, wide);
  return createMap({
    theme: z.theme, name: z.name, rows, objects,
    entry: { x: back.x, y: back.y + 1 },
    events: z.arrive ? [{ id: `arrive-${id}`, type: 'chat', lines: `arrive-${id}` }] : [],
  });
}

const has = (story, id) => story.seen.includes(id);
const memoriesOf = (story, region) => [0, 1, 2].filter((i) => has(story, `memory-${region}-${i}`)).length;

// ---------- as alas dos sinos ----------
// Ala 1 é a planta à mão de data/regionMaps.js. Ala 2: memória, quem dorme, o guardião que tranca a descida.
// Ala 3: a última memória, o selo e o sino.
const WING = (region, theme, seed, size, extra = {}) => ({
  [`${region}-2`]: {
    theme, seed, size, rooms: 11, danger: 'mid', needs: 'nobilisBack', enemies: 6, echoes: 1, survivors: 2,
    loot: ['food', 'medicine', 'scrap'], memories: [`memory-${region}-1`], guardian: `guardiao-${region}`,
    back: [region, `pass-${region}-next`], next: [`${region}-3`, `pass-${region}-3-back`],
    nextNeed: (story) => has(story, `guardiao-${region}-down`),
    nextHint: [narra('A coisa que guarda a descida ainda está de pé. Não dá para passar com ela ali.')],
    arrive: true, ...extra.two,
  },
  [`${region}-3`]: {
    theme, seed: seed + 50, size: [size[0] - 6, size[1] + 4], rooms: 9, danger: 'deep', needs: 'nobilisBack', enemies: 5, echoes: 1,
    loot: ['medicine', 'scrap'], memories: [`memory-${region}-2`], bell: region, axis: 'y',
    back: [`${region}-2`, `pass-${region}-2-next`], arrive: true, ...extra.three,
  },
});

const BELL_WINGS = {
  ...WING('hospital', 'hospital', 211, [54, 36]),
  ...WING('metro', 'metro', 233, [60, 34]),
  ...WING('dam', 'dam', 257, [54, 40], { two: { pools: 3 }, three: { pools: 2 } }),
  ...WING('drowned', 'drowned', 271, [58, 40], { two: { pools: 3, danger: 'deep' }, three: { pools: 3 } }),
};

// ---------- as zonas que vieram com a fenda ----------
// Pelos Campos, a oeste: o Bosque de Vidro, as Ruínas Suspensas, o Mar de Cinzas e a Catedral dos Ecos.
export const ZONE_OPEN = {
  glass: (story) => Boolean(story.plazaDefended),
  ruins: (story) => Boolean(story.nobilisBack),
  ash: (story) => (story.bells?.length ?? 0) >= 2,
  cathedral: (story) => Boolean(story.awakened),
};
const ZONE_HINT = {
  glass: [narra('Um vento frio sai da fenda no chão. Ainda não. Ajude a praça a ficar de pé primeiro.')],
  ruins: [narra('A passagem vibra e fecha. Alguma coisa do outro lado espera um convidado que ainda não chegou.')],
  ash: [narra('Cinza quente sobe da passagem. Sem pelo menos dois sinos tocando, o ar lá dentro não se respira.')],
  cathedral: [narra('As portas não têm maçaneta. Respondem a um núcleo que ainda não é o seu.')],
};

const zone = (theme, seed, size, extra) => ({ theme, seed, size, rooms: 12, min: 7, max: 13, pools: 3, enemies: 8, echoes: 2, loot: ['food', 'medicine', 'scrap', 'scrap'], arrive: true, ...extra });
const ZONES = {
  glass: zone('glass', 401, [64, 44], {
    name: 'Bosque de Vidro', danger: 'light', needs: 'plazaDefended', memories: ['memory-glass-0'],
    back: ['wilds', 'pass-wilds-glass'], next: ['glass-2', 'pass-glass-2-back'],
  }),
  'glass-2': zone('glass', 419, [60, 46], {
    name: 'Bosque de Vidro · O Coração', danger: 'mid', needs: 'plazaDefended', memories: ['memory-glass-1'], guardian: 'guardiao-glass', axis: 'y',
    back: ['glass', 'pass-glass-next'], next: ['ruins', 'pass-ruins-back'], nextNeed: ZONE_OPEN.ruins, nextHint: ZONE_HINT.ruins,
  }),
  ruins: zone('ruins', 433, [66, 44], {
    name: 'Ruínas Suspensas', danger: 'mid', needs: 'nobilisBack', pools: 5, memories: ['memory-ruins-0'],
    back: ['glass-2', 'pass-glass-2-next'], next: ['ruins-2', 'pass-ruins-2-back'],
  }),
  'ruins-2': zone('ruins', 457, [62, 46], {
    name: 'Ruínas Suspensas · A Torre Caída', danger: 'deep', needs: 'nobilisBack', pools: 5, memories: ['memory-ruins-1'], guardian: 'guardiao-ruins', axis: 'y',
    back: ['ruins', 'pass-ruins-next'], next: ['ash', 'pass-ash-back'], nextNeed: ZONE_OPEN.ash, nextHint: ZONE_HINT.ash,
  }),
  ash: zone('ash', 479, [66, 46], {
    name: 'Mar de Cinzas', danger: 'deep', needs: 'nobilisBack', pools: 4, memories: ['memory-ash-0'],
    back: ['ruins-2', 'pass-ruins-2-next'], next: ['ash-2', 'pass-ash-2-back'],
  }),
  'ash-2': zone('ash', 491, [60, 48], {
    name: 'Mar de Cinzas · O Fundo', danger: 'deep', needs: 'nobilisBack', pools: 4, memories: ['memory-ash-1'], guardian: 'guardiao-ash', axis: 'y',
    back: ['ash', 'pass-ash-next'], next: ['cathedral', 'pass-cathedral-back'], nextNeed: ZONE_OPEN.cathedral, nextHint: ZONE_HINT.cathedral,
  }),
  cathedral: zone('cathedral', 503, [56, 50], {
    name: 'Catedral dos Ecos', danger: 'deep', needs: 'nobilisBack', pools: 2, axis: 'y', memories: ['memory-cathedral-0', 'memory-cathedral-1'],
    back: ['ash-2', 'pass-ash-2-next'], next: ['cathedral-2', 'pass-cathedral-2-back'],
  }),
  'cathedral-2': zone('cathedral', 521, [44, 40], {
    name: 'Catedral dos Ecos · O Molde', danger: 'deep', needs: 'nobilisBack', rooms: 8, pools: 1, axis: 'y', enemies: 4,
    memories: ['memory-cathedral-2'], guardian: 'guardiao-cathedral',
    back: ['cathedral', 'pass-cathedral-next'],
  }),
};

export const GENERATED = { ...BELL_WINGS, ...ZONES };
export const DUNGEON_MAPS = Object.fromEntries(Object.entries(GENERATED).map(([id, z]) => [id, build(id, z)]));

// Nome do lugar, para o aviso na tela.
export const placeName = (mapId) => GENERATED[mapId]?.name ?? null;

// Liga as passagens: cada uma leva ao tile logo abaixo da passagem do outro lado.
export function linkPassages(maps) {
  for (const map of Object.values(maps)) {
    for (const o of map.objects) {
      if (o.interact !== 'passage') continue;
      const other = maps[o.toMap]?.objects.find((p) => p.id === o.toPass);
      if (!other) throw new Error(`passagem sem par: ${o.id} -> ${o.toMap}/${o.toPass}`);
      o.to = { mapId: o.toMap, x: other.x, y: other.y + 1, facing: 'down' };
    }
  }
}

// Perder lá dentro: das alas dos sinos volta-se à praça; das zonas da fenda, aos Campos.
export const FALL_BACK = (mapId) => {
  const base = mapId.split('-')[0];
  if (['hospital', 'metro', 'dam', 'drowned'].includes(base)) return 'square';
  if (['glass', 'ruins', 'ash', 'cathedral'].includes(base)) return 'wilds';
  return null;
};

// ---------- o que se diz lá dentro ----------
const SAY = {
  'arrive-hospital-2': [narra('A Ala dos Leitos. As cortinas entre as camas se mexem sem vento.'), eu('{preocupado}Tem gente dormindo aqui também. {serio}Dá para levar alguém para a praça.')],
  'arrive-hospital-3': [narra('O subsolo. A capela fica no fim do corredor, atrás de um círculo riscado no chão.'), eu('{serio}O selo. {preocupado}Ele só abre para quem lembra.')],
  'arrive-metro-2': [narra('A galeria de manutenção. Os trilhos continuam por baixo da cidade, mais longe do que deviam.'), eu('{medo}Os relógios aqui andam para trás.')],
  'arrive-metro-3': [narra('A estação que não aparece no mapa. Plataforma limpa demais, bancos vazios, um sino pendurado no teto.')],
  'arrive-dam-2': [narra('As galerias da represa. A água entra pelas frestas e não faz barulho.'), eu('{preocupado}Os rostos embaixo da água estão me seguindo com os olhos.')],
  'arrive-dam-3': [narra('A casa das comportas. Um sino afundado pela metade responde a cada passo seu.')],
  'arrive-drowned-2': [narra('As ruas de trás do Bairro Afogado. Portas abertas, mesas postas, ninguém.'), eu('{triste}Alguém deixou a janta servida. {serio}Faz semanas.')],
  'arrive-drowned-3': [narra('A igreja. A água chega até os bancos. Lá no alto, a corda do sino balança sozinha.')],
  'arrive-glass': [narra('Uma mata inteira feita de vidro. As folhas tilintam quando você respira perto delas.'), eu('{susto}Isso não estava aqui. {preocupado}Veio junto com a fenda.'), eu('{serio}Parece uma floresta que alguém lembrou errado.')],
  'arrive-glass-2': [narra('O miolo do Bosque. As árvores refletem coisas que não estão aqui: um quintal, uma rede, alguém de costas.')],
  'arrive-ruins': [narra('Pedaços de uma cidade boiando sobre o nada. Escadas que não descem para lugar nenhum. Telhados de cabeça para baixo.'), eu('{medo}Não olha para baixo. {serio}Não olha para baixo.')],
  'arrive-ruins-2': [narra('Uma torre deitada no vazio, com o sino ainda preso lá dentro, sem badalo.')],
  'arrive-ash': [narra('Cinza até onde a vista chega. Quente. Debaixo dela, alguma coisa estala como papel queimando.'), eu('{preocupado}É para cá que vão as memórias que a fenda come.')],
  'arrive-ash-2': [narra('O fundo do Mar de Cinzas. A cinza aqui ainda tem forma: um sapato, uma carta, o desenho de uma criança.')],
  'arrive-cathedral': [narra('Uma catedral do outro lado do selo. Sete nichos na parede do fundo. Quatro com sino. Três vazios.'), eu('{serio}Aqui fizeram os sinos.')],
  'arrive-cathedral-2': [narra('A sala do molde. No centro, uma forma de sino do tamanho de uma casa, rachada de cima a baixo.')],
};

// Memórias das zonas da fenda (as dos sinos estão em data/saga.js).
const ZONE_MEMORIES = {
  'memory-glass-0': [narra('Um fio vermelho preso num galho de vidro. Quando você toca, o Bosque inteiro lembra junto.'), narra('Uma menina corre entre árvores de verdade. "Vó, olha." Ninguém responde.'), eu('{triste}Essas árvores são a lembrança de alguém.')],
  'memory-glass-1': [narra('Um homem planta mudas numa cidade que você não conhece. O céu dele também tem uma rachadura.'), narra('"Não é a primeira vez", ele escreve num muro. "Nunca é."'), eu('{susto}Isso já aconteceu em outro lugar.')],
  'memory-ruins-0': [narra('Gente de roupa estranha fundindo bronze. Sete moldes em fila. Um deles racha no fogo.'), narra('"Sete sinos seguram o selo. Seis não seguram nada."')],
  'memory-ruins-1': [narra('O sineiro deles amarra o badalo do último sino com as próprias mãos.'), narra('"Quem tocar este, toca por último. Que seja alguém que ainda lembra o próprio nome."'), eu('{preocupado}O badalo. {serio}O sino do Bairro Afogado vai precisar dele.')],
  'memory-ash-0': [narra('Uma carta que nunca chegou. A tinta escorre antes que você termine de ler: "Mãe, eu volto no domingo."'), eu('{triste}...')],
  'memory-ash-1': [narra('Três jovens sentados na beira do Mar de Cinzas, quarenta anos atrás. Um deles enche os bolsos de cinza.'), narra('"Se a gente guardar, ela não come", ele diz. Os outros dois não respondem.'), eu('{serio}Ele já queria guardar tudo para ele.')],
  'memory-cathedral-0': [narra('Os sete sinos sendo pendurados, um em cada canto de uma cidade que ainda não tinha nome.')],
  'memory-cathedral-1': [narra('O primeiro sineiro sobe a torre sozinho. Toca até as mãos sangrarem. Depois toca mais.'), velho('{triste}Eu conheço essa história. {preocupado}Não sabia que era verdade.')],
  'memory-cathedral-2': [narra('O molde rachado guarda um coração de sino ainda quente. Pulsa como gente.'), eu('{serio}É isto que o velho chamava de Coração Supremo.')],
};

const remembered = [narra('O fio já foi puxado. A memória ficou com você.')];
const memory = (id, lines) => (story) => (has(story, id) ? { lines: remembered } : { lines, set: { seen: [...story.seen, id] } });

const RESCUE_LINES = [
  narra('Alguém deitado no chão, frio, com um fio roxo saindo da cabeça.'),
  narra('Você põe a pessoa nas costas. Pesa menos do que devia.'),
  eu('{serio}Na praça a Pedra segura os fios. {preocupado}Aguenta até lá.'),
];

export const DUNGEON_TALKS = SAY;

export const DUNGEON_INTERACTIONS = {
  ...Object.fromEntries(Object.entries(ZONE_MEMORIES).map(([id, lines]) => [id, memory(id, lines)])),
  // `target` é o objeto: passagens, resgates, Ecos e saques levam os próprios dados
  passage: (story, target) => (target.need && !target.need(story)
    ? { lines: target.hint }
    : { lines: [narra(target.say)], effect: 'passage' }),
  rescue: (story, target) => ({ lines: RESCUE_LINES, set: { seen: [...story.seen, target.id] }, effect: 'vanish' }),
  lostEcho: (story, target) => ({
    lines: [narra('Um Eco Perdido: um caco de memória que ninguém veio buscar. O núcleo bebe dele.')],
    set: { seen: [...story.seen, target.id] }, effect: 'takeLostEcho',
  }),
};

export { memoriesOf, has as seenIn };
