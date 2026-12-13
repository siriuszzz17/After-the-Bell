// Atos 3 a 5: as quatro regiões dos sinos, a traição, o cativeiro, o despertar e o Reflexo. Só dados e texto.
import { regionMap } from './regionMaps.js';

const eu = (text) => ({ speaker: 'Você', text });
const zack = (text) => ({ speaker: 'Zack', text });
const emy = (text) => ({ speaker: 'Emy', text });
const velho = (text) => ({ speaker: '???', text });
const nobilis = (text) => ({ speaker: 'Nobilis', text });
const narra = (text) => ({ text });

export const REGIONS = {
  hospital: {
    name: 'Hospital Santa Clara', boss: 'enfermeira',
    arrive: [narra('O Hospital Santa Clara. Macas enfileiradas no corredor, todas com alguém. Ninguém morto. Ninguém acordado.'), narra('Os fios saem de todos eles e vão para o mesmo lado.'), eu('{serio}Para o sino da capela. {preocupado}Claro.')],
    memories: [
      [narra('Uma memória que não é sua: uma moça de jaleco, quarenta anos atrás, anota num caderno.'), narra('"Somos três. Ele ri do próprio medo. O outro nunca ri. Eu anoto, porque alguém precisa lembrar." Assinado: Nina.'), eu('{susto}Essa letra... {preocupado}é a do caderno.')],
      [narra('O rapaz que ri segura um sino pequeno. "Selar cobra um preço", ele diz. "Se for o meu nome, que seja. Vocês me chamam de outra coisa."'), velho('{triste}...')],
      [narra('O terceiro, de costas. "E se não precisar pagar? E se a gente ficar com a força e não devolver nada?"'), narra('Nina fecha o caderno sem responder.')],
    ],
    restored: [narra('O sino da capela volta a ter voz. Nos leitos, três pessoas abrem os olhos ao mesmo tempo.'), velho('{sorriso}Lembrei de uma coisa. {triste}Eu gostava de chuva.')],
    back: [emy('{preocupado}E lá? Você está branco.'), eu('{serio}Tinha uma memória. Uma moça de jaleco escrevendo. Assinava Nina.'), emy('{susto}Nina é {choro}a minha avó.')],
  },
  metro: {
    name: 'Túneis do Metrô', boss: 'condutor',
    arrive: [narra('Os túneis. Um trem parado com as portas abertas e o relógio da estação contando para trás.'), narra('Tem gente nos vagões. Sentada. Esperando parada.'), eu('{medo}Não olha para o condutor.')],
    memories: [
      [narra('Os três descem estes mesmos trilhos com lampiões. O do meio conta piada para os outros não voltarem.'), eu('{serio}A gente anda igual.')],
      [narra('O terceiro volta sozinho de um túnel. Os olhos estão vermelhos. "Eu experimentei", ele diz. "Só um pouco. Não dói."')],
      [narra('Nina escreve: "Ele passou a ter fome de coisas que não se comem. Eu finjo que não vejo, porque é meu amigo."'), eu('{preocupado}...')],
    ],
    restored: [narra('O sino da estação bate. O relógio para, pensa, e começa a andar para a frente.'), velho('{susto}O nome dela era Nina. {choro}Eu a amei. Como eu pude esquecer isso?')],
    back: [eu('{serio}O terceiro experimentou a força. {preocupado}Disse que não dói.'), zack('{preocupado}...'), zack('{triste}Amigo a gente não entrega assim, {preocupado}né?')],
  },
  dam: {
    name: 'Represa Velha', boss: 'afogada',
    arrive: [narra('A represa secou pela metade. No que sobrou da água, rostos dormem de olhos abertos.'), eu('{preocupado}O Zack ia querer ver isto. {triste}Faz três noites que ele não dorme.')],
    memories: [
      [narra('A última noite dos três. O terceiro pede: "Venham comigo. Ninguém precisa esquecer nada se a gente mandar nela."')],
      [narra('O rapaz que ria não ri. "Não se manda em quem come memória. Só se alimenta."'), narra('O terceiro leva a mão ao próprio rosto. Quando tira, não há rosto.')],
      [narra('O que ele arrancou de si cai no chão e se levanta, sem feições, com um dedo nos lábios.'), eu('{serio}O homem do telhado. {triste}Ele é o que sobrou de Nobilis.'), eu('{triste}Do homem que existia antes dele.')],
    ],
    restored: [narra('O sino submerso responde debaixo d\'água. Os rostos fecham os olhos, desta vez para dormir de verdade.')],
    back: [emy('{preocupado}Zack. Faz três noites que você não dorme.'), zack('{triste}Faz três noites que eu escuto ele. {medo}Ele fala baixo. {choro}Fala que consegue acordar o meu irmão.'), zack('{triste}Ele disse que o Davi não vai acordar assim. {preocupado}Que só ele consegue.'), eu('{serio}E você acreditou?'), zack('{choro}Eu queria não ter acreditado.')],
  },
  drowned: {
    name: 'Bairro Afogado', boss: 'sineiro',
    arrive: [narra('O bairro onde a fenda caiu primeiro. As casas estão de pé, mas ninguém lembra de quem eram. Você passa por uma porta azul e para.'), eu('{preocupado}Essa casa... eu devia saber de quem é.')],
    memories: [
      [narra('Nina toca o sino sozinha. O selo fecha. O rapaz que ria esquece o próprio nome no meio de uma frase, e continua sorrindo para ela sem saber quem é.')],
      [narra('Do lado de fora do selo, um homem de máscara branca bate na pedra com as duas mãos, por dias.'), narra('Depois para de bater e começa a esperar.')],
      [narra('Última página: "Vai abrir de novo quando houver três outra vez. Que os três sejam melhores que nós. Que nenhum feche a porta para o outro."'), eu('{preocupado}Três outra vez.')],
    ],
    restored: [narra('O quarto sino toca. Do outro lado da cidade, o arco de pedra responde. O Salão está inteiro outra vez.'), velho('{serio}Volte. Agora. {medo}Ele estava esperando você sair da praça.')],
    back: [emy('{preocupado}Onde você foi?'), eu('{preocupado}Uma casa de porta azul. Eu não lembro de quem é.'), emy('{triste}É a da sua tia. Você passava as férias lá.'), eu('{preocupado}Eu não lembro.'), zack('{triste}Desculpa.'), eu('{preocupado}Pelo quê?')],
  },
};

