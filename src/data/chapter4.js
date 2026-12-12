// Capítulo 4: "Os Dias Contados". A cidade tenta sobreviver, o herói e os amigos procuram comida, remédio e
// sobreviventes, e no décimo dia chega Nobilis. Só texto e dados: as cenas ficam em scenes/chapter4Script.js.
import { choiceOf } from '../logic/moons.js';

const eu = (text) => ({ speaker: 'Você', text });
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });
const tomas = (text) => ({ speaker: 'Seu Tomás', text });
const helena = (text) => ({ speaker: 'Dra. Helena', text });
const orlando = (text) => ({ speaker: 'Orlando', text });
const bia = (text) => ({ speaker: 'Bia', text });
const marta = (text) => ({ speaker: 'Marta', text });
const caio = (text) => ({ speaker: 'Caio', text });
const alvaro = (text) => ({ speaker: 'Seu Álvaro', text });
const lia = (text) => ({ speaker: 'Lia', text });
const mae = (text) => ({ speaker: 'Mãe', text });
const nobilis = (text) => ({ speaker: 'Nobilis', text });
const narra = (text) => ({ text });
const say = (...lines) => ({ lines });

// Quanto é preciso juntar antes de a praça poder contar com isso.
export const FOOD_NEEDED = 5;
export const MEDICINE_NEEDED = 3;
export const RESCUE_NEEDED = 3;

const count = (story, prefix) => story.seen.filter((id) => id.startsWith(prefix)).length;
export const foodCount = (story) => Math.min(FOOD_NEEDED, count(story, 'food-'));
export const medicineCount = (story) => Math.min(MEDICINE_NEEDED, count(story, 'med-'));
export const rescuedCount = (story) => Math.min(RESCUE_NEEDED, count(story, 'rescue-'));

// ---- o pedido da praça ----
export const CH4_CALL = [
  helena('Dez dias desde o sino. A despensa da praça já vê o fundo.'),
  orlando('A farinha acabou ontem. Pão sem farinha é só esperança com cheiro bom.'),
  tomas('A Avenida do Leste nunca fechou direito. O Mercado e o Posto de Saúde ficam lá. Se ainda há comida inteira, é lá.'),
  helena('E remédio. Tenho gente na praça que depende de insulina e de gaze limpa.'),
  zack('A gente vai. A gente sempre vai.'),
  emy('E volta com sacola cheia.'),
  helena('O portão do leste está aberto. O Seu Tomás tirou a corrente.'),
  eu('Primeiro o Mercado.'),
];

// ---- chegadas: Zack e Emy seguem o herói e comentam cada lugar ----
export const AVENUE_ARRIVE = [
  narra('A Avenida do Leste. Toldos rasgados, vitrines cheias de poeira roxa, gente caída na calçada com um fio de Ícor sobre a cabeça.'),
  zack('Você viu isso? Todo mundo está deitado do mesmo lado. Virados para o sino.'),
  emy('Ou para o que o sino chama. Fica perto, Zack.'),
];
export const MARKET_ARRIVE = [
  narra('O Mercado está de pé, mas ninguém o atende. A luz fria das geladeiras apagadas deixa tudo azulado.'),
  zack('Eu juro que ouvi uma coisa se mexer lá no fundo.'),
  emy('Você ouve coisas desde o primeiro dia.'),
  zack('E estive certo em metade delas!'),
];
export const CLINIC_ARRIVE = [
  narra('O Posto de Saúde cheira a álcool e a poeira. As macas estão feitas. Falta quem as use.'),
  emy('Procure o que a Dra. Helena descreveu. Gaze, antibiótico, insulina. Eu fico de olho na porta.'),
];
export const FOREST_ARRIVE = [
  narra('A Floresta. A luz entra em fatias entre os troncos. Há pegadas pequenas e outras maiores, todas indo para o leste.'),
  zack('Não gosto de mata. Mata tem pouco lugar para correr.'),
  emy('Mata tem lugar para se esconder. É o que eles estão fazendo.'),
  eu('Três sobreviventes, a Dra. Helena disse. Vamos achá-los antes que as sombras achem.'),
];

