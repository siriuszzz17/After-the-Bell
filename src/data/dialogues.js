import { SPOT_INTERACTIONS } from './spellSpots.js';
import { CHAPTER_INTERACTIONS, CHAPTER_TALKS } from './chapter.js';
import { FINALE_TALKS, MOM_ENDING } from './finale.js';
import { SHELTER_INTERACTIONS } from './shelter.js';
import { STONE_INTERACTIONS, STONE_RISEN } from './stone.js';
import { BADALO_ASK, BETRAYAL_CALL, SAGA_INTERACTIONS, TOMAS_MAP_ASK } from './saga.js';
import { DUNGEON_INTERACTIONS, DUNGEON_TALKS } from './dungeons.js';
import { NORTH_INTERACTIONS } from './north.js';
import { MISSION_INTERACTIONS } from './missions.js';
import { helenaStep, MOM_WAKE, AFTER_NOBILIS, CHAPTER4_TALKS, CITY_INTERACTIONS } from './chapter4.js';
const eu = (text) => ({ speaker: 'Você', text });
const mae = (text) => ({ speaker: 'Mãe', text });
const narra = (text) => ({ text });
const prof = (text) => ({ speaker: 'Professora', text });
const colega = (speaker, text) => ({ speaker, text });

export const INTRO = [
  narra('Você acorda com um barulho surdo na cabeça, como algo enorme se partindo ao longe. O despertador toca e o som some.'),
  narra('A luz da manhã atravessa a cortina.'),
  eu('{preocupado}Que sonho estranho... {neutro}Já esqueci.'),
  eu('{dor}Mais cinco minutos... {serio}Não. Hoje tem aula cedo.'),
];

// Dica mostrada quando uma porta exige uma condição ainda não cumprida.
export const DOOR_HINTS = {
  isDressed: [eu('{neutro}Ainda estou de pijama. Preciso me arrumar antes de sair do quarto.')],
  talkedToMom: [mae('{sorriso}Ei, já vai? Vem aqui me dar bom dia primeiro.')],
  hasAteBreakfast: [mae('{preocupado}De barriga vazia você não sai. {sorriso}O café está na mesa.')],
  dayTwo: [eu('{serio}Agora não. Primeiro a escola.')],
  heardOfElder: [eu('{preocupado}Sair para onde? Primeiro preciso saber quem pode ajudar.')],
  reunited: [eu('{neutro}Ainda é cedo para visitas. A escola me espera.')],
  plazaOpen: [eu('{preocupado}Antes da praça, eu quero ver a casa do Zack e a da Emy. {sorriso}Eles me esperam.')],
  ch4Open: [eu('{serio}Antes de ir longe, preciso saber o que a praça precisa.')],
  ch4Food: [eu('{serio}Primeiro a comida da praça. O Posto de Saúde fica para depois.')],
  awakened: [eu('{preocupado}O arco não responde. {serio}Os sinos precisam tocar, e eu preciso ser outro.')],
  nobilisBack: [eu('{serio}O chamado ainda não veio. Primeiro, Nobilis.')],
  ch4Med: [eu('{preocupado}A mata espera. O remédio da Dra. Helena vem antes.')],
};

// Cada interação recebe o estado narrativo e devolve as falas e o que muda.
const getDressed = (story, first) =>
  story.isDressed
    ? { lines: [eu('{sorriso}Uniforme no lugar. Dá para encarar o dia.')] }
    : { lines: first, set: { isDressed: true } };

// Um Eco da fenda: a visão só vem na primeira vez; depois a pedra se cala.
const echo = (n, lines) => (story) =>
  story.seen.includes(`eco-${n}`)
    ? { lines: [narra('A pedra já se calou. Só o frio dela continua.')] }
    : { lines, set: { seen: [...story.seen, `eco-${n}`] } };

