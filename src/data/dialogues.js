import { CHAPTER_INTERACTIONS, CHAPTER_TALKS } from './chapter.js';
import { FINALE_TALKS, MOM_ENDING } from './finale.js';
import { SHELTER_INTERACTIONS } from './shelter.js';
import { BETRAYAL_CALL, SAGA_INTERACTIONS } from './saga.js';
import { helenaStep, MOM_WAKE, AFTER_NOBILIS, CHAPTER4_TALKS, CITY_INTERACTIONS } from './chapter4.js';
const eu = (text) => ({ speaker: 'Você', text });
const mae = (text) => ({ speaker: 'Mãe', text });
const narra = (text) => ({ text });
const prof = (text) => ({ speaker: 'Professora', text });
const colega = (speaker, text) => ({ speaker, text });

export const INTRO = [
  narra('Você acorda com um barulho surdo na cabeça, como algo enorme se partindo ao longe. O despertador toca e o som some.'),
  narra('A luz da manhã atravessa a cortina.'),
  eu('Que sonho estranho... Já esqueci.'),
  eu('Mais cinco minutos... Não. Hoje tem aula cedo.'),
];

// Dica mostrada quando uma porta exige uma condição ainda não cumprida.
export const DOOR_HINTS = {
  isDressed: [eu('Ainda estou de pijama. Preciso me arrumar antes de sair do quarto.')],
  talkedToMom: [mae('Ei, já vai? Vem aqui me dar bom dia primeiro.')],
  hasAteBreakfast: [mae('De barriga vazia você não sai. O café está na mesa.')],
  dayTwo: [eu('Agora não. Primeiro a escola.')],
  reunited: [eu('Ainda é cedo para visitas. A escola me espera.')],
  plazaOpen: [eu('Antes da praça, eu quero ver a casa do Zack e a da Emy. Eles me esperam.')],
  ch4Open: [eu('Antes de ir longe, preciso saber o que a praça precisa.')],
  ch4Food: [eu('Primeiro a comida da praça. O Posto de Saúde fica para depois.')],
  awakened: [eu('O arco não responde. Os sinos precisam tocar, e eu preciso ser outro.')],
  nobilisBack: [eu('O chamado ainda não veio. Primeiro, Nobilis.')],
  ch4Med: [eu('A mata espera. O remédio da Dra. Helena vem antes.')],
};

// Cada interação recebe o estado narrativo e devolve as falas e o que muda.
const getDressed = (story, first) =>
  story.isDressed
    ? { lines: [eu('Uniforme no lugar. Dá para encarar o dia.')] }
    : { lines: first, set: { isDressed: true } };

// Um Eco da fenda: a visão só vem na primeira vez; depois a pedra se cala.
const echo = (n, lines) => (story) =>
  story.seen.includes(`eco-${n}`)
    ? { lines: [narra('A pedra já se calou. Só o frio dela continua.')] }
    : { lines, set: { seen: [...story.seen, `eco-${n}`] } };

