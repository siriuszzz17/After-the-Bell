// O abrigo da praça: onde procurar suprimentos na cidade e o que se lê no quadro (dados puros).
import { BAG_SIZE, bagCount, createSurvival, PEOPLE, pickUp, roster, SCRAP_PER_LEVEL } from '../logic/survival.js';

const narra = (text) => ({ text });

// Pontos de saque na Avenida do Leste: voltam a render a cada noite.
export const SPOTS = [
  { id: 'spot1', type: 'rubble', kind: 'scrap', x: 12, y: 7 },
  { id: 'spot2', type: 'crate', kind: 'food', x: 25, y: 7 },
  { id: 'spot3', type: 'rubble', kind: 'scrap', x: 40, y: 7 },
  { id: 'spot4', type: 'crate', kind: 'food', x: 46, y: 9 },
  { id: 'spot5', type: 'crate', kind: 'medicine', x: 18, y: 10 },
  { id: 'spot6', type: 'rubble', kind: 'scrap', x: 54, y: 9 },
];

const FOUND = {
  food: 'Uma lata amassada e um saco de arroz furado. Comida é comida.',
  medicine: 'Uma cartela pela metade. A validade ainda não venceu.',
  scrap: 'Chapas, pregos tortos, um cano. Dá para segurar a barricada com isso.',
};

const spot = ({ id, kind }) => (story) => {
  const before = story.survival ?? createSurvival();
  if (!story.ch4Open) return { lines: [narra('Entulho e caixas viradas. Por enquanto você não precisa disso.')] };
  const next = pickUp(before, kind, id);
  if (next !== before) return { lines: [narra(FOUND[kind]), narra(`Mochila: ${bagCount(next)}/${BAG_SIZE}.`)], set: { survival: next } };
  return { lines: [narra(before.searched.includes(id) ? 'Já não sobrou nada aqui hoje.' : 'A mochila está cheia. Volte à praça para guardar.')] };
};

export const SHELTER_INTERACTIONS = {
  ...Object.fromEntries(SPOTS.map((s) => [s.id, spot(s)])),
  shelterBoard: (story) => (story.ch4Open
    ? { lines: [narra('O quadro do abrigo: nomes, riscos e contas feitas a carvão.')], effect: 'openShelter' }
    : { lines: [narra('Um quadro de avisos antigo, coberto de cartazes rasgados.')] }),
};

export function shelterStatus(story) {
  const s = story.survival ?? createSurvival();
  const alive = roster(s, story);
  const sick = Object.keys(s.sick).map((id) => PEOPLE[id]);
  return [
    narra(`Dia ${s.day}. Bocas: ${alive.length}. Comida: ${s.food}. Remédio: ${s.medicine}.`),
    narra(`Barricada: ${s.barricade}. Sucata: ${s.scrap} (${SCRAP_PER_LEVEL} reforçam um nível).`),
    narra(sick.length ? `Com febre: ${sick.join(', ')}.` : 'Ninguém com febre, por enquanto.'),
    ...(s.dead.length ? [narra(`Riscados: ${s.dead.map((id) => PEOPLE[id]).join(', ')}.`)] : []),
  ];
}