export const INTERACTIONS = {
  ...SPOT_INTERACTIONS,
  ...CHAPTER_INTERACTIONS,
  ...CITY_INTERACTIONS,
  wardrobe: (story) =>
    getDressed(story, [
      narra('Você veste o uniforme da escola.'),
      eu('{sorriso}Pronto. Agora é descer para o café.'),
    ]),
  mirror: (story) => ({
    ...getDressed(story, [
      eu('{preocupado}Que cabelo é esse...'),
      narra('Você se penteia e veste o uniforme.'),
    ]),
    effect: 'portrait',
  }),
  bed: () => ({ lines: [eu('{dor}Se eu deitar de novo, {sorriso}não levanto mais.')] }),
  desk: () => ({ lines: [eu('{neutro}O dever de ontem. {preocupado}Feito... quase todo.')] }),

  mom: (story) => {
    if (story.hasAteBreakfast) {
      return { lines: [mae('{sorriso}Vai com cuidado. {preocupado}E olha para os dois lados antes de atravessar.')] };
    }
    if (story.talkedToMom) {
      return { lines: [mae('{neutro}O café vai esfriar. {sorriso}Senta ali na mesa.')] };
    }
    return {
      lines: [
        mae('{feliz}Bom dia! {sorriso}Dormiu bem?'),
        eu('{neutro}Mais ou menos. {preocupado}Sonhei com um barulho estranho, {medo}tipo vidro trincando.'),
        mae('{sorriso}Deve ter sido o caminhão do lixo. {neutro}Come alguma coisa antes de ir.'),
      ],
      set: { talkedToMom: true },
    };
  },
  table: (story) => {
    if (story.hasAteBreakfast) return { lines: [eu('{neutro}Já comi. Só sobraram as migalhas.')] };
    if (!story.talkedToMom) return { lines: [mae('{preocupado}Nem um bom dia antes de atacar o pão?')] };
    return {
      lines: [narra('Pão na chapa e café com leite.'), eu('{sorriso}Obrigado, mãe. Estou indo.')],
      set: { hasAteBreakfast: true },
    };
  },
  fridge: () => ({ lines: [narra('Um bilhete preso com ímã: "Comprar leite".')] }),
  stove: () => ({ lines: [eu('{neutro}A frigideira ainda está quente.')] }),

  mailbox: () => ({ lines: [eu('{neutro}Só conta de luz. {triste}Nada para mim, como sempre.')] }),
  bench: () => ({
    lines: [eu('{neutro}O céu está sem uma nuvem em cima da escola.'), eu('{preocupado}Engraçado... {medo}não estou ouvindo nenhum passarinho.')],
  }),
  schoolSign: () => ({ lines: [narra('"Escola Municipal. Aulas a partir das sete e meia."')] }),

  lockers: () => ({ lines: [eu('{neutro}O meu armário emperra. Deixo para depois.')] }),
  noticeBoard: () => ({ lines: [narra('"Feira de Ciências adiada." Alguém desenhou um disco voador no canto.')] }),
  trophies: () => ({ lines: [eu('{neutro}Terceiro lugar no campeonato de queimada. {sorriso}Dias de glória.')] }),

  teacher: () => ({ lines: [prof('{sorriso}Bom dia. {neutro}Pode ir para o seu lugar, já vamos começar.')] }),
  classmate: () => ({ lines: [colega('Colega', '{preocupado}Você ouviu aquele estalo de madrugada? {medo}Minha janela chegou a tremer.')] }),
  otherDesk: () => ({ lines: [eu('{neutro}Essa não é a minha. A minha é a do lado da janela.')] }),
  fallen: () => ({ lines: [eu('{preocupado}Está respirando. {triste}Só não acorda.')] }),
  // ---- os Campos da Fenda e a casa do velho ----
  wildSign: () => ({ lines: [narra('Uma placa torta: "CAMPOS DA FENDA. Perigo. Não passe da trilha."'), narra('Alguém riscou "Não passe" e escreveu: "Volte".')] }),
  wildSignDeep: () => ({ lines: [narra('A trilha segue para o oeste, em direção à fenda. O ar pesa mais a cada passo.'), eu('{medo}Quanto mais perto, {serio}mais forte o que mora aqui.')] }),
  elder: () => ({ lines: [narra('O velho ergue o olhar. Metade do rosto dele está coberta por veias roxas, e um dos olhos brilha.')], effect: 'elder' }),
  echo1: echo(1, [
    narra('Você encosta a mão na pedra. O mundo perde a cor.'),
    narra('Uma visão: o céu sem nuvem, e algo do outro lado empurrando, como uma mão contra o vidro.'),
    narra('Uma voz sem boca: "Disseram que não havia nada sólido lá em cima. Não havia. Havia um selo."'),
    eu('{susto}O que a professora falou na aula... {preocupado}estava errado.'),
  ]),
  echo2: echo(2, [
    narra('A pedra está fria. A visão vem de uma vez: cidades inteiras caindo, como a sua sala.'),
    narra('Poucos de pé. Em cada um deles, uma luz no peito, acendendo devagar.'),
    narra('"Quem acorda, brilha. Quem brilha, é ouvido."'),
    eu('{medo}Ela sabe quem somos. {susto}Sabe onde estamos.'),
  ]),
  echo3: echo(3, [
    narra('A última pedra queima de leve. A visão mostra uma figura de costas, diante da fenda.'),
    narra('O núcleo dela não é preto nem branco: roxo escuro, com luz branca e negra se enrolando por dentro.'),
    narra('"Ela espera quem consiga olhar de volta."'),
    eu('{serio}Três Ecos. {preocupado}É isso que o velho queria que eu visse.'),
  ]),
  elderShelf: () => ({ lines: [narra('Livros que não têm título. Em algumas lombadas, a tinta roxa ainda está úmida.')] }),
  elderBed: () => ({ lines: [narra('Uma cama de campanha, sem uso. Quem mora aqui não dorme há muito tempo.')] }),
  elderDesk: () => ({ lines: [narra('Desenhos de núcleos, do mais rachado ao mais claro. O último está riscado de ponta a ponta.')] }),

  // ---- rua, quarto e cozinha depois da fenda ----
  mailboxAfter: () => ({ lines: [narra('Uma carta escapou da caixa e ficou presa na grama. Não há vento algum.')] }),
  benchAfter: () => ({ lines: [eu('{preocupado}Uma mochila esquecida no banco. {triste}Dono nenhum por perto.')] }),
  signAfter: () => ({ lines: [narra('"Aulas a partir das sete e meia." Hoje ninguém volta para a sala.')] }),
  bedAfter: () => ({ lines: [eu('{triste}A cama ainda está desfeita. Parece que acordei faz uma vida.')] }),
  deskAfter: () => ({ lines: [eu('{triste}O dever de ontem. {serio}Estranho como já não importa.')] }),
  wardrobeAfter: () => ({ lines: [eu('{triste}Trocar de roupa para quê? Nada mais é normal.')] }),
  mirrorAfter: () => ({
    lines: [eu('{susto}Por um segundo, vi um brilho roxo {medo}no meu peito, no reflexo.'), eu('{preocupado}Foi impressão. {medo}Tem que ter sido.')],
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
          eu('{triste}Está viva. {choro}Só não acorda.'),
          emy('{serio}O pulso está firme. {preocupado}Igual ao de todos os outros.'),
          zack('{preocupado}Não deixa ela no chão frio. {serio}Vamos levar até o sofá da sala.'),
        ],
        set: { foundMom: true },
      };
    }
    return {
      lines: [
        eu('{serio}Zack, pega os pés. Emy, segura a cabeça.'),
        zack('{serio}Pronto. Um, dois, três.'),
        narra('Ela é mais leve do que você lembrava.'),
      ],
      set: { carriedMom: true },
      effect: 'carry',
    };
  },

  // ---- sala de estar ----
  livingWindow: (story) => {
    if (story.night) return { lines: [eu('{medo}A fenda pulsa devagar no meio do roxo, {preocupado}como um coração enorme.')] };
    if (story.riftOpened) return { lines: [eu('{susto}O céu inteiro escureceu. {medo}Nem os postes da rua se acenderam.')] };
    return { lines: [eu('{sorriso}A rua está calma. O dia promete.')] };
  },
  familyPhoto: (story) =>
    story.riftOpened
      ? { lines: [eu('{sorriso}Eu, minha mãe e meu pai na praia. {triste}Faz tanto tempo.'), eu('{triste}Ele viaja a trabalho. {preocupado}Será que está bem, onde quer que esteja?')] }
      : { lines: [eu('{sorriso}Eu, minha mãe e meu pai na praia. {triste}Faz tanto tempo.')] },
  sofa: (story) =>
    story.foundMom
      ? { lines: [eu('{triste}O sofá é macio. {preocupado}Ela vai ficar bem aqui.')] }
      : { lines: [eu('{sorriso}O sofá onde a mãe cochila depois do almoço.')] },
  sofaMom: (story) =>
    story.night
      ? { lines: [eu('{triste}Fica tranquila, mãe. {serio}Eu estou aqui.'), narra('Você ajeita a manta sobre os ombros dela.')] }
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
      ? { lines: [eu('{preocupado}Um atlas na prateleira. {medo}Nenhum mapa mostra uma fenda no céu.')] }
      : { lines: [eu('{neutro}Livros da escola e uns romances da mãe. {sorriso}Nunca li nenhum.')] },
  lamp: (story) =>
    story.night
      ? { lines: [narra('A única luz quente da casa. Sem ela, só ficaria o brilho roxo da janela.')] }
      : { lines: [eu('{neutro}O abajur da sala. A mãe só liga quando escurece.')] },

  zackNight: (story) =>
    story.talkedZack
      ? { lines: [zack('{serio}Tenta dormir. {neutro}Eu fico de guarda.')] }
      : {
          lines: [
            zack('{triste}Meu irmão mais novo ficou em casa hoje. {preocupado}Sozinho. {choro}Eu não paro de pensar nisso.'),
            eu('{serio}Amanhã cedo a gente passa lá.'),
            zack('{preocupado}Promete?'),
            eu('{serio}Prometo.'),
            zack('{triste}...Valeu. {sorriso}Eu não sou muito bom em dizer isso.'),
          ],
          set: { talkedZack: true },
        },
  emyNight: (story) =>
    story.talkedEmy
      ? { lines: [emy('{preocupado}Não consegui dormir. {medo}Esse silêncio é pior que o barulho.')] }
      : {
          lines: [
            emy('{triste}Minha avó mora no fim da rua da escola. {medo}E se ela estiver {choro}caída no chão, como os outros?'),
            eu('{serio}Depois do seu irmão, a gente vai até lá também, Zack.'),
            emy('{triste}Obrigada. {sorriso}De verdade.'),
            emy('{preocupado}E essa coisa em você... {serio}não parece só ruim. {sorriso}Parece sua.'),
          ],
          set: { talkedEmy: true },
        },
  bags: (story) =>
    story.talkedZack && story.talkedEmy
      ? { lines: VIGIL, effect: 'vigil' }
      : { lines: [eu('{neutro}Antes de deitar, quero conversar com os dois.')] },

  windowDesk: () => ({
    lines: [eu('{sorriso}Meu lugar. Do lado da janela.')],
    set: { isSeated: true },
    effect: 'sit',
  }),
};