// ---- a Avenida ----
const FALLEN = [
  narra('Alguém caído, respirando devagar, com um fio escuro de Ícor sobre a cabeça. A fenda ainda segura essa pessoa.'),
  eu('Eu volto para buscar vocês. Prometo.'),
];

// Uma busca: acha uma coisa uma vez só; depois, só um comentário.
const search = (id, found, progress) => (story) => {
  if (story.seen.includes(id)) return say(narra('Já vasculhado. Só sobrou poeira e o eco dos próprios passos.'));
  const next = { ...story, seen: [...story.seen, id] };
  return { lines: [...found, narra(progress(next))], set: { seen: next.seen } };
};
const food = (story) => `Comida para a praça: ${foodCount(story)}/${FOOD_NEEDED}.`;
const medicine = (story) => `Remédio para a praça: ${medicineCount(story)}/${MEDICINE_NEEDED}.`;

// A caixa do Mercado esconde uma sombra: a luta vem antes do achado (scenes/chapter4Script.js, `crateAmbush`).
export const CRATE_WARN = [narra('Você levanta a tampa da caixa. Debaixo das batatas, a fumaça roxa se enrola... e abre dois olhos.')];
export const CRATE_FOUND = [narra('Com a sombra no chão, a caixa mostra o que guardava: batata e cebola, já com broto, mas dá para cozinhar.')];

// ---- sobreviventes: o primeiro encontro, a luta de guarda e o resgate ----
export const MARTA_MEET = [
  marta('Quem é? Fique longe! Tenho uma faca. É uma faca pequena, mas tenho.'),
  eu('Sou da cidade. Estamos reunindo quem sobrou. A praça tem comida e uma médica.'),
  marta('Praça? Tem gente de pé lá? Meu filho, o Caio, correu para o norte atrás do gato e eu não alcancei.'),
  zack('Fica atrás da gente. Tem uma coisa na moita.'),
  narra('Uma Sombra Espreitadora sai de trás da árvore caída. Ela se encolhe, junta Ícor num ponto só... e espera.'),
];
export const MARTA_SAVED = [
  marta('Você... você a derrubou. Em segundos.'),
  eu('Vá para o acampamento do Seu Álvaro, a leste. Lá é seguro.'),
  marta('Eu fico perto do meu filho, se você o achar. Mas, moço: tem uma coisa na mata à noite que não parece sombra. Vai com cuidado.'),
];
export const CAIO_MEET = [
  caio('Psiu! Sem barulho. A coisa preta está atrás da pedra e não me viu.'),
  eu('Você é o Caio? Sua mãe te procura, ao sul.'),
  caio('Ela está bem? Corri atrás do Bolinha e ele sumiu na fumaça roxa. Eu voltei sem ele.'),
  narra('A pedra se mexe. É uma Sombra Carapaça, dura como casco. A onda de Ícor mal a arranha: só o poder concentrado atravessa.'),
];
export const CAIO_SAVED = [
  caio('Ela quase me pegou! Você fez um barulho de... tipo um trovão pequeno!'),
  eu('Já passou. Agora vá para o sul, sua mãe espera.'),
  caio('Mas e o Bolinha? Ele é só um gato. Ele não sabe se esconder.'),
];
export const BOLINHA_PROMISE = [
  eu('Eu procuro. Se ele estiver em algum lugar da cidade, eu acho.'),
  caio('Promete mesmo? Mão no peito?'),
  eu('Mão no peito.'),
  caio('Então eu espero. E fico bonzinho.'),
];
export const BOLINHA_TRUTH = [
  eu('Não vou mentir: eu não sei se ele voltou. A fumaça levou muita coisa.'),
  caio('...'),
  caio('Minha mãe diz que a gente precisa ouvir o que ninguém quer dizer. Obrigado por dizer.'),
];
export const ALVARO_MEET = [
  alvaro('Pare aí, garoto. Mãos onde eu veja. Eu cortei lenha a vida toda, e aprendi: quem anda quieto na mata ou é caça ou é caçador.'),
  eu('Sou da cidade. A praça tem comida e uma médica.'),
  alvaro('Dez dias que eu junto gente aqui. A lenha está acabando, e a comida também. Se a praça abre as portas, a gente vai.'),
  alvaro('Escuta antes: de madrugada passou por aqui um homem. Casaco longo, cor de vinho. Parou diante da fogueira e olhou para cada um de nós como quem conta moedas.'),
  alvaro('Quando ele se afastou, as sombras da mata se ajoelharam. Eu vi. Ajoelharam.'),
  narra('Ele deixou um cartão preto, de bordas douradas. Uma palavra, em letra elegante: "NOBILIS".'),
];
export const CARD_SHOW = [
  eu('Isto a Dra. Helena precisa ver.'),
  alvaro('Faz bem. Um nome na mão de quem sabe é melhor que um nome no bolso de quem tem medo.'),
];
export const CARD_KEEP = [
  eu('Fico com ele por enquanto. Se eu mostrar, a praça entra em pânico.'),
  alvaro('Segredo pesa, garoto. Mas eu também guardo coisas. Só não deixe o peso te curvar.'),
];
export const CARD_PROMPT = 'O cartão preto de Nobilis. O que você faz com ele?';

