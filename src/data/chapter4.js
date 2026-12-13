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
  narra('A praça mudou em dez dias. A barricada leste tem marcas de garra e um rombo remendado com porta de armário. Alguém lavou o chão, mas a mancha escura continua.'),
  helena('{triste}Perdemos o Seu Chico ontem à noite. {choro}Levaram ele pelo portão leste. {preocupado}A barricada não segurou.'),
  orlando('{triste}A farinha acabou. {sorriso}A gente comeu o que tinha e dividiu o que não tinha.'),
  helena('{preocupado}Tenho três feridos com febre e uma senhora diabética sem insulina. {triste}Sem antibiótico, o Seu Mário não passa de amanhã.'),
  tomas('{serio}A Avenida do Leste tem o Mercado e o Posto de Saúde. {preocupado}E a rua está cheia deles. Não saem de lá desde que o sino bateu.'),
  bia('{preocupado}O rádio pegou uma voz ontem: "Mata Velha. Acampamento. {medo}Precisamos de ajuda." {triste}Três vezes, e parou.'),
  zack('{serio}Eu vou. {preocupado}Mas ninguém vai sozinho.'),
  emy('{serio}E ninguém volta sem avisar.'),
  helena('{serio}Voltem inteiros. {triste}Eu não tenho cama para mais ninguém.'),
  eu('{serio}Eu volto.'),
];

// ---- chegadas: Zack e Emy seguem o herói e comentam cada lugar ----
export const AVENUE_ARRIVE = [
  narra('A Avenida do Leste. Carros atravessados, vitrines estouradas, marcas de garra no asfalto. O chão preto onde as sombras pousaram ainda cheira a queimado.'),
  zack('{preocupado}Tem gente caída por todo lado. {medo}E eu juro que as sombras estão só esperando a gente passar.'),
  emy('{serio}Não passem juntos de uma esquina. Um olha, um anda.'),
];
export const MARKET_ARRIVE = [
  narra('O Mercado foi saqueado antes: por gente com pressa e por coisa pior. A porta de vidro explodiu para dentro. Nas prateleiras, o que sobrou está coberto de fumaça roxa.'),
  zack('{preocupado}Tem cheiro de podre. E de outra coisa. {medo}De bicho.'),
  emy('{serio}Fiquem juntos e não abram nada sem olhar antes.'),
];
export const CLINIC_ARRIVE = [
  narra('O Posto de Saúde. Sangue seco na recepção, cadeira virada, marcas de arrasto até os fundos.'),
  emy('{serio}Procura o que a Dra. Helena descreveu: antibiótico, insulina, gaze. {preocupado}Eu fico na porta, de olho.'),
  zack('{medo}Se eu gritar, não vem me salvar. {serio}Corre.'),
];
export const FOREST_ARRIVE = [
  narra('A Floresta. A luz entra em fatias entre os troncos e o silêncio é pesado demais. Há pegadas pequenas e outras maiores, todas indo para o leste.'),
  zack('{serio}Mata não tem muro. {medo}Se eles vierem, vêm de todo lado.'),
  emy('{serio}Quem anda aqui sabe disso. {triste}Quem ainda está vivo sabe se esconder.'),
  eu('{serio}Três sobreviventes, segundo o rádio. Vamos achá-los {preocupado}antes que as sombras achem.'),
];

// ---- a Avenida ----
const FALLEN = [
  narra('Alguém caído, respirando devagar, com um fio escuro de Ícor sobre a cabeça. A fenda ainda segura essa pessoa.'),
  eu('{serio}Eu volto para buscar vocês. {sorriso}Prometo.'),
];

// Uma busca: acha uma coisa uma vez só; depois, só um comentário.
// `loot` é o id que marca o achado em `seen`: o mapa tira de cena o que já foi (logic/world.js).
const search = (id, found, progress) => Object.assign((story) => {
  if (story.seen.includes(id)) return say(narra('Já vasculhado. Só sobrou poeira e o eco dos próprios passos.'));
  const next = { ...story, seen: [...story.seen, id] };
  return { lines: [...found, narra(progress(next))], set: { seen: next.seen } };
}, { loot: id });
const food = (story) => `Comida para a praça: ${foodCount(story)}/${FOOD_NEEDED}.`;
const medicine = (story) => `Remédio para a praça: ${medicineCount(story)}/${MEDICINE_NEEDED}.`;