export const INTERACTIONS = {
  ...CHAPTER_INTERACTIONS,
  ...CITY_INTERACTIONS,
  wardrobe: (story) =>
    getDressed(story, [
      narra('Você veste o uniforme da escola.'),
      eu('Pronto. Agora é descer para o café.'),
    ]),
  mirror: (story) => ({
    ...getDressed(story, [
      eu('Que cabelo é esse...'),
      narra('Você se penteia e veste o uniforme.'),
    ]),
    effect: 'portrait',
  }),
  bed: () => ({ lines: [eu('Se eu deitar de novo, não levanto mais.')] }),
  desk: () => ({ lines: [eu('O dever de ontem. Feito... quase todo.')] }),

  mom: (story) => {
    if (story.hasAteBreakfast) {
      return { lines: [mae('Vai com cuidado. E olha para os dois lados antes de atravessar.')] };
    }
    if (story.talkedToMom) {
      return { lines: [mae('O café vai esfriar. Senta ali na mesa.')] };
    }
    return {
      lines: [
        mae('Bom dia! Dormiu bem?'),
        eu('Mais ou menos. Sonhei com um barulho estranho, tipo vidro trincando.'),
        mae('Deve ter sido o caminhão do lixo. Come alguma coisa antes de ir.'),
      ],
      set: { talkedToMom: true },
    };
  },
  table: (story) => {
    if (story.hasAteBreakfast) return { lines: [eu('Já comi. Só sobraram as migalhas.')] };
    if (!story.talkedToMom) return { lines: [mae('Nem um bom dia antes de atacar o pão?')] };
    return {
      lines: [narra('Pão na chapa e café com leite.'), eu('Obrigado, mãe. Estou indo.')],
      set: { hasAteBreakfast: true },
    };
  },
  fridge: () => ({ lines: [narra('Um bilhete preso com ímã: "Comprar leite".')] }),
  stove: () => ({ lines: [eu('A frigideira ainda está quente.')] }),

  mailbox: () => ({ lines: [eu('Só conta de luz. Nada para mim, como sempre.')] }),
  bench: () => ({
    lines: [eu('O céu está sem uma nuvem em cima da escola.'), eu('Engraçado... não estou ouvindo nenhum passarinho.')],
  }),
  schoolSign: () => ({ lines: [narra('"Escola Municipal. Aulas a partir das sete e meia."')] }),

  lockers: () => ({ lines: [eu('O meu armário emperra. Deixo para depois.')] }),
  noticeBoard: () => ({ lines: [narra('"Feira de Ciências adiada." Alguém desenhou um disco voador no canto.')] }),
  trophies: () => ({ lines: [eu('Terceiro lugar no campeonato de queimada. Dias de glória.')] }),

  teacher: () => ({ lines: [prof('Bom dia. Pode ir para o seu lugar, já vamos começar.')] }),
  classmate: () => ({ lines: [colega('Colega', 'Você ouviu aquele estalo de madrugada? Minha janela chegou a tremer.')] }),
  otherDesk: () => ({ lines: [eu('Essa não é a minha. A minha é a do lado da janela.')] }),
  fallen: () => ({ lines: [eu('Está respirando. Só não acorda.')] }),
  // ---- os Campos da Fenda e a casa do velho ----
  wildSign: () => ({ lines: [narra('Uma placa torta: "CAMPOS DA FENDA. Perigo. Não passe da trilha."'), narra('Alguém riscou "Não passe" e escreveu: "Volte".')] }),
  wildSignDeep: () => ({ lines: [narra('A trilha segue para o oeste, em direção à fenda. O ar pesa mais a cada passo.'), eu('Quanto mais perto, mais forte o que mora aqui.')] }),
  elder: () => ({ lines: [narra('O velho ergue o olhar. Metade do rosto dele está coberta por veias roxas, e um dos olhos brilha.')], effect: 'elder' }),
  echo1: echo(1, [
    narra('Você encosta a mão na pedra. O mundo perde a cor.'),
    narra('Uma visão: o céu sem nuvem, e algo do outro lado empurrando, como uma mão contra o vidro.'),
    narra('Uma voz sem boca: "Disseram que não havia nada sólido lá em cima. Não havia. Havia um selo."'),
    eu('O que a professora falou na aula... estava errado.'),
  ]),
  echo2: echo(2, [
    narra('A pedra está fria. A visão vem de uma vez: cidades inteiras caindo, como a sua sala.'),
    narra('Poucos de pé. Em cada um deles, uma luz no peito, acendendo devagar.'),
    narra('"Quem acorda, brilha. Quem brilha, é ouvido."'),
    eu('Ela sabe quem somos. Sabe onde estamos.'),
  ]),
  echo3: echo(3, [
    narra('A última pedra queima de leve. A visão mostra uma figura de costas, diante da fenda.'),
    narra('O núcleo dela não é preto nem branco: roxo escuro, com luz branca e negra se enrolando por dentro.'),
    narra('"Ela espera quem consiga olhar de volta."'),
    eu('Três Ecos. É isso que o velho queria que eu visse.'),
  ]),
  elderShelf: () => ({ lines: [narra('Livros que não têm título. Em algumas lombadas, a tinta roxa ainda está úmida.')] }),
  elderBed: () => ({ lines: [narra('Uma cama de campanha, sem uso. Quem mora aqui não dorme há muito tempo.')] }),
  elderDesk: () => ({ lines: [narra('Desenhos de núcleos, do mais rachado ao mais claro. O último está riscado de ponta a ponta.')] }),

  // ---- rua, quarto e cozinha depois da fenda ----
  mailboxAfter: () => ({ lines: [narra('Uma carta escapou da caixa e ficou presa na grama. Não há vento algum.')] }),
  benchAfter: () => ({ lines: [eu('Uma mochila esquecida no banco. Dono nenhum por perto.')] }),
  signAfter: () => ({ lines: [narra('"Aulas a partir das sete e meia." Hoje ninguém volta para a sala.')] }),
  bedAfter: () => ({ lines: [eu('A cama ainda está desfeita. Parece que acordei faz uma vida.')] }),
  deskAfter: () => ({ lines: [eu('O dever de ontem. Estranho como já não importa.')] }),
  wardrobeAfter: () => ({ lines: [eu('Trocar de roupa para quê? Nada mais é normal.')] }),
  mirrorAfter: () => ({
    lines: [eu('Por um segundo, vi um brilho roxo no meu peito, no reflexo.'), eu('Foi impressão. Tem que ter sido.')],
    effect: 'portrait',
  }),
  tableAfter: () => ({ lines: [narra('O café com leite esfriou. Dois pratos, uma cadeira vazia.')] }),
  stoveAfter: () => ({ lines: [narra('A frigideira caiu e ainda fumega. A chama continua acesa.'), narra('Você desliga o fogo.')] }),

  momFallen: (story) => {
    if (!story.foundMom) {
      return {
        lines: [
          narra('Você se ajoelha e encosta o rosto perto do dela.'),
          narra('Um sopro fraco, mas constante.'),
          eu('Está viva. Só não acorda.'),
          emy('O pulso está firme. Igual ao de todos os outros.'),
          zack('Não deixa ela no chão frio. Vamos levar até o sofá da sala.'),
        ],
        set: { foundMom: true },
      };
    }
    return {
      lines: [
        eu('Zack, pega os pés. Emy, segura a cabeça.'),
        zack('Pronto. Um, dois, três.'),
        narra('Ela é mais leve do que você lembrava.'),
      ],
      set: { carriedMom: true },
      effect: 'carry',
    };
  },

  // ---- sala de estar ----
  livingWindow: (story) => {
    if (story.night) return { lines: [eu('A fenda pulsa devagar no meio do roxo, como um coração enorme.')] };
    if (story.riftOpened) return { lines: [eu('O céu inteiro escureceu. Nem os postes da rua se acenderam.')] };
    return { lines: [eu('A rua está calma. O dia promete.')] };
  },
  familyPhoto: (story) =>
    story.riftOpened
      ? { lines: [eu('Eu, minha mãe e meu pai na praia. Faz tanto tempo.'), eu('Ele viaja a trabalho. Será que está bem, onde quer que esteja?')] }
      : { lines: [eu('Eu, minha mãe e meu pai na praia. Faz tanto tempo.')] },
  sofa: (story) =>
    story.foundMom
      ? { lines: [eu('O sofá é macio. Ela vai ficar bem aqui.')] }
      : { lines: [eu('O sofá onde a mãe cochila depois do almoço.')] },
  sofaMom: (story) =>
    story.night
      ? { lines: [eu('Fica tranquila, mãe. Eu estou aqui.'), narra('Você ajeita a manta sobre os ombros dela.')] }
      : { lines: [narra('Ela respira devagar. Você segura a mão dela por um instante.')] },
  tv: (story) => {
    if (story.night) {
      return {
        lines: [
          narra('A tela chia. No meio do ruído, uma voz entrecortada:'),
          narra('"...em todas as cidades... fenômeno sem... mantenham-se em casa..."'),
          narra('Depois, só o chiado.'),
        ],
      };
    }
    return story.riftOpened
      ? { lines: [narra('A televisão está ligada, mas só mostra chuvisco.')] }
      : { lines: [narra('Desenho animado. A mãe deixa ligado de manhã para fazer companhia.')] };
  },
  bookshelf: (story) =>
    story.riftOpened
      ? { lines: [eu('Um atlas na prateleira. Nenhum mapa mostra uma fenda no céu.')] }
      : { lines: [eu('Livros da escola e uns romances da mãe. Nunca li nenhum.')] },
  lamp: (story) =>
    story.night
      ? { lines: [narra('A única luz quente da casa. Sem ela, só ficaria o brilho roxo da janela.')] }
      : { lines: [eu('O abajur da sala. A mãe só liga quando escurece.')] },

  zackNight: (story) =>
    story.talkedZack
      ? { lines: [zack('Tenta dormir. Eu fico de guarda.')] }
      : {
          lines: [
            zack('Meu irmão mais novo ficou em casa hoje. Sozinho. Eu não paro de pensar nisso.'),
            eu('Amanhã cedo a gente passa lá.'),
            zack('Promete?'),
            eu('Prometo.'),
            zack('...Valeu. Eu não sou muito bom em dizer isso.'),
          ],
          set: { talkedZack: true },
        },
  emyNight: (story) =>
    story.talkedEmy
      ? { lines: [emy('Não consegui dormir. Esse silêncio é pior que o barulho.')] }
      : {
          lines: [
            emy('Minha avó mora no fim da rua da escola. E se ela estiver caída no chão, como os outros?'),
            eu('Depois do seu irmão, a gente vai até lá também, Zack.'),
            emy('Obrigada. De verdade.'),
            emy('E essa coisa em você... não parece só ruim. Parece sua.'),
          ],
          set: { talkedEmy: true },
        },
  bags: (story) =>
    story.talkedZack && story.talkedEmy
      ? { lines: VIGIL, effect: 'vigil' }
      : { lines: [eu('Antes de deitar, quero conversar com os dois.')] },

  windowDesk: () => ({
    lines: [eu('Meu lugar. Do lado da janela.')],
    set: { isSeated: true },
    effect: 'sit',
  }),
};

