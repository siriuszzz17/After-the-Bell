// Capítulo 4: "Os Dias Contados". A cidade tenta sobreviver, o herói e os amigos procuram comida, remédio e
// sobreviventes, e no sétimo dia chega Nobilis. Só texto e dados: as cenas ficam em scenes/chapter4Script.js.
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

// O dia do capítulo: começa no 4 e avança a cada entrega à praça. Nobilis chega no 7.
export const dayOf = (story) => 4 + Number(Boolean(story.ch4Food)) + Number(Boolean(story.ch4Med)) + Number(Boolean(story.ch4Rescued));

// ---- o pedido da praça ----
export const CH4_CALL = [
  helena('Sete dias desde o sino, e a despensa da praça já vê o fundo. A gente dividiu o pouco que tinha.'),
  orlando('Farinha acabou ontem. O fermento resiste, mas pão sem farinha é só esperança com cheiro bom.'),
  tomas('A Avenida do Leste nunca fechou direito. O Mercado e o Posto de Saúde ficam lá. Se alguém ainda vai achar comida inteira, é lá.'),
  helena('E remédio. Eu tenho três pessoas na praça que precisam de insulina e de gaze limpa. O Posto é a minha esperança.'),
  zack('A gente vai. A gente sempre vai.'),
  emy('E a gente volta. Com sacola cheia.'),
  helena('O portão do leste da praça está aberto. Eu pedi ao Seu Tomás para tirar a corrente.'),
  eu('Vamos primeiro ao Mercado.'),
];

// ---- a Avenida ----
const avenueFallenLines = [
  narra('Alguém caído, respirando devagar, com um fiapo escuro de Ícor sobre a cabeça. A fenda ainda segura essa pessoa.'),
  eu('Eu volto para buscar vocês. Prometo.'),
];

// Uma busca: acha uma coisa uma vez só; depois, só um comentário.
const search = (id, found, already, progress) => (story) => {
  if (story.seen.includes(id)) return say(narra(already));
  const next = { ...story, seen: [...story.seen, id] };
  return { lines: [...found, narra(progress(next))], set: { seen: next.seen } };
};
const food = (story) => `Comida para a praça: ${foodCount(story)}/${FOOD_NEEDED}.`;
const medicine = (story) => `Remédio para a praça: ${medicineCount(story)}/${MEDICINE_NEEDED}.`;
const empty = 'Já vasculhado. Só sobrou poeira e o eco dos próprios passos.';