// Saquear não é passear: os melhores achados têm dono. A luta vem antes do achado (scenes/chapter4Script.js, `lootAmbush`).
const warn = (text) => [narra(text)];
export const AMBUSH = {
  marketCrate: { id: 'food-crate', enemy: 'sombra-fraca', kind: 'food',
    warn: warn('Você levanta a tampa da caixa. Debaixo das batatas, a fumaça roxa se enrola... e abre dois olhos.'),
    found: [narra('Com a sombra no chão, a caixa mostra o que guardava: batata e cebola, já com broto, mas dá para cozinhar.')] },
  marketShelf2: { id: 'food-shelf2', enemy: 'sombra-espreitadora', kind: 'food',
    warn: warn('A farinha está no fundo da prateleira. Quando você estica a mão, a sombra que dormia ali se desenrola, devagar, juntando Ícor num ponto só.'),
    found: [narra('Macarrão, farinha, açúcar. O que ela guardava, o Orlando vai transformar em três dias de pão.')] },
  marketFridge: { id: 'food-fridge', enemy: 'sombra-carapaca', kind: 'food',
    warn: warn('A geladeira está entreaberta. Atrás dela, uma coisa dura como casco se ergue e bloqueia a porta.'),
    found: [narra('Queijo curado, ovos e conservas. Alguém os escondeu aqui no primeiro dia, e a sombra ficou de guarda.')] },
  clinicCabinet2: { id: 'med-cabinet2', enemy: 'sombra-espreitadora', kind: 'med',
    warn: warn('O armário dos fundos está arranhado por dentro. Quando você gira a chave, a porta bate de volta, e a sombra sai junto.'),
    found: [narra('Analgésicos, antitérmicos e um estojo de primeiros socorros lacrado. O suficiente para trocar a febre do Seu Mário por sono.')] },
  clinicFridge: { id: 'med-fridge', enemy: 'sombra-carapaca', kind: 'med',
    warn: warn('A geladeira de vacinas. Uma carapaça de sombra cobre a porta, como se protegesse o que está dentro.'),
    found: [narra('A geladeira, desligada, ainda fria por dentro. Quatro frascos de insulina, intactos.')] },
};

// Um homem de máscara na praça: o herói vê antes de falar.
export const NOBILIS_SIGHT = [
  narra('A praça está em silêncio. Ninguém respira alto.'),
  narra('Diante da torre do relógio, de costas, um homem de casaco vinho e ouro espera. Todas as sombras da praça estão ajoelhadas.'),
  eu('{medo}Isso é ele.'),
];
export const NOBILIS_BACK_SIGHT = [
  narra('Três noites. O relógio marca meia-noite no meio da tarde.'),
  narra('Ele voltou. De pé, sem sujar o sapato, diante da torre.'),
];