export const REGION_MAPS = Object.fromEntries(Object.keys(REGIONS).map((id) => [id, regionMap(id)]));
for (const [id, region] of Object.entries(REGIONS)) region.entry = { ...REGION_MAPS[id].entry, id };

// Entre um sino e outro, a praça conversa: ninguém sai correndo para o próximo chefe.
const tomas = (text) => ({ speaker: 'Seu Tomás', text });
export const TOMAS_MAP_ASK = [
  tomas('{preocupado}Ouvi o sino. Daqui da praça, ouvi.'),
  tomas('{serio}Eu consertei relógio nesta cidade a vida inteira. Os sinos também. {triste}Desenhei onde cada um ficava, antes de esquecer.'),
  tomas('{preocupado}O desenho ficou em casa, no Bairro Norte. A casa de esquina com relógio na janela. {serio}Sobe pela trilha da Avenida.'),
  eu('{serio}Por que não falou antes?'),
  tomas('{triste}Porque eu não lembrava que tinha desenhado. {preocupado}Lembrei agora, quando o sino tocou.'),
];
export const BADALO_ASK = [
  emy('{preocupado}Eu li de novo o caderno da minha avó. {serio}Tem uma coisa sobre o último sino.'),
  emy('"O do bairro de baixo perdeu o badalo na primeira noite. Ficou do outro lado, numa torre que não está em lugar nenhum."'),
  zack('{preocupado}Torre que não está em lugar nenhum.'),
  eu('{serio}As Ruínas Suspensas. {preocupado}Pela fenda dos Campos, depois do Bosque de Vidro.'),
  emy('{triste}Sem badalo, o sino não toca. {preocupado}Você vai sozinho de novo, não vai?'),
];

// Depois do segundo sino: o velho lembra de uma coisa e manda pela Emy o que guardava.
export const ESSENCE_GIVEN = [
  emy('{preocupado}O velho mandou isto. Veio andando dos Campos até aqui, sozinho, só para me entregar.'),
  narra('Um frasco de vidro grosso. Dentro, uma luz branca que não esquenta.'),
  emy('{serio}Ele disse: "Essência Branca. Agora ele lembra o bastante para merecer." {triste}E foi embora sem esperar resposta.'),
  eu('{serio}Com isso o núcleo sobe. {preocupado}A Represa e o Bairro Afogado pedem mais do que eu tenho agora.'),
];

