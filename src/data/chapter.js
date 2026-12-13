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
  eu('{susto}Três dias. A fenda me engoliu {triste}três dias sem eu sentir.'),
  narra('Alguém colou papéis nos postes: "Procura-se", "Quem viu?", "Estamos na praça". A tinta ainda está fresca.'),
  eu('{susto}Então tem gente acordada. {sorriso}Gente escrevendo.'),
  narra('Perto do banco, um gato cinzento observa você. Ele não mia. Só olha para o seu peito.'),
];

// ---- o reencontro, na sala de casa ----
export const REUNION = [
  narra('Passos apressados. Duas vozes ao mesmo tempo, na sala.'),
  zack('{feliz}Eu falei! Eu falei {choro}que ele voltava!'),
  emy('{serio}Zack, fala baixo. {preocupado}A mãe dele está dormindo.'),
  zack('{raiva}Três dias! Três dias {choro}sem notícia, {triste}seu... seu...'),
  emy('{sorriso}Ele só estava longe, Zack. {serio}Olha para ele. {feliz}Está inteiro.'),
  eu('{triste}Desculpem. Eu não senti o tempo passar. {preocupado}Alguém olhou a minha mãe?'),
  emy('{sorriso}Todo dia. {triste}Ela respira igual. {sorriso}Eu troquei a manta de manhã.'),
  emy('{preocupado}Mas está diferente. {medo}O ar em volta de você pesa. {serio}Pesa e é calmo, como antes de uma tempestade.'),
  eu('{sorriso}Eu achei o velho. {serio}O núcleo subiu duas classes. Não é mais quebrado: é neutro, cinza. {sorriso}E eu sei segurá-lo.'),
  zack('{susto}Então eu não sou o único esquisito. {sorriso}Olha só.'),
  narra('Zack estende a palma da mão. Uma faísca laranja pula, treme e se apaga, com cheiro de fósforo.'),
  zack('{serio}Aconteceu quando um Distorcido {medo}me encurralou, na casa do meu irmão. {triste}Eu só queria que ele sumisse. {preocupado}Ele sumiu.'),
  emy('{preocupado}O meu é pequeno e frio. {medo}Só se mexe de madrugada. E, quando se mexe, eu ouço ela.'),
  eu('{susto}A fenda?'),
  emy('{medo}Ela fala meu nome inteiro, com sobrenome. {triste}Ninguém nunca me chamou assim.'),
  eu('{preocupado}O velho disse que ela escolheu falar comigo. {serio}Parece que escolheu falar com vocês também.'),
  zack('{feliz}Meu irmão acordou, sabia? {susto}Ele nunca caiu. Ficou de pé em casa o tempo todo, {preocupado}desenhando.'),
  emy('{triste}E a minha avó continua dormindo. {sorriso}Eu fiz uma cama para ela, perto da janela. Vem ver.'),
  emy('{preocupado}Ela deixou um caderno. Quero que você leia. {triste}Eu li três vezes e ainda não sei o que pensar.'),
  zack('{sorriso}Primeiro a minha casa, depois a dela. {preocupado}Meu irmão não para de perguntar do "{sorriso}menino que brilha".'),
  eu('{sorriso}Eu vou com vocês.'),
  narra('Antes de sair, você olha para o sofá. A mão da sua mãe escorregou da manta. Você a cobre de novo.'),
  eu('{triste}Eu volto logo, mãe.'),
];

// ---- casa do Zack ----
export const DAVI_MEET = [
  narra('Um menino pequeno espia por trás do sofá, com um lápis atrás da orelha.'),
  zack('{sorriso}Davi, sai daí. É o meu amigo. {feliz}Aquele que a gente esperava.'),
  davi('{susto}Você é o que brilha.'),
  eu('{sorriso}Mais ou menos. {triste}Hoje eu brilho pouco.'),
  davi('{sorriso}O Zack também brilha. {preocupado}Só que sai fumaça.'),
  zack('{susto}Davi!'),
  narra('Davi ri baixinho e mostra um bloco de desenhos, apertado contra o peito.'),
  davi('{preocupado}Eu desenhei o homem do telhado. {triste}Ninguém quer ver.'),
  eu('{serio}Eu quero.'),
  davi('{neutro}Ele fica em cima da escola, de noite. {medo}Não tem rosto. Tem um sino na mão, mas não bate nele.'),
  davi('{medo}Ele olhou para a minha janela e {susto}fez "shhh", assim. Depois some.'),
  zack('{susto}Você nunca tinha me contado isso.'),
  davi('{preocupado}Você ia ficar bravo.'),
  zack('{raiva}...Eu ia ficar com medo. {preocupado}É diferente.'),
  narra('Davi arranca uma folha do bloco e dobra no formato de um sino. Entrega a você.'),
  davi('{sorriso}É pra dar sorte. {triste}Foi o que a mamãe dizia antes de dormir.'),
  eu('{sorriso}Obrigado, Davi. Eu vou {serio}cuidar dele.'),
  zack('{sorriso}Cuida de nós também. Vem, a Emy está esperando.'),
];