// ---- sobreviventes: o primeiro encontro, a luta de guarda e o resgate ----
export const MARTA_MEET = [
  marta('{medo}Quem é? {raiva}Fique longe! Tenho uma faca. {preocupado}É uma faca pequena, mas tenho.'),
  eu('{sorriso}Sou da cidade. Estamos reunindo quem sobrou. {neutro}A praça tem comida e uma médica.'),
  marta('{susto}Praça? Tem gente de pé lá? {choro}Meu filho, o Caio, correu para o norte atrás do gato e eu não alcancei.'),
  zack('{serio}Fica atrás da gente. Tem uma coisa na moita.'),
  narra('Uma Sombra Espreitadora sai de trás da árvore caída. Ela se encolhe, junta Ícor num ponto só... e espera.'),
];
export const MARTA_SAVED = [
  marta('{susto}Você... você a derrubou. {sorriso}Em segundos.'),
  eu('{serio}Vá para o acampamento do Seu Álvaro, a leste. {sorriso}Lá é seguro.'),
  marta('{triste}Eu fico perto do meu filho, se você o achar. {medo}Mas, moço: tem uma coisa na mata à noite que não parece sombra. {preocupado}Vai com cuidado.'),
];
export const CAIO_MEET = [
  caio('{medo}Psiu! Sem barulho. A coisa preta está atrás da pedra e não me viu.'),
  eu('{sorriso}Você é o Caio? {preocupado}Sua mãe te procura, ao sul.'),
  caio('{preocupado}Ela está bem? {triste}Corri atrás do Bolinha e ele sumiu na fumaça roxa. {choro}Eu voltei sem ele.'),
  narra('A pedra se mexe. É uma Sombra Carapaça, dura como casco. A onda de Ícor mal a arranha: só o poder concentrado atravessa.'),
];
export const CAIO_SAVED = [
  caio('{medo}Ela quase me pegou! {susto}Você fez um barulho de... tipo um trovão pequeno!'),
  eu('{sorriso}Já passou. Agora vá para o sul, sua mãe espera.'),
  caio('{preocupado}Mas e o Bolinha? {choro}Ele é só um gato. Ele não sabe se esconder.'),
];
export const BOLINHA_PROMISE = [
  eu('{serio}Eu procuro. {sorriso}Se ele estiver em algum lugar da cidade, eu acho.'),
  caio('{preocupado}Promete mesmo? {sorriso}Mão no peito?'),
  eu('{sorriso}Mão no peito.'),
  caio('{sorriso}Então eu espero. E fico bonzinho.'),
];
export const BOLINHA_TRUTH = [
  eu('{triste}Não vou mentir: eu não sei se ele voltou. {preocupado}A fumaça levou muita coisa.'),
  caio('{choro}...'),
  caio('{triste}Minha mãe diz que a gente precisa ouvir o que ninguém quer dizer. {sorriso}Obrigado por dizer.'),
];
export const ALVARO_MEET = [
  alvaro('{raiva}Pare aí, garoto. Mãos onde eu veja. {serio}Eu cortei lenha a vida toda, e aprendi: quem anda quieto na mata ou é caça ou é caçador.'),
  eu('{serio}Sou da cidade. {sorriso}A praça tem comida e uma médica.'),
  alvaro('{preocupado}Dez dias que eu junto gente aqui. {triste}A lenha está acabando, e a comida também. {serio}Se a praça abre as portas, a gente vai.'),
  alvaro('{serio}Escuta antes: de madrugada passou por aqui um homem. Casaco longo, cor de vinho. {medo}Parou diante da fogueira e olhou para cada um de nós como quem conta moedas.'),
  alvaro('{medo}Quando ele se afastou, as sombras da mata se ajoelharam. Eu vi. {susto}Ajoelharam.'),
  narra('Ele deixou um cartão preto, de bordas douradas. Uma palavra, em letra elegante: "NOBILIS".'),
];
export const CARD_SHOW = [
  eu('{serio}Isto a Dra. Helena precisa ver.'),
  alvaro('{sorriso}Faz bem. {serio}Um nome na mão de quem sabe é melhor que um nome no bolso de quem tem medo.'),
];
export const CARD_KEEP = [
  eu('{preocupado}Fico com ele por enquanto. Se eu mostrar, a praça entra em pânico.'),
  alvaro('{serio}Segredo pesa, garoto. {triste}Mas eu também guardo coisas. Só não deixe o peso te curvar.'),
];
export const CARD_PROMPT = 'O cartão preto de Nobilis. O que você faz com ele?';

// ---- o Posto: a Lia, escondida embaixo da maca ----
export const LIA_HINT = [
  narra('Uma maca vazia. O lençol se mexe sozinho. Debaixo dela, dois olhos grandes e um joelho ralado.'),
  lia('{medo}Você é de verdade? {preocupado}Ou é das sombras?'),
  eu('{sorriso}De verdade. Quem é você?'),
  lia('{neutro}Lia. {triste}Minha avó está lá atrás, na outra sala, dormindo. {preocupado}A Dra. Helena sempre dá o remédio gelado para ela. Da geladeira dos fundos.'),
  lia('{triste}Eu não consegui abrir a geladeira. {preocupado}Se você achar o remédio, volta aqui?'),
];
export const LIA_ASK = [
  lia('{feliz}Você achou! {preocupado}Posso levar um para a minha avó? Só um. {sorriso}Ela toma de manhã.'),
  narra('São quatro frascos. A praça precisa de três. O quarto seria exatamente o da Lia.'),
];
export const LIA_PROMPT = 'Quatro frascos de insulina. A Lia pede um para a avó dela.';
export const LIA_GIVE = [
  eu('{sorriso}Toma. Esse é da sua avó. Vamos levar vocês duas para a praça.'),
  lia('{feliz}Obrigada! Eu sabia que você era de verdade.'),
];
export const LIA_KEEP = [
  eu('{serio}Eu preciso levar os quatro. {triste}A praça tem gente que depende deles.'),
  lia('{triste}...Tá bom. {preocupado}A Dra. Helena vai ajudar a vovó, né?'),
  eu('{serio}Eu prometo que ela vai ver a sua avó.'),
];