// A aula, antes de o olhar escapar para a janela.
export const LESSON = [
  prof('{neutro}Abram o caderno. Hoje vamos continuar de onde paramos: a atmosfera.'),
  prof('{sorriso}O azul que vocês veem lá em cima é a luz do sol se espalhando no ar.'),
  prof('{neutro}Parece um teto, mas não é. {serio}Não existe nada sólido ali. {sorriso}Nada que possa quebrar.'),
  eu('{preocupado}...'),
];

export const AT_THE_WINDOW = [
  eu('{neutro}A voz da professora vai ficando longe.'),
  eu('{sorriso}O céu está tão azul hoje.'),
];

export const AFTER_THE_CRACK = [
  eu('{susto}...O que é {medo}aquilo?'),
  eu('{medo}É o mesmo barulho do sonho. {susto}O sonho que eu esqueci quando o despertador tocou.'),
  narra('Um calor estranho pulsa no meio do peito. Some. Volta.'),
];

// ---------- Depois da fenda ----------
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });

export const REGROUP = [
  narra('Um zumbido grave. Quando você abre os olhos, a luz lá fora está roxa.'),
  zack('{susto}Ei! Você também ficou de pé? {preocupado}Todo mundo apagou de uma vez.'),
  emy('{preocupado}Estão respirando. {medo}Chamei, sacudi... {choro}ninguém acorda.'),
  eu('{medo}Aquela coisa no céu... {preocupado}está soltando isso. Esse brilho no ar.'),
  zack('{serio}Não vou ficar aqui para descobrir o que ele faz. {raiva}A gente sai agora.'),
  emy('{serio}Pela porta da frente. {preocupado}Buscamos ajuda lá fora e voltamos por eles.'),
  eu('{serio}Certo. {preocupado}Fiquem perto de mim.'),
];

export const FIRST_AMBUSH = [
  emy('{susto}Para! {medo}Tem alguma coisa saindo da sombra!'),
  zack('{serio}Não encosta. {medo}Passa por fora e continua andando!'),
  narra('O calor no peito sobe de novo, mais forte. Parece reagir àquilo.'),
  eu('{medo}Por que eu sinto isso aqui dentro? {susto}Ele está olhando para mim.'),
];

