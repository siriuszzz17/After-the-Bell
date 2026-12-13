// Parte 2: o Salão do Sino e os três finais. Nobilis é um vilão de máscara: o nome verdadeiro dele fica escondido
// (o sino engole a palavra) e o rosto só o herói vê. Só texto e dados; as cenas ficam em scenes/finalScript.js.
import { choiceOf } from '../logic/moons.js';
import { canMorning, canVigil, rollCall } from '../logic/endings.js';

const eu = (text) => ({ speaker: 'Você', text });
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });
const mae = (text) => ({ speaker: 'Mãe', text });
const nobilis = (text) => ({ speaker: 'Nobilis', text });
const narra = (text) => ({ text });
const vera = (text) => ({ speaker: 'Vera', text });

// Quantos laços o herói criou: cada decisão de confiança do capítulo 4 conta um.
export const bondsOf = (story) =>
  Number(choiceOf(story, 'cartao') === 'mostrar') + Number(choiceOf(story, 'insulina') === 'lia') + Number(choiceOf(story, 'bolinha') === 'prometer');
export const BONDS_NEEDED = 2;

// A porta do Salão fica no extremo oeste dos Campos, sob a fenda. O núcleo precisa caber nela: Energizado ou mais.
export const BELL_STAGE = 'energizado';

export const BELL_ENTER = [
  narra('O Salão do Sino. O chão é de pedra preta, rachado em estrela. No alto, a fenda desce como uma garganta aberta, e dela pende um sino do tamanho de uma casa, mudo.'),
  zack('{medo}Eu juro que ouço ele respirar.'),
  emy('{preocupado}Não é o sino. É a fenda. {medo}Ela está... esperando.'),
  narra('No centro, de costas, as mãos para trás, Nobilis olha para cima.'),
  nobilis('{neutro}Você veio por vontade própria. {sorriso}Dos poucos que vieram, foi o único que chegou inteiro. Venha. Fale comigo quando estiver pronto.'),
];

export const BELL_WEAK = [
  nobilis('{serio}Ainda não. A porta tem o tamanho de um núcleo Energizado, no mínimo. Você não cabe.'),
  eu('{serio}Eu volto.'),
  nobilis('{sorriso}Eu sei. Eu vi o tamanho da sua teimosia. Vá. Cresça. O sino espera.'),
];

export const BELL_FIGHT_START = [
  eu('{serio}Eu vim terminar isso.'),
  nobilis('{sorriso}Terminar? Eu vim te mostrar como começa. Mas, como você prefere: com educação.'),
  narra('Ele tira as luvas, uma a uma. As mãos embaixo são pálidas demais, quase transparentes.'),
];

export const BELL_CRACK = [
  narra('O golpe acerta. A máscara racha de cima a baixo, uma linha fina de ouro que corre sobre o sorriso pintado.'),
  nobilis('{susto}Hm. Isso... {sorriso}Isso foi bom. Há quanto tempo ninguém me tocava.'),
  zack('{susto}Ele ainda está de pé!'),
  nobilis('{serio}Escute, jovem. Ninguém aqui é inimigo de ninguém. {neutro}A fenda não é uma ferida. É uma boca. O selo era a tampa, {triste}e eu sou o que sobrou de quem tentou segurar essa tampa com as próprias mãos.'),
  nobilis('{triste}Segurei dez anos. Um século. Já não sei. O sino perdeu a conta antes de mim. {serio}E aprendi uma coisa: tampa nenhuma fica fechada para sempre.'),
  eu('{raiva}Então por que acordar todo mundo para isso?'),
  nobilis('{serio}Porque só uma chave quebrada abre a porta. Você. Eu preciso de você inteiro, forte, de pé. Eu precisava de alguém que a fenda ainda não tivesse comido.'),
  emy('{raiva}Isso não é ajuda. É uso.'),
  nobilis('{triste}É a mesma coisa quando se está cansado.'),
  narra('A máscara ainda pende do rosto dele. Os olhos dourados, agora, tremem.'),
];