export const DAVI_AFTER = [
  davi('{sorriso}O sino de papel fica no seu bolso. Assim ele não escapa.'),
  davi('{preocupado}Se o homem voltar, eu aviso. {sorriso}Ele não sabe que eu sei desenhar.'),
];

// ---- casa da Emy ----
export const NINA_ROOM = [
  narra('Um quarto pequeno, com cheiro de lavanda e chá. A avó da Emy dorme sob uma colcha de retalhos.'),
  emy('{triste}Ela era costureira. Fez metade dos uniformes da escola. {choro}Nunca me contou que também sabia de outras coisas.'),
  emy('{serio}Deixou o caderno aberto na mesa, naquela página. Leia.'),
];

export const NINA_NOTEBOOK = [
  narra('Caderno de capa verde, letra inclinada. A página tem uma data apagada.'),
  narra('"O sino da escola não é da escola. É mais velho do que a rua. A escola foi construída ao redor dele."'),
  narra('"Cada vez que ele bate, o céu confere se o selo está inteiro. Um dia vai bater e o selo não vai responder."'),
  narra('Na página seguinte, a letra aperta: "O relógio da praça marca o compasso. Se ele parar, é sinal."'),
  narra('Mais abaixo, sublinhado duas vezes: "Quem oferecer ajuda de rosto coberto, não aceite. Quem oferecer ajuda sem pedir nada, desconfie."'),
  emy('{preocupado}Eu não sei o que ela sabia. {medo}Mas escreveu isso antes de tudo começar.'),
  eu('{serio}O velho me falou de gente que caça. Gente que sabe o que um núcleo vale.'),
  emy('{preocupado}Você acha que é essa a gente de que ela fala?'),
  eu('{serio}Eu acho que sua avó viu mais do que contou.'),
];

export const EMY_CONFESSION = [
  emy('{preocupado}Posso te contar uma coisa que eu não contei nem para o Zack?'),
  eu('{serio}Pode.'),
  emy('{preocupado}Quando o meu núcleo se mexe, {medo}eu ouço um sino. Longe, como debaixo d\'água. {susto}E uma voz que diz: "Falta pouco".'),
  emy('{preocupado}Eu não sei se é a fenda, {medo}ou se sou eu, ou se é a minha avó {triste}tentando me avisar.'),
  eu('{serio}Eu ouvi parecido. Três pedras me mostraram o que ela lembra. {preocupado}Mas nenhuma falou de falta pouco.'),
  zack('{medo}Falta pouco para quê?'),
  emy('{preocupado}Essa é a parte que eu não entendo.'),
  narra('Você olha a avó dela, que dorme, e a mão fechada segurando um pedaço de linha vermelha.'),
  eu('{serio}A praça tem a resposta. O relógio que ela mencionou. {sorriso}Vamos lá.'),
];