// ---- o Posto: a Lia, escondida embaixo da maca ----
export const LIA_HINT = [
  narra('Uma maca vazia. O lençol se mexe sozinho. Debaixo dela, dois olhos grandes e um joelho ralado.'),
  lia('Você é de verdade? Ou é das sombras?'),
  eu('De verdade. Quem é você?'),
  lia('Lia. Minha avó está lá atrás, na outra sala, dormindo. A Dra. Helena sempre dá o remédio gelado para ela. Da geladeira dos fundos.'),
  lia('Eu não consegui abrir a geladeira. Se você achar o remédio, volta aqui?'),
];
export const LIA_ASK = [
  lia('Você achou! Posso levar um para a minha avó? Só um. Ela toma de manhã.'),
  narra('São quatro frascos. A praça precisa de três. O quarto seria exatamente o da Lia.'),
];
export const LIA_PROMPT = 'Quatro frascos de insulina. A Lia pede um para a avó dela.';
export const LIA_GIVE = [
  eu('Toma. Esse é da sua avó. Vamos levar vocês duas para a praça.'),
  lia('Obrigada! Eu sabia que você era de verdade.'),
];
export const LIA_KEEP = [
  eu('Eu preciso levar os quatro. A praça tem gente que depende deles.'),
  lia('...Tá bom. A Dra. Helena vai ajudar a vovó, né?'),
  eu('Eu prometo que ela vai ver a sua avó.'),
];

// ---- as entregas à praça ----
export const FOOD_DELIVERED = [
  narra('A praça cheira a sopa pela primeira vez em uma semana. O Orlando mexe a panela com os olhos molhados.'),
  orlando('Farinha! Vocês não sabem o que fizeram. Amanhã tem pão, e eu vou chorar na massa, e vai ficar melhor por isso.'),
  helena('Dividi tudo por pessoa. Dá para três dias com folga. Obrigada, de verdade.'),
  tomas('Menino, a chave do Posto de Saúde estava no meu molho. Eu tinha esquecido. Tome.'),
  eu('Amanhã eu vou ao Posto.'),
];

