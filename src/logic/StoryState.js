import { beatGoal } from './beats.js';
import { sagaObjective } from './saga.js';
import { createSurvival, deposit } from './survival.js';
import { ITEM_NAMES, missingForRefinement, REFINEMENTS } from '../systems/CoreSystem.js';
import { nightsLeft } from './moons.js';
import { FOOD_NEEDED, foodCount, MEDICINE_NEEDED, medicineCount, RESCUE_NEEDED, rescuedCount } from '../data/chapter4.js';
import { ECHOES, echoesFound, nextLesson, questLabel, questsMissing } from './quests.js';

export function createStoryState() {
  return {
    isDressed: false,
    talkedToMom: false,
    hasAteBreakfast: false,
    isSeated: false,
    riftOpened: false,
    coreAwakened: false,
    escapedSchool: false,
    foundMom: false,
    carriedMom: false,
    night: false,
    talkedZack: false,
    talkedEmy: false,
    meditated: false,
    dayTwo: false,
    metElder: false,
    momFever: false, // a investigação do segundo dia, em ordem
    hasWater: false,
    momTended: false,
    heardRadio: false,
    heardOfElder: false, // a vizinha contou onde mora quem entende do assunto
    homeward: false, // o velho mandou voltar para casa
    reunited: false, // reencontro com Zack e Emy
    zackVisited: false,
    emyVisited: false,
    plazaOpen: false,
    towerDone: false,
    farmOpen: false, // as sombras voltam aos Campos: aqui começa a farm
    schoolOpen: false, // o telhado da escola está aberto (capítulo 3)
    roofDone: false, // o cristal foi pego no telhado
    plazaDefended: false, // a praça resistiu à horda
    ch4Open: false, // capítulo 4: a praça pediu comida, remédio e sobreviventes
    ch4Food: false, // a comida chegou à praça
    ch4Med: false, // o remédio chegou à praça
    ch4Rescued: false, // os sobreviventes da floresta chegaram
    ch4Done: false, // Nobilis veio e se foi
    momWoke: false, // a mãe acordou por um instante depois de Nobilis
    nobilisBack: false, // as três noites passaram e Nobilis voltou
    moonBase: 0, // sombras já derrubadas quando Nobilis foi embora (a contagem das noites parte daí)
    survival: createSurvival(), // o abrigo: dias, mochila, mantimentos e quem está vivo
    bells: [], // sinos restaurados no ato 3
    awakened: false, // passou pelo cativeiro
    choices: {}, // as decisões do jogador (insulina, cartão, Bolinha e o final)
    mercy: false, // acalmar sombras em vez de se alimentar delas
    spared: 0,
    given: [], // lembranças entregues no cativeiro
    ending: null, // 'selar' | 'abrir' | 'lacos': o final que o jogador escolheu
    defeated: [], // sombras derrubadas nesta visita aos Campos
    kills: {}, // sombras derrubadas desde que a farm abriu, por tipo (missões de caça)
    missions: { taken: {}, claimed: [] }, // o mural da praça (logic/missions.js)
    visited: [], // mapas onde o herói já pisou (missões de ir até um lugar)
    strikes: 0, // golpes dados em todas as lutas; no 15º o herói cai no limbo
    seen: [], // acontecimentos que já dispararam
  };
}

export function openRift(story) {
  return { ...story, riftOpened: true, isSeated: false };
}

export function completeEvent(story, id) {
  return story.seen.includes(id) ? story : { ...story, seen: [...story.seen, id] };
}

// O que atravessar uma porta muda na história.
export function passThrough(story, mapId, door) {
  if (story.coreAwakened && mapId === 'hall' && door.targetMap === 'street') return { ...story, escapedSchool: true };
  // As sombras voltam quando o jogador sai da cidade para os Campos de novo.
  // Voltar à praça guarda o que está na mochila.
  if (door.targetMap === 'square' && story.ch4Open && story.survival) return { ...story, survival: deposit(story.survival) };
  if (mapId === 'street' && door.targetMap === 'wilds') return { ...story, defeated: [] };
  // A patrulha da cidade volta toda vez que o herói sai do abrigo da praça.
  if (mapId === 'square' && ['avenue', 'street'].includes(door.targetMap)) return { ...story, defeated: [] };
  return story;
}