// A aula, antes de o olhar escapar para a janela.
export const LESSON = [
  prof('Abram o caderno. Hoje vamos continuar de onde paramos: a atmosfera.'),
  prof('O azul que vocês veem lá em cima é a luz do sol se espalhando no ar.'),
  prof('Parece um teto, mas não é. Não existe nada sólido ali. Nada que possa quebrar.'),
  eu('...'),
];

export const AT_THE_WINDOW = [
  eu('A voz da professora vai ficando longe.'),
  eu('O céu está tão azul hoje.'),
];

export const AFTER_THE_CRACK = [
  eu('...O que é aquilo?'),
  eu('É o mesmo barulho do sonho. O sonho que eu esqueci quando o despertador tocou.'),
  narra('Um calor estranho pulsa no meio do peito. Some. Volta.'),
];

// ---------- Depois da fenda ----------
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });

export const REGROUP = [
  narra('Um zumbido grave. Quando você abre os olhos, a luz lá fora está roxa.'),
  zack('Ei! Você também ficou de pé? Todo mundo apagou de uma vez.'),
  emy('Estão respirando. Chamei, sacudi... ninguém acorda.'),
  eu('Aquela coisa no céu... está soltando isso. Esse brilho no ar.'),
  zack('Não vou ficar aqui para descobrir o que ele faz. A gente sai agora.'),
  emy('Pela porta da frente. Buscamos ajuda lá fora e voltamos por eles.'),
  eu('Certo. Fiquem perto de mim.'),
];