// ---- a praça ----
export const SQUARE_ARRIVE = [
  narra('A Praça do Relógio. O chafariz parou de correr. A torre, ao fundo, marca sete e meia.'),
  narra('Um homem de macacão cinza, de meia-idade, varre o chão como se aquilo ainda importasse.'),
  tomas('{serio}Quem vem lá? {sorriso}Se for de dia, é gente. {preocupado}Se for de noite, é pior.'),
  zack('{feliz}Seu Tomás! O zelador da escola!'),
  tomas('{susto}Zack. Emy. {preocupado}E esse aí é o que sumiu, não é? O que apareceu brilhando na sala de aula.'),
  eu('{sorriso}Eu mesmo. {serio}Como o senhor está de pé?'),
  tomas('{neutro}Eu estava no porão, na caldeira, quando o céu rachou. {medo}O ruído foi tão grande que ficou um zumbido, mas eu continuei de pé. {sorriso}Não tenho núcleo. Tenho teimosia.'),
  tomas('{serio}Faz três dias que eu varro e escuto. {preocupado}O relógio parou na hora em que a fenda abriu. {medo}Mas, de madrugada, os ponteiros andam para trás.'),
  emy('{serio}A minha avó escreveu que o relógio marca o compasso.'),
  tomas('{susto}Escreveu? {sorriso}Sua avó era uma mulher inteligente. {medo}Eu tinha medo dela.'),
  tomas('{serio}A torre está trancada por dentro, e a chave eu perdi, mas a tranca é velha. {sorriso}Se alguém tem o jeito, a porta cede.'),
  eu('{serio}Eu tento.'),
  tomas('{serio}Tente com cuidado. Quando ele ficou parado, {preocupado}ouvi um tilintar vindo lá de cima. {medo}Uma coisa metálica andando num piso de madeira.'),
];

export const TOWER_ENTER = [
  narra('A tranca estala sozinha quando você encosta a mão. Dentro, o ar é frio e tem gosto de ferro.'),
  zack('{serio}Eu fico aqui embaixo, com a Emy. Se algo descer, {preocupado}a gente grita.'),
  emy('{preocupado}Cuidado com as engrenagens. Elas parecem paradas, {medo}mas se mexem quando ninguém olha.'),
  eu('{preocupado}Se eu errar aqui, {medo}não tem velho para me segurar.'),
  zack('{sorriso}Então não erra. {preocupado}Ou erra devagar.'),
];

export const PENDULUM_FROZEN = [
  narra('Um pêndulo enorme, preso no meio do movimento por uma crosta roxa e fina, como gelo de outra cor.'),
  narra('O Ícor da fenda endureceu em volta dele. Para soltar, é preciso empurrar com um núcleo que saiba o que é.'),
  eu('{serio}Respira. {neutro}Uma coisa pequena para proteger. {triste}Casa, mãe, os dois lá embaixo.'),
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
  eu('{susto}Está firme. {feliz}Eu consegui segurar sem estourar. {sorriso}É isso que o velho quis dizer com controle.'),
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
  eu('{medo}Ele sabe que eu estou aqui.'),
  narra('A silhueta ergue um dedo diante da boca, como Davi disse. Depois sumiu.'),
];

export const TOWER_DONE = [
  eu('{susto}O homem do telhado. {medo}Ele é real.'),
  narra('Os degraus da torre vibram. Lá embaixo, Zack chama seu nome.'),
  zack('{susto}Ei! Desce! {medo}A praça está se mexendo!'),
];

// ---- o fim do capítulo ----
export const SQUARE_AWAKE = [
  narra('Quando você chega ao chão da praça, o chafariz está jorrando.'),
  narra('Portas se abrem. Vozes. Passos incertos de gente que não sabe quanto tempo dormiu.'),
  tomas('{susto}Eu não acredito. O relógio andou e o povo acordou. {triste}Pelo menos esses.'),
  helena('{sorriso}Eu sou a doutora Helena, do posto de saúde. {serio}Quantos de vocês têm algo estranho no peito?'),
  narra('Ela olha para você e para Zack e Emy, e entende sem ouvir resposta.'),
  helena('{serio}Três. {preocupado}Eu vou precisar anotar isso. Quando o sino bateu, {susto}só acordaram na praça os que têm algo no peito.'),
  eu('{preocupado}E os outros?'),
  helena('{triste}Continuam dormindo, {preocupado}mas vivos. Eu vi minha mãe respirar enquanto o sino batia. {sorriso}Ela respirou melhor, como se escutasse.'),
  orlando('{sorriso}Da padaria sobrou pão. Muito pão. {preocupado}Eu não consegui parar de assar enquanto todo mundo dormia. {sorriso}Quem tem fome, venha.'),
  bia('{susto}Ei! Eu estava na sala quando a fenda abriu. {preocupado}Lembro de você olhando para a janela.'),
  bia('{triste}Eu caí. Acordei hoje. {preocupado}Meu corpo todo formiga.'),
  eu('{serio}Você tem um núcleo?'),
  bia('{preocupado}Eu... não sei. {medo}Tem uma coisa quente. {sorriso}Eu achava que era sede.'),
  tomas('{sorriso}Vamos fazer da praça um abrigo. {feliz}Eu tenho a chave do depósito e muita vassoura.'),
  zack('{serio}Vocês viram o homem do telhado?'),
  helena('{preocupado}Eu vi uma luz na escola ontem, de madrugada. {triste}Pensei que fosse eu, dormindo em pé.'),
  tomas('{serio}Se ele tocar aquele sino de novo, a gente não vai ouvir, {medo}a gente vai sentir.'),
];

