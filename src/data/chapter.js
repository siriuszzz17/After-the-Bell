// Capítulo 2: a volta para casa, o reencontro, as casas dos amigos, a praça e a torre do relógio.
// Só texto e dados: as cenas ficam em scenes/chapterScript.js.
const eu = (text) => ({ speaker: 'Você', text });
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });
const davi = (text) => ({ speaker: 'Davi', text });
const tomas = (text) => ({ speaker: 'Seu Tomás', text });
const helena = (text) => ({ speaker: 'Dra. Helena', text });
const orlando = (text) => ({ speaker: 'Orlando', text });
const bia = (text) => ({ speaker: 'Bia', text });
const narra = (text) => ({ text });

// ---- a caminhada de volta ----
export const STREET_RETURN = [
  narra('A cidade de volta aos olhos. Parece menor, e mais calada do que você lembrava.'),
  eu('Três dias. A fenda me engoliu três dias sem eu sentir.'),
  narra('Alguém colou papéis nos postes: "Procura-se", "Quem viu?", "Estamos na praça". A tinta ainda está fresca.'),
  eu('Então tem gente acordada. Gente escrevendo.'),
  narra('Perto do banco, um gato cinzento observa você. Ele não mia. Só olha para o seu peito.'),
];

// ---- o reencontro, na sala de casa ----
export const REUNION = [
  narra('Passos apressados. Duas vozes ao mesmo tempo, na sala.'),
  zack('Eu falei! Eu falei que ele voltava!'),
  emy('Zack, fala baixo. A mãe dele está dormindo.'),
  zack('Três dias! Três dias sem notícia, seu... seu...'),
  emy('Ele só estava longe, Zack. Olha para ele. Está inteiro.'),
  eu('Desculpem. Eu não senti o tempo passar. Alguém olhou a minha mãe?'),
  emy('Todo dia. Ela respira igual. Eu troquei a manta de manhã.'),
  emy('Mas está diferente. O ar em volta de você pesa. Pesa e é calmo, como antes de uma tempestade.'),
  eu('Eu achei o velho. O núcleo subiu duas classes. Não é mais quebrado: é neutro, cinza. E eu sei segurá-lo.'),
  zack('Então eu não sou o único esquisito. Olha só.'),
  narra('Zack estende a palma da mão. Uma faísca laranja pula, treme e se apaga, com cheiro de fósforo.'),
  zack('Aconteceu quando um Distorcido me encurralou, na casa do meu irmão. Eu só queria que ele sumisse. Ele sumiu.'),
  emy('O meu é pequeno e frio. Só se mexe de madrugada. E, quando se mexe, eu ouço ela.'),
  eu('A fenda?'),
  emy('Ela fala meu nome inteiro, com sobrenome. Ninguém nunca me chamou assim.'),
  eu('O velho disse que ela escolheu falar comigo. Parece que escolheu falar com vocês também.'),
  zack('Meu irmão acordou, sabia? Ele nunca caiu. Ficou de pé em casa o tempo todo, desenhando.'),
  emy('E a minha avó continua dormindo. Eu fiz uma cama para ela, perto da janela. Vem ver.'),
  emy('Ela deixou um caderno. Quero que você leia. Eu li três vezes e ainda não sei o que pensar.'),
  zack('Primeiro a minha casa, depois a dela. Meu irmão não para de perguntar do "menino que brilha".'),
  eu('Eu vou com vocês.'),
  narra('Antes de sair, você olha para o sofá. A mão da sua mãe escorregou da manta. Você a cobre de novo.'),
  eu('Eu volto logo, mãe.'),
];