export const CORNERED = [
  zack('{medo}Não... não, não. {susto}Ele está bem na frente da porta.'),
  emy('{medo}Atrás da gente está cheio deles. {choro}Não tem por onde voltar!'),
  eu('{dor}Meu peito está queimando. {medo}É o mesmo roxo do céu.'),
  zack('{serio}Aguenta aí. {susto}Olha na parede: o extintor.'),
  emy('{preocupado}Isso não vai matar essa coisa.'),
  zack('{serio}Não precisa matar. Precisa cegar. {raiva}Eu puxo o pino, você aponta.'),
  eu('{medo}As minhas mãos não param de {preocupado}tremer.'),
  emy('{serio}Então respira e espera ele chegar perto. {preocupado}Uma chance só.'),
];

export const ESCAPED = [
  narra('A nuvem branca enche o corredor. A coisa se debate, cega, e estica o braço.'),
  narra('Os dedos dela encostam no seu peito. Ela recua como quem tocou em ferro quente, e se desfaz contra a parede.'),
  narra('Os seus joelhos cedem. Por um instante não há som nenhum, só uma batida que não é a do seu coração.'),
  emy('{susto}O que foi aquilo? {preocupado}O extintor não fez isso. {medo}Ela fugiu de você!'),
  eu('{medo}Eu não fiz nada. {choro}Eu juro que não fiz nada.'),
  zack('{serio}Depois. A porta está livre. {raiva}Anda, eu seguro você!'),
];

export const FINALE = [
  emy('{medo}A rua inteira... ninguém. {triste}Nem um carro andando.'),
  zack('{preocupado}E a fenda continua aberta. {medo}Em cima da cidade toda.'),
  eu('{medo}Minhas mãos ainda estão tremendo. {preocupado}Isso não foi normal.'),
  emy('{serio}Nada disso é. {sorriso}Mas você fez aquilo e continua em pé. Isso conta.'),
  eu('{preocupado}Minha mãe está em casa. {serio}É para lá que a gente vai.'),
];

// ---------- A volta para casa ----------
export const STREET_LOOK = [
  zack('{preocupado}Cadê todo mundo? {medo}Nem uma buzina. Nem um cachorro.'),
  emy('{susto}Olha ali. Aquele senhor, {triste}caído no meio da calçada.'),
  eu('{preocupado}Respirando. {triste}Igual aos da escola.'),
  zack('{susto}Então não foi só a escola. {medo}É a cidade inteira?'),
];

export const STREET_SENTINEL = [
  zack('{susto}Mais um! {raiva}Fica atrás de mim!'),
  eu('{preocupado}Ele não se mexe. Só fica olhando... {medo}para o meu peito.'),
  emy('{preocupado}Como o outro. {serio}Alguma coisa em você chama eles.'),
  eu('{medo}Ou assusta. {serio}Não quero descobrir qual dos dois.'),
];

export const STREET_CROSS = [
  eu('{triste}Mais cedo, minha mãe pediu para eu olhar os dois lados {choro}antes de atravessar.'),
  emy('{triste}Hoje não vem carro nenhum.'),
  zack('{serio}Esse é {preocupado}justamente o problema.'),
];

export const GUARDIAN_CORNERED = [
  zack('{susto}Aquele ali está parado na porta da sua casa.'),
  eu('{medo}A minha mãe está lá dentro. {choro}Sozinha.'),
  emy('{serio}Faz aquilo de novo. {preocupado}Como na escola.'),
  eu('{preocupado}Eu não sei o que foi aquilo. {raiva}Não dá para mandar numa coisa que eu nem entendo.'),
  zack('{serio}Então vai do jeito antigo. Eles vão atrás de barulho. {preocupado}Aquele carro tem alarme.'),
  emy('{serio}Eu quebro o vidro. Você espera ele se afastar da porta e passa. {raiva}Na hora certa, não antes.'),
];

export const GUARDIAN_GONE = [
  narra('O alarme grita. A coisa vira a cabeça devagar e desce a rua atrás do som.'),
  zack('{susto}Funcionou. {feliz}Não acredito que funcionou.'),
  emy('{preocupado}Ela vai voltar. {serio}Quando o alarme parar, ela volta.'),
  eu('{serio}Então a gente não faz barulho nenhum lá dentro.'),
  narra('Antes de sumir na esquina, ela para e olha para trás. Para você.'),
  eu('{preocupado}Agora, a minha mãe.'),
];

export const HOME_ARRIVE = [
  narra('A cozinha está como você deixou. O café esfriou na mesa.'),
  eu('{preocupado}Mãe?'),
  narra('Ela está no chão, ao lado do fogão. A frigideira ainda fumega.'),
  eu('{susto}Mãe! {choro}Acorda, mãe!'),
];

export const SETTLE = [
  narra('Vocês deitam a sua mãe no sofá. Emy a cobre com a manta xadrez.'),
  emy('{sorriso}Pronto. {triste}Parece que só está dormindo.'),
  eu('{triste}Ela sempre dorme assim, {choro}de braços cruzados.'),
  zack('{preocupado}Está escurecendo. {serio}Lá fora, com aquelas coisas, nem pensar.'),
  emy('{serio}Então {sorriso}a gente passa a noite aqui.'),
  eu('{sorriso}Fiquem. Tem comida na cozinha {triste}e... eu não queria ficar sozinho.'),
];

export const NIGHT_START = [
  narra('Anoiteceu. A luz da sala vem do abajur e do brilho roxo na janela.'),
  narra('Zack e Emy arrumaram colchas no chão, perto do sofá.'),
];