export const FIRST_AMBUSH = [
  emy('Para! Tem alguma coisa saindo da sombra!'),
  zack('Não encosta. Passa por fora e continua andando!'),
  narra('O calor no peito sobe de novo, mais forte. Parece reagir àquilo.'),
  eu('Por que eu sinto isso aqui dentro? Ele está olhando para mim.'),
];

export const CORNERED = [
  zack('Não... não, não. Ele está bem na frente da porta.'),
  emy('Atrás da gente está cheio deles. Não tem por onde voltar!'),
  eu('Meu peito está queimando. É o mesmo roxo do céu... aqui dentro.'),
  zack('Você está tremendo. Está passando mal?'),
  eu('Não sei o que isso é. Não sei nem se consigo controlar.'),
  emy('Respira. Devagar. Não tenta empurrar, só deixa subir.'),
  eu('Se eu errar, nós três...'),
  eu('Então não posso errar. Vou segurar isso por um instante.'),
];

export const AWAKENED = [
  narra('A onda sai de você num só fôlego. O monstro desmancha como fumaça.'),
  narra('Os joelhos cedem. O peito arde, e depois fica estranhamente frio.'),
  emy('O que... foi isso que saiu de você? Você está pálido!'),
  eu('Não sei. Eu mal consegui respirar. Foi como abrir uma porta que nunca soube que existia.'),
  eu('Alguma coisa ficou aqui dentro. Pequena, escura e quieta. E rachada.'),
  eu('Uma palavra me veio à cabeça sem eu pedir: núcleo.'),
  zack('Depois a gente entende. A porta está livre. Anda, eu seguro você!'),
];

export const FINALE = [
  emy('A rua inteira... ninguém. Nem um carro andando.'),
  zack('E a fenda continua aberta. Em cima da cidade toda.'),
  eu('Minhas mãos ainda estão tremendo. Isso não foi normal.'),
  emy('Nada disso é. Mas você fez aquilo e continua em pé. Isso conta.'),
  eu('Minha mãe está em casa. É para lá que a gente vai.'),
];

// ---------- A volta para casa ----------
export const STREET_LOOK = [
  zack('Cadê todo mundo? Nem uma buzina. Nem um cachorro.'),
  emy('Olha ali. Aquele senhor, caído no meio da calçada.'),
  eu('Respirando. Igual aos da escola.'),
  zack('Então não foi só a escola. É a cidade inteira?'),
];

export const STREET_SENTINEL = [
  zack('Mais um! Fica atrás de mim!'),
  eu('Ele não se mexe. Só fica olhando... para o meu peito.'),
  emy('Eles sentem o Ícor que você carrega. Vamos passar longe.'),
];

export const STREET_CROSS = [
  eu('Mais cedo, minha mãe pediu para eu olhar os dois lados antes de atravessar.'),
  emy('Hoje não vem carro nenhum.'),
  zack('Esse é justamente o problema.'),
];

export const GUARDIAN_CORNERED = [
  zack('Aquele ali está parado na porta da sua casa.'),
  eu('A minha mãe está lá dentro. Sozinha.'),
  emy('Consegue de novo? Como na escola?'),
  eu('Na escola eu quase desmaiei. Não sei se tenho o bastante.'),
  zack('Então a gente distrai ele. Você só precisa de um segundo.'),
  eu('Tá. Vou tentar. E dessa vez vou escutar o que o peito está dizendo.'),
];

export const AFTER_GUARDIAN = [
  zack('Ele nem fez barulho ao sumir.'),
  narra('Dessa vez o calor não machuca tanto. Mas as mãos pesam, como se tivessem carregado algo por horas.'),
  emy('Você respira como quem correu um quilômetro. Descansa um pouco.'),
  eu('Não dá. Mas entendi uma coisa: isso cobra de mim. Não é de graça.'),
  eu('Agora, a minha mãe.'),
];