// ---- as entregas à praça ----
export const FOOD_DELIVERED = [
  narra('Latas, arroz, um saco de farinha: pouca coisa. A praça inteira se aproxima para olhar, calada.'),
  helena('{sorriso}Dá cinco dias, se a gente racionar. {feliz}Obrigada.'),
  orlando('{serio}Eu asso o que der. {sorriso}Pão faz as pessoas lembrarem que ainda são pessoas.'),
  tomas('{serio}Menino. A chave do Posto estava no meu molho. {sorriso}Tome. {preocupado}E volte.'),
  eu('{serio}O Posto é o próximo.'),
];

export function medDelivered(story) {
  const base = [
    helena('{susto}Antibiótico, insulina, gaze. {choro}Meu Deus. {triste}Eu achei que ia ter que escolher quem deixar morrer.'),
    narra('O Seu Mário engole o primeiro comprimido às duas da tarde. Às quatro, a febre cede. A Dra. Helena senta no chão e fica um minuto sem falar.'),
    emy('{feliz}A Vó Nina também melhorou. {sorriso}Abriu o olho e pediu chá.'),
  ];
  const lia = choiceOf(story, 'insulina');
  const middle = lia === 'lia'
    ? [helena('{preocupado}Contei três frascos, não quatro. Cadê o outro?'), eu('{serio}Uma menina escondida no Posto. A avó dela precisa.'), helena('{serio}Então traga as duas. {preocupado}A avó primeiro: a vida dela não espera o meu cálculo.')]
    : lia === 'praca'
      ? [helena('{serio}Quatro frascos. Dá exatamente para a conta. {triste}Mas, filho... eu vi a menina que você trouxe. Ela perguntou pela avó três vezes.'), eu('{preocupado}Eu prometi que a senhora ia ver.'), helena('{serio}Eu vou. {triste}Só que a conta já não fecha com ela dentro.')]
      : [];
  return [
    ...base, ...middle,
    tomas('{preocupado}Uma coisa me incomoda, menino. Ontem os ponteiros do relógio andaram duas horas para trás. {medo}Do nada.'),
    helena('{preocupado}E o rádio voltou, mais fraco. {triste}Alguém na Mata Velha está morrendo ou desistindo.'),
    eu('{serio}Eu vou. A trilha começa no fim da Avenida.'),
  ];
}

export function rescueDelivered(story) {
  const bolinha = choiceOf(story, 'bolinha');
  return [
    narra('Pela rua do leste vêm eles: a Marta com o Caio no colo, e o Seu Álvaro com um bando de gente atrás, carregando panelas e cobertores.'),
    marta('{triste}Ele é pesado demais para carregar, {serio}mas eu não solto.'),
    caio(bolinha === 'prometer' ? 'Você prometeu! Mão no peito, lembra?' : 'Mãe, a senhora está me apertando.'),
    alvaro('{sorriso}A mata aguentou dez dias. A praça aguenta mais. {feliz}Obrigado, garoto.'),
    orlando('{feliz}Mais bocas. Mais braços para a barricada. {serio}Bia, a panela grande.'),
    bia('{sorriso}Já estou com ela.'),
    helena('{sorriso}Vinte e três na praça agora. {feliz}E o relógio parou de andar para trás.'),
    tomas('{preocupado}Hoje faz dez dias. Esse silêncio... eu não gosto.'),
  ];
}