// ---- casa do Zack ----
export const DAVI_MEET = [
  narra('Um menino pequeno espia por trás do sofá, com um lápis atrás da orelha.'),
  zack('Davi, sai daí. É o meu amigo. Aquele que a gente esperava.'),
  davi('Você é o que brilha.'),
  eu('Mais ou menos. Hoje eu brilho pouco.'),
  davi('O Zack também brilha. Só que sai fumaça.'),
  zack('Davi!'),
  narra('Davi ri baixinho e mostra um bloco de desenhos, apertado contra o peito.'),
  davi('Eu desenhei o homem do telhado. Ninguém quer ver.'),
  eu('Eu quero.'),
  davi('Ele fica em cima da escola, de noite. Não tem rosto. Tem um sino na mão, mas não bate nele.'),
  davi('Ele olhou para a minha janela e fez "shhh", assim. Depois some.'),
  zack('Você nunca tinha me contado isso.'),
  davi('Você ia ficar bravo.'),
  zack('...Eu ia ficar com medo. É diferente.'),
  narra('Davi arranca uma folha do bloco e dobra no formato de um sino. Entrega a você.'),
  davi('É pra dar sorte. Foi o que a mamãe dizia antes de dormir.'),
  eu('Obrigado, Davi. Eu vou cuidar dele.'),
  zack('Cuida de nós também. Vem, a Emy está esperando.'),
];

export const DAVI_AFTER = [
  davi('O sino de papel fica no seu bolso. Assim ele não escapa.'),
  davi('Se o homem voltar, eu aviso. Ele não sabe que eu sei desenhar.'),
];

// ---- casa da Emy ----
export const NINA_ROOM = [
  narra('Um quarto pequeno, com cheiro de lavanda e chá. A avó da Emy dorme sob uma colcha de retalhos.'),
  emy('Ela era costureira. Fez metade dos uniformes da escola. Nunca me contou que também sabia de outras coisas.'),
  emy('Deixou o caderno aberto na mesa, naquela página. Leia.'),
];

export const NINA_NOTEBOOK = [
  narra('Caderno de capa verde, letra inclinada. A página tem uma data apagada.'),
  narra('"O sino da escola não é da escola. É mais velho do que a rua. A escola foi construída ao redor dele."'),
  narra('"Cada vez que ele bate, o céu confere se o selo está inteiro. Um dia vai bater e o selo não vai responder."'),
  narra('Na página seguinte, a letra aperta: "O relógio da praça marca o compasso. Se ele parar, é sinal."'),
  narra('Mais abaixo, sublinhado duas vezes: "Quem oferecer ajuda de rosto coberto, não aceite. Quem oferecer ajuda sem pedir nada, desconfie."'),
  emy('Eu não sei o que ela sabia. Mas escreveu isso antes de tudo começar.'),
  eu('O velho me falou de gente que caça. Gente que sabe o que um núcleo vale.'),
  emy('Você acha que é essa a gente de que ela fala?'),
  eu('Eu acho que sua avó viu mais do que contou.'),
];

export const EMY_CONFESSION = [
  emy('Posso te contar uma coisa que eu não contei nem para o Zack?'),
  eu('Pode.'),
  emy('Quando o meu núcleo se mexe, eu ouço um sino. Longe, como debaixo d\'água. E uma voz que diz: "Falta pouco".'),
  emy('Eu não sei se é a fenda, ou se sou eu, ou se é a minha avó tentando me avisar.'),
  eu('Eu ouvi parecido. Três pedras me mostraram o que ela lembra. Mas nenhuma falou de falta pouco.'),
  zack('Falta pouco para quê?'),
  emy('Essa é a parte que eu não entendo.'),
  narra('Você olha a avó dela, que dorme, e a mão fechada segurando um pedaço de linha vermelha.'),
  eu('A praça tem a resposta. O relógio que ela mencionou. Vamos lá.'),
];

