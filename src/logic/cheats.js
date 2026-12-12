import { SIDE_QUESTS, SIDE_QUESTS_FOR } from '../data/sideQuests.js';
import { AFFINITIES, CORE_STAGES, absorbEnergy, addItem, ITEM_NAMES, stageIndex } from '../systems/CoreSystem.js';
import { ECHOES, LESSONS } from './quests.js';
import { LIMBO_AT, LIMBO_EVENT } from './limbo.js';

// Atalhos só para testar o jogo (aba "Cheats" do menu de pausa). Sem Phaser.
// Antes de publicar uma versão para jogadores, troque para false: a aba some do menu.
export const CHEATS_ENABLED = true;

export const SPEEDS = [1, 2, 3, 5];
export const defaultCheats = () => ({ speed: 1, god: false, oneHit: false, focus: false });

const merge = (story, extra) => ({ ...story, ...extra });
const addSeen = (story, ids) => ({ ...story, seen: [...new Set([...story.seen, ...ids])] });

export const giveEnergy = (core, amount) => absorbEnergy(core, amount);

// Sobe uma classe de núcleo sem cobrar nada (nem missão, nem item, nem Ícor).
export function forceRefine(core) {
  const next = CORE_STAGES[stageIndex(core) + 1];
  return next ? { ...core, stage: next } : core;
}

// Cumpre tudo o que a classe atual do núcleo exige além de Ícor e item: Ecos, lições, caçadas e recados.
export function finishQuests(story, core) {
  let next = story;
  if (core.stage === 'quebrado') next = addSeen(next, ECHOES);
  if (core.stage === 'corrompido') next = addSeen(next, LESSONS);
  const kills = { ...next.kills };
  const seen = [];
  for (const id of SIDE_QUESTS_FOR[core.stage] ?? []) {
    const quest = SIDE_QUESTS[id];
    if (quest.kind === 'hunt') kills[quest.enemy] = Math.max(kills[quest.enemy] ?? 0, quest.count);
    else seen.push(id, `${id}-1`);
  }
  return addSeen({ ...next, kills }, seen);
}

// Pula a história até a farm: reencontro, casas, praça, torre e as sombras de volta nos Campos.
export function skipToFarm(story) {
  return addSeen(
    merge(story, {
      riftOpened: true, coreAwakened: true, escapedSchool: true, dayTwo: true, metElder: true, homeward: true, reunited: true,
      zackVisited: true, emyVisited: true, plazaOpen: true, towerDone: true, farmOpen: true,
    }),
    ['square-arrive', 'square-awake', 'davi-meet', 'nina-room', 'nina-notebook', 'emy-confession', 'tower-enter'],
  );
}

// Pula o capítulo 3 (escola, telhado e defesa da praça) e entrega o Cristal Ciano.
export function skipChapter3(story, core) {
  const next = addSeen(merge(skipToFarm(story), { schoolOpen: true, roofDone: true, plazaDefended: true }), ['school-call', 'square-defend']);
  return { story: next, core: addItem(core, 'cristal-ciano') };
}

// Um de cada item da história.
export function giveAllItems(core) {
  return Object.keys(ITEM_NAMES).reduce((acc, id) => ((acc.items[id] ?? 0) < 1 ? addItem(acc, id) : acc), core);
}

// Troca a afinidade para a próxima da lista (para testar cada poder).
export function nextAffinity(core) {
  const at = AFFINITIES.indexOf(core.affinity);
  return { ...core, affinity: AFFINITIES[(at + 1) % AFFINITIES.length] };
}

// O próximo golpe abre a cena do limbo (mesmo que ela já tenha acontecido).
export function armLimbo(story) {
  return { ...story, strikes: LIMBO_AT - 1, seen: story.seen.filter((id) => id !== LIMBO_EVENT) };
}

// Atalhos de batalha: vida e foco cheios o tempo todo, inimigo cai com um golpe.
export function applyBattleCheats(state, cheats) {
  let { player, enemy } = state;
  if (cheats.god) player = { ...player, hp: player.maxHp };
  if (cheats.focus) player = { ...player, focus: player.maxFocus };
  if (cheats.oneHit && enemy.hp > 1) enemy = { ...enemy, hp: 1 };
  return { ...state, player, enemy };
}

// Lugares para ir direto (tile livre, olhando para dentro do mapa).
export const TELEPORTS = [
  { label: 'Quarto', mapId: 'bedroom', x: 6, y: 8, facing: 'up' },
  { label: 'Cozinha', mapId: 'kitchen', x: 7, y: 8, facing: 'up' },
  { label: 'Rua', mapId: 'street', x: 18, y: 8, facing: 'down' },
  { label: 'Escola (corredor)', mapId: 'hall', x: 3, y: 7, facing: 'up' },
  { label: 'Praça do Relógio', mapId: 'square', x: 17, y: 6, facing: 'down' },
  { label: 'Telhado da escola', mapId: 'schoolroof', x: 6, y: 8, facing: 'up' },
  { label: 'Avenida do Leste', mapId: 'avenue', x: 3, y: 8, facing: 'right' },
  { label: 'Salão do Sino', mapId: 'bellhall', x: 7, y: 11, facing: 'up' },
  { label: 'Floresta', mapId: 'forest', x: 2, y: 23, facing: 'right' },
  { label: 'Campos da Fenda', mapId: 'wilds', x: 62, y: 31, facing: 'left' },
  { label: 'Casa do velho', mapId: 'elderhouse', x: 4, y: 6, facing: 'up' },
];
