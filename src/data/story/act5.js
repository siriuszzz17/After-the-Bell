// Ato 5 (o que acontece entre os sinos) e o que o cativeiro pede.
import { GIVEN } from '../../logic/memories.js';
import { fallenCount } from '../../logic/memories.js';
import { ask, chose, emy, eu, helena, mae, narra, nobilis, say, velho, when, zack, run, cida, jonas } from './talk.js';

const has = (s, id) => s.bells?.includes(id);

export const ACT5 = [
  {
    id: 'foto', map: 'livingroom', when: (s) => has(s, 'hospital') && !s.awakened,
    steps: [say(
      narra('A sua mãe abre os olhos e olha a foto na cabeceira.'),
      mae('{preocupado}Quem é esse menino?'),
      mae('{neutro}...e quando ela falava o nome da gente, a gente tinha que...'),
      narra('Ela dorme antes de terminar.'),
    )],
  },
  {
    id: 'leito-12', map: 'square', when: (s) => has(s, 'hospital') && !s.awakened,
    steps: [say(
      helena('{triste}Na primeira noite havia um respirador. Eu escolhi um menino de oito anos.'),
      helena('{choro}A outra era a minha mãe. Inês. Leito 12.'),
      eu('{triste}Ela está lá. Deitada. Não levanta.'),
      helena('{serio}Eu sei. {choro}Ela está esperando.'),
    )],
  },
  {
    id: 'vigilia', map: 'square', when: (s) => has(s, 'dam') && !s.awakened,
    steps: [say(
      narra('Você e Emy fazem a guarda da noite. Ela encosta a cabeça no seu ombro e dorme.'),
      narra('Você entra em pânico e procura o fio no pescoço dela. Não há fio. Ela só dormiu.'),
      eu('{sorriso}...'),
      narra('Você ri pela primeira vez em muito tempo e passa uma hora sem se mexer.'),
    )],
  },
  {
    id: 'promessa', map: 'square', when: (s) => has(s, 'dam') && !s.awakened,
    steps: [say(
      zack('{triste}O Davi está com fio. {preocupado}Faz quatro noites que eu não durmo vigiando.'),
      eu('{serio}Eu resolvo. Depois do Bairro Afogado.'),
      zack('{sorriso}Tá. Depois.'),
      narra('Ele não faz piada nenhuma. Você não repara.'),
    )],
  },
  {
    id: 'bolsos', map: 'elderhouse', // continua aberta depois do despertar: quem passou direto ainda ouve a confissão
    when: (s) => (s.bells?.length ?? 0) >= 3 && !s.ending,
    goal: 'Fale com o velho sobre os óculos do professor',
    steps: [
      say(
        narra('Você põe os óculos do professor na mesa. O velho não nega.'),
        narra('Ele esvazia os bolsos: crachás, alianças, chaves, uma chupeta, uma coleira. Quarenta anos.'),
        velho('{triste}Eu não conseguia guardar os nomes. Guardei o que deu.'),
        eu('{raiva}Você sabia. Desde o primeiro dia.'),
        velho('{serio}Desde antes de você nascer.'),
        eu('{choro}Por que você me ensinou?'),
        velho('{triste}Porque quem não come morre. E eu já vi menino demais morrer pensando direitinho.'),
        velho('{preocupado}Dá para acalmar, em vez de comer. Você fica mais fraco. Eu nunca tive coragem.'),
      ),
      { say: (s) => [narra(`Na primeira página em branco do caderno, você escreve o número: ${fallenCount(s)}.`), narra('No inventário, o bolso das coisas caídas passa a se chamar "Pessoas". No menu do diário dá para escolher acalmar.')] },
      ask('velho', 'Você perdoa o velho?', ['sim', 'Eu entendo. Não esqueço.'], ['nao', 'Não. Ainda não.']),
    ],
  },
];

// Nove dias: a cada um, o herói escolhe o que entregar.
const offer = (day, ...ids) => [
  ask(`dia-${day}`, `Dia ${day}. Nobilis pede uma lembrança.`, ...ids.map((id) => [id, GIVEN[id]])),
  run((s) => ({ story: { given: [...(s.given ?? []), s.choices[`dia-${day}`]] } })),
];

export const CAPTIVE_STEPS = [
  { say: [
    nobilis('{neutro}Hoje eu quero uma. Pode ser pequena. Você escolhe.'),
    eu('{raiva}E se eu não escolher?'),
    nobilis('{sorriso}Eu escolho. E vou escolher o nome da menina que anota tudo.'),
  ] },
  ...offer(2, 'primeiro-dia', 'pai'),
  ...offer(4, 'piada', 'lanche', 'vassoura'),
  ...offer(5, 'voz-mae', 'ate-praca'),
  ...offer(8, 'medo', 'jonas'),
  { say: [narra('No sexto dia, trouxeram Dona Cida e Jonas. Nenhum dos dois volta.')] },
  ask('ficou', 'Ao lado de quem você fica?', ['jonas', 'Ficar com o Jonas'], ['cida', 'Ficar com a Dona Cida']),
  when(chose('ficou', 'jonas'), { say: [
    jonas('{sorriso}Você escreveu meu nome bonito, né?'),
    narra('Do outro lado da sala, Dona Cida cantarola. A cantiga para no meio de um verso.'),
  ] }),
  when(chose('ficou', 'cida'), { say: [
    cida('{sorriso}Deixa eu ver a capa. Tá aguentando? Então eu fiz direito.'),
    narra('Do outro lado da sala, Jonas conta posições de espada. Um. Dois. Três. Para no seis.'),
  ] }),
];