export const SQUARE_PLAN = [
  helena('{preocupado}Os Campos da Fenda ficaram agitados depois do toque do relógio. As sombras estão voltando, {medo}mais densas e em bando.'),
  helena('{triste}Eu não peço que vocês arrisquem a vida. {serio}Mas quem tem núcleo é quem pode proteger a praça.'),
  zack('{serio}A gente treina. Eu, a Emy, a Bia. {sorriso}Aprende a segurar o que sai do peito antes que o peito decida por nós.'),
  emy('{serio}E você volta ao velho. {preocupado}Quando estiver mais forte, mais perto daquilo que ele chamou de energizado.'),
  eu('{serio}Eu volto aos Campos. Mas desta vez eu sei o que procurar: Ícor, pedra e o homem do sino.'),
  zack('{preocupado}Sem sumir três dias dessa vez, {sorriso}tá?'),
  eu('{sorriso}Prometo. {triste}Três dias já são suficientes para uma vida.'),
  narra('A praça acorda aos poucos. No alto da torre, o sino ainda vibra baixinho.'),
  narra('E, muito longe, na escola, alguém espera.'),
];

export const CHAPTER_END = 'Fim do Capítulo 2: a Praça do Relógio';

// ============ Capítulo 3: o telhado ============
// A escola, de dia, e algo deixado lá em cima sem que ninguém pedisse. O homem do telhado continua sem rosto e sem nome.
export const SCHOOL_CALL = [
  helena('{preocupado}Eu preciso dizer uma coisa antes que vocês saiam para os Campos. Ontem de madrugada, {medo}o sino da escola bateu.'),
  tomas('{serio}Sino da escola não bate sozinho. {preocupado}A corda arrebentou faz uns vinte anos, e eu mesmo nunca troquei.'),
  zack('{preocupado}O Davi falou do homem do telhado. {medo}Da escola. Do sino.'),
  emy('{preocupado}E a minha avó escreveu que o sino não é da escola.'),
  eu('{serio}Então eu preciso ver aquele telhado.'),
  emy('{serio}Nós vamos com você. {sorriso}Dessa vez ninguém some por três dias.'),
  helena('{preocupado}Vão de dia. O que quer que seja, {medo}parece preferir a noite.'),
  narra('O portão da escola, trancado desde a fenda, está entreaberto. Alguém o abriu por dentro.'),
];

export const ROOF_ARRIVE = [
  narra('A escada termina numa porta de ferro, e a porta num telhado cinza, sem sombra, sob o céu rachado.'),
  zack('{preocupado}Ninguém. Nem pegada. {medo}Nem pássaro.'),
  emy('{susto}Olha o chão. {preocupado}Aquela marca queimada tem a forma de um sino.'),
  narra('No centro da marca, um cristal do tamanho de um punho. Ciano, quase branco, pulsando no mesmo ritmo do seu peito.'),
  eu('{susto}Ele está batendo {medo}igual ao meu núcleo.'),
];

export const ROOF_CRYSTAL = [
  narra('O cristal é frio. Não queima, não vibra. Só espera.'),
  emy('{medo}Não toca. {serio}A minha avó escreveu: quem oferecer ajuda sem pedir nada, desconfie.'),
  eu('{preocupado}Ninguém está me oferecendo. {neutro}Ele só está aqui.'),
  zack('{serio}Um cristal largado num telhado, bem em cima de uma marca de sino. {preocupado}Isso tem cara de isca.'),
  eu('{serio}Pode ser. Mas o velho disse que o próximo passo do núcleo pede um cristal assim.'),
  eu('{preocupado}E, se eu deixar aqui, outra pessoa acha. {triste}Alguém que não tem ninguém para avisar.'),
  emy('{serio}Então leva. {medo}Mas se ele puxar você para algum lugar...'),
  eu('{sorriso}Vocês me puxam de volta. Os dois.'),
  zack('{sorriso}Combinado. {preocupado}Mas eu avisei.'),
];