const LESSON_GOALS = {
  'licao-espada': 'Forje a sua espada com o velho',
  'licao-afinidade': 'Escolha a sua afinidade com o velho',
  'licao-controle': 'Treine o controle com o velho',
};

// A visita à Emy só termina depois do caderno da Vó Nina e da conversa que vem em seguida.
function emyHouseGoal(story, mapId) {
  if (mapId !== 'emyhouse') return 'Visite a casa da Emy';
  return story.seen.includes('nina-notebook') ? 'Converse com a Emy' : 'Procure o caderno da Vó Nina';
}

// O capítulo da volta: casa, amigos, praça e a torre do relógio.
function chapterObjective(story, mapId) {
  if (!story.reunited) return ['wilds', 'elderhouse'].includes(mapId) ? 'Volte para a cidade: Zack e Emy esperam' : 'Vá para casa: Zack e Emy esperam';
  if (!story.plazaOpen) {
    if (!story.zackVisited && !story.emyVisited) return 'Visite a casa do Zack e a da Emy';
    if (story.emyVisited) return 'Visite a casa do Zack';
    if (story.zackVisited || mapId === 'emyhouse') return emyHouseGoal(story, mapId);
    return 'Visite a casa da Emy';
  }
  if (!story.seen.includes('square-arrive')) return 'Fale com o Seu Tomás, na praça';
  if (!story.towerDone) return 'Suba a torre do relógio, na praça';
  return 'Fale com Seu Tomás, na praça';
}

// O capítulo 3: a escola, o cristal no telhado e a defesa da praça.
function roofObjective(story, mapId) {
  if (!story.schoolOpen) return mapId === 'square' ? 'Escute o que a praça tem a dizer' : 'Volte à praça do relógio';
  if (!story.roofDone) return mapId === 'schoolroof' ? 'Examine o cristal no telhado' : 'Vá à escola e suba ao telhado';
  return 'Defenda a praça';
}

// O capítulo 4: comida, remédio, sobreviventes e, no fim, Nobilis.
function ch4Objective(story, mapId) {
  const where = (id, text) => (mapId === id ? text.here : text.go);
  if (!story.ch4Open) return 'Fale com a Dra. Helena, na praça';
  if (!story.ch4Food) {
    if (foodCount(story) >= FOOD_NEEDED) return 'Leve a comida à Dra. Helena, na praça';
    return where('market', { here: `Procure comida nas prateleiras (${foodCount(story)}/${FOOD_NEEDED})`, go: `Procure comida no Mercado, na Avenida do Leste (${foodCount(story)}/${FOOD_NEEDED})` });
  }
  if (!story.ch4Med) {
    if (medicineCount(story) >= MEDICINE_NEEDED) return 'Leve o remédio à Dra. Helena, na praça';
    return `Procure remédio no Posto de Saúde (${medicineCount(story)}/${MEDICINE_NEEDED})`;
  }
  if (!story.ch4Rescued) {
    if (rescuedCount(story) >= RESCUE_NEEDED) return 'Conte à Dra. Helena, na praça';
    return `Ache os sobreviventes na Floresta (${rescuedCount(story)}/${RESCUE_NEEDED})`;
  }
  return 'Fale com o homem de máscara, diante do relógio';
}

// Depois de Nobilis: a mãe, o relógio e a conta das noites.
function afterNobilisGoal(story, goal) {
  if (!story.momWoke) return 'Veja a sua mãe, no sofá da sala de casa';
  const nights = nightsLeft(story);
  if (nights === 0) return 'Fale com Nobilis, diante do relógio';
  const label = `Nobilis em ${nights} ${nights === 1 ? 'noite' : 'noites'}`;
  return goal ? `${goal} · ${label}` : label;
}

// O segundo dia em diante: lições com o velho, refino grátis nas duas primeiras classes e,
// só mais tarde, a farm de energia.
function searchObjective(story) {
  if (story.heardOfElder) return 'Siga para os Campos da Fenda, a oeste da rua';
  if (story.heardRadio) return 'Pergunte à vizinha da casa azul, na rua';
  if (story.momTended) return 'Ligue a TV da sala: alguém pode estar avisando';
  if (story.hasWater) return 'Leve a água à sua mãe';
  return story.momFever ? 'Busque água na cozinha' : 'Veja como a sua mãe passou a noite';
}