// ---- Nobilis ----
export function nobilisArrive(story) {
  const card = choiceOf(story, 'cartao');
  const cardLine = card === 'mostrar'
    ? [helena('{serio}Eu já tenho o seu cartão, senhor. O Seu Álvaro trouxe.'), nobilis('{sorriso}Guarde-o, doutora. Dá sorte. Quem recebe meu cartão e o mostra aos amigos é quem confia nos amigos.')]
    : card === 'guardar'
      ? [nobilis('{sorriso}E o rapaz guardou o meu cartão. Não mostrou a ninguém. Gosto de quem sabe guardar um segredo.'), emy('{preocupado}Que cartão?'), narra('O herói sente o cartão queimar no bolso.')]
      : [];
  return [
    narra('O sino da escola bate uma vez, sozinho. Grave, lento. Na praça todo mundo para de falar ao mesmo tempo.'),
    narra('Pelo portão do norte, sem pressa, entra um homem. Casaco longo, vinho e ouro. Cabelo preto até os ombros. As botas não fazem barulho.'),
    nobilis('{neutro}Boa tarde. Não se levantem por minha causa. Chego sempre por último: é o que torna a chegada digna.'),
    narra('Uma máscara de porcelana cobre o rosto dele, com um sorriso pintado que nunca muda. Atrás dela, só os olhos.'),
    tomas('{raiva}Quem é o senhor? E tire essa máscara. {serio}Quem fala com a praça mostra o rosto.'),
    nobilis('{neutro}Máscara é o que sobra quando se perde o nome. Chamem-me de Nobilis. O resto, o sino guardou.'),
    nobilis('{sorriso}E fechada? Que gentileza. Nesses dez dias ninguém aqui desistiu. Isso me comove.'),
    ...cardLine,
    narra('Os olhos dourados são calmos. A máscara sorri por ele.'),
    nobilis('{sorriso}Você é o portador. Cuidou de gente em vez de esperar o sino. É matéria-prima rara.'),
    eu('{raiva}O que você quer?'),
    nobilis('{serio}O que a fenda quer. Uma porta só abre de dentro se alguém do lado de cá a empurrar. Você é o empurrão. Quebrado hoje. Amanhã, outra coisa.'),
    zack('{raiva}E por que a gente deixaria?'),
    nobilis('{sorriso}Porque eu converso com quem dorme. A mãe dele é uma conversadora teimosa.'),
    narra('Alguma coisa gela no peito do herói.'),
    nobilis('{sorriso}Três noites. Na terceira eu volto a esta praça. Cresça. Caça as minhas sombras: elas se ajoelham, mas rendem Ícor. Eu as deixei de propósito. Considere-as um presente.'),
    emy('{raiva}Você alimenta a gente para a gente te alimentar.'),
    nobilis('{sorriso}Que bela forma de dizer. Sim.'),
    narra('Em volta da praça, as sombras escondidas aparecem, uma a uma. Todas se ajoelham. Nenhuma olha para ele.'),
    narra('Ele se vira e volta pelo mesmo portão, sem pressa. As sombras o seguem em fila. Quando a última passa, o sino bate de novo.'),
    eu('{medo}Ele sabia do núcleo. {choro}Sabia da minha mãe.'),
    tomas('{preocupado}O relógio da torre agora anda a cada sombra que cai: {serio}seis sombras, uma noite. Eu anotei. {medo}Três noites, menino.'),
    eu('{preocupado}Se eu fico forte, ele ganha. {triste}Se eu não fico, ele colhe a praça.'),
    zack('{serio}Então a gente descobre o terceiro caminho.'),
  ];
}

export const NOBILIS_BACK = [
  narra('Três noites passaram. O relógio marca meia-noite no meio da tarde. Diante da torre, de pé, sem sujar o sapato, espera Nobilis.'),
  nobilis('{sorriso}Pontual. Eu gosto.'),
  narra('Ele dá uma volta lenta em torno do herói, como quem avalia um quadro.'),
  nobilis('{serio}Ainda cru. Teimoso, mas cru. Eu disse que esperaria a porta ficar do tamanho certo, e ela não ficou. Esperei por educação.'),
  eu('{raiva}Você veio buscar o que quer. Pode tentar.'),
  nobilis('{neutro}Buscar? Não. Eu vim pedir. A educação é a melhor forma de crueldade que existe: ninguém se defende dela.'),
  nobilis('{serio}No Salão do Sino, onde a fenda toca o chão, existe uma porta do tamanho exato de um núcleo Supremo. Quando você couber nela, venha. Até lá, cada degrau que você sobe é um degrau a menos para a sua mãe.'),
  eu('{raiva}Se a minha mãe {choro}sofrer por sua causa...'),
  nobilis('{serio}Ela vai sofrer por causa da fenda. Eu só avisei com antecedência.'),
  narra('Ele toca a aba imaginária de um chapéu e some entre as sombras que se ajoelham, uma a uma.'),
  narra('O sino rachado da escola bate uma vez. Em algum lugar, bem longe, outra coisa responde.'),
  zack('{preocupado}Ele não lutou. Nem precisou.'),
  emy('{triste}Isso é pior.'),
];