export const VIGIL = [
  narra('Vocês se sentam no chão, ao lado do sofá. Emy divide o resto do pão. Zack tira três copos do armário.'),
  zack('{sorriso}Um brinde ao {feliz}pior primeiro dia de aula da história.'),
  emy('{triste}E ao último dia de aula comum, {preocupado}espero que não.'),
  zack('{preocupado}Ei, isso {triste}devia ser engraçado.'),
  emy('{sorriso}E foi. {triste}Um pouquinho.'),
  emy('{preocupado}No corredor, quando aquilo encostou em você. {triste}Dói?'),
  eu('{neutro}Não dói. {preocupado}É como ter um carvão guardado aqui dentro. {serio}Quente e calado.'),
  zack('{preocupado}E ele fugiu de um {susto}carvão?'),
  eu('{preocupado}Eu não sei, Zack. {raiva}Se eu soubesse, teria usado na porta de casa.'),
  emy('{preocupado}Alguém deve saber. {serio}Alguém já viu isso antes.'),
  zack('{serio}Amanhã cedo: meu irmão, depois a avó da Emy.'),
  emy('{serio}E descobrir o que é {preocupado}aquela fenda.'),
  narra('Um a um, os dois adormecem. A sala fica em silêncio.'),
];

export const MEDITATION = [
  narra('Você não consegue dormir. O peito bate devagar, fora do ritmo do coração.'),
  narra('Da janela, a fenda respira. Cada vez que ela clareia, a batida dentro de você responde.'),
  eu('{dor}Para. {choro}Por favor, para.'),
  narra('Ela não para. Mas a sua mãe suspira no sofá, e você se agarra a esse som até a luz mudar.'),
];

export const DAWN = [
  narra('A luz cinzenta da manhã entra pela janela. Ninguém acordou além de vocês três.'),
  emy('{triste}Sua mãe...'),
  eu('{triste}Ainda dorme. {preocupado}Mas está viva. {serio}Por enquanto, isso basta.'),
  narra('Você segura a mão dela por mais um instante. Está morna.'),
  zack('{serio}Então vamos. {preocupado}Meu irmão não vai esperar.'),
];

// A despedida de manhã: o segundo dia começa sozinho.
export const DAY_TWO = [
  zack('{serio}Eu vou atrás do meu irmão. {preocupado}Emy, você fica com a sua avó?'),
  emy('{sorriso}Fico. E você cuida da sua mãe. {preocupado}Se ela acordar, a gente se fala.'),
  zack('{serio}Não sai sozinho sem motivo. {preocupado}Tudo que anda lá fora agora tem fome.'),
  narra('Os dois saem. A casa fica quieta. A sua mãe ainda não abriu os olhos.'),
];

// ---- o velho: ensina aos poucos, conforme o núcleo sobe ----
const velho = (text) => ({ speaker: '???', text });

export const ELDER_FIRST = [
  velho('{serio}Eu senti você chegar antes de ouvir seus passos. {preocupado}Algo em você acordou há pouco.'),
  eu('{preocupado}A senhora da janela falou de um homem que anda para este lado. {serio}Era o senhor?'),
  velho('{neutro}Era. {sorriso}Sente. {preocupado}Você está com a cor de quem não dorme.'),
  eu('{preocupado}Na escola uma daquelas coisas {medo}encostou em mim e fugiu. {dor}Desde então o meu peito arde. {medo}Às vezes bate sozinho.'),
  velho('{serio}Isso tem nome. Núcleo. É um órgão que mora no peito de quem acorda, {preocupado}e que dormia em você até o céu rachar.'),
  velho('{serio}Ele guarda o que vem das sombras. {preocupado}A fenda chama essa energia de Ícor.'),
  eu('{preocupado}Como o senhor sabe disso?'),
  velho('{neutro}Eu não sei nada. {serio}A fenda sabe. Ela fala comigo de madrugada, em pedaços. {triste}Memórias que não são minhas.'),
  velho('{preocupado}O seu está quebrado. Vaza sem você pedir. {serio}Se continuar assim, ou chama as sombras até você, {dor}ou queima você por dentro.'),
  eu('{medo}Dá para fazer parar?'),
  velho('{serio}Parar, não. {sorriso}Dá para aprender a segurar. E o que se segura, um dia se usa.'),
  eu('{neutro}Qual é o seu nome?'),
  velho('{triste}Nome é uma coisa que a fenda levou primeiro. {sorriso}Me chame como quiser. {triste}Ou não chame.'),
];

export const elderWaitEcho = (found) => [
  velho(`{serio}Você ouviu ${found} de 3 Ecos. {preocupado}A fenda ainda não terminou de falar.`),
  velho('{serio}Procure as pedras escuras. Uma ao sul, na mata. Outra ao norte, perto da trilha. A terceira, ao sudoeste.'),
];

export const elderWaitEnergy = (core, need) => [
  velho(`{serio}Ainda não. Você carrega ${core.rawEnergy} de ${need} de Ícor.`),
  velho('{serio}Daqui em diante o refino cobra o que as sombras carregam. As fracas ficam perto da cidade; as densas, na mata. {preocupado}E tem gente pior que sombra.'),
  velho('{preocupado}Elas cansam mais quem mais se aproxima da fenda. {sorriso}Vá com calma, e volte inteiro.'),
];

// O refino é uma missão constante: antes da energia e do item, o velho cobra tarefas.
export const elderWaitQuest = (labels) => [
  velho('{serio}Ainda não. O refino não é só força, é caminho. Falta cumprir: ' + labels + '.'),
  velho('{serio}Caçar sombras ensina o corpo a segurar o que o núcleo guarda. {sorriso}Os recados da praça ensinam a lembrar por quem se segura.'),
];