// ---- a praça ----
export const SQUARE_ARRIVE = [
  narra('A Praça do Relógio. O chafariz parou de correr. A torre, ao fundo, marca sete e meia.'),
  narra('Um homem de macacão cinza, de meia-idade, varre o chão como se aquilo ainda importasse.'),
  tomas('Quem vem lá? Se for de dia, é gente. Se for de noite, é pior.'),
  zack('Seu Tomás! O zelador da escola!'),
  tomas('Zack. Emy. E esse aí é o que sumiu, não é? O que apareceu brilhando na sala de aula.'),
  eu('Eu mesmo. Como o senhor está de pé?'),
  tomas('Eu estava no porão, na caldeira, quando o céu rachou. O ruído foi tão grande que ficou um zumbido, mas eu continuei de pé. Não tenho núcleo. Tenho teimosia.'),
  tomas('Faz três dias que eu varro e escuto. O relógio parou na hora em que a fenda abriu. Mas, de madrugada, os ponteiros andam para trás.'),
  emy('A minha avó escreveu que o relógio marca o compasso.'),
  tomas('Escreveu? Sua avó era uma mulher inteligente. Eu tinha medo dela.'),
  tomas('A torre está trancada por dentro, e a chave eu perdi, mas a tranca é velha. Se alguém tem o jeito, a porta cede.'),
  eu('Eu tento.'),
  tomas('Tente com cuidado. Quando ele ficou parado, ouvi um tilintar vindo lá de cima. Uma coisa metálica andando num piso de madeira.'),
];

export const TOWER_ENTER = [
  narra('A tranca estala sozinha quando você encosta a mão. Dentro, o ar é frio e tem gosto de ferro.'),
  zack('Eu fico aqui embaixo, com a Emy. Se algo descer, a gente grita.'),
  emy('Cuidado com as engrenagens. Elas parecem paradas, mas se mexem quando ninguém olha.'),
  eu('Se eu errar aqui, não tem velho para me segurar.'),
  zack('Então não erra. Ou erra devagar.'),
];

export const PENDULUM_FROZEN = [
  narra('Um pêndulo enorme, preso no meio do movimento por uma crosta roxa e fina, como gelo de outra cor.'),
  narra('O Ícor da fenda endureceu em volta dele. Para soltar, é preciso empurrar com um núcleo que saiba o que é.'),
  eu('Respira. Uma coisa pequena para proteger. Casa, mãe, os dois lá embaixo.'),
  narra('O peito responde devagar, no ritmo que o velho ensinou. Dessa vez ninguém precisa arrancá-lo à força.'),
];

// Cada afinidade solta o pêndulo do seu jeito.
export const PENDULUM_AFFINITY = {
  sombras: [narra('A sua sombra se estica pelo chão e puxa a crosta como quem desfia um fio. O roxo se desmancha em fumaça.')],
  luz: [narra('Você acende um fio de luz entre os dedos. Onde ele toca, o roxo racha e cai em lascas finas.')],
  chamas: [narra('Uma brasa pequena, mas firme, sobe pelo seu braço. A crosta estala e amolece, pingando no chão.')],
  gelo: [narra('O frio sai do seu peito e corre pelo ferro. A crosta fica quebradiça e se parte ao menor toque.')],
  relampago: [narra('Uma descarga seca salta da sua mão para o pêndulo. A crosta vibra, trinca e se solta de uma vez.')],
  vento: [narra('Um sopro firme sobe da torre inteira e leva a crosta embora em poeira, como cinza num ventilador.')],
  none: [narra('Você empurra com o núcleo, sem forma ainda. A crosta resiste, e depois cede.')],
};

export const PENDULUM_FREE = [
  eu('Está firme. Eu consegui segurar sem estourar. É isso que o velho quis dizer com controle.'),
  narra('O pêndulo cai para um lado, volta, e a torre inteira respira.'),
  narra('Lá fora, o sino bate pela primeira vez em três dias. Sete e meia.'),
];

export const BELL_VISION = [
  narra('O som atravessa você. Tudo escurece e acende, como uma lembrança que não é sua.'),
  narra('Uma torre sem cidade em volta. Um sino pequeno, de bronze escuro, pendurado em nada.'),
  narra('Uma mão que não é humana o toca, uma vez. Acima dela, o céu muda de cor.'),
  narra('"Cada batida confere o selo. Cada resposta o fecha de novo."'),
  narra('A visão corta. Agora é o telhado da escola, no escuro, e uma silhueta alta, sem rosto, com um sino na mão.'),
  narra('Ela inclina a cabeça. Olha para a torre. Olha para você.'),
  eu('Ele sabe que eu estou aqui.'),
  narra('A silhueta ergue um dedo diante da boca, como Davi disse. Depois sumiu.'),
];