export const HOME_ARRIVE = [
  narra('A cozinha está como você deixou. O café esfriou na mesa.'),
  eu('Mãe?'),
  narra('Ela está no chão, ao lado do fogão. A frigideira ainda fumega.'),
  eu('Mãe! Acorda, mãe!'),
];

export const SETTLE = [
  narra('Vocês deitam a sua mãe no sofá. Emy a cobre com a manta xadrez.'),
  emy('Pronto. Parece que só está dormindo.'),
  eu('Ela sempre dorme assim, de braços cruzados.'),
  zack('Está escurecendo. Lá fora, com aquelas coisas, nem pensar.'),
  emy('Então a gente passa a noite aqui.'),
  eu('Fiquem. Tem comida na cozinha e... eu não queria ficar sozinho.'),
];

export const NIGHT_START = [
  narra('Anoiteceu. A luz da sala vem do abajur e do brilho roxo na janela.'),
  narra('Zack e Emy arrumaram colchas no chão, perto do sofá.'),
];

export const VIGIL = [
  narra('Vocês se sentam no chão, ao lado do sofá. Emy divide o resto do pão. Zack tira três copos do armário.'),
  zack('Um brinde ao pior primeiro dia de aula da história.'),
  emy('E ao último dia de aula comum, espero que não.'),
  zack('Ei, isso devia ser engraçado.'),
  emy('E foi. Um pouquinho.'),
  emy('Como é aí dentro? Essa coisa que saiu de você.'),
  eu('Quente. E calada. Como um carvão que não apagou.'),
  zack('Núcleo... foi assim que você chamou na escola?'),
  eu('Eu não sei como sei o nome. Ele simplesmente apareceu na minha cabeça, como se alguém tivesse sussurrado.'),
  emy('Isso me assusta mais do que os monstros.'),
  eu('A mim também.'),
  zack('Amanhã cedo: meu irmão, depois a avó da Emy.'),
  emy('E descobrir o que é aquela fenda.'),
  eu('E o que ela quer de mim.'),
  narra('Um a um, os dois adormecem. A sala fica em silêncio.'),
];

export const MEDITATION = [
  narra('Você fecha os olhos. O peito pulsa devagar, no ritmo da respiração da sua mãe.'),
  narra('O Ícor solto, bruto, vai assentando camada por camada, até virar algo mais denso.'),
  narra('A cada respiração, o núcleo fica mais firme. A fenda lá fora para de pulsar por um instante.'),
  eu('...Como se ela tivesse percebido.'),
];

export const DAWN = [
  narra('A luz cinzenta da manhã entra pela janela. Ninguém acordou além de vocês três.'),
  emy('Sua mãe...'),
  eu('Ainda dorme. Mas está viva. Por enquanto, isso basta.'),
  narra('Você segura a mão dela por mais um instante. Está morna.'),
  zack('Então vamos. Meu irmão não vai esperar.'),
];

// A despedida de manhã: o segundo dia começa sozinho.
export const DAY_TWO = [
  zack('Eu vou atrás do meu irmão. Emy, você fica com a sua avó?'),
  emy('Fico. E você, cuida da sua mãe. Se ela acordar, a gente se fala.'),
  zack('Uma vizinha disse que viu luz numa casa dos Campos da Fenda, a oeste da rua. Alguém vivo, perto daquela coisa.'),
  eu('Alguém que sabe o que isso é.'),
  emy('Se for para lá, tome cuidado. Tudo que mora lá fora agora tem fome.'),
  narra('Os dois saem. A casa fica quieta. Só o peito pulsa, esperando.'),
];

// ---- o velho: ensina aos poucos, conforme o núcleo sobe ----
const velho = (text) => ({ speaker: '???', text });

export const ELDER_FIRST = [
  velho('Eu senti você chegar antes de ouvir seus passos. Algo em você acordou há pouco.'),
  eu('Na escola eu soltei uma onda roxa. Eu nem sei o que foi aquilo. Quase caí duro depois.'),
  velho('Caiu porque o núcleo vazava. Poder sem forma cobra de quem o usa. Lembre disso toda vez que ele subir.'),
  velho('Ícor. É assim que a fenda chama a energia que vem das sombras. Ela mora num órgão no peito de quem acorda: o núcleo.'),
  velho('O seu é novo, e está quebrado. Por isso a onda saiu bruta, sem forma. Ele vaza.'),
  eu('O senhor sabe o que ele é?'),
  velho('Eu não sei nada. A fenda sabe. Ela fala comigo de madrugada, em pedaços. Memórias que não são minhas.'),
  velho('Foi ela que me mostrou o que é um núcleo e como ele se refina. Mas só me dá o que quer dar.'),
  eu('E o que ela quer?'),
  velho('Que você escute. Há três Ecos espalhados pelos Campos: pedras onde ela deixou o que lembra.'),
  velho('Ouça os três e volte. Não vou cobrar Ícor nem caça. Os primeiros passos são de graça: a fenda não quer você cansado, quer atento.'),
  velho('As sombras que andavam por aí recuaram. Estão quietas, esperando. Não as procure. Ainda não.'),
  eu('Qual é o seu nome?'),
  velho('Nome é uma coisa que a fenda levou primeiro. Me chame como quiser. Ou não chame.'),
];

