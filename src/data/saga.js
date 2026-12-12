// Atos 3 a 5: as quatro regiões dos sinos, a traição, o cativeiro, o despertar e o Reflexo. Só dados e texto.
import { createMap } from '../logic/map.js';

const eu = (text) => ({ speaker: 'Você', text });
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });
const velho = (text) => ({ speaker: '???', text });
const nobilis = (text) => ({ speaker: 'Nobilis', text });
const narra = (text) => ({ text });

export const REGIONS = {
  hospital: {
    name: 'Hospital Santa Clara', boss: 'enfermeira', wall: 'wallpaper-blue', floor: 'tile', props: ['med-cabinet', 'rubble', 'fire-barrel'],
    enemies: ['sombra-densa', 'sombra-espreitadora', 'sombra-carapaca'],
    arrive: [narra('O Hospital Santa Clara. Macas enfileiradas no corredor, todas com alguém. Ninguém morto. Ninguém acordado.'), emy('{preocupado}Os fios saem de todos eles e vão para o mesmo lado.'), zack('{serio}Para o sino da capela. {preocupado}Claro.')],
    memories: [
      [narra('Uma memória que não é sua: uma moça de jaleco, quarenta anos atrás, anota num caderno.'), narra('"Somos três. Ele ri do próprio medo. O outro nunca ri. Eu anoto, porque alguém precisa lembrar." Assinado: Nina.'), emy('{susto}Essa letra é {choro}da minha avó.')],
      [narra('O rapaz que ri segura um sino pequeno. "Selar cobra um preço", ele diz. "Se for o meu nome, que seja. Vocês me chamam de outra coisa."'), velho('{triste}...')],
      [narra('O terceiro, de costas. "E se não precisar pagar? E se a gente ficar com a força e não devolver nada?"'), narra('Nina fecha o caderno sem responder.')],
    ],
    restored: [narra('O sino da capela volta a ter voz. Nos leitos, três pessoas abrem os olhos ao mesmo tempo.'), velho('{sorriso}Lembrei de uma coisa. {triste}Eu gostava de chuva.')],
  },
  metro: {
    name: 'Túneis do Metrô', boss: 'condutor', wall: 'school-wall', floor: 'hall', props: ['rubble', 'barricade', 'fire-barrel'],
    enemies: ['sombra-carapaca', 'sombra-densa', 'sombra-espreitadora'],
    arrive: [narra('Os túneis. Um trem parado com as portas abertas e o relógio da estação contando para trás.'), zack('{medo}Tem gente nos vagões. Sentada. {preocupado}Esperando parada.'), emy('{medo}Não olha para o condutor.')],
    memories: [
      [narra('Os três descem estes mesmos trilhos com lampiões. O do meio conta piada para os outros não voltarem.'), eu('{serio}A gente anda igual.')],
      [narra('O terceiro volta sozinho de um túnel. Os olhos estão vermelhos. "Eu experimentei", ele diz. "Só um pouco. Não dói."')],
      [narra('Nina escreve: "Ele passou a ter fome de coisas que não se comem. Eu finjo que não vejo, porque é meu amigo."'), zack('{preocupado}...'), zack('{triste}Amigo a gente não entrega assim, {preocupado}né?')],
    ],
    restored: [narra('O sino da estação bate. O relógio para, pensa, e começa a andar para a frente.'), velho('{susto}O nome dela era Nina. {choro}Eu a amei. Como eu pude esquecer isso?')],
  },
  dam: {
    name: 'Represa Velha', boss: 'afogada', wall: 'wallpaper-blue', floor: 'hall', props: ['crate', 'rubble', 'barricade'],
    enemies: ['sombra-densa', 'sombra-espreitadora', 'sombra-carapaca'],
    arrive: [narra('A represa secou pela metade. No que sobrou da água, rostos dormem de olhos abertos.'), emy('{preocupado}Zack. Faz três noites que você não dorme.'), zack('{triste}Faz três noites que eu escuto ele. {medo}Ele fala baixo. {choro}Fala que consegue acordar o meu irmão.')],
    memories: [
      [narra('A última noite dos três. O terceiro pede: "Venham comigo. Ninguém precisa esquecer nada se a gente mandar nela."')],
      [narra('O rapaz que ria não ri. "Não se manda em quem come memória. Só se alimenta."'), narra('O terceiro leva a mão ao próprio rosto. Quando tira, não há rosto.')],
      [narra('O que ele arrancou de si cai no chão e se levanta, sem feições, com um dedo nos lábios.'), eu('{serio}O homem do telhado. {triste}Ele é o que sobrou de Nobilis.'), emy('{triste}Do homem que existia antes dele.')],
    ],
    restored: [narra('O sino submerso responde debaixo d\'água. Os rostos fecham os olhos, desta vez para dormir de verdade.'), zack('{triste}Ele disse que o meu irmão não vai acordar assim. {preocupado}Que só ele consegue.'), eu('{serio}E você acreditou?'), zack('{choro}Eu queria não ter acreditado.')],
  },
  drowned: {
    name: 'Bairro Afogado', boss: 'sineiro', wall: 'school-wall', floor: 'tile', props: ['rubble', 'barricade', 'fire-barrel'],
    enemies: ['sombra-carapaca', 'sombra-espreitadora', 'sombra-densa'],
    arrive: [narra('O bairro onde a fenda caiu primeiro. As casas estão de pé, mas ninguém lembra de quem eram. Você passa por uma porta azul e para.'), eu('{preocupado}Essa casa... eu devia saber de quem é.'), emy('{triste}É a da sua tia. Você passava as férias aqui.'), eu('{preocupado}Eu não lembro.')],
    memories: [
      [narra('Nina toca o sino sozinha. O selo fecha. O rapaz que ria esquece o próprio nome no meio de uma frase, e continua sorrindo para ela sem saber quem é.')],
      [narra('Do lado de fora do selo, um homem de máscara branca bate na pedra com as duas mãos, por dias.'), narra('Depois para de bater e começa a esperar.')],
      [narra('Última página: "Vai abrir de novo quando houver três outra vez. Que os três sejam melhores que nós. Que nenhum feche a porta para o outro."'), zack('{triste}Desculpa.'), eu('{preocupado}Pelo quê?')],
    ],
    restored: [narra('O quarto sino toca. Do outro lado da cidade, o arco de pedra responde. O Salão está inteiro outra vez.'), velho('{serio}Volte. Agora. {medo}Ele estava esperando vocês saírem da praça.')],
  },
};

