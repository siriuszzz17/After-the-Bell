// A pedra que sobe no meio da praça (dados puros). Só o herói consegue usá-la: ela guarda as contas do abrigo.
import { stoneStage } from '../logic/stone.js';

const eu = (text) => ({ speaker: 'Você', text });
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });
const tomas = (text) => ({ speaker: 'Seu Tomás', text });
const helena = (text) => ({ speaker: 'Dra. Helena', text });
const orlando = (text) => ({ speaker: 'Orlando', text });
const bia = (text) => ({ speaker: 'Bia', text });
const narra = (text) => ({ text });

const LOOK = [
  [narra('O calçamento está rachado em estrela, bem no meio da praça. A rachadura está morna.')],
  [narra('Uma ponta de pedra escura furou o calçamento. Ela pulsa devagar. O seu peito responde no mesmo tempo.')],
  [narra('A pedra cresceu. Você encosta a mão: o Ícor sobe pelo braço e você sente quantos ainda respiram aqui.')],
  [narra('A pedra passa da sua altura. Sob a mão, ela puxa o seu Ícor e devolve as contas do abrigo.')],
  [narra('A Pedra, inteira. Ela só acende assim com você. Na luz, as contas do abrigo e o caminho dos sinos.')],
];

export const STONE_INTERACTIONS = {
  bellStone: (story) => {
    const stage = stoneStage(story);
    return { lines: LOOK[stage], ...(story.ch4Open ? { effect: 'openShelter' } : {}) };
  },
};

// Quando ela termina de sair, todos vêm ver o que é.
export const STONE_RISEN = [
  narra('O chão geme. A pedra sobe o resto de uma vez, alta como a torre de uma casa, e para.'),
  tomas('{susto}Eu consertei este calçamento duas vezes. {medo}Não tinha nada embaixo.'),
  orlando('{preocupado}Está batendo. Pedra não bate.'),
  helena('{serio}Encostei a mão. Fria, e mais nada. {preocupado}Bia, não.'),
  bia('{triste}Eu sinto uma coisinha aqui dentro. {serio}Mas ela não me ouve.'),
  emy('{preocupado}Todos nós, acordados, temos um pouco disso. {serio}Eu também sinto. Só que comigo ela não faz nada.'),
  zack('{serio}Tenta você.'),
  narra('A sua mão nem chegou. Os veios se acendem de cima a baixo e o ar treme em volta.'),
  eu('{susto}Ela está me reconhecendo. {serio}O Ícor vai sozinho para ela.'),
  helena('{serio}Então só você pode usá-la. {triste}Nós olhamos. Você toca.'),
];