export const CITY_INTERACTIONS = {
  avenueSign: () => say(narra('Uma placa de rua, torta: "AVENIDA DO LESTE". Embaixo, alguém escreveu com tinta: "SEGUE ATÉ A MATA. NÃO SEGUE SOZINHO."')),
  avenueGateSign: () => say(narra('Uma placa na saída da praça: "AVENIDA DO LESTE: Mercado, Posto de Saúde e a trilha da mata". A corrente do portão está no chão.')),
  forestSign: () => say(narra('"TRILHA DA MATA VELHA". Mais abaixo, riscado à faca: "OS QUE FUGIRAM PASSARAM POR AQUI."')),
  forestEntrySign: () => say(narra('A trilha entra na mata. Pegadas pequenas, de criança, e outras maiores, em fila, todas indo para o leste.')),
  avenueFallen: () => ({ lines: avenueFallenLines }),
  avenueCart: search(
    'food-cart',
    [narra('Um carrinho de compras largado no meio do caminho. Debaixo de uma lona, duas latas de feijão e um saco de arroz.')],
    empty, food,
  ),

  // o Mercado
  marketShelf1: search(
    'food-shelf1',
    [narra('Prateleira de enlatados: milho, ervilha, sardinha. Quase tudo amassado, mas inteiro.'), eu('Isso a Dra. Helena sabe dividir.')],
    empty, food,
  ),
  marketShelf2: search(
    'food-shelf2',
    [narra('Macarrão, farinha, açúcar. A farinha está no fundo, atrás de uma caixa de sabão em pó.'), eu('O Orlando vai chorar de felicidade.')],
    empty, food,
  ),
  marketShelf3: search(
    'food-shelf3',
    [narra('Pacotes de biscoito e barras de cereal. Uma criança escondeu um pacote debaixo da prateleira e esqueceu.')],
    empty, food,
  ),
  marketFridge: search(
    'food-fridge',
    [narra('A geladeira do Mercado está morna. Dentro, só o que não estraga: queijo curado, ovos em caixa de papelão e potes de conserva.')],
    empty, food,
  ),
  marketCrate: search(
    'food-crate',
    [narra('Caixas de madeira com batata e cebola. Os brotos já saíram, mas dá para cozinhar.')],
    empty, food,
  ),
  marketCounter: () => say(
    narra('O balcão do caixa. Na gaveta aberta, um bilhete: "Fui à praça levar o que deu. Quem precisar, pegue. Não deixem a luz acesa. Elas olham." Sem assinatura.'),
  ),

  // o Posto de Saúde
  clinicCabinet1: search(
    'med-cabinet1',
    [narra('Armário de remédios. Gaze, atadura e soro fisiológico em bom estado. Antibiótico, só um frasco, mas é.')],
    empty, medicine,
  ),
  clinicCabinet2: search(
    'med-cabinet2',
    [narra('Analgésicos, antitérmicos e um estojo de primeiros socorros ainda lacrado.')],
    empty, medicine,
  ),
  clinicDesk: search(
    'med-desk',
    [narra('Gaveta da recepção: receitas em branco e uma chave. Na etiqueta, a letra da Dra. Helena: "Insulina, geladeira dos fundos".')],
    empty, medicine,
  ),
  clinicFridge: search(
    'med-fridge',
    [narra('A geladeira de vacinas, desligada, mas ainda fria por dentro. Quatro frascos de insulina, intactos.')],
    empty, medicine,
  ),
  clinicBed: () => say(narra('Uma maca com lençol branco. Alguém dormiu aqui e se levantou às pressas: o lençol ainda guarda o contorno de um corpo pequeno.')),

  // a Floresta e o acampamento
  campTent: () => say(narra('Barraca de lona remendada. Lá dentro, cobertores empilhados e uma lanterna sem pilha. Alguém organizou tudo com cuidado.')),
  campFire: () => say(narra('A fogueira do acampamento, baixa. Foi acesa com lenha seca e muita paciência.')),
  campCrate: () => say(narra('Caixas de madeira marcadas com giz: "ÁGUA", "LENHA", "REMÉDIO". Todas pela metade.')),
  martaTalk: (story) => (story.seen.includes('rescue-marta')
    ? say(marta('Vou com o Seu Álvaro, no acampamento. Obrigada por me achar. Se vir o Caio, diga que a mãe não saiu do lugar.'))
    : { lines: MARTA_RESCUE, set: { seen: [...story.seen, 'rescue-marta'] } }),
  caioTalk: (story) => (story.seen.includes('rescue-caio')
    ? say(caio('Minha mãe está bem? Ela vai gritar comigo por ter saído. Pode gritar. Eu prefiro.'))
    : { lines: CAIO_RESCUE, set: { seen: [...story.seen, 'rescue-caio'] } }),
  alvaroTalk: (story) => {
    if (story.seen.includes('rescue-alvaro')) {
      return say(alvaro('Vá com cuidado, garoto. O estranho do casaco roxo passou por aqui. Não tem pressa nos passos dele.'));
    }
    return { lines: ALVARO_RESCUE, set: { seen: [...story.seen, 'rescue-alvaro'] } };
  },
};

// ---- os sobreviventes ----
export const MARTA_RESCUE = [
  marta('Quem é? Fica longe! Eu tenho uma faca. É uma faca pequena, mas eu tenho.'),
  eu('Sou da cidade. Estou procurando sobreviventes. A praça tem comida e médica.'),
  marta('Praça? Tem gente de pé lá? Eu estou aqui desde o primeiro dia. Meu filho, o Caio, correu para o norte atrás de um gato e eu não consegui alcançar.'),
  marta('Eu fico para ele me achar. Mas se você puder procurar por ele, ao norte, perto da árvore caída...'),
  eu('Eu vou achar. Vá para o acampamento do Seu Álvaro, a leste. Lá é seguro.'),
  marta('Vou. E, moço: tem uma coisa que anda na mata à noite, uma que não parece sombra. Vai com cuidado.'),
];