// ---- a mãe acorda, por um instante ----
export const MOM_WAKE = [
  narra('O fio de Ícor sobre a cabeça dela se enrosca como fumaça. Por um instante, os olhos se abrem.'),
  mae('{choro}...você. {sorriso}Você está de pé.'),
  eu('{choro}Mãe! Eu estou aqui. {triste}Fica comigo.'),
  mae('{triste}Eu ouvi tudo, filho. Dormindo, mas ouvi. {medo}Uma voz calma disse que me acordaria, se eu pedisse a você que fosse até ele.'),
  eu('{raiva}Nobilis.'),
  mae('{triste}Eu disse não. {preocupado}Acho que disse. {choro}Foi a última coisa antes de escurecer de novo.'),
  mae('{serio}Escuta: ele conta tudo. Três luas, três noites, três sinos. {preocupado}Quem quer matar não avisa. Ele quer que você chegue inteiro. {serio}Pense por quê.'),
  narra('Entre os dedos dela, um fio vermelho que ele nunca tinha notado. Igual ao da Vó Nina.'),
  mae('{preocupado}A linha... tinha uma igual {triste}no dia em que você nasceu.'),
  narra('Os olhos se fecham. O fio de Ícor volta a subir.'),
  eu('{triste}Eu volto para te acordar de vez. {serio}Prometo.'),
];

export const CHAPTER4_END = 'Fim do Capítulo 4: O Convidado';
export const PART1_END = 'Fim da Parte 1: Antes do Sino';

// ---- interações ----
const survivor = (id, meet, retry, done) => (story) => {
  if (story.seen.includes(`rescue-${id}`)) return say(...done);
  if (story.seen.includes(`met-${id}`)) return { lines: retry, effect: 'guardFight' };
  return { lines: meet, set: { seen: [...story.seen, `met-${id}`] }, effect: 'guardFight' };
};

// Achados com guarda: a primeira vez vira luta; depois de vasculhado, só poeira.
const ambushed = (name) => Object.assign((story) => (story.seen.includes(AMBUSH[name].id)
  ? say(narra('Já vasculhado. Só sobrou poeira e o eco dos próprios passos.'))
  : { lines: AMBUSH[name].warn, effect: 'lootAmbush' }), { loot: AMBUSH[name].id });