export const TOWER_DONE = [
  eu('O homem do telhado. Ele é real.'),
  narra('Os degraus da torre vibram. Lá embaixo, Zack chama seu nome.'),
  zack('Ei! Desce! A praça está se mexendo!'),
];

// ---- o fim do capítulo ----
export const SQUARE_AWAKE = [
  narra('Quando você chega ao chão da praça, o chafariz está jorrando.'),
  narra('Portas se abrem. Vozes. Passos incertos de gente que não sabe quanto tempo dormiu.'),
  tomas('Eu não acredito. O relógio andou e o povo acordou. Pelo menos esses.'),
  helena('Eu sou a doutora Helena, do posto de saúde. Quantos de vocês têm algo estranho no peito?'),
  narra('Ela olha para você e para Zack e Emy, e entende sem ouvir resposta.'),
  helena('Três. Eu vou precisar anotar isso. Quando o sino bateu, só acordaram na praça os que têm algo no peito.'),
  eu('E os outros?'),
  helena('Continuam dormindo, mas vivos. Eu vi minha mãe respirar enquanto o sino batia. Ela respirou melhor, como se escutasse.'),
  orlando('Da padaria sobrou pão. Muito pão. Eu não consegui parar de assar enquanto todo mundo dormia. Quem tem fome, venha.'),
  bia('Ei! Eu estava na sala quando a fenda abriu. Lembro de você olhando para a janela.'),
  bia('Eu caí. Acordei hoje. Meu corpo todo formiga.'),
  eu('Você tem um núcleo?'),
  bia('Eu... não sei. Tem uma coisa quente. Eu achava que era sede.'),
  tomas('Vamos fazer da praça um abrigo. Eu tenho a chave do depósito e muita vassoura.'),
  zack('Vocês viram o homem do telhado?'),
  helena('Eu vi uma luz na escola ontem, de madrugada. Pensei que fosse eu, dormindo em pé.'),
  tomas('Se ele tocar aquele sino de novo, a gente não vai ouvir, a gente vai sentir.'),
];

export const SQUARE_PLAN = [
  helena('Os Campos da Fenda ficaram agitados depois do toque do relógio. As sombras estão voltando, mais densas e em bando.'),
  helena('Eu não peço que vocês arrisquem a vida. Mas quem tem núcleo é quem pode proteger a praça.'),
  zack('A gente treina. Eu, a Emy, a Bia. Aprende a segurar o que sai do peito antes que o peito decida por nós.'),
  emy('E você volta ao velho. Quando estiver mais forte, mais perto daquilo que ele chamou de energizado.'),
  eu('Eu volto aos Campos. Mas desta vez eu sei o que procurar: Ícor, pedra e o homem do sino.'),
  zack('Sem sumir três dias dessa vez, tá?'),
  eu('Prometo. Três dias já são suficientes para uma vida.'),
  narra('A praça acorda aos poucos. No alto da torre, o sino ainda vibra baixinho.'),
  narra('E, muito longe, na escola, alguém espera.'),
];

export const CHAPTER_END = 'Fim do Capítulo 2: a Praça do Relógio';

// ============ Capítulo 3: o telhado ============
// A escola, de dia, e algo deixado lá em cima sem que ninguém pedisse. O homem do telhado continua sem rosto e sem nome.
export const SCHOOL_CALL = [
  helena('Eu preciso dizer uma coisa antes que vocês saiam para os Campos. Ontem de madrugada, o sino da escola bateu.'),
  tomas('Sino da escola não bate sozinho. A corda arrebentou faz uns vinte anos, e eu mesmo nunca troquei.'),
  zack('O Davi falou do homem do telhado. Da escola. Do sino.'),
  emy('E a minha avó escreveu que o sino não é da escola.'),
  eu('Então eu preciso ver aquele telhado.'),
  emy('Nós vamos com você. Dessa vez ninguém some por três dias.'),
  helena('Vão de dia. O que quer que seja, parece preferir a noite.'),
  narra('O portão da escola, trancado desde a fenda, está entreaberto. Alguém o abriu por dentro.'),
];