export const BETRAYAL_CALL = [
  narra('A praça está escura. A barricada está aberta por dentro, sem uma tábua quebrada.'),
  narra('Dona Cida está caída ao lado do portão. A panela do Orlando, virada no chão.'),
  emy('{susto}Quem abriu isso?'),
  zack('{triste}Fui eu.'),
  zack('{triste}Ele prometeu o meu irmão. {choro}Prometeu que o Davi acorda. {preocupado}Só precisava de você.'),
  eu('{susto}Zack...'),
  zack('{raiva}Não faz essa cara. {choro}Você faria o mesmo pela sua mãe. {triste}Não faria?'),
  narra('Atrás dele, um homem de máscara branca sai do escuro, com as mãos para trás.'),
];
// As cutscenes (scenes/StoryScene.js): cada quadro tem a pintura (`art`, em graphics/dramaArt.js), a legenda,
// quem fala e o som. Quadros seguidos com a mesma pintura não recomeçam a animação.
const quadro = (art, text, extra = {}) => ({ art, text, ...extra });
const fala = (art, speaker, text, extra = {}) => ({ art, speaker, text, ...extra });

// Entre a confissão e a luta: Nobilis cobra mais do que o combinado e faz do Zack o bicho.
export const CORRUPTION = [
  quadro('gate', 'Nobilis atravessa o portão sem pressa. Para atrás de Zack, como quem chega para um jantar.', { sound: 'thud' }),
  fala('crying', 'Zack', 'Pronto. Eu abri. Ele está aqui. Agora acorda o meu irmão.'),
  fala('whisper', 'Nobilis', 'Você abriu uma porta. Uma porta paga uma visita. Não paga um menino de volta.', { sound: 'whispers' }),
  quadro('davi', 'Davi, do jeito que Zack o deixou. A colcha puxada até o peito. Três semanas sem virar de lado.'),
  quadro('davi', 'A voz mostra o resto: Davi abrindo os olhos. Davi chamando. Cada vez mais escuro nas bordas.', { sound: 'heartbeat' }),
  fala('refuse', 'Zack', 'Não. Você disse que era só o portão. Eu não vou encostar nele.'),
  fala('mask', 'Nobilis', 'Não vai. Você não tem tamanho para isso. Ainda.', { sound: 'shadowRise' }),
  quadro('pierce', 'A luva entra no peito sem abrir a roupa. Os dedos acham o núcleo e fecham.', { sound: 'glassCrack' }),
  fala('veins', 'Zack', 'Tira. Tira isso de mim. Está subindo.', { sound: 'heartbeat' }),
  fala('veins', 'Nobilis', 'É o mesmo Ícor que você já tinha. Só que agora ele tem o que comer: a sua culpa.'),
  quadro('claws', 'Os ossos da mão estalam um por um. As unhas continuam crescendo depois que ele grita.', { sound: 'glassShatter' }),
  quadro('swell', 'O Ícor sobe em volta dele como água num poço. Lá dentro, a sombra é grande demais para ser dele.', { sound: 'charge' }),
  fala('halfwolf', 'Zack', 'Corre. Eu não consigo segurar. Eu não quero. Corre.'),
  fala('halfwolf', 'Nobilis', 'Ele não vai correr. Vocês são amigos.'),
  quadro('beast', 'O que se levanta ainda tem o cabelo dele. Uiva com duas vozes, e uma delas pede desculpa.', { sound: 'waveCrit' }),
];

export const BETRAYAL_END = [
  quadro('kneel', 'O pelo cai aos pedaços. Debaixo do bicho sobra um rapaz de joelhos, tremendo.', { sound: 'thud' }),
  fala('kneel', 'Zack', 'Desculpa. Desculpa, desculpa.'),
  quadro('kneel', 'Você baixa a mão. Não consegue bater no seu melhor amigo caído.'),
  quadro('kneel', 'A pancada vem por trás. A última coisa que você ouve é a Emy gritando o seu nome, cada vez mais longe.', { sound: 'thud' }),
];