export const CRYSTAL_TAKEN = [
  narra('O frio sobe pelo seu braço sem doer. O núcleo responde com uma batida só, funda: um fio ciano no meio do preto.'),
  narra('No alto da escola, o sino bate sozinho. Uma vez. A marca queimada no chão se apaga como se nunca tivesse existido.'),
  zack('{susto}Isso não fui eu. {medo}Eu não encostei em nada.'),
  emy('{susto}Olha lá, para o oeste. {medo}Os Campos...'),
  narra('Daqui de cima, a trilha que sai dos Campos está escura de ponta a ponta. Uma mancha se arrasta devagar, em direção à cidade.'),
  eu('{medo}Elas estão indo para a praça.'),
  emy('{medo}O Davi está lá. {susto}A Dra. Helena. {choro}O Seu Tomás.'),
  zack('{raiva}Corre! {serio}Eu pego o atalho pela cerca!'),
];

export const DEFEND_START = [
  narra('A praça está em alvoroço. O Seu Tomás segura uma vassoura diante do chafariz, firme como uma lança.'),
  tomas('{susto}Chegou na hora, rapaz! {preocupado}Elas vêm da trilha. {medo}São muitas, e andam juntas.'),
  helena('{serio}Quem tem núcleo fica na frente. {preocupado}Os outros atrás de mim, para a padaria. {raiva}Agora!'),
  orlando('{medo}Eu tranquei a porta! Ela range, {serio}mas aguenta!'),
  zack('{raiva}Eu seguro o lado do chafariz.'),
  emy('{serio}E eu fico com o Davi e as crianças.'),
  eu('{serio}Uma coisa pequena para proteger. Dessa vez, {raiva}a praça inteira.'),
  narra('A primeira sombra cruza a calçada, devagar, olhando para o seu peito.'),
];

export const DEFEND_SECOND = [
  narra('A primeira cai. Atrás dela, uma sombra mais densa, que respira junto com a anterior, se levanta.'),
  eu('{dor}Mais uma. {serio}Respira. Não empurra, deixa subir.'),
];

export const DEFEND_LOST = [
  narra('O mundo escurece por um instante. Zack puxa você pelo braço, e a Emy gruda um pano molhado na sua testa.'),
  emy('{sorriso}Respira. Você não perdeu nada, só o fôlego. {serio}Tenta de novo.'),
];

export const DEFEND_END = [
  narra('A última sombra se desfaz em fumaça roxa. O cristal no seu bolso pulsa devagar até se acalmar.'),
  tomas('{serio}Eu varri esta praça três dias. {raiva}Agora vou varrer isto também.'),
  helena('{sorriso}Ninguém ferido. {susto}E o povo da padaria respirou diferente quando você passou. {sorriso}Anotei.'),
  bia('{feliz}Eu vi! A coisa quente saiu de mim e {susto}queimou o toldo. {triste}Desculpa, Orlando.'),
  orlando('{preocupado}O toldo era velho. {sorriso}Pode queimar o resto, só não a padaria.'),
  emy('{preocupado}Eu ouvi de novo. "Falta pouco". {medo}Mais perto.'),
  eu('{serio}Quem deixou o cristal sabia que eu ia subir lá. {medo}Sabia o dia. {preocupado}Sabia o meu núcleo.'),
  zack('{preocupado}Ou sabia que {sorriso}a gente ia discutir se pegava ou não.'),
  narra('Ninguém na praça olha para a escola. Só você. No alto do telhado, uma silhueta ergue o dedo diante da boca.'),
  eu('{serio}O cristal é só metade do caminho. Preciso do velho, {preocupado}e de muito mais Ícor.'),
];

export const CHAPTER3_END = 'Fim do Capítulo 3: O Telhado';