export const CAIO_RESCUE = [
  caio('Psiu! Não faz barulho. A coisa preta está atrás da pedra.'),
  eu('Já passou. Você é o Caio, não é? Sua mãe está te esperando, ao sul.'),
  caio('Ela está bem? Eu corri atrás do Bolinha. Ele sumiu na fumaça roxa e eu voltei sem ele.'),
  eu('Sua mãe vai querer te abraçar primeiro. Depois a gente fala do Bolinha.'),
  caio('Eu vi um homem, sabe? De casaco bonito. Ele andava sem sujar o sapato. Passou por mim e nem olhou. Só sorriu.'),
  eu('Sorriu?'),
  caio('Só com a boca. Os olhos não.'),
];

export const ALVARO_RESCUE = [
  alvaro('Pare aí, garoto. Mãos onde eu veja. Eu cortei lenha a vida toda, e a vida toda eu aprendi: quem anda quieto na mata ou é caça ou é caçador.'),
  eu('Sou da cidade. A praça tem comida e uma médica. Estamos reunindo quem sobrou.'),
  alvaro('Reunindo. Que palavra boa. Faz sete dias que eu junto gente aqui: a Marta, o Caio quando acharem ele, dois velhos que não aguentaram a viagem. A mata aqui cobre a gente.'),
  alvaro('Mas a lenha está acabando, e a comida também. Se a praça abre as portas, a gente vai.'),
  alvaro('Escuta, antes: de madrugada, passou por aqui um homem. Casaco comprido, cor de vinho. Parou diante da fogueira, olhou para cada um de nós como quem conta moedas e não disse uma palavra.'),
  alvaro('Quando ele se afastou, as sombras da mata se ajoelharam. Eu vi. Ajoelharam. Isso não é coisa de gente.'),
  eu('Ele disse o nome?'),
  alvaro('Nunca disse. Mas deixou isto no chão.'),
  narra('Um cartão preto, de bordas douradas. Uma única palavra, em letra elegante: "NOBILIS".'),
  alvaro('Quando a praça abrir as portas, diga que o Seu Álvaro leva o que sobrou do acampamento. Vou esperar a Marta e o Caio chegarem.'),
];

// ---- as entregas à praça ----
export const FOOD_DELIVERED = [
  narra('A praça cheira a sopa pela primeira vez em uma semana. O Orlando mexe a panela com os olhos molhados.'),
  orlando('Farinha. FARINHA! Vocês não sabem o que fizeram. Amanhã tem pão, e eu vou chorar em cima da massa, e vai ficar melhor por isso.'),
  bia('Eu cortei as cebolas. Eu chorei. Mas só pelas cebolas.'),
  helena('Dividi tudo por pessoa, e deu para três dias com folga. Obrigada. De verdade.'),
  tomas('Menino. A chave do Posto de Saúde estava no meu molho. Eu esqueci que tinha. Aqui.'),
  eu('Amanhã eu vou ao Posto.'),
];

export const MED_DELIVERED = [
  helena('Insulina... gaze... soro. Meu Deus. Eu achei que ia ter que escolher quem tratar.'),
  narra('A Dra. Helena aplica a primeira dose numa senhora deitada num banco, com as mãos que tremiam e agora não tremem mais.'),
  zack('Ela dormiu em dois minutos. Estava com medo de nem acordar.'),
  emy('A Vó Nina também melhorou. Ela abriu o olho e pediu chá.'),
  tomas('Tem uma coisa que me incomoda, garoto. Ontem, de noite, os ponteiros do relógio andaram duas horas para trás. Do nada.'),
  helena('Tem gente nas matas, ao leste, que a gente nunca viu. Se estão vivos, eles estão sozinhos. Alguém precisa procurar.'),
  eu('Eu vou. A trilha da mata começa no fim da Avenida.'),
];

export const RESCUE_DELIVERED = [
  narra('Pela rua do leste vêm eles: a Marta com o Caio no colo, e o Seu Álvaro, com um bando de gente atrás, carregando panelas e cobertores.'),
  marta('Ele é pesado demais para carregar, mas eu não solto.'),
  caio('Mãe, a senhora está me apertando.'),
  alvaro('A mata aguentou sete dias. A praça aguenta muito mais. Obrigado, garoto.'),
  orlando('Mais gente! Mais bocas! Bia, a panela grande!'),
  bia('Já estou com ela! Eu não estou queimando nada! Ainda!'),
  helena('Vinte e três na praça, agora. E o relógio... parou de andar para trás.'),
  tomas('Hoje faz sete dias. Esse silêncio... eu não gosto.'),
];