export const ROOF_ARRIVE = [
  narra('A escada termina numa porta de ferro, e a porta num telhado cinza, sem sombra, sob o céu rachado.'),
  zack('Ninguém. Nem pegada. Nem pássaro.'),
  emy('Olha o chão. Aquela marca queimada tem a forma de um sino.'),
  narra('No centro da marca, um cristal do tamanho de um punho. Ciano, quase branco, pulsando no mesmo ritmo do seu peito.'),
  eu('Ele está batendo igual ao meu núcleo.'),
];

export const ROOF_CRYSTAL = [
  narra('O cristal é frio. Não queima, não vibra. Só espera.'),
  emy('Não toca. A minha avó escreveu: quem oferecer ajuda sem pedir nada, desconfie.'),
  eu('Ninguém está me oferecendo. Ele só está aqui.'),
  zack('Um cristal largado num telhado, bem em cima de uma marca de sino. Isso tem cara de isca.'),
  eu('Pode ser. Mas o velho disse que o próximo passo do núcleo pede um cristal assim.'),
  eu('E, se eu deixar aqui, outra pessoa acha. Alguém que não tem ninguém para avisar.'),
  emy('Então leva. Mas se ele puxar você para algum lugar...'),
  eu('Vocês me puxam de volta. Os dois.'),
  zack('Combinado. Mas eu avisei.'),
];

export const CRYSTAL_TAKEN = [
  narra('O frio sobe pelo seu braço sem doer. O núcleo responde com uma batida só, funda: um fio ciano no meio do preto.'),
  narra('No alto da escola, o sino bate sozinho. Uma vez. A marca queimada no chão se apaga como se nunca tivesse existido.'),
  zack('Isso não fui eu. Eu não encostei em nada.'),
  emy('Olha lá, para o oeste. Os Campos...'),
  narra('Daqui de cima, a trilha que sai dos Campos está escura de ponta a ponta. Uma mancha se arrasta devagar, em direção à cidade.'),
  eu('Elas estão indo para a praça.'),
  emy('O Davi está lá. A Dra. Helena. O Seu Tomás.'),
  zack('Corre! Eu pego o atalho pela cerca!'),
];

export const DEFEND_START = [
  narra('A praça está em alvoroço. O Seu Tomás segura uma vassoura diante do chafariz, firme como uma lança.'),
  tomas('Chegou na hora, rapaz! Elas vêm da trilha. São muitas, e andam juntas.'),
  helena('Quem tem núcleo fica na frente. Os outros atrás de mim, para a padaria. Agora!'),
  orlando('Eu tranquei a porta! Ela range, mas aguenta!'),
  zack('Eu seguro o lado do chafariz.'),
  emy('E eu fico com o Davi e as crianças.'),
  eu('Uma coisa pequena para proteger. Dessa vez, a praça inteira.'),
  narra('A primeira sombra cruza a calçada, devagar, olhando para o seu peito.'),
];

export const DEFEND_SECOND = [
  narra('A primeira cai. Atrás dela, uma sombra mais densa, que respira junto com a anterior, se levanta.'),
  eu('Mais uma. Respira. Não empurra, deixa subir.'),
];

export const DEFEND_LOST = [
  narra('O mundo escurece por um instante. Zack puxa você pelo braço, e a Emy gruda um pano molhado na sua testa.'),
  emy('Respira. Você não perdeu nada, só o fôlego. Tenta de novo.'),
];