// O cativeiro.
export const CAPTIVITY = [
  quadro('chains', 'Escuro. Ferro nos pulsos. O chão é de pedra preta e cheira a ferrugem.', { sound: 'thud' }),
  fala('visitor', 'Nobilis', 'Seu núcleo é pequeno. A porta precisa de um maior. Vamos fazer um.'),
  quadro('opencore', 'Ele abre o núcleo e o refaz. Depois de novo.', { sound: 'glassCrack' }),
  quadro('opencore', 'No terceiro dia você para de pedir para ele parar.', { sound: 'heartbeat' }),
  quadro('opencore', 'No quinto, para de lembrar o rosto da sua mãe.'),
  quadro('choice', 'Trouxe companhia. Numa cadeira, a Dona Cida. Na outra, o Jonas.', { sound: 'shadowRise' }),
  fala('choice', 'Nobilis', 'Uma delas volta para a praça. Escolha. Se não escolher, nenhuma volta.'),
  quadro('empty', 'Você escolhe. Ele sorri e não solta nenhuma das duas.', { sound: 'whispers' }),
  fala('empty', 'Nobilis', 'Eu queria saber se você escolheria. Agora nós dois sabemos.'),
  quadro('beside', 'No escuro, alguém senta do seu lado: você, de cabelo branco.', { sound: 'glassTick' }),
  fala('beside', 'O outro', 'Enquanto você esperar ser salvo, ele vai continuar. Levanta.'),
  fala('stare', 'Você', 'Eu não quero virar você.', { sound: 'heartbeat' }),
  fala('stare', 'O outro', 'Você já virou. A diferença é quem segura a corrente.'),
  quadro('awaken', 'A corrente estala. O cabelo cai branco sobre os olhos.', { sound: 'glassShatter' }),
  quadro('awaken', 'Você não sente raiva. Não sente quase nada. Você se levanta.'),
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

// O chefe fala antes de levantar: ninguém luta com um sino sem saber o que está acordando.
const BOSS_INTRO = {
  hospital: [narra('Os fios das macas se juntam no alto da capela. Alguma coisa desce por eles, de cabeça para baixo, com passos demais.'), narra('Uma touca de enfermeira, sem rosto embaixo. Ela leva o dedo onde devia ter uma boca.'), eu('{medo}Ela cuida deles. {serio}Do jeito dela.')],
  metro: [narra('O trem parado acende os faróis. Na cabine, um vulto enorme de quepe aperta o apito.'), narra('"Próxima estação", diz uma voz que não sai de garganta nenhuma. "Ninguém desce."'), eu('{serio}Eu desço.')],
  dam: [narra('A água em volta do sino sobe sem onda. Cabelo, muito cabelo, e debaixo dele uma boca que não fecha.'), eu('{preocupado}Ela está chamando os rostos. {serio}Eles vão afundar com ela se eu deixar.')],
  drowned: [narra('A corda do sino para de balançar. Alguém segura a outra ponta: armadura de sino, elmo de badalo, uma espada do tamanho de uma porta.'), narra('Ele bate a lâmina no chão três vezes, como quem conta os que vieram antes.'), eu('{serio}Eu sou o quarto. {raiva}E o último.')],
};

export const SAGA_INTERACTIONS = Object.fromEntries(Object.entries(REGIONS).flatMap(([id, r]) => [
  [`exit-${id}`, () => ({ lines: [narra('A saída. O caminho de volta para a praça.')], effect: 'leaveRegion' })],
  // cada memória lembrada fica marcada: o selo diante do sino só abre com as três
  ...r.memories.map((lines, i) => [`memory-${id}-${i}`, (story) => (story.seen.includes(`memory-${id}-${i}`)
    ? { lines: [narra('O fio já foi puxado. A memória ficou com você.')] }
    : { lines, set: { seen: [...story.seen, `memory-${id}-${i}`] } })]),
  [`bell-${id}`, (story) => {
    if (story.bells?.includes(id)) return { lines: [narra('O sino respira devagar. Este já está acordado.')] };
    const missing = [0, 1, 2].filter((i) => !story.seen.includes(`memory-${id}-${i}`)).length;
    if (missing) {
      return { lines: [narra('O círculo no chão acende quando você pisa nele e empurra você de volta.'), narra(`O selo pede o que este lugar lembra. Faltam ${missing} ${missing === 1 ? 'memória' : 'memórias'}: procure os fios vermelhos.`)] };
    }
    return { lines: [narra('Você toca o sino. O círculo no chão acende e puxa você para dentro.'), ...BOSS_INTRO[id]], effect: 'bellBoss' };
  }],
]));