export const CITY_INTERACTIONS = {
  avenueSign: () => say(narra('Uma placa de rua, torta: "AVENIDA DO LESTE". Embaixo, alguém escreveu a tinta: "SEGUE ATÉ A MATA. NÃO SEGUE SOZINHO."')),
  avenueGateSign: () => say(narra('"AVENIDA DO LESTE: Mercado, Posto de Saúde e a trilha da mata". A corrente do portão está no chão.')),
  forestSign: () => say(narra('"TRILHA DA MATA VELHA". Riscado a faca: "OS QUE FUGIRAM PASSARAM POR AQUI."')),
  forestEntrySign: () => say(narra('A trilha entra na mata. Pegadas pequenas e outras maiores, todas indo para o leste.')),
  avenueFallen: () => ({ lines: FALLEN }),
  bellBig: () => say(narra('O sino do Salão: bronze escuro, rachado de cima a baixo, com um fio vermelho que corre dentro da rachadura. Ele não toca, mas o chão treme como se tivesse acabado de tocar.')),
  bellCrystal: () => say(narra('Um cristal ciano, igual ao do telhado da escola. Frio por dentro, e vivo.')),
  // Nobilis na praça: a conversa só começa quando o herói fala com ele (as entregas, com a Dra. Helena).
  nobilisSquare: (story) => (story.ch4Done
    ? { lines: NOBILIS_BACK, set: { nobilisBack: true, seen: [...story.seen, 'nobilis-back'] }, effect: 'chapter4Return' }
    : { lines: nobilisArrive(story), set: { ch4Done: true, seen: [...story.seen, 'ch4-nobilis'] }, effect: 'chapter4End' }),
  nobilisTrial: () => ({ lines: [eu('{raiva}Nobilis. Vamos terminar isso.')], effect: 'bellTrial' }),
  avenueCart: search('food-cart', [narra('Um carrinho largado no meio do caminho. Debaixo da lona, duas latas de feijão e um saco de arroz.')], food),

  marketShelf1: search('food-shelf1', [narra('Prateleira de enlatados: milho, ervilha, sardinha. Amassados, mas inteiros.')], food),
  marketShelf2: ambushed('marketShelf2'),
  marketShelf3: search('food-shelf3', [narra('Biscoito e barras de cereal. Alguém escondeu um pacote debaixo da prateleira e esqueceu.')], food),
  marketFridge: ambushed('marketFridge'),
  marketCrate: ambushed('marketCrate'),
  marketCounter: () => say(narra('Na gaveta aberta do caixa, um bilhete: "Fui à praça levar o que deu. Quem precisar, pegue. Não deixem a luz acesa. Elas olham." Sem assinatura.')),

  clinicCabinet1: search('med-cabinet1', [narra('Armário de remédios. Gaze, atadura, soro e um único frasco de antibiótico.')], medicine),
  clinicCabinet2: ambushed('clinicCabinet2'),
  clinicDesk: search('med-desk', [narra('Na gaveta da recepção, uma chave. Na etiqueta, a letra da Dra. Helena: "Insulina, geladeira dos fundos".')], medicine),
  clinicFridge: ambushed('clinicFridge'),
  clinicBed: () => say(narra('Uma maca com lençol branco. Alguém dormiu aqui e se levantou às pressas.')),
  clinicBedLia: (story) => {
    if (story.seen.includes('lia-met')) return say(lia('{sorriso}Vai com cuidado, tá? {triste}A vovó disse que você é de verdade.'));
    if (!story.seen.includes('med-fridge')) return say(...LIA_HINT);
    return { lines: LIA_ASK, effect: 'liaChoice' };
  },

  campTent: () => say(narra('Barraca de lona remendada. Lá dentro, cobertores empilhados e uma lanterna sem pilha. Tudo bem organizado.')),
  campFire: () => say(narra('A fogueira, baixa. Acesa com lenha seca e muita paciência.')),
  campCrate: () => say(narra('Caixas marcadas a giz: "ÁGUA", "LENHA", "REMÉDIO". Todas pela metade.')),
  martaTalk: survivor('marta', MARTA_MEET, [marta('{medo}Eles voltam! {serio}Cuidado com o que junta Ícor!')], [marta('{serio}Vou com o Seu Álvaro. {choro}Se vir o Caio, diga que a mãe não saiu do lugar.')]),
  caioTalk: survivor('caio', CAIO_MEET, [caio('{susto}Cuidado, a pedra se mexe!')], [caio('{preocupado}Minha mãe está bem? {triste}Ela vai gritar comigo. Pode gritar. {sorriso}Eu prefiro.')]),
  alvaroTalk: (story) => (story.seen.includes('rescue-alvaro')
    ? say(alvaro('{serio}Vá com cuidado, garoto. O de casaco roxo passou por aqui. {preocupado}Não tem pressa nos passos dele.'))
    : { lines: ALVARO_MEET, set: { seen: [...story.seen, 'met-alvaro', 'rescue-alvaro'] }, effect: 'cardChoice' }),

  // os sobreviventes já na praça
  martaSquare: () => say(marta('{sorriso}Obrigada por me achar. {triste}Ele dorme, finalmente, no colo do Seu Álvaro.')),
  alvaroSquare: () => say(alvaro('{sorriso}A mata é lar. A praça é abrigo. {triste}Eu ainda decido qual deles dói menos.')),
  caioSquare: (story) => (choiceOf(story, 'bolinha') === 'prometer'
    ? say(caio('{susto}Aquele gato ali parece o Bolinha... {feliz}Bolinha! É ele! {choro}Você achou!'), narra('O gato da praça sobe no colo do Caio e ronrona como se sempre tivesse sido dele.'))
    : say(caio('{serio}Eu entendi, de verdade. Quem diz a verdade fica comigo, {triste}mesmo quando a verdade dói.'))),
  liaSquare: (story) => (choiceOf(story, 'insulina') === 'lia'
    ? say(lia('{feliz}A vovó está acordada! Ela me deu um beijo. {sorriso}E pediu para agradecer ao moço de verdade.'))
    : say(lia('{sorriso}A Dra. Helena disse que vai ver a vovó. {preocupado}Ela disse "se der". {triste}Eu não gosto desse "se".'))),
};