export const DEFEND_END = [
  narra('A última sombra se desfaz em fumaça roxa. O cristal no seu bolso pulsa devagar até se acalmar.'),
  tomas('Eu varri esta praça três dias. Agora vou varrer isto também.'),
  helena('Ninguém ferido. E o povo da padaria respirou diferente quando você passou. Anotei.'),
  bia('Eu vi! A coisa quente saiu de mim e queimou o toldo. Desculpa, Orlando.'),
  orlando('O toldo era velho. Pode queimar o resto, só não a padaria.'),
  emy('Eu ouvi de novo. "Falta pouco". Mais perto.'),
  eu('Quem deixou o cristal sabia que eu ia subir lá. Sabia o dia. Sabia o meu núcleo.'),
  zack('Ou sabia que a gente ia discutir se pegava ou não.'),
  narra('Ninguém na praça olha para a escola. Só você. No alto do telhado, uma silhueta ergue o dedo diante da boca.'),
  eu('O cristal é só metade do caminho. Preciso do velho, e de muito mais Ícor.'),
];

export const CHAPTER3_END = 'Fim do Capítulo 3: O Telhado';

// ---- falas livres dos moradores, depois que a praça acorda ----
export const AWAKE_TALK = {
  tomas: (story) =>
    story.farmOpen
      ? [tomas('A praça é minha agora. Quando vocês voltarem dos Campos, eu estarei aqui, varrendo.')]
      : [tomas('O relógio andou. Ouça só: tique, tique. Faz três dias que eu esperava esse barulho.')],
  helena: () => [
    helena('Se o seu núcleo doer demais, venha. Eu não entendo o que ele é, mas entendo o que dói.'),
    helena('Eu vou anotar tudo. Alguém vai precisar um dia.'),
  ],
  orlando: () => [
    orlando('Sobrou farinha para mais dois dias. Depois disso, eu não sei o que a gente come.'),
    orlando('A massa levanta sozinha desde o dia do sino. Eu preferia que não levantasse.'),
  ],
  bia: () => [
    bia('Eu quero aprender a segurar essa coisa quente que tenho no peito. Se eles chegarem à barricada, eu não quero só olhar.'),
    bia('Zack, você me ensina? Rápido. Eu não tenho muito tempo.'),
  ],
};

// ---- recados da praça: missões secundárias que o velho cobra antes de cada refino ----
// Cada recado tem duas conversas: quem pede e quem recebe. Um só libera o seguinte, para não virem todos de uma vez.
export const RECADOS = [
  {
    id: 'recado-orlando', from: 'orlando', to: 'helena', after: null,
    ask: [
      orlando('Ei, você que anda por aí. Leva um pão de sal para a Dra. Helena? Ela esquece de comer quando anota.'),
      orlando('E diz que a massa levantou de novo sozinha. Ela vai querer registrar.'),
    ],
    deliver: [
      helena('Pão de sal. Quentinho, ainda. Obrigada. E diga ao Orlando que a massa não é um sintoma. É um sinal.'),
      helena('Eu juro que entendo mais do que consigo explicar.'),
    ],
  },
  {
    id: 'recado-bia', from: 'bia', to: 'tomas', after: 'recado-orlando',
    ask: [
      bia('Pode avisar o Seu Tomás que eu varri o lado de cá? Ele vai reclamar do lado de lá, mas pelo menos eu tentei.'),
      bia('E que não encostei em nada quente. Quase.'),
    ],
    deliver: [
      tomas('A Bia varreu? Do lado de cá, tudo bem. Do lado de lá, nunca varre ninguém. Fica de olho, você, que o pó é teimoso.'),
      tomas('Obrigado pelo recado. Faz tempo que ninguém me traz notícia que não seja ruim.'),
    ],
  },
  {
    id: 'recado-helena', from: 'helena', to: 'orlando', after: 'recado-bia',
    ask: [
      helena('Tenho uma anotação para o Orlando: a massa dele levanta com o compasso do relógio. Pode levar?'),
      helena('Se eu estiver certa, a padaria é o lugar mais seguro da praça. O que é irônico, tratando-se de pão.'),
    ],
    deliver: [
      orlando('A massa levanta no compasso do relógio? Então não sou eu que sou ruim com a receita. Era o relógio!'),
      orlando('Diga à doutora que o pão de hoje é por conta da casa.'),
    ],
  },
];