export function medDelivered(story) {
  const base = [
    helena('Insulina, gaze, soro. Meu Deus. Eu achei que ia ter que escolher quem tratar.'),
    narra('Ela aplica a primeira dose numa senhora deitada num banco, com mãos que tremiam e agora não tremem mais.'),
    emy('A Vó Nina também melhorou. Abriu o olho e pediu chá.'),
  ];
  const lia = choiceOf(story, 'insulina');
  const middle = lia === 'lia'
    ? [helena('Contei três frascos, não quatro. Cadê o outro?'), eu('Uma menina escondida no Posto. A avó dela precisa.'), helena('Então traga as duas. A avó primeiro: a vida dela não espera o meu cálculo.')]
    : lia === 'praca'
      ? [helena('Quatro frascos. Dá exatamente para a conta. Mas, filho... eu vi a menina que você trouxe. Ela perguntou pela avó três vezes.'), eu('Eu prometi que a senhora ia ver.'), helena('Eu vou. Só que a conta já não fecha com ela dentro.')]
      : [];
  return [
    ...base, ...middle,
    tomas('Uma coisa me incomoda, menino. Ontem os ponteiros do relógio andaram duas horas para trás. Do nada.'),
    helena('E tem gente na mata, ao leste, que a gente nunca viu. Se estão vivos, estão sozinhos.'),
    eu('Eu vou. A trilha começa no fim da Avenida.'),
  ];
}

export function rescueDelivered(story) {
  const bolinha = choiceOf(story, 'bolinha');
  return [
    narra('Pela rua do leste vêm eles: a Marta com o Caio no colo, e o Seu Álvaro com um bando de gente atrás, carregando panelas e cobertores.'),
    marta('Ele é pesado demais para carregar, mas eu não solto.'),
    caio(bolinha === 'prometer' ? 'Você prometeu! Mão no peito, lembra?' : 'Mãe, a senhora está me apertando.'),
    alvaro('A mata aguentou dez dias. A praça aguenta mais. Obrigado, garoto.'),
    orlando('Mais bocas! Bia, a panela grande!'),
    bia('Já estou com ela! Não estou queimando nada! Ainda!'),
    helena('Vinte e três na praça agora. E o relógio... parou de andar para trás.'),
    tomas('Hoje faz dez dias. Esse silêncio... eu não gosto.'),
  ];
}

// ---- Nobilis ----
export function nobilisArrive(story) {
  const card = choiceOf(story, 'cartao');
  const cardLine = card === 'mostrar'
    ? [helena('Eu já tenho o seu cartão, senhor. O Seu Álvaro trouxe.'), nobilis('Guarde-o, doutora. Dá sorte. Quem recebe meu cartão e o mostra aos amigos é quem confia nos amigos.')]
    : card === 'guardar'
      ? [nobilis('E o rapaz guardou o meu cartão. Não mostrou a ninguém. Gosto de quem sabe guardar um segredo.'), emy('Que cartão?'), narra('O herói sente o cartão queimar no bolso.')]
      : [];
  return [
    narra('O sino da escola bate uma vez, sozinho. Grave, lento. Na praça todo mundo para de falar ao mesmo tempo.'),
    narra('Pelo portão do norte, sem pressa, entra um homem. Casaco longo, vinho e ouro. Cabelo preto até os ombros. As botas não fazem barulho.'),
    nobilis('Boa tarde. Não se levantem por minha causa. Chego sempre por último: é o que torna a chegada digna.'),
    narra('Uma máscara de porcelana cobre o rosto dele, com um sorriso pintado que nunca muda. Atrás dela, só os olhos.'),
    tomas('Quem é o senhor? E tire essa máscara. Quem fala com a praça mostra o rosto.'),
    nobilis('Máscara é o que sobra quando se perde o nome. Chamem-me de Nobilis. O resto, o sino guardou.'),
    nobilis('E fechada? Que gentileza. Nesses dez dias ninguém aqui desistiu. Isso me comove.'),
    ...cardLine,
    narra('Os olhos dourados são calmos. A máscara sorri por ele.'),
    nobilis('Você é o portador. Cuidou de gente em vez de esperar o sino. É matéria-prima rara.'),
    eu('O que você quer?'),
    nobilis('O que a fenda quer. Uma porta só abre de dentro se alguém do lado de cá a empurrar. Você é o empurrão. Quebrado hoje. Amanhã, outra coisa.'),
    zack('E por que a gente deixaria?'),
    nobilis('Porque eu converso com quem dorme. A mãe dele é uma conversadora teimosa.'),
    narra('Alguma coisa gela no peito do herói.'),
    nobilis('Três noites. Na terceira eu volto a esta praça. Cresça. Caça as minhas sombras: elas se ajoelham, mas rendem Ícor. Eu as deixei de propósito. Considere-as um presente.'),
    emy('Você alimenta a gente para a gente te alimentar.'),
    nobilis('Que bela forma de dizer. Sim.'),
    narra('Em volta da praça, as sombras escondidas aparecem, uma a uma. Todas se ajoelham. Nenhuma olha para ele.'),
    narra('Ele se vira e volta pelo mesmo portão, sem pressa. As sombras o seguem em fila. Quando a última passa, o sino bate de novo.'),
    eu('Ele sabia do núcleo. Sabia da minha mãe.'),
    tomas('O relógio da torre agora anda a cada sombra que cai: seis sombras, uma noite. Eu anotei. Três noites, menino.'),
    eu('Se eu fico forte, ele ganha. Se eu não fico, ele colhe a praça.'),
    zack('Então a gente descobre o terceiro caminho.'),
  ];
}