// ---- Nobilis ----
export const NOBILIS_ARRIVE = [
  narra('O sino da escola bate uma vez, sozinho. Não é o sinal do fim da aula. É grave, lento, uma batida só.'),
  narra('A rachadura no céu pulsa, como um coração. Na praça, todo mundo para de falar ao mesmo tempo.'),
  narra('Pelo portão do norte, sem pressa, entra um homem. Casaco longo, cor de vinho e ouro. Cabelo preto até os ombros. As botas não fazem barulho.'),
  nobilis('Boa tarde. Não se levantem por minha causa. Hoje ninguém precisa se levantar por ninguém.'),
  tomas('Quem é o senhor? A praça está fechada para quem não conhece.'),
  nobilis('Fechada? Que gentileza. Eu sou Nobilis. Cheguei com um pouco de atraso. O convite foi aberto há sete dias, e quem abre a porta devia receber o convidado à mesa.'),
  eu('A fenda não convidou ninguém.'),
  nobilis('A fenda não convida. A fenda cobra. Eu apenas vim ver quem pagou.'),
  narra('Ele olha para o herói. Os olhos são dourados e calmos. O sorriso não chega neles.'),
  nobilis('Ah. Aí está. Um núcleo recém-acordado. Quebrado? Corrompido? Não importa o nome que lhe deram. É por rapazes como você que eu vim pessoalmente.'),
  emy('Fique longe dele.'),
  nobilis('Longe é o último lugar para onde eu iria. Mas tenho maneiras, senhorita. Eu tenho muitas maneiras.'),
  zack('E se a gente não deixar você chegar perto?'),
  nobilis('Deixar? Eu não preciso de licença. Eu sou paciente. Por isso mesmo, vou dar a vocês o que a fenda nunca dá: tempo.'),
  nobilis('Três luas. Em três luas eu volto a esta praça, e quero o portador do núcleo diante do relógio, de pé, por vontade própria.'),
  helena('E se ele não for?'),
  nobilis('Então eu colho a praça inteira. Não por maldade, doutora. Por economia. Desperdiçar um jardim inteiro por causa de uma flor teimosa seria deselegante.'),
  narra('Em volta da praça, as sombras que estavam escondidas aparecem, uma a uma. Todas se ajoelham. Nenhuma olha para ele.'),
  nobilis('Cuide dos seus, rapaz. O sino já sabe o seu nome.'),
  narra('Ele se vira e volta pelo mesmo portão, sem pressa. As sombras se levantam e o seguem em fila. Quando o último passa, o sino bate uma segunda vez, e a praça volta a respirar.'),
  eu('Ele sabia. Sobre o núcleo... sobre mim.'),
  emy('Ele sabia do sino também.'),
  zack('Três luas. A gente precisa de plano. E de tempo. E de mais gente de pé.'),
  eu('O reflexo no cristal... avisou. "Toma cuidado". Era disso que ele falava.'),
  tomas('Se esse homem volta em três dias, garoto, é bom que a praça esteja de pé, e você mais ainda.'),
];

export const CHAPTER4_END = 'Fim do Capítulo 4: O Convidado';

// Cartões de dia.
export const DAY_CARDS = { food: 'Dia 5', medicine: 'Dia 6', rescue: 'Dia 7' };

export const CHAPTER4_TALKS = { CH4_CALL, FOOD_DELIVERED, MED_DELIVERED, RESCUE_DELIVERED, NOBILIS_ARRIVE };
export const CHAPTER4_SPEAKERS = ['Marta', 'Caio', 'Seu Álvaro', 'Nobilis'];

// A conversa de cada morador da praça depois de Nobilis (ele já está na boca de todos).
export const AFTER_NOBILIS = {
  tomas: [tomas('Três luas. Eu conto no relógio, e o relógio, quando quer, conta de trás para a frente.')],
  helena: [helena('Eu anoto tudo o que ele disse. "Colher", "economia". Esse homem fala como quem faz contas com vidas.')],
  orlando: [orlando('Se vão me colher, que seja depois do pão de amanhã.')],
  bia: [bia('Eu não tenho medo. Eu tenho muita vontade de ter medo, mas de outro jeito.')],
};