// Cada região é um labirinto pequeno de três salas, com a memória em cada uma e o sino no fundo.
function regionMap(id, r) {
  const W = 30;
  const H = 14;
  const rows = Array.from({ length: H }, (_, y) => {
    if (y < 2 || y === H - 1) return '#'.repeat(W);
    return `#${Array.from({ length: W - 2 }, (_, i) => {
      const x = i + 1;
      if ((x === 10 && !(y >= 9 && y <= 11)) || (x === 20 && !(y >= 3 && y <= 5))) return '#';
      return '.';
    }).join('')}#`;
  });
  const [a, b, c] = r.props;
  return createMap({
    rows, floor: r.floor, wall: r.wall,
    objects: [
      { type: 'school-sign', x: 2, y: 10, w: 2, interact: `exit-${id}` },
      { type: 'crate', x: 6, y: 3, interact: `memory-${id}-0` },
      { type: 'crate', x: 15, y: 10, interact: `memory-${id}-1` },
      { type: 'crate', x: 25, y: 10, interact: `memory-${id}-2` },
      { type: 'tower-bell', x: 24, y: 2, w: 2, h: 2, interact: `bell-${id}` },
      ...[[a, 3, 2], [b, 8, 7], [c, 2, 6], [a, 12, 3], [b, 17, 7], [c, 13, 2], [a, 22, 8], [b, 28, 6], [c, 28, 2], [c, 18, 11]].map(([type, x, y]) => ({ type, x, y })),
      ...[[r.enemies[0], 7, 8], [r.enemies[1], 15, 5], [r.enemies[2], 24, 7]].map(([enemy, x, y], i) => ({
        type: 'distorted', id: `${id}-${i}`, enemy, monster: `${id}-${i}`, x, y, patrol: true, needs: 'nobilisBack',
      })),
    ],
  });
}

for (const [id, region] of Object.entries(REGIONS)) region.entry = { x: 4, y: 11, id };
export const REGION_MAPS = Object.fromEntries(Object.entries(REGIONS).map(([id, r]) => [id, regionMap(id, r)]));