export const NOBILIS_BACK = [
  narra('Três noites passaram. O relógio marca meia-noite no meio da tarde. Diante da torre, de pé, sem sujar o sapato, espera Nobilis.'),
  nobilis('Pontual. Eu gosto.'),
  narra('Ele dá uma volta lenta em torno do herói, como quem avalia um quadro.'),
  nobilis('Ainda cru. Teimoso, mas cru. Eu disse que esperaria a porta ficar do tamanho certo, e ela não ficou. Esperei por educação.'),
  eu('Você veio buscar o que quer. Pode tentar.'),
  nobilis('Buscar? Não. Eu vim pedir. A educação é a melhor forma de crueldade que existe: ninguém se defende dela.'),
  nobilis('No Salão do Sino, onde a fenda toca o chão, existe uma porta do tamanho exato de um núcleo Supremo. Quando você couber nela, venha. Até lá, cada degrau que você sobe é um degrau a menos para a sua mãe.'),
  eu('Se a minha mãe sofrer por sua causa...'),
  nobilis('Ela vai sofrer por causa da fenda. Eu só avisei com antecedência.'),
  narra('Ele toca a aba imaginária de um chapéu e some entre as sombras que se ajoelham, uma a uma.'),
  narra('O sino rachado da escola bate uma vez. Em algum lugar, bem longe, outra coisa responde.'),
  zack('Ele não lutou. Nem precisou.'),
  emy('Isso é pior.'),
];

// ---- a mãe acorda, por um instante ----
export const MOM_WAKE = [
  narra('O fio de Ícor sobre a cabeça dela se enrosca como fumaça. Por um instante, os olhos se abrem.'),
  mae('...você. Você está de pé.'),
  eu('Mãe! Eu estou aqui. Fica comigo.'),
  mae('Eu ouvi tudo, filho. Dormindo, mas ouvi. Uma voz calma disse que me acordaria, se eu pedisse a você que fosse até ele.'),
  eu('Nobilis.'),
  mae('Eu disse não. Acho que disse. Foi a última coisa antes de escurecer de novo.'),
  mae('Escuta: ele conta tudo. Três luas, três noites, três sinos. Quem quer matar não avisa. Ele quer que você chegue inteiro. Pense por quê.'),
  narra('Entre os dedos dela, um fio vermelho que ele nunca tinha notado. Igual ao da Vó Nina.'),
  mae('A linha... tinha uma igual no dia em que você nasceu.'),
  narra('Os olhos se fecham. O fio de Ícor volta a subir.'),
  eu('Eu volto para te acordar de vez. Prometo.'),
];

export const CHAPTER4_END = 'Fim do Capítulo 4: O Convidado';
export const PART1_END = 'Fim da Parte 1: Antes do Sino';