export const elderWaitItem = (names, hint) => [
  velho(`{neutro}O Ícor já basta. {serio}Mas o ritual pede mais: ${names}.`),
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
  velho('{susto}Você trouxe uma luz ciana. {preocupado}A fenda me mostra essa cor em sonho há anos, e nunca soube de onde ela vinha.'),
  eu('{neutro}Achei num telhado, sem ninguém. {sorriso}Nem precisei pedir.'),
  velho('{serio}Então escute a pior parte. {preocupado}Nada que a fenda deixa por aí é de graça. {raiva}Isso é um empréstimo.'),
  eu('{susto}De quem?'),
  velho('{preocupado}Não sei. {medo}Nunca vi esse rosto. {serio}Só sei que quem empresta assim cobra de um jeito que a gente não escolhe.'),
  velho('{serio}Mas o cristal é verdadeiro. Com ele e com Ícor bastante, o Neutro vira Energizado. {preocupado}Só não use por pressa.'),
];

export const ELDER_READY = [
  velho('{serio}Está pronto. Dessa vez não é o Ícor que pesa. {preocupado}É o que mora do outro lado dela.'),
  velho('{triste}Toda pessoa carrega uma sombra dentro de si. Ela cresce junto com o núcleo. {serio}Para refiná-lo, você vai ter que vencê-la.'),
  eu('{susto}Vencer... {medo}uma parte de mim?'),
  velho('{serio}Não. Atravessar. Feche os olhos e canalize.'),
];

// Depois da canalização do ritual: a sombra de dentro toma forma antes da luta.
export const RITUAL_SHADOW = [
  narra('O escuro por trás das pálpebras se abre. Alguém está de pé ali, com o seu rosto e os seus olhos cansados.'),
  eu('{susto}É... {medo}eu?'),
  narra('A Sombra Interior inclina a cabeça. Ela conhece cada medo que você escondeu.'),
  narra('Não é um monstro da fenda. É a parte sua que ainda não aceitou o que você virou.'),
];

export const ELDER_LOST = [
  velho('{sorriso}Acordou. Boa. {neutro}Isso quer dizer que ela te deixou sair.'),
  velho('{preocupado}A sombra ainda é mais forte do que você. {sorriso}Nada se perdeu. Descanse, e tente de novo quando quiser.'),
];

export const ELDER_LESSONS = {
  corrompido: [
    velho('{neutro}Agora ele é corrompido: tudo preto, sem rachaduras. {sorriso}Parece pior, mas não vaza mais.'),
    velho('{serio}Corrupção não é fraqueza. É Ícor que ainda não sabe para onde ir. {neutro}Nesta classe você aprende a dar um destino a ela.'),
    velho('{neutro}São três lições. Escolher o que você é. Dar forma a isso. E controlar. {sorriso}Volte quando quiser começar, sem pressa e sem caça.'),
  ],
  neutro: [
    velho('{neutro}Cinza. O meio do caminho. Nem escuridão, nem luz. {sorriso}Você já escolheu o que é, e agora a escolha te obedece.'),
    velho('{serio}Segunda lição: o que você sente muda o que o núcleo vira. {raiva}Fúria o escurece. {sorriso}Calma o clareia.'),
  ],
  energizado: [
    velho('{susto}Ciano, com raios negros. Você ficou rápido. {preocupado}Cuidado: rápido demais atrai quem caça.'),
    velho('{serio}Terceira lição: a fenda fala mais alto para quem é rápido. {preocupado}Quanto mais Ícor, mais ela sussurra. {serio}Aprenda a não responder.'),
  ],
  puro: [
    velho('{susto}Branco. Há décadas não via um. {neutro}O cabelo e os olhos mudam quando o núcleo fica assim. {sorriso}Não se assuste.'),
    velho('{serio}Quarta lição: o que é puro também pode ser quebrado. {triste}Só que dói mais.'),
  ],
  supremo: [
    velho('{triste}Eu não tenho mais nada a ensinar. {sorriso}Você agora sabe mais do que eu.'),
  ],
};

// Depois do refino que fecha o Núcleo Corrompido: ele manda o herói para casa.
export const ELDER_SEND_HOME = [
  velho('{preocupado}Espere. Antes de ir.'),
  velho('{susto}A fenda acabou de pulsar, e não foi para mim. {medo}Foi para a cidade. {serio}Algo lá embaixo acordou ou foi acordado.'),
  velho('{serio}Você deixou gente que importa para trás. {triste}Eles esperam desde a noite em que partiu. Já faz dias, rapaz. {preocupado}A fenda tira a conta do tempo de quem vem aqui.'),
  eu('{susto}Dias? {medo}Eu fiquei dias aqui?'),
  velho('{serio}Três. Vá para casa. {sorriso}O resto do seu caminho começa pelas pessoas, não pelas pedras.'),
  velho('{serio}E leve isso na cabeça: a fenda escolheu falar com você. {preocupado}Não responda a ela sozinho.'),
];

export const elderGoHome = [
  velho('{serio}Vá para casa. {preocupado}A cidade está chamando.'),
  velho('{sorriso}Quando voltar aqui, traga o que você viu. {serio}Eu vou saber.'),
];