export const BETRAYAL_CALL = [
  narra('A praça está escura. A barricada está aberta por dentro, sem uma tábua quebrada.'),
  narra('Dona Cida está caída ao lado do portão. A panela do Orlando, virada no chão.'),
  emy('{susto}Quem abriu isso?'),
  zack('{triste}Fui eu.'),
  zack('{triste}Ele prometeu o meu irmão. {choro}Prometeu que o Davi acorda. {preocupado}Só precisava de você.'),
  eu('{susto}Zack...'),
  zack('{raiva}Não faz essa cara. {choro}Você faria o mesmo pela sua mãe. {triste}Não faria?'),
  narra('O Ícor dele acende, errado, roxo. Atrás dele, um homem de máscara branca espera com as mãos para trás.'),
];
export const BETRAYAL_END = [
  narra('Zack cai de joelhos. Você baixa a mão. Não consegue bater no seu melhor amigo caído.'),
  zack('{triste}Desculpa. {choro}Desculpa, desculpa.'),
  narra('A pancada vem por trás. A última coisa que você ouve é a Emy gritando o seu nome, cada vez mais longe.'),
];

// O cativeiro: quadros ilustrados (scenes/StoryScene.js). `art` escolhe a ilustração.
export const CAPTIVITY = [
  { art: 'chains', text: 'Escuro. Ferro nos pulsos. O chão é de pedra preta e cheira a ferrugem.' },
  { art: 'mask', text: '"Seu núcleo é pequeno", diz Nobilis, sem levantar a voz. "A porta precisa de um maior. Vamos fazer um."' },
  { art: 'chains', text: 'Ele abre o núcleo e o refaz. Depois de novo. No terceiro dia você para de pedir para ele parar. No quinto, para de lembrar o rosto da sua mãe.' },
  { art: 'mask', text: '"Trouxe companhia." Duas cadeiras. Numa, a Dona Cida. Na outra, o Jonas. "Uma delas volta para a praça. Escolha. Se não escolher, nenhuma volta."' },
  { art: 'dark', text: 'Você escolhe. Ele sorri e solta nenhuma das duas. "Eu queria saber se você escolheria. Agora nós dois sabemos."' },
  { art: 'reflex', text: 'No escuro, alguém senta do seu lado: você, de cabelo branco. "Enquanto você esperar ser salvo, ele vai continuar. Levanta."' },
  { art: 'reflex', text: '"Eu não quero virar você." "Você já virou. A diferença é quem segura a corrente."' },
  { art: 'awaken', text: 'A corrente estala. O cabelo cai branco sobre os olhos. Você não sente raiva. Não sente quase nada. Você se levanta.' },
];

export const AWAKE_RETURN = [
  narra('Nove dias depois, você atravessa o portão da praça. Ninguém reconhece você de primeira.'),
  emy('{susto}...É você?'),
  eu('{triste}A Dona Cida e o Jonas {serio}não voltam.'),
  emy('{susto}O seu cabelo. {medo}O seu olho.'),
  eu('{serio}Quantos sobraram?'),
  emy('{choro}Você não vai nem me abraçar?'),
  narra('Ela abraça mesmo assim. Demora muito para você lembrar o que fazer com os braços.'),
  emy('{preocupado}O Zack fugiu atrás de você. Ele está no Salão.'),
  eu('{serio}Então eu vou ao Salão.'),
];

export const ZACK_RETURNS = [
  narra('Antes do último golpe, alguém se põe ao seu lado. Mancando, um olho inchado.'),
  zack('{serio}Eu não vim pedir desculpa. {raiva}Vim bater nele.'),
  eu('{serio}Fica atrás de mim.'),
  zack('{serio}Não. Do lado.'),
];
export const REFLEX_OFFER = [
  narra('A máscara cai. Mas a sombra que se levanta do chão tem o seu rosto.'),
  eu('{susto}Eu conheço você.'),
  narra('O Reflexo sorri. "Ele acabou. Agora sobra a força dele, e ela quer um dono. Somos dois. Só cabe um."'),
];
export const NOBILIS_TRUE = [
  nobilis('{raiva}Você acha que me quebrou? Você quebrou a parte que fingia ser educada.'),
  narra('O Salão inteiro respira junto com ele.'),
];

export const SAGA_INTERACTIONS = Object.fromEntries(Object.entries(REGIONS).flatMap(([id, r]) => [
  [`exit-${id}`, () => ({ lines: [narra('A saída. O caminho de volta para a praça.')], effect: 'leaveRegion' })],
  ...r.memories.map((lines, i) => [`memory-${id}-${i}`, () => ({ lines })]),
  [`bell-${id}`, (story) => (story.bells?.includes(id)
    ? { lines: [narra('O sino respira devagar. Este já está acordado.')] }
    : { lines: [narra('Um sino rachado, coberto de fios. Quando você chega perto, alguma coisa acorda debaixo dele.')], effect: 'bellBoss' })],
]));