export const BELL_FALL = [
  narra('O último golpe. A máscara parte em dois e cai no chão de pedra, sem barulho.'),
  narra('Por um instante, o herói vê o rosto que ela escondia.'),
  narra('Ele não diz o que viu. A boca se abre e se fecha. Alguma coisa muda nos olhos dele, e ele desvia o olhar.'),
  nobilis('{serio}Agora você sabe. Eu disse meu nome ao sino, no dia em que o perdi. Pronuncie-o, se for capaz.'),
  narra('Ele sussurra uma palavra. O sino responde com uma batida única, e a palavra se perde no ar antes de chegar a qualquer ouvido.'),
  zack('{susto}O que ele disse?'),
  eu('{preocupado}Nada que o sino deixe repetir.'),
  nobilis('{triste}É o que sobra de nós, no fim. Um som que ninguém guarda.'),
  nobilis('{serio}Escolha, portador. Você me venceu. A fenda ainda pulsa. Três portas se abrem diante de você, e só uma delas se fecha por dentro.'),
];

export const FINAL_PROMPT = 'O que você faz com a fenda?';
export const FINAL_CHOICES = (story) => [
  ...(canMorning(story) ? [{ label: 'Fazer a chamada inteira', value: 'manha' }] : []),
  { label: 'Selar sozinho, com o próprio nome', value: 'selar' },
  { label: 'Abrir a fenda com Nobilis e buscar os seus', value: 'abrir' },
  ...(bondsOf(story) >= BONDS_NEEDED ? [{ label: 'Dividir o preço com Zack e Emy', value: 'lacos' }] : []),
  ...(canVigil(story) ? [{ label: 'Terminar o serviço da Vera', value: 'vigia' }] : []),
];
export const LOCKED_HINT = 'Há uma terceira porta, mas ela só se abre para quem criou laços: mostrar o que se esconde, dar o que falta, cumprir o que se promete.';

// ---- os finais ----
export const ENDING_SEAL = [
  eu('{serio}Eu sei o que isso custa. {triste}Eu faço.'),
  narra('O herói encosta as duas mãos no sino. Todo o Ícor do núcleo sobe, devagar, como uma maré, e entra no bronze.'),
  nobilis('{sorriso}Ah. Que forma educada de se despedir.'),
  narra('A fenda fecha de cima para baixo, como uma cortina que se recolhe. A máscara no chão vira pó. Nobilis, sem rosto para quem olha, desaparece com ela.'),
  narra('O núcleo se apaga. Quebrado. Silencioso. Mas, pelas ruas lá fora, os que dormiam começam a abrir os olhos.'),
];
export const ENDING_OPEN = [
  eu('{preocupado}Se a porta só se {triste}abre por dentro... abre.'),
  narra('O herói empurra. O sino toca, e toca, e a fenda se escancara como um bocejo do mundo.'),
  nobilis('{sorriso}Obrigado. De verdade.'),
  narra('Nobilis levanta a máscara do chão, encaixa as duas metades no rosto e sorri. O sorriso pintado volta a ser o único.'),
  narra('Lá fora, as sombras ficam de pé. Os que dormem continuam dormindo.'),
];
export const ENDING_THREAD = [
  eu('{serio}Zack. Emy. Eu preciso de vocês.'),
  zack('{sorriso}Você nem precisava pedir.'),
  narra('O herói estende a mão. O fio vermelho, que ninguém sabia de onde vinha, surge entre os dedos dele, e entre os dedos de Zack, de Emy, da Dra. Helena, do Caio, da Lia, de todos que ele ajudou.'),
  narra('A linha vai de mão em mão, atravessa a cidade, e chega às mãos de quem dorme: a Vó Nina, os colegas, a mãe.'),
  nobilis('{susto}Isso... isso não está nas regras. Ninguém nunca precisou de ninguém.'),
  eu('{serio}Era só isso que faltava na sua conta.'),
  narra('O sino toca, uma única vez, limpo. A fenda se fecha como uma pálpebra. O núcleo continua aceso, dourado e roxo, mas agora quente.'),
  narra('Nobilis fica ali, desarmado. A máscara partida no chão. Ele olha para as mãos, que já não são transparentes.'),
  nobilis('{triste}Eu tinha esquecido como era ser sustentado.'),
];

