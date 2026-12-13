// As lembranças que o herói perde: uma a cada classe do núcleo (sem aviso) e as que ele entrega no cativeiro.
// Os objetos que as sombras deixam e o caderno de nomes também saem daqui. Sem Phaser.
import { CORE_STAGES } from '../systems/CoreSystem.js';

export const BY_CLASS = [
  { stage: 'corrompido', id: 'cafe', label: 'o gosto do café da mãe' },
  { stage: 'neutro', id: 'caminho', label: 'o caminho da escola' },
  { stage: 'energizado', id: 'casa-azul', label: 'a casa de porta azul, da tia' },
  { stage: 'puro', id: 'rosto', label: 'o rosto da mãe' },
  { stage: 'supremo', id: 'nome', label: 'o próprio nome' },
];

export const GIVEN = {
  pai: 'o pai indo embora',
  'primeiro-dia': 'o primeiro dia de aula',
  'voz-mae': 'a voz da mãe',
  piada: 'a primeira piada do Zack',
  lanche: 'o dia em que Emy dividiu o lanche',
  vassoura: 'a vassoura em pé',
  'ate-praca': 'o caminho até a praça',
  jonas: 'o Jonas imitando a espada',
  medo: 'o próprio medo',
};

export const lostMemories = (story, core) => {
  const at = CORE_STAGES.indexOf(core?.stage);
  const byClass = BY_CLASS.filter((m) => CORE_STAGES.indexOf(m.stage) <= at);
  const given = (story.given ?? []).map((id) => ({ id, label: GIVEN[id] }));
  return [...byClass, ...given];
};
export const forgot = (story, core, id) => lostMemories(story, core).some((m) => m.id === id);

const DROPS = [
  ['sombra-fraca', 'um crachá de colégio, do 2º ano B'],
  ['sombra-densa', 'duas alianças que não são par'],
  ['sombra-rapida', 'uma coleira com guizo'],
  ['sombra-blindada', 'um molho de chaves'],
  ['distorted', 'uma vassoura gasta'],
];
const STORY_DROPS = [
  ['beat:professor', 'óculos com durex na haste'],
  ['beat:bolinha', 'uma plaquinha: BOLINHA'],
  ['beat:renan', 'um sininho de mão'],
];

export const keepsakes = (story) => [
  ...DROPS.filter(([kind]) => story.kills?.[kind]).map(([, label]) => label),
  ...STORY_DROPS.filter(([flag]) => story.seen.includes(flag)).map(([, label]) => label),
];
// Depois que o velho confessa, o bolso muda de nome.
export const keepsakeTitle = (story) => (story.seen.includes('beat:bolsos') ? 'Pessoas' : 'Coisas caídas');
export const fallenCount = (story) => Object.values(story.kills ?? {}).reduce((a, b) => a + b, 0);

const NAMES = [
  [null, 'Mãe'], [null, 'Zack'], [null, 'Emy'],
  ['square-awake', 'Dra. Helena, o remédio'], ['square-awake', 'Orlando, a farinha'], ['square-awake', 'Bia, o irmão'],
  ['beat:cida-capa', 'Dona Cida, a capa de chita'], ['beat:jonas-nome', 'Jonas'],
  ['beat:professor', 'Professor Alcides'], ['beat:renan', 'Renan'], ['beat:bolinha', 'Bolinha'],
  ['beat:bolsos', '(um número)'],
];
export const notebook = (story) => NAMES.filter(([flag]) => !flag || story.seen.includes(flag)).map(([, name]) => name);