// A fala de quem está na praça: o recado (pedir ou entregar) quando há um, senão a conversa de sempre.
export function recadoTalk(story, npc, fallback) {
  if (!story.farmOpen) return { lines: fallback };
  const done = (id) => story.seen.includes(id);
  const delivering = RECADOS.find((r) => r.to === npc && done(`${r.id}-1`) && !done(r.id));
  if (delivering) return { lines: delivering.deliver, set: { seen: [...story.seen, delivering.id] } };
  const asking = RECADOS.find((r) => r.from === npc && !done(`${r.id}-1`) && !done(r.id) && (!r.after || done(r.after)));
  if (asking) return { lines: asking.ask, set: { seen: [...story.seen, `${asking.id}-1`] } };
  return { lines: fallback };
}

// ---- interações dos mapas novos ----
const say = (...lines) => ({ lines });
export const CHAPTER_INTERACTIONS = {
  // rua
  cat: () => say(
    narra('O gato cinzento olha para o seu peito, sem piscar.'),
    narra('Quando você estende a mão, ele não foge. Só encosta a cabeça e fecha os olhos.'),
    eu('Você também sente, né? Ela perto.'),
  ),
  plazaSign: () => say(narra('Uma placa nova, pintada à mão: "PRAÇA DO RELÓGIO. Abrigo. Entre sem medo."')),
  zackSign: () => say(narra('Na caixa de correio: "Família do Zack e do Davi". Alguém acrescentou uma carinha sorrindo.')),
  emySign: () => say(narra('"Costura e conserto, Vó Nina." A placa balança, apesar de não haver vento.')),

  // casa do Zack
  zackMom: () => say(
    narra('A mãe do Zack dorme sentada, com o controle da TV ainda na mão.'),
    zack('Eu desliguei a TV, mas não consegui tirar o controle da mão dela. Ela aperta.'),
  ),
  daviDrawings: () => say(
    narra('Desenhos de criança presos na parede: a escola, o sol, a fenda no céu como um olho aberto.'),
    narra('No canto de um deles, um homem alto sem rosto, de dedo na boca. O traço treme, como se quem desenhou estivesse com frio.'),
  ),
  zackToys: () => say(narra('Carrinhos enfileirados, bem alinhados. Uma nave quebrada colada com fita adesiva.')),
  zackTable: () => say(narra('Dois pratos usados e um terceiro, limpo, com um bilhete: "Davi, come tudo". A letra é do Zack.')),
  zackFridge: () => say(eu('Só sobrou leite. O Zack está se virando como pode.')),

  // casa da Emy
  ninaBed: () => say(
    narra('Vó Nina dorme de lado, serena. Na mão fechada, um pedaço de linha vermelha.'),
    emy('Ela nunca saía de casa sem aquela linha. Dizia que era para se achar na volta.'),
  ),
  ninaNotebook: (story) => (story.seen.includes('nina-notebook')
    ? say(narra('O caderno de capa verde, aberto na página do sino. Você já leu o suficiente por hoje.'))
    : { lines: NINA_NOTEBOOK, set: { seen: [...story.seen, 'nina-notebook'] } }),
  ninaSewing: () => say(
    narra('Uma máquina de costura, uniformes remendados, linhas de todas as cores.'),
    narra('Pendurado na parede, um uniforme escolar pequeno, com a etiqueta "Emy, 8 anos".'),
  ),
  ninaTea: () => say(narra('Uma xícara de chá, ainda morna. A Emy deve ter acabado de passar por aqui.')),
  ninaPhoto: () => say(
    narra('Uma foto antiga: uma jovem de cabelo trançado ao lado de um sino pequeno, de bronze escuro.'),
    eu('É o mesmo sino. O da visão. O da torre.'),
  ),

  // praça
  fountain: () => say(narra('O chafariz parou. A água virou espelho, e no espelho a fenda é um traço fino, como um fio de cabelo preto.')),
  clockFace: (story) => say(story.towerDone ? narra('Os ponteiros andam, devagar, e não voltam mais para trás.') : narra('Os ponteiros marcam sete e meia. Um deles treme, como quem quer andar.')),
  stall: () => say(narra('Uma barraca de frutas. As frutas ainda estão frescas, o que é o mais estranho de tudo.')),
  squareBench: () => say(eu('Um banco de praça. Alguém deixou um guarda-chuva dobrado, bem arrumado, como quem volta já.')),
  bakery: () => say(narra('Um cheiro de pão quente atravessa a praça. A padaria está de portas abertas, e ninguém para atender.')),
  squareFallen: () => say(eu('Respirando. A fenda ainda não os soltou.')),
  daviTalk: () => ({ lines: DAVI_AFTER }),
  // A primeira conversa com o Seu Tomás só acontece quando o jogador fala com ele.
  tomasTalk: (story) => (story.seen.includes('square-arrive')
    ? recadoTalk(story, 'tomas', AWAKE_TALK.tomas(story))
    : { lines: SQUARE_ARRIVE, set: { seen: [...story.seen, 'square-arrive'] } }),
  helenaTalk: (story) => recadoTalk(story, 'helena', AWAKE_TALK.helena(story)),
  orlandoTalk: (story) => recadoTalk(story, 'orlando', AWAKE_TALK.orlando(story)),
  biaTalk: (story) => recadoTalk(story, 'bia', AWAKE_TALK.bia(story)),

  // telhado da escola
  roofScorch: () => say(narra('Uma marca queimada, em forma de sino. O concreto em volta está frio demais para um fogo recente.')),
  roofBell: () => say(
    narra('O sino da escola, rachado de ponta a ponta desde a fenda. Uma corda nova pende dele: um fio vermelho, fino, trançado à mão.'),
    emy('Esse fio... parece o da mão da minha avó. Mas deve ser coincidência.'),
    eu('Deve ser.'),
  ),
  roofVent: () => say(narra('Uma ventilação enferrujada. Está morna por dentro, como se algo respirasse lá embaixo.')),
  zackRoof: () => say(zack('Se esse cristal me puxar, eu puxo você de volta. E depois puxo você para casa.')),
  emyRoof: () => say(emy('Toda vez que eu olho o fio no sino, o meu núcleo se mexe. Eu não gosto disso.')),
  roofCrystal: () => ({ lines: ROOF_CRYSTAL, effect: 'takeCrystal' }),

  // torre
  towerGear: () => say(narra('Engrenagens enormes, cada dente do tamanho de uma mão. Estão paradas, mas pulsam, devagar.')),
  towerDesk: () => say(narra('Uma mesa de relojoeiro, ferramentas ainda no lugar. Tem um bilhete: "Se o relógio parar, chame a Nina."')),
  towerWindow: () => say(eu('Dá para ver a escola daqui. O telhado está vazio, por enquanto.')),
  towerBell: (story) => say(story.towerDone ? narra('O sino respira, grave e baixo. Continua vibrando, como se ainda lembrasse.') : narra('O sino é bronze escuro e pequeno demais para o tamanho do som que carrega. Está mudo.')),
  pendulum: (story) => ({ lines: story.towerDone ? [narra('O pêndulo balança, no compasso exato. Tique. Tique.')] : PENDULUM_FROZEN, effect: story.towerDone ? undefined : 'pendulum' }),
};

// Falas que os acontecimentos do capítulo chamam pelo nome.
export const CHAPTER_TALKS = {
  STREET_RETURN, REUNION, DAVI_MEET, NINA_ROOM, EMY_CONFESSION, SQUARE_ARRIVE, TOWER_ENTER, TOWER_DONE,
  SQUARE_AWAKE, SQUARE_PLAN, SCHOOL_CALL, ROOF_ARRIVE, DEFEND_START,
};

// Quem fala no capítulo e o tom da voz, para o retrato e o som.
export const CHAPTER_SPEAKERS = ['Davi', 'Seu Tomás', 'Dra. Helena', 'Orlando', 'Bia'];