// ---- falas livres dos moradores, depois que a praça acorda ----
export const AWAKE_TALK = {
  tomas: (story) =>
    story.farmOpen
      ? [tomas('{sorriso}A praça é minha agora. Quando vocês voltarem dos Campos, eu estarei aqui, varrendo.')]
      : [tomas('{feliz}O relógio andou. Ouça só: tique, tique. {sorriso}Faz três dias que eu esperava esse barulho.')],
  helena: () => [
    helena('{sorriso}Se o seu núcleo doer demais, venha. Eu não entendo o que ele é, {triste}mas entendo o que dói.'),
    helena('{serio}Eu vou anotar tudo. {triste}Alguém vai precisar um dia.'),
  ],
  orlando: () => [
    orlando('{preocupado}Sobrou farinha para mais dois dias. {triste}Depois disso, eu não sei o que a gente come.'),
    orlando('{preocupado}A massa levanta sozinha desde o dia do sino. {medo}Eu preferia que não levantasse.'),
  ],
  bia: () => [
    bia('{serio}Eu quero aprender a segurar essa coisa quente que tenho no peito. {raiva}Se eles chegarem à barricada, eu não quero só olhar.'),
    bia('{sorriso}Zack, você me ensina? {preocupado}Rápido. {triste}Eu não tenho muito tempo.'),
  ],
};