export const CHAPTER4_TALKS = {
  NOBILIS_SIGHT, NOBILIS_BACK_SIGHT, CH4_CALL, AVENUE_ARRIVE, MARKET_ARRIVE, CLINIC_ARRIVE, FOREST_ARRIVE, FOOD_DELIVERED, NOBILIS_BACK, MOM_WAKE,
  MED_DELIVERED: medDelivered, RESCUE_DELIVERED: rescueDelivered, NOBILIS_ARRIVE: nobilisArrive,
};
export const CHAPTER4_SPEAKERS = ['Marta', 'Caio', 'Seu Álvaro', 'Nobilis', 'Lia'];

// O que acontece em cada luta de guarda do resgate, e o que o herói diz depois.
export const GUARDS = { marta: 'sombra-espreitadora', caio: 'sombra-carapaca' };
export const SAVED_LINES = { marta: MARTA_SAVED, caio: CAIO_SAVED };

// A conversa de cada morador da praça depois de Nobilis.
export const AFTER_NOBILIS = {
  tomas: [tomas('{preocupado}Eu conto no relógio, e o relógio, quando quer, {medo}conta de trás para a frente.')],
  helena: [helena('{serio}Eu anoto tudo o que ele disse. "Colher", "empurrão". {raiva}Esse homem fala como quem faz contas com vidas.')],
  orlando: [orlando('{serio}Se vão me colher, que seja {sorriso}depois do pão de amanhã.')],
  bia: [bia('{serio}Eu não tenho medo. {preocupado}Tenho muita vontade de ter medo, mas de outro jeito.')],
};

// A Dra. Helena cuida da despensa da praça: o pedido e cada entrega acontecem conversando com ela, cara a cara.
export function helenaStep(story) {
  const mark = (id) => [...story.seen, id];
  if (story.ch4Done) return null;
  if (story.plazaDefended && !story.ch4Open) return { lines: CH4_CALL, set: { ch4Open: true, seen: mark('ch4-call') } };
  if (!story.ch4Open) return null;
  if (!story.ch4Food) {
    return foodCount(story) >= FOOD_NEEDED
      ? { lines: FOOD_DELIVERED, set: { ch4Food: true, seen: mark('ch4-food') }, effect: 'dayFood' }
      : say(helena(`{triste}A despensa está vazia. {serio}Comida só no Mercado, na Avenida do Leste, {preocupado}e a rua é deles. Até agora: ${foodCount(story)}/${FOOD_NEEDED}.`));
  }
  if (!story.ch4Med) {
    return medicineCount(story) >= MEDICINE_NEEDED
      ? { lines: medDelivered(story), set: { ch4Med: true, seen: mark('ch4-med') }, effect: 'dayMed' }
      : say(helena(`{serio}O Posto de Saúde. {triste}O Seu Mário não passa de amanhã sem antibiótico. Até agora: ${medicineCount(story)}/${MEDICINE_NEEDED}.`));
  }
  if (!story.ch4Rescued) {
    return rescuedCount(story) >= RESCUE_NEEDED
      ? { lines: rescueDelivered(story), set: { ch4Rescued: true, seen: mark('ch4-rescue') }, effect: 'dayRescue' }
      : say(helena(`{preocupado}O rádio ainda chia, fraco. A Mata Velha, no fim da Avenida. {serio}Encontrados: ${rescuedCount(story)}/${RESCUE_NEEDED}.`));
  }
  return null;
}
