// O abrigo (sem Phaser): dias, mochila, comida, remédio, barricada e quem está vivo.
export const BAG_SIZE = 6;
export const SCRAP_PER_LEVEL = 3;
export const ATTACK_EVERY = 3;

export const PEOPLE = {
  cida: 'Dona Cida', jonas: 'Jonas', rute: 'Rute',
  // chegam depois do resgate na mata
  marta: 'Marta', caio: 'Caio', alvaro: 'Seu Álvaro', lia: 'Lia',
};
const RESCUED = ['marta', 'caio', 'alvaro', 'lia'];

const EMPTY_BAG = { food: 0, medicine: 0, scrap: 0 };

export const createSurvival = () => ({
  day: 1, food: 6, medicine: 1, scrap: 0, barricade: 1,
  bag: { ...EMPTY_BAG }, searched: [], hunger: {}, sick: {}, dead: [],
});

// O dia que o jogador vê. survival.day só conta as noites do abrigo: a praça pede ajuda no dia 7
// e cada entrega do capítulo 4 leva um dia.
const OPENING_DAY = 7;
export const calendarDay = (story) =>
  OPENING_DAY - 1 + (story.survival?.day ?? 1) + ['ch4Food', 'ch4Med', 'ch4Rescued'].filter((flag) => story[flag]).length;

export const roster = (s, story = {}) =>
  Object.keys(PEOPLE).filter((id) => !s.dead.includes(id) && (story.ch4Rescued || !RESCUED.includes(id)));

export const bagCount = (s) => s.bag.food + s.bag.medicine + s.bag.scrap;

export function pickUp(s, kind, spot) {
  if (s.searched.includes(spot) || bagCount(s) >= BAG_SIZE) return s;
  return { ...s, bag: { ...s.bag, [kind]: s.bag[kind] + 1 }, searched: [...s.searched, spot] };
}

export const deposit = (s) => ({
  ...s, food: s.food + s.bag.food, medicine: s.medicine + s.bag.medicine, scrap: s.scrap + s.bag.scrap, bag: { ...EMPTY_BAG },
});

export const loseBag = (s) => ({ ...s, bag: { ...EMPTY_BAG } });

export const reinforce = (s) =>
  s.scrap >= SCRAP_PER_LEVEL ? { ...s, scrap: s.scrap - SCRAP_PER_LEVEL, barricade: s.barricade + 1 } : s;

// Passa a noite. Devolve o abrigo do dia seguinte, quem morreu e o que contar ao jogador.
export function endDay(start, story = {}) {
  const s = deposit(start);
  const alive = roster(s, story);
  let { food, medicine, barricade } = s;
  const hunger = {};
  const sick = {};
  const dead = [];
  const report = [];

  // come primeiro quem está há mais tempo com fome
  for (const id of [...alive].sort((a, b) => (s.hunger[b] ?? 0) - (s.hunger[a] ?? 0))) {
    if (food > 0) food--;
    else {
      hunger[id] = (s.hunger[id] ?? 0) + 1;
      if (hunger[id] >= 2) dead.push(id);
    }
  }
  for (const [id, nights] of Object.entries(s.sick)) {
    if (!alive.includes(id) || dead.includes(id)) continue;
    if (medicine > 0) {
      medicine--;
      report.push(`${PEOPLE[id]} tomou o remédio. A febre cedeu.`);
    } else if (nights >= 1) dead.push(id);
    else sick[id] = nights + 1;
  }
  // um novo doente em noites alternadas, sempre o mesmo para o mesmo dia
  const healthy = alive.filter((id) => !dead.includes(id) && !sick[id] && !s.sick[id]);
  if (s.day % 2 === 0 && healthy.length) {
    const id = healthy[(s.day * 7) % healthy.length];
    sick[id] = 0;
    report.push(`${PEOPLE[id]} amanheceu ardendo em febre.`);
  }
  if (s.day % ATTACK_EVERY === 0) {
    const standing = alive.filter((id) => !dead.includes(id));
    if (barricade > 0) {
      barricade--;
      report.push('Eles bateram na barricada a noite inteira. Ela aguentou, mais fraca.');
    } else if (standing.length) {
      dead.push(standing[(s.day * 5) % standing.length]);
      report.push('Não havia barricada. Eles entraram.');
    }
  }
  const hungry = Object.keys(hunger).filter((id) => !dead.includes(id));
  if (hungry.length) report.push(`${hungry.map((id) => PEOPLE[id]).join(', ')}: dormiu sem comer.`);
  for (const id of dead) {
    delete sick[id];
    delete hunger[id];
    report.push(`${PEOPLE[id]} não acordou.`);
  }
  return {
    state: { ...s, day: s.day + 1, food, medicine, barricade, hunger, sick, dead: [...s.dead, ...dead], searched: [] },
    dead,
    report,
  };
}