export const elderWaitEcho = (found) => [
  velho(`Você ouviu ${found} de 3 Ecos. A fenda ainda não terminou de falar.`),
  velho('Procure as pedras escuras. Uma ao sul, na mata. Outra ao norte, perto da trilha. A terceira, ao sudoeste.'),
];

export const elderWaitEnergy = (core, need) => [
  velho(`Ainda não. Você carrega ${core.rawEnergy} de ${need} de Ícor.`),
  velho('Daqui em diante o refino cobra o que as sombras carregam. As fracas ficam perto da cidade; as densas, na mata. E tem gente pior que sombra.'),
  velho('Elas cansam mais quem mais se aproxima da fenda. Vá com calma, e volte inteiro.'),
];

// O refino é uma missão constante: antes da energia e do item, o velho cobra tarefas.
export const elderWaitQuest = (labels) => [
  velho('Ainda não. O refino não é só força, é caminho. Falta cumprir: ' + labels + '.'),
  velho('Caçar sombras ensina o corpo a segurar o que o núcleo guarda. Os recados da praça ensinam a lembrar por quem se segura.'),
];

export const elderWaitItem = (names, hint) => [
  velho(`O Ícor já basta. Mas o ritual pede mais: ${names}.`),
  velho(hint),
];

export const ITEM_HINTS = {
  'selo-cinza': 'O Selo Cinza fica com uma sombra ancestral que não sai do lugar. Longe da trilha, a sudoeste. Ela não deixa ninguém fugir.',
  'cristal-ciano': 'O Cristal Ciano apareceu há pouco, em cima de algo que toca sino. Procure no telhado da escola, de dia, e leve os dois amigos.',
  'essencia-branca': 'A Essência Branca não se encontra. É entregue. E só por quem já viu o que você vai ver.',
  'coracao-supremo': 'Isso ninguém vivo conseguiu. Não fale disso comigo ainda.',
};

// O velho vê o Cristal Ciano que veio do telhado da escola.
export const ELDER_CRYSTAL = [
  velho('Você trouxe uma luz ciana. A fenda me mostra essa cor em sonho há anos, e nunca soube de onde ela vinha.'),
  eu('Achei num telhado, sem ninguém. Nem precisei pedir.'),
  velho('Então escute a pior parte. Nada que a fenda deixa por aí é de graça. Isso é um empréstimo.'),
  eu('De quem?'),
  velho('Não sei. Nunca vi esse rosto. Só sei que quem empresta assim cobra de um jeito que a gente não escolhe.'),
  velho('Mas o cristal é verdadeiro. Com ele e com Ícor bastante, o Neutro vira Energizado. Só não use por pressa.'),
];

export const ELDER_READY = [
  velho('Está pronto. Dessa vez não é o Ícor que pesa. É o que mora do outro lado dela.'),
  velho('Toda pessoa carrega uma sombra dentro de si. Ela cresce junto com o núcleo. Para refiná-lo, você vai ter que vencê-la.'),
  eu('Vencer... uma parte de mim?'),
  velho('Não. Atravessar. Feche os olhos e canalize.'),
];

// Depois da canalização do ritual: a sombra de dentro toma forma antes da luta.
export const RITUAL_SHADOW = [
  narra('O escuro por trás das pálpebras se abre. Alguém está de pé ali, com o seu rosto e os seus olhos cansados.'),
  eu('É... eu?'),
  narra('A Sombra Interior inclina a cabeça. Ela conhece cada medo que você escondeu.'),
  narra('Não é um monstro da fenda. É a parte sua que ainda não aceitou o que você virou.'),
];

export const ELDER_LOST = [
  velho('Acordou. Boa. Isso quer dizer que ela te deixou sair.'),
  velho('A sombra ainda é mais forte do que você. Nada se perdeu. Descanse, e tente de novo quando quiser.'),
];

export const ELDER_LESSONS = {
  corrompido: [
    velho('Agora ele é corrompido: tudo preto, sem rachaduras. Parece pior, mas não vaza mais.'),
    velho('Corrupção não é fraqueza. É Ícor que ainda não sabe para onde ir. Nesta classe você aprende a dar um destino a ela.'),
    velho('São três lições. Respirar. Escolher o que você é. E controlar. Volte quando quiser começar, sem pressa e sem caça.'),
  ],
  neutro: [
    velho('Cinza. O meio do caminho. Nem escuridão, nem luz. Você já escolheu o que é, e agora a escolha te obedece.'),
    velho('Segunda lição: o que você sente muda o que o núcleo vira. Fúria o escurece. Calma o clareia.'),
  ],
  energizado: [
    velho('Ciano, com raios negros. Você ficou rápido. Cuidado: rápido demais atrai quem caça.'),
    velho('Terceira lição: a fenda fala mais alto para quem é rápido. Quanto mais Ícor, mais ela sussurra. Aprenda a não responder.'),
  ],
  puro: [
    velho('Branco. Há décadas não via um. O cabelo e os olhos mudam quando o núcleo fica assim. Não se assuste.'),
    velho('Quarta lição: o que é puro também pode ser quebrado. Só que dói mais.'),
  ],
  supremo: [
    velho('Eu não tenho mais nada a ensinar. Você agora sabe mais do que eu.'),
  ],
};