// ---- recados da praça: missões secundárias que o velho cobra antes de cada refino ----
// Cada recado tem duas conversas: quem pede e quem recebe. Um só libera o seguinte, para não virem todos de uma vez.
export const RECADOS = [
  {
    id: 'recado-orlando', from: 'orlando', to: 'helena', after: null,
    ask: [
      orlando('{sorriso}Ei, você que anda por aí. Leva um pão de sal para a Dra. Helena? {preocupado}Ela esquece de comer quando anota.'),
      orlando('{neutro}E diz que a massa levantou de novo sozinha. {sorriso}Ela vai querer registrar.'),
    ],
    deliver: [
      helena('{feliz}Pão de sal. Quentinho, ainda. {sorriso}Obrigada. E diga ao Orlando que {serio}a massa não é um sintoma. É um sinal.'),
      helena('{triste}Eu juro que entendo mais do que consigo explicar.'),
    ],
  },
  {
    id: 'recado-bia', from: 'bia', to: 'tomas', after: 'recado-orlando',
    ask: [
      bia('{sorriso}Pode avisar o Seu Tomás que eu varri o lado de cá? {preocupado}Ele vai reclamar do lado de lá, {sorriso}mas pelo menos eu tentei.'),
      bia('{sorriso}E que não encostei em nada quente. {preocupado}Quase.'),
    ],
    deliver: [
      tomas('{susto}A Bia varreu? {sorriso}Do lado de cá, tudo bem. Do lado de lá, nunca varre ninguém. {serio}Fica de olho, você, que o pó é teimoso.'),
      tomas('{sorriso}Obrigado pelo recado. {triste}Faz tempo que ninguém me traz notícia que não seja ruim.'),
    ],
  },
  {
    id: 'recado-helena', from: 'helena', to: 'orlando', after: 'recado-bia',
    ask: [
      helena('{serio}Tenho uma anotação para o Orlando: a massa dele levanta com o compasso do relógio. {sorriso}Pode levar?'),
      helena('{preocupado}Se eu estiver certa, a padaria é o lugar mais seguro da praça. {sorriso}O que é irônico, tratando-se de pão.'),
    ],
    deliver: [
      orlando('{susto}A massa levanta no compasso do relógio? {feliz}Então não sou eu que sou ruim com a receita. Era o relógio!'),
      orlando('{feliz}Diga à doutora que o pão de hoje é por conta da casa.'),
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
    eu('{preocupado}Você também sente, né? {medo}Ela perto.'),
  ),
  plazaSign: () => say(narra('Uma placa nova, pintada à mão: "PRAÇA DO RELÓGIO. Abrigo. Entre sem medo."')),
  zackSign: () => say(narra('Na caixa de correio: "Família do Zack e do Davi". Alguém acrescentou uma carinha sorrindo.')),
  emySign: () => say(narra('"Costura e conserto, Vó Nina." A placa balança, apesar de não haver vento.')),

  // casa do Zack
  zackMom: () => say(
    narra('A mãe do Zack dorme sentada, com o controle da TV ainda na mão.'),
    zack('{triste}Eu desliguei a TV, mas não consegui tirar o controle da mão dela. {choro}Ela aperta.'),
  ),
  daviDrawings: () => say(
    narra('Desenhos de criança presos na parede: a escola, o sol, a fenda no céu como um olho aberto.'),
    narra('No canto de um deles, um homem alto sem rosto, de dedo na boca. O traço treme, como se quem desenhou estivesse com frio.'),
  ),
  zackToys: () => say(narra('Carrinhos enfileirados, bem alinhados. Uma nave quebrada colada com fita adesiva.')),
  zackTable: () => say(narra('Dois pratos usados e um terceiro, limpo, com um bilhete: "Davi, come tudo". A letra é do Zack.')),
  zackFridge: () => say(eu('{triste}Só sobrou leite. {preocupado}O Zack está se virando como pode.')),

  // casa da Emy
  ninaBed: () => say(
    narra('Vó Nina dorme de lado, serena. Na mão fechada, um pedaço de linha vermelha.'),
    emy('{triste}Ela nunca saía de casa sem aquela linha. {choro}Dizia que era para se achar na volta.'),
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
    eu('{susto}É o mesmo sino. {medo}O da visão. O da torre.'),
  ),

  // praça
  fountain: () => say(narra('O chafariz parou. A água virou espelho, e no espelho a fenda é um traço fino, como um fio de cabelo preto.')),
  clockFace: (story) => say(story.towerDone ? narra('Os ponteiros andam, devagar, e não voltam mais para trás.') : narra('Os ponteiros marcam sete e meia. Um deles treme, como quem quer andar.')),
  stall: () => say(narra('Uma barraca de frutas. As frutas ainda estão frescas, o que é o mais estranho de tudo.')),
  squareBench: () => say(eu('{neutro}Um banco de praça. Alguém deixou um guarda-chuva dobrado, bem arrumado, {triste}como quem volta já.')),
  bakery: () => say(narra('Um cheiro de pão quente atravessa a praça. A padaria está de portas abertas, e ninguém para atender.')),
  squareFallen: () => say(eu('{triste}Respirando. A fenda ainda não os soltou.')),
  daviTalk: () => ({ lines: DAVI_AFTER }),
  // O que o abrigo construiu.
  gardenPlot: () => say(narra('Terra remexida, fileiras tortas. Alguém rega isto todo dia.')),
  well: () => say(narra('O poço velho foi destampado. A água sobe turva, e depois clara.')),
  scarecrow: () => say(eu('{neutro}Um espantalho com a camisa de alguém. {triste}Prefiro não perguntar de quem.')),
  longTable: () => say(narra('Uma mesa comprida, feita de portas. Há mais pratos do que comida.')),
  medTent: () => say(narra('Lona e cheiro de álcool. Cada frasco está anotado.')),
  sacks: () => say(narra('Sacos de grão, contados e recontados a giz.')),
  workbench: () => say(narra('A bigorna ainda está quente. Pregos tortos esperam para ser endireitados.')),
  woodpile: () => say(narra('Lenha empilhada com cuidado. Parte dela já foi cadeira.')),
  shack: () => say(narra('Paredes de tábua, telhado de chapa. Pela janela, uma luz acesa.')),
  clothesline: () => say(narra('Roupa no varal. Faz tempo que você não via algo tão comum.')),
  watchtower: () => say(narra('A torre de vigia range. De lá se vê a fenda por inteiro.')),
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
    emy('{preocupado}Esse fio... parece o da mão da minha avó. {triste}Mas deve ser coincidência.'),
    eu('{preocupado}Deve ser.'),
  ),
  roofVent: () => say(narra('Uma ventilação enferrujada. Está morna por dentro, como se algo respirasse lá embaixo.')),
  zackRoof: () => say(zack('{serio}Se esse cristal me puxar, eu puxo você de volta. {sorriso}E depois puxo você para casa.')),
  emyRoof: () => say(emy('{preocupado}Toda vez que eu olho o fio no sino, o meu núcleo se mexe. {medo}Eu não gosto disso.')),
  roofCrystal: () => ({ lines: ROOF_CRYSTAL, effect: 'takeCrystal' }),

  // torre
  towerGear: () => say(narra('Engrenagens enormes, cada dente do tamanho de uma mão. Estão paradas, mas pulsam, devagar.')),
  towerDesk: () => say(narra('Uma mesa de relojoeiro, ferramentas ainda no lugar. Tem um bilhete: "Se o relógio parar, chame a Nina."')),
  towerWindow: () => say(eu('{neutro}Dá para ver a escola daqui. {preocupado}O telhado está vazio, por enquanto.')),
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