// Cartões de dia.
export const DAY_CARDS = { food: 'Dia 8', medicine: 'Dia 9', rescue: 'Dia 10' };

// ---- interações ----
const survivor = (id, meet, retry, done) => (story) => {
  if (story.seen.includes(`rescue-${id}`)) return say(...done);
  if (story.seen.includes(`met-${id}`)) return { lines: retry, effect: 'guardFight' };
  return { lines: meet, set: { seen: [...story.seen, `met-${id}`] }, effect: 'guardFight' };
};

export const CITY_INTERACTIONS = {
  avenueSign: () => say(narra('Uma placa de rua, torta: "AVENIDA DO LESTE". Embaixo, alguém escreveu a tinta: "SEGUE ATÉ A MATA. NÃO SEGUE SOZINHO."')),
  avenueGateSign: () => say(narra('"AVENIDA DO LESTE: Mercado, Posto de Saúde e a trilha da mata". A corrente do portão está no chão.')),
  forestSign: () => say(narra('"TRILHA DA MATA VELHA". Riscado a faca: "OS QUE FUGIRAM PASSARAM POR AQUI."')),
  forestEntrySign: () => say(narra('A trilha entra na mata. Pegadas pequenas e outras maiores, todas indo para o leste.')),
  avenueFallen: () => ({ lines: FALLEN }),
  bellBig: () => say(narra('O sino do Salão: bronze escuro, rachado de cima a baixo, com um fio vermelho que corre dentro da rachadura. Ele não toca, mas o chão treme como se tivesse acabado de tocar.')),
  bellCrystal: () => say(narra('Um cristal ciano, igual ao do telhado da escola. Frio por dentro, e vivo.')),
  nobilisTrial: () => ({ lines: [eu('Nobilis. Vamos terminar isso.')], effect: 'bellTrial' }),
  avenueCart: search('food-cart', [narra('Um carrinho largado no meio do caminho. Debaixo da lona, duas latas de feijão e um saco de arroz.')], food),

  marketShelf1: search('food-shelf1', [narra('Prateleira de enlatados: milho, ervilha, sardinha. Amassados, mas inteiros.')], food),
  marketShelf2: search('food-shelf2', [narra('Macarrão, farinha, açúcar. A farinha está no fundo, atrás de uma caixa de sabão.'), eu('O Orlando vai chorar de felicidade.')], food),
  marketShelf3: search('food-shelf3', [narra('Biscoito e barras de cereal. Alguém escondeu um pacote debaixo da prateleira e esqueceu.')], food),
  marketFridge: search('food-fridge', [narra('A geladeira está morna. Dentro, só o que não estraga: queijo curado, ovos e conservas.')], food),
  marketCrate: (story) => (story.seen.includes('food-crate')
    ? say(narra('Já vasculhado. Só sobrou poeira.'))
    : { lines: CRATE_WARN, effect: 'crateAmbush' }),
  marketCounter: () => say(narra('Na gaveta aberta do caixa, um bilhete: "Fui à praça levar o que deu. Quem precisar, pegue. Não deixem a luz acesa. Elas olham." Sem assinatura.')),

  clinicCabinet1: search('med-cabinet1', [narra('Armário de remédios. Gaze, atadura, soro e um único frasco de antibiótico.')], medicine),
  clinicCabinet2: search('med-cabinet2', [narra('Analgésicos, antitérmicos e um estojo de primeiros socorros ainda lacrado.')], medicine),
  clinicDesk: search('med-desk', [narra('Na gaveta da recepção, uma chave. Na etiqueta, a letra da Dra. Helena: "Insulina, geladeira dos fundos".')], medicine),
  clinicFridge: search('med-fridge', [narra('A geladeira de vacinas, desligada, ainda fria por dentro. Quatro frascos de insulina, intactos.')], medicine),
  clinicBed: () => say(narra('Uma maca com lençol branco. Alguém dormiu aqui e se levantou às pressas.')),
  clinicBedLia: (story) => {
    if (story.seen.includes('lia-met')) return say(lia('Vai com cuidado, tá? A vovó disse que você é de verdade.'));
    if (!story.seen.includes('med-fridge')) return say(...LIA_HINT);
    return { lines: LIA_ASK, effect: 'liaChoice' };
  },

  campTent: () => say(narra('Barraca de lona remendada. Lá dentro, cobertores empilhados e uma lanterna sem pilha. Tudo bem organizado.')),
  campFire: () => say(narra('A fogueira, baixa. Acesa com lenha seca e muita paciência.')),
  campCrate: () => say(narra('Caixas marcadas a giz: "ÁGUA", "LENHA", "REMÉDIO". Todas pela metade.')),
  martaTalk: survivor('marta', MARTA_MEET, [marta('Eles voltam! Cuidado com o que junta Ícor!')], [marta('Vou com o Seu Álvaro. Se vir o Caio, diga que a mãe não saiu do lugar.')]),
  caioTalk: survivor('caio', CAIO_MEET, [caio('Cuidado, a pedra se mexe!')], [caio('Minha mãe está bem? Ela vai gritar comigo. Pode gritar. Eu prefiro.')]),
  alvaroTalk: (story) => (story.seen.includes('rescue-alvaro')
    ? say(alvaro('Vá com cuidado, garoto. O de casaco roxo passou por aqui. Não tem pressa nos passos dele.'))
    : { lines: ALVARO_MEET, set: { seen: [...story.seen, 'met-alvaro', 'rescue-alvaro'] }, effect: 'cardChoice' }),

  // os sobreviventes já na praça
  martaSquare: () => say(marta('Obrigada por me achar. Ele dorme, finalmente, no colo do Seu Álvaro.')),
  alvaroSquare: () => say(alvaro('A mata é lar. A praça é abrigo. Eu ainda decido qual deles dói menos.')),
  caioSquare: (story) => (choiceOf(story, 'bolinha') === 'prometer'
    ? say(caio('Aquele gato ali parece o Bolinha... Bolinha! É ele! Você achou!'), narra('O gato da praça sobe no colo do Caio e ronrona como se sempre tivesse sido dele.'))
    : say(caio('Eu entendi, de verdade. Quem diz a verdade fica comigo, mesmo quando a verdade dói.'))),
  liaSquare: (story) => (choiceOf(story, 'insulina') === 'lia'
    ? say(lia('A vovó está acordada! Ela me deu um beijo. E pediu para agradecer ao moço de verdade.'))
    : say(lia('A Dra. Helena disse que vai ver a vovó. Ela disse "se der". Eu não gosto desse "se".'))),
};