// Depois do refino que fecha o Núcleo Corrompido: ele manda o herói para casa.
export const ELDER_SEND_HOME = [
  velho('Espere. Antes de ir.'),
  velho('A fenda acabou de pulsar, e não foi para mim. Foi para a cidade. Algo lá embaixo acordou ou foi acordado.'),
  velho('Você deixou gente que importa para trás. Eles esperam desde a noite em que partiu. Já faz dias, rapaz. A fenda tira a conta do tempo de quem vem aqui.'),
  eu('Dias? Eu fiquei dias aqui?'),
  velho('Três. Vá para casa. O resto do seu caminho começa pelas pessoas, não pelas pedras.'),
  velho('E leve isso na cabeça: a fenda escolheu falar com você. Não responda a ela sozinho.'),
];

export const elderGoHome = [
  velho('Vá para casa. A cidade está chamando.'),
  velho('Quando voltar aqui, traga o que você viu. Eu vou saber.'),
];

// ---- as três lições do Núcleo Corrompido ----
export const LESSON_BREATH = [
  velho('Primeira lição: respirar. O núcleo bate no ritmo de quem o carrega. Quando você se acalma, ele obedece.'),
  velho('Não é uma onda para jogar fora. É uma maré que você deixa subir e descer. Feche os olhos.'),
  eu('Estou tentando. Toda vez que penso no céu rachado, o peito dispara.'),
  velho('Então não pense no céu. Pense em algo pequeno que você quer proteger.'),
  eu('...A cozinha de casa. O café esfriando na mesa.'),
  eu('Estou ouvindo meu peito. Está... mais devagar.'),
  velho('Bom. Agora segure. Sem forçar.'),
];
export const LESSON_BREATH_DONE = [
  velho('Viu? Nenhum estouro. Nenhuma dor. É assim que se segura uma coisa quente sem se queimar.'),
  velho('Na próxima, você escolhe o que essa coisa quente vai ser.'),
];

export const LESSON_CHOICE = [
  velho('Segunda lição. A metade do Corrompido é onde o núcleo pergunta o que você é.'),
  velho('Ele pode ser muitas coisas. Sombras, luz, chamas, gelo, relâmpago, vento. Cada uma responde melhor a um tipo de gente.'),
  velho('Eu não vou escolher por você. A fenda também não. Se alguém escolher por você, o núcleo sente e se fecha.'),
  eu('Eu só queria ter força para proteger quem eu amo. Isso conta como escolha?'),
  velho('É a única que conta. O resto é nome.'),
  eu('E se eu errar?'),
  velho('Não existe errar. Existe levar o que escolheu até o fim.'),
];
export const lessonChosen = (name) => [
  narra(`O núcleo aquece e se acomoda, como se tivesse achado o lugar dele. Afinidade: ${name}.`),
  velho('Pronto. Agora ele tem um nome, e você também tem uma direção.'),
  velho('Na batalha, o poder gasta foco. Respirar (Defender) devolve o fôlego. Quanto mais refinado o núcleo, mais foco ele aguenta, e melhor você controla.'),
];

export const LESSON_CONTROL = [
  velho('Terceira lição: controlar. Chamei do vazio uma sombra amarrada. Ela não vai te matar, mas também não vai ser gentil.'),
  velho('Use o poder da afinidade duas vezes. Uma para sentir. A outra para aprender. Quando o foco acabar, respire.'),
  eu('Entendi. Mas minhas mãos ainda tremem.'),
  velho('Vão tremer por um tempo. Tremer é só o corpo lembrando que aquilo é de verdade.'),
];
export const LESSON_CONTROL_DONE = [
  velho('Isso. Você já não luta contra o núcleo. Luta com ele.'),
  velho('Falta só o ritual. O último do Corrompido. Quando estiver pronto, fale comigo.'),
];
export const LESSON_CONTROL_LOST = [
  velho('Calma. A sombra amarrada se desfez. Ninguém se perdeu. Respire entre um poder e outro, e tente de novo.'),
];

export const elderIdle = (name) => [
  velho(`Seu núcleo é ${name}. Fique perto do que ainda te lembra de quem você é.`),
];
export const CORE_UP = (name) => [narra(`Seu núcleo agora é ${name}.`)];
export const PURE_CHANGE = [
  narra('O cabelo se solta e embranquece, como se a luz tivesse atravessado cada fio.'),
  narra('Quando você abre os olhos, eles queimam num vermelho que não é seu.'),
];