// ---- as três lições do Núcleo Corrompido ----
export const LESSON_CHOICE = [
  velho('{serio}Primeira lição. É no Corrompido que o núcleo pergunta o que você é.'),
  velho('{neutro}Ele pode ser muitas coisas. Sombras, luz, chamas, gelo, relâmpago, vento. {sorriso}Cada uma responde melhor a um tipo de gente.'),
  velho('{serio}Eu não vou escolher por você. A fenda também não. {preocupado}Se alguém escolher por você, o núcleo sente e se fecha.'),
  eu('{serio}Eu só queria ter força para proteger quem eu amo. {preocupado}Isso conta como escolha?'),
  velho('{sorriso}É a única que conta. O resto é nome.'),
  eu('{preocupado}E se eu errar?'),
  velho('{sorriso}Não existe errar. {serio}Existe levar o que escolheu até o fim.'),
];
export const lessonChosen = (name) => [
  narra(`O núcleo aquece e se acomoda, como se tivesse achado o lugar dele. Afinidade: ${name}.`),
  velho('{sorriso}Pronto. Agora ele tem um nome, e você também tem uma direção.'),
  velho('{neutro}Na batalha, o poder gasta foco. Respirar (Defender) devolve o fôlego. {sorriso}Quanto mais refinado o núcleo, mais foco ele aguenta, e melhor você controla.'),
];

export const LESSON_SWORD = [
  velho('{serio}Segunda lição: dar forma. Ícor solto vaza. {neutro}Ícor com forma obedece.'),
  velho('{serio}Primeiro junte tudo entre as mãos, até parar de fugir. {neutro}Depois puxe, como quem tira uma lâmina da bainha.'),
  eu('{preocupado}Uma lâmina? {medo}Eu nunca segurei uma.'),
  velho('{sorriso}Ela também nunca foi segurada. {serio}Pense no que você quer proteger e não solte.'),
];
export const LESSON_SWORD_DONE = [
  velho('{susto}...Na primeira vez.'),
  eu('{sorriso}Subiu pela minha mão. {preocupado}E não dói.'),
  velho('{triste}Dói quando você esquece que ela também é você. {sorriso}Deixe ir. Ela volta quando chamar.'),
];

export const LESSON_CONTROL = [
  velho('{serio}Terceira lição: controlar. Chamei do vazio uma sombra amarrada. {preocupado}Ela não vai te matar, {serio}mas também não vai ser gentil.'),
  velho('{neutro}Use o poder da afinidade duas vezes. Uma para sentir. A outra para aprender. Quando o foco acabar, respire.'),
  eu('{sorriso}Entendi. {preocupado}Mas minhas mãos ainda tremem.'),
  velho('{sorriso}Vão tremer por um tempo. {triste}Tremer é só o corpo lembrando que aquilo é de verdade.'),
];
export const LESSON_CONTROL_DONE = [
  velho('{feliz}Isso. Você já não luta contra o núcleo. {sorriso}Luta com ele.'),
  velho('{sorriso}Falta só o ritual. O último do Corrompido. {neutro}Quando estiver pronto, fale comigo.'),
];
export const LESSON_CONTROL_LOST = [
  velho('{preocupado}Calma. A sombra amarrada se desfez. {sorriso}Ninguém se perdeu. Respire entre um poder e outro, e tente de novo.'),
];

export const elderIdle = (name) => [
  velho(`{neutro}Seu núcleo é ${name}. {triste}Fique perto do que ainda te lembra de quem você é.`),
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
  eu('{dor}Perdi um pouco do que tinha... {serio}Preciso ser mais esperto.'),
  eu('{serio}Toda sombra que eu derrubo me deixa mais forte, {preocupado}mas só se eu voltar inteiro.'),
];

export const DROP_LINES = (name) => [narra(`Algo cai das cinzas: ${name}.`)];

// O que o espelho mostra, ao lado da imagem.
export const PORTRAIT_TEXT = {
  normal: ['Cabelo preto.', 'Olhos castanhos.', 'Pele clara.', 'E um sorriso', 'de quem ainda', 'não sabe o que', 'vem por aí.'],
  after: ['Cabelo preto.', 'Olhos castanhos.', 'Pele clara.', 'O sorriso', 'ficou na manhã', 'antes do', 'sinal.'],
  pure: ['Cabelo branco.', 'Um olho vermelho.', 'Pele clara.', 'O sorriso fica,', 'mas quem sorri', 'já é outro.'],
};

// Falas que os acontecimentos do mapa chamam pelo nome.
// ---- o primeiro treino: só aqui o herói aprende a soltar o que carrega ----
export const FIRST_TRAINING = [
  velho('{serio}Não vou mandar você atrás de nada sem isso. De pé.'),
  velho('{serio}Feche a mão. Não empurre. {preocupado}Lembre do que o peito fez quando aquilo encostou em você, {sorriso}e deixe subir até os dedos.'),
  eu('{preocupado}E se sair como um estouro?'),
  velho('{sorriso}Então a gente aprende onde você erra, {serio}aqui, onde eu posso segurar. Respire.'),
];
export const FIRST_TRAINING_DUMMY = [
  narra('Pela primeira vez, algo roxo se junta nos seus dedos porque você mandou.'),
  eu('{susto}Está obedecendo...'),
  velho('{neutro}Por pouco tempo. Tenho uma sombra presa nos fundos. {sorriso}Ela quase não morde. {serio}Bata nela até ela sumir.'),
  velho('{serio}Mexa as pernas, não fique parado. E quando ela se armar para atacar, {susto}saia da frente.'),
];
export const FIRST_TRAINING_DONE = [
  velho('{sorriso}Bom. Você não caiu. Da próxima, vai cansar menos.'),
  velho('{neutro}Há três Ecos espalhados pelos Campos: {serio}pedras onde a fenda deixou o que lembra.'),
  velho('{serio}Ouça os três e volte. Não vou cobrar Ícor nem caça. {sorriso}Os primeiros passos são de graça.'),
  velho('{preocupado}As sombras de fora recuaram. Estão quietas, esperando. {serio}Não as procure. Ainda não.'),
];
export const FIRST_TRAINING_LOST = [velho('{preocupado}Ela quase não morde, e você deixou morder. {sorriso}Levante. Falamos de novo quando quiser.')];