export const CHAPTER4_TALKS = {
  CH4_CALL, AVENUE_ARRIVE, MARKET_ARRIVE, CLINIC_ARRIVE, FOREST_ARRIVE, FOOD_DELIVERED, NOBILIS_BACK, MOM_WAKE,
  MED_DELIVERED: medDelivered, RESCUE_DELIVERED: rescueDelivered, NOBILIS_ARRIVE: nobilisArrive,
};
export const CHAPTER4_SPEAKERS = ['Marta', 'Caio', 'Seu Álvaro', 'Nobilis', 'Lia'];

// O que acontece em cada luta de guarda do resgate, e o que o herói diz depois.
export const GUARDS = { marta: 'sombra-espreitadora', caio: 'sombra-carapaca' };
export const SAVED_LINES = { marta: MARTA_SAVED, caio: CAIO_SAVED };

// A conversa de cada morador da praça depois de Nobilis.
export const AFTER_NOBILIS = {
  tomas: [tomas('Eu conto no relógio, e o relógio, quando quer, conta de trás para a frente.')],
  helena: [helena('Eu anoto tudo o que ele disse. "Colher", "empurrão". Esse homem fala como quem faz contas com vidas.')],
  orlando: [orlando('Se vão me colher, que seja depois do pão de amanhã.')],
  bia: [bia('Eu não tenho medo. Tenho muita vontade de ter medo, mas de outro jeito.')],
};