// O que a vitória sobre uma sombra rende.
export function victoryLines(enemy, reward) {
  const lines = [narra(`${enemy.name} se desfaz em fumaça roxa.`)];
  const share = reward.energy === reward.roll ? '' : ` (o núcleo aproveita ${reward.energy} das ${reward.roll})`;
  lines.push(narra(`+${reward.energy} de Ícor${share}.`));
  return lines;
}

export const LOST_BATTLE = [
  narra('Tudo escurece. Você acorda deitado na grama, na entrada dos Campos, com o peito em brasa.'),
  eu('Perdi um pouco do que tinha... Preciso ser mais esperto.'),
  eu('Toda sombra que eu derrubo me deixa mais forte, mas só se eu voltar inteiro.'),
];

export const DROP_LINES = (name) => [narra(`Algo cai das cinzas: ${name}.`)];

// O que o espelho mostra, ao lado da imagem.
export const PORTRAIT_TEXT = {
  normal: ['Cabelo preto.', 'Olhos castanhos.', 'Pele clara.', 'E um sorriso', 'de quem ainda', 'não sabe o que', 'vem por aí.'],
  pure: ['Cabelo branco.', 'Olhos vermelhos.', 'Pele clara.', 'O sorriso fica,', 'mas quem sorri', 'já é outro.'],
};

// Falas que os acontecimentos do mapa chamam pelo nome.
export const TALKS = {
  FIRST_AMBUSH, CORNERED, AWAKENED, FINALE, STREET_LOOK, STREET_SENTINEL, STREET_CROSS,
  GUARDIAN_CORNERED, AFTER_GUARDIAN, HOME_ARRIVE, NIGHT_START, ...CHAPTER_TALKS, ...CHAPTER4_TALKS, ...FINALE_TALKS, MOM_ENDING: (story) => MOM_ENDING[story.ending] ?? [],
};

// O limbo, no 15º golpe: o coração bate na cabeça e o protagonista cai diante do próprio reflexo.
// O reflexo não é um vilão: é ele mesmo, e só avisa.
export const LIMBO_BEAT = 'Tum... tum... tum...';
export const LIMBO_LINES = [
  { text: 'O peito martela. O som sobe até a cabeça e o chão some debaixo dos joelhos.' },
  { text: 'Não há chão, nem ar. Só cristais escuros, de todos os lados, e uma luz que não vem de lugar nenhum.' },
  { text: 'No meio de tudo, um cristal enorme. Dentro dele, alguém olha de volta.' },
  { speaker: 'Reflexo', text: 'Cabelo branco. Olhos vermelhos. Cicatrizes que você ainda não ganhou.' },
  { speaker: 'Você', text: 'Esse... sou eu?' },
  { speaker: 'Reflexo', text: 'Um você que seguiu em frente. Mais forte, e bem mais cansado.' },
  { speaker: 'Reflexo', text: 'Quinze golpes. O Ícor já responde, e é isso que me preocupa.' },
  { speaker: 'Reflexo', text: 'Toma cuidado. Quanto mais você puxa, mais ela puxa de volta.' },
  { speaker: 'Você', text: 'Cuidado com o quê?' },
  { speaker: 'Reflexo', text: 'Com o que você vai precisar ser para continuar de pé. Volta. Eles precisam de você inteiro.' },
];
export const LIMBO_BACK = 'O ar volta de uma vez. O coração aos poucos desacelera.';

// A Dra. Helena conduz o capítulo 4: o pedido e as entregas são conversa direta com ela.
{
  const before = INTERACTIONS.helenaTalk;
  INTERACTIONS.helenaTalk = (story) => helenaStep(story) ?? before(story);
}

Object.assign(INTERACTIONS, SHELTER_INTERACTIONS, SAGA_INTERACTIONS);
TALKS.BETRAYAL_CALL = BETRAYAL_CALL;

// A mãe: acorda por um instante depois de Nobilis, e no final bom está de pé na sala.
{
  const sofaBefore = INTERACTIONS.sofaMom;
  INTERACTIONS.sofaMom = (story) => {
    if (story.ending === 'abrir') return { lines: MOM_ENDING.abrir };
    if (story.ch4Done && !story.momWoke) return { lines: MOM_WAKE, set: { momWoke: true } };
    return sofaBefore(story);
  };
  INTERACTIONS.momEnding = (story) => ({ lines: MOM_ENDING[story.ending] ?? MOM_ENDING.selar });
}

// Depois de Nobilis, a praça só fala dele.
for (const id of Object.keys(AFTER_NOBILIS)) {
  const before = INTERACTIONS[`${id}Talk`];
  INTERACTIONS[`${id}Talk`] = (story) => (story.ch4Done ? { lines: AFTER_NOBILIS[id] } : before(story));
}