// ---- o segundo dia, antes dos Campos ----
export const FIRST_TRY = [
  narra('Alguma coisa preta atravessa a rua, baixa e sem pressa. Ela para. Sente você.'),
  eu('{medo}De novo não. Vai. {raiva}Faz aquilo. {choro}Faz!'),
  narra('Você estica a mão. O peito arde, bate duas vezes, e não sai nada. Nada.'),
  narra('A coisa chega perto o bastante para você ver que ela não tem rosto. Você se joga atrás de um carro e prende a respiração.'),
  narra('Um minuto. Dois. Ela desiste.'),
  eu('{triste}Não é meu. Seja o que for, {raiva}eu não mando nisso.'),
];
export const WILDS_ARRIVE = [
  narra('Depois da última casa a cidade acaba de repente. O capim cresce torto, todo inclinado para a fenda.'),
  narra('Na terra há pegadas de uma pessoa só, indo e voltando pelo mesmo caminho.'),
  eu('{susto}Alguém mora para lá. {preocupado}E volta todo dia.'),
];

// A investigação da manhã: cada interação abre a seguinte.
const searching = (story) => story.dayTwo && !story.metElder;
const wrap = (name, when, out) => {
  const before = INTERACTIONS[name];
  INTERACTIONS[name] = (story, first) => (searching(story) && when(story) ? out : before(story, first));
};
INTERACTIONS.neighbor = () => ({ lines: [narra('A janela está fechada, com a cortina puxada. Alguém respira do outro lado.')] });
wrap('neighbor', (s) => s.heardRadio && !s.heardOfElder, {
  lines: [
    { speaker: 'Vizinha', text: 'Não abro. Fala daí.' },
    eu('{preocupado}O rádio disse para quem sente o peito quente procurar ajuda. {triste}A senhora sabe de alguém?'),
    { speaker: 'Vizinha', text: 'Ajuda eu não sei. Sei de um homem com o rosto riscado de roxo que anda de noite para os lados dos Campos.' },
    { speaker: 'Vizinha', text: 'As coisas passam por ele e não param. Se alguém entende esse peito seu, é ele.' },
    eu('{preocupado}Para que lado?'),
    { speaker: 'Vizinha', text: 'Oeste. Siga a terra pisada. E não volte aqui com elas atrás de você.' },
  ],
  set: { heardOfElder: true },
});
wrap('neighbor', (s) => s.heardOfElder, { lines: [{ speaker: 'Vizinha', text: 'Oeste. Já falei. Vai antes que escureça.' }] });
wrap('sofaMom', (s) => !s.momFever, {
  lines: [narra('A testa dela está queimando. Os lábios racharam durante a noite.'), eu('Febre. Ela precisa de água.')],
  set: { momFever: true },
});
wrap('sofaMom', (s) => s.momFever && !s.hasWater && !s.momTended, { lines: [eu('{preocupado}A água. Na geladeira, na cozinha.')] });
wrap('sofaMom', (s) => s.hasWater && !s.momTended, {
  lines: [
    narra('Você molha um pano e encosta na testa dela. Dá a água aos poucos.'),
    mae('{dor}...não deixa a {preocupado}porta aberta...'),
    eu('{susto}Mãe? {choro}Mãe!'),
    narra('Ela já dormiu de novo. A febre não vai baixar sozinha, e você não sabe o que ela tem.'),
  ],
  set: { momTended: true },
});
wrap('fridge', (s) => s.momFever && !s.hasWater, {
  lines: [narra('A geladeira está desligada. Sobrou uma garrafa, ainda fria.'), eu('{triste}Para ela.')],
  set: { hasWater: true },
});
wrap('tv', (s) => s.momTended && !s.heardRadio, {
  lines: [
    narra('A televisão só chia. O rádio de pilha em cima dela ainda pega alguma coisa.'),
    { speaker: 'Rádio', text: '...não olhem para o céu por muito tempo. Os que dormem não devem ser movidos para fora...' },
    { speaker: 'Rádio', text: '...quem ficou de pé e sente o peito quente não fique sozinho. Procurem quem saiba...' },
    narra('O chiado engole a voz. Antes de calar de vez, ao fundo, um sino bate uma única vez.'),
    eu('{preocupado}Peito quente. {medo}Sou eu. {serio}Alguém na rua tem que saber de alguma coisa.'),
  ],
  set: { heardRadio: true },
});

export const TALKS = {
  REGROUP, FIRST_TRY, WILDS_ARRIVE, FIRST_AMBUSH, CORNERED, ESCAPED, FINALE, STREET_LOOK, STREET_SENTINEL, STREET_CROSS,
  GUARDIAN_CORNERED, GUARDIAN_GONE, HOME_ARRIVE, NIGHT_START, ...CHAPTER_TALKS, ...CHAPTER4_TALKS, ...FINALE_TALKS, MOM_ENDING: (story) => MOM_ENDING[story.ending] ?? [],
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
  // O que avança o capítulo vem primeiro; o lembrete dela ("faltam tantos") cede a vez a um recado da praça.
  INTERACTIONS.helenaTalk = (story) => {
    const step = helenaStep(story);
    if (step?.set) return step;
    const other = before(story);
    return other.set ? other : step ?? other;
  };
}

Object.assign(INTERACTIONS, SHELTER_INTERACTIONS, STONE_INTERACTIONS, SAGA_INTERACTIONS, DUNGEON_INTERACTIONS, NORTH_INTERACTIONS, MISSION_INTERACTIONS);
Object.assign(TALKS, DUNGEON_TALKS);
TALKS.STONE_RISEN = STONE_RISEN;
TALKS.BETRAYAL_CALL = BETRAYAL_CALL;
TALKS.TOMAS_MAP_ASK = TOMAS_MAP_ASK;
TALKS.BADALO_ASK = BADALO_ASK;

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