export const EPILOGUE = {
  selar: ['A fenda fechou.', 'A mãe acordou e encontrou um rapaz na sala.', '"Aceita um café? Eu faço com sal."', 'Ele faz careta e bebe tudo.'],
  manha: ['A fenda fechou.', 'Na cozinha, o café com sal. "É meio ruim."', '"Você sempre achou. E bebia tudo."', 'Na geladeira, o desenho. "Tá certo."'],
  vigia: ['A cidade ficou segura.', 'Você limpa a espada ao lado de um sofá vazio.', 'Você cochila. A mão com o sininho começa a cair.'],
  velho: ['Anos depois, um velho sem nome mora onde a fenda ficava.', 'Ele ensina quem aparece.', 'Uma criança pergunta como ele se chama.', 'Ele ri, e não sabe de quê.'],
  cozinha: ['Uma sombra senta à mesa toda manhã.', 'A mãe põe uma xícara na frente dela, porque sim.', 'Ela nunca bebe.'],
  abrir: ['A fenda não fechou.', 'As sombras ocupam a cidade, uma casa de cada vez.', 'O herói olha para o céu. Atrás da rachadura, a mesma boca.', 'A manhã não voltou.'],
  lacos: ['A fenda fechou.', 'O fio vermelho continua nas mãos de quem se ajudou.', 'O herói guardou o núcleo, e uma máscara partida, que ninguém jamais reclamou.', 'O nome verdadeiro dele? O sino ainda guarda.'],
};

// Cada um diz o nome que trouxe. Onde falta um, fica o silêncio.
export const rollCallLines = (story) => [
  narra('A fenda só fecha com a lista lida. O sétimo sino é gente dizendo nomes.'),
  ...rollCall(story).map((n) => (n.said ? { speaker: n.who, text: `{serio}${n.name}.` } : narra('...'))),
  emy('{preocupado}"Mãe. Zack. Emy." Essa letra é sua. Eu leio por você.'),
];
const PRESENT = [
  mae('{serio}Gabriel Lacerda.'),
  narra('Você não sabe que é você.'),
  mae('{sorriso}Biel. A gente respondia presente. Responde.'),
  eu('{sorriso}Presente.'),
];
export const ENDING_MORNING = [
  eu('{serio}Eu não faço isso sozinho.'),
  ...PRESENT,
  narra('A fenda fecha. Quem dorme acorda. Algumas sombras voltam a ter rosto.'),
];
export const ENDING_VIGIL = [
  vera('{neutro}Ninguém dorme deitado. Nunca mais.'),
  narra('Você pega um sininho de mão. A cidade fica segura e sem camas.'),
];
export const ENDING_OLD = [
  eu('{serio}Eu sei o que isso custa.'),
  narra('O Ícor que você comeu é grande demais para caber no sino. Ele fica em você, e leva o resto.'),
];
export const ENDING_KITCHEN = [
  eu('{neutro}Eu não tenho medo.'),
  narra('Sem medo e sem a voz de quem chamava, não sobra nada que segure. O Ícor sobe, e não há quem responda.'),
];

export const END_CARD = 'FIM';
export const END_CREDITS = 'After the Bell';

// A mãe, na sala, no dia seguinte: depende de como acabou.
export const MOM_ENDING = {
  selar: [
    narra('Domingo de manhã. O cheiro de café vem da cozinha.'),
    mae('{sorriso}Bom dia, filho. {preocupado}Você está com cara de quem não dormiu.'),
    eu('{sorriso}Eu... acho que dormi o suficiente.'),
    mae('{sorriso}Tem pão. Senta.'),
    narra('A fenda sumiu do céu. Uma cicatriz fina, quase invisível, ainda corta as nuvens. Mas hoje o sino bate só para chamar para a aula.'),
  ],
  manha: [
    mae('{sorriso}Senta. Eu vou te contar como você era.'),
    eu('{sorriso}Desde o começo?'),
    mae('{feliz}Desde o café que você fingia gostar.'),
    narra('Alguém bate na porta.'),
  ],
  vigia: [narra('O sofá está vazio. A manta, dobrada.')],
  velho: [narra('A casa está igual. Ninguém ali sabe o seu nome, nem você.')],
  cozinha: [mae('{triste}Eu fiz o café. Está na sua frente.'), narra('A xícara esfria.')],
  lacos: [
    mae('{preocupado}Eu sonhei com um fio vermelho, e com você puxando ele. {sorriso}Eu segurei.'),
    eu('{triste}Eu sei. {sorriso}Eu senti.'),
    mae('{sorriso}Então você não vai me contar de onde veio esse fio?'),
    eu('{sorriso}Ainda não. Mas vai ser uma boa história.'),
    narra('A mãe sorri. O café esfria na mesa, porque os dois têm muita coisa para falar.'),
  ],
  abrir: [
    narra('A mãe continua no sofá. O fio de Ícor sobre a cabeça dela agora sobe sem parar.'),
    eu('{triste}Eu acordo você. {choro}Eu prometo. Eu só preciso... {triste}de mais tempo.'),
    narra('Ninguém responde. Lá fora, um sino bate sozinho.'),
  ],
};

export const FINALE_TALKS = { BELL_ENTER, BELL_WEAK };