function dayTwoObjective(story, core, mapId) {
  if (story.ending) return '';
  // Antes de conhecer o velho ninguém sabe o que há no peito: é a investigação da manhã.
  if (!story.metElder) return ['wilds', 'elderhouse'].includes(mapId) ? 'Procure quem mora perto da fenda' : searchObjective(story);
  // A saga dos sinos manda; uma missão de refino em aberto vem junto.
  const scene = beatGoal(story, core);
  if (story.nobilisBack && scene) return [scene, story.awakened ? '' : refineGoal(story, core, mapId)].filter(Boolean).join(' · ');
  if (story.nobilisBack) return [sagaObjective(story, core), story.awakened ? '' : refineGoal(story, core, mapId)].filter(Boolean).join(' · ');
  if (story.plazaDefended && !story.ch4Done) return ch4Objective(story, mapId);
  const goal = refineGoal(story, core, mapId);
  return story.ch4Done && !story.nobilisBack ? afterNobilisGoal(story, goal) : goal;
}

function refineGoal(story, core, mapId) {
  const missing = core && missingForRefinement(core);
  if (!missing) return '';
  const plan = REFINEMENTS[core.stage];
  if (story.homeward && !story.farmOpen) return chapterObjective(story, mapId);
  if (story.farmOpen && !story.plazaDefended) return roofObjective(story, mapId);
  if (core.stage === 'quebrado' && questsMissing(story, core).length) return `Encontre os Ecos da Fenda (${echoesFound(story)}/${ECHOES.length})`;
  const lesson = nextLesson(story, core);
  if (lesson) return LESSON_GOALS[lesson];
  if (plan.free) return 'Volte ao velho para refinar o núcleo';
  if (core.stage === 'corrompido' && !story.farmOpen) return 'Volte ao velho'; // ele vai mandar o herói para casa
  const pending = questsMissing(story, core);
  if (pending.length) return `Missão: ${questLabel(story, pending[0])}`;
  if (missing.energy > 0) return `Derrote sombras (Ícor ${core.rawEnergy}/${plan.energy})`;
  if (missing.items.length) return `Consiga ${missing.items.map((id) => ITEM_NAMES[id]).join(' e ')}`;
  return 'Volte ao velho para refinar o núcleo';
}

// Objetivo a caminho da escola, conforme o lugar onde o jogador está.
const ON_THE_WAY = {
  street: 'Atravesse na faixa e vá até a escola',
  hall: 'Entre na sua sala, no fim do corredor',
  classroom: 'Sente na sua carteira, ao lado da janela',
};

// A volta para casa, a mãe e a noite com os colegas.
function homeObjective(story, mapId) {
  const seen = (id) => story.seen.includes(id);
  if (!seen('finale') || story.meditated) return '';
  if (story.night) {
    return story.talkedZack && story.talkedEmy
      ? 'Sente com eles ao lado da sua mãe'
      : 'Converse com Zack e Emy';
  }
  if (story.carriedMom) return '';
  if (story.foundMom) return 'Leve a sua mãe até o sofá da sala';
  if (seen('home-arrive')) return 'Veja como está a sua mãe, na cozinha';
  return seen('guardian-down') || mapId === 'kitchen' ? 'Entre em casa' : 'Vá para casa ver a sua mãe';
}

function escapeObjective(story, mapId) {
  if (story.escapedSchool) return homeObjective(story, mapId);
  if (!story.seen.includes('regroup')) return '';
  if (story.coreAwakened) return 'Saiam da escola';
  return mapId === 'classroom' ? 'Saia da sala com Zack e Emy' : 'Fujam pela saída da escola';
}

export function objectiveFor(story, mapId, core = null) {
  if (story.dayTwo) return dayTwoObjective(story, core, mapId);
  if (story.riftOpened) return escapeObjective(story, mapId);
  if (story.isSeated) return '';
  if (!story.isDressed) return 'Arrume-se para a escola';
  if (!story.talkedToMom) return 'Fale com a sua mãe na cozinha';
  if (!story.hasAteBreakfast) return 'Tome o café da manhã';
  return ON_THE_WAY[mapId] ?? 'Saia para a escola';
}
