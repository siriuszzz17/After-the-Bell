// Ato 4: quem tem o direito. Os Vigias, Vera, o pai e a escolha sobre quem dorme.
import { alvaro, ask, chose, claudio, emy, eu, fala, fight, helena, mae, narra, quadro, renan, say, show, vera, when, run } from './talk.js';

const open = (s) => s.nobilisBack && !(s.bells?.length) && !s.seen.includes('beat:claudio');

export const JULIA = [
  quadro('julia-car', 'Fim de tarde. Vera estaciona a viatura, dez minutos atrasada. O rádio avisa que a cidade está dormindo.'),
  quadro('julia-sofa', 'A porta entreaberta. A TV ligada sem ninguém. O sofá com a marca de quem deitou ali.'),
  quadro('julia-shoe', 'Um tênis de menina no pé da escada. Um só.', { sound: 'heartbeat' }),
  quadro('julia-shoe', 'Na cozinha, a sombra do marido monta o lanche da filha, de novo, numa lancheira já cheia.'),
  quadro('julia-window', 'De fora da casa: um clarão na janela da cozinha. Silêncio.', { sound: 'thud' }),
  fala('julia-shoe', 'Vera', 'Eu cheguei dez minutos atrasada. Desde então eu chego antes.'),
];

export const RENAN_FALL = [
  quadro('renan-lamp', 'A enfermaria à noite. Sininhos lá fora. Lanternas entram pela porta.', { sound: 'whispers' }),
  quadro('renan-lamp', 'Uma lanterna para no seu rosto. A sua bate no rosto de quem segura a outra.'),
  fala('renan-faces', 'Narração', 'É o seu pai. Onze anos em um segundo.', { sound: 'heartbeat' }),
  quadro('renan-advance', 'Nesse segundo, Renan avança até a maca de Marta. "Quem não acorda vai pra fora."'),
  quadro('renan-bell', 'Você se vira. Um sininho de mão cai e rola até parar na bota de Cláudio.', { sound: 'glassShatter' }),
  fala('renan-bell', 'Renan', 'Pai? Eu fiz certo, né?'),
  fala('renan-bell', 'Cláudio', 'Fez. Fez, sim.'),
];

export const ACT4 = [
  {
    id: 'vigias', map: 'square', when: open, goal: 'Os Vigias estão no portão da praça',
    steps: [say(
      vera('{neutro}Vera. Fui delegada. {serio}Ofereço muro, comida e gente armada.'),
      vera('{serio}Quero a lista de quem dorme.'),
      helena('{serio}Para quê?'),
      vera('{neutro}Venham ver o meu quarteirão. Depois a gente conversa.'),
    )],
    restart: { mapId: 'quarter', x: 9, y: 11, facing: 'up' },
  },
  {
    id: 'quarteirao', map: 'quarter', when: open, goal: 'Veja o quarteirão dos Vigias',
    steps: [
      say(
        narra('Ruas limpas. Ninguém deitado. Cento e quarenta pessoas dormem sentadas, cada uma com um sininho na mão.'),
        renan('{sorriso}Se a mão cai, o sino toca e alguém confere. Quem não acorda vai pra fora.'),
        renan('{feliz}Aqui ninguém ronca. Ronco é sono fundo. Ronco é pena de morte.'),
        renan('{sorriso}O meu pai aqui é o Cláudio, o braço da Vera.'),
        narra('Você reconhece o nome. Não pergunta nada. A sua mão fecha sozinha.'),
        eu('{serio}Por que vocês me deixam andar aqui armado?'),
        vera('{triste}Porque você ainda acha que dá. Eu também achava.'),
      ),
      show(...JULIA),
      say(
        vera('{serio}Quando a sua mãe levantar sem rosto, quem você vai deixar ela pegar primeiro?'),
      ),
    ],
  },
  {
    id: 'marta-fio', map: 'square', when: (s) => open(s) && s.seen.includes('beat:quarteirao'), goal: 'Volte à praça: a Marta não acorda',
    steps: [
      say(
        narra('Marta foi até a casa antiga e viu a sombra do marido regando as plantas com um regador vazio.'),
        narra('Voltou, deitou e não acordou. O fio dela está preto. Vera veio buscar.'),
        vera('{serio}Ela não volta. Você sabe e eu sei.'),
        eu('{raiva}Ela ainda respira.'),
        vera('{triste}A minha filha também respirava. Até o pai levantar do sofá.'),
      ),
      ask('marta', 'O que você faz com a Marta?', ['proteger', 'Ninguém encosta nela'], ['entregar', 'Deixar os Vigias levarem']),
      when(chose('marta', 'entregar'), say(
        narra('Levam-na em silêncio. Caio, na maca ao lado, viu tudo.'),
        alvaro('{neutro}Troca o meu turno. Não quero mais o portão.'),
        emy('{choro}A praça está segura. {triste}Não parece a mesma.'),
      )),
      when(chose('marta', 'proteger'), say(
        vera('{neutro}Então eu volto de noite.'),
        narra('À noite, os sininhos deles chamam o que anda no escuro. Alguém tem que segurar o portão.'),
        alvaro('{serio}O turno é meu. Vai pra enfermaria.'),
      ), fight('sombra-portao'), show(...RENAN_FALL), run((s) => ({ story: { renanDead: true, seen: [...s.seen, 'beat:renan'] } }))),
    ],
  },
  {
    id: 'claudio', map: 'square', when: (s) => open(s) && s.seen.includes('beat:marta-fio'), goal: 'A praça espera a sua decisão sobre os Vigias',
    steps: [
      when(chose('marta', 'proteger'), say(
        narra('A praça prendeu Cláudio no galpão. Querem que você decida.'),
        claudio('{triste}Faz o que quiser. {neutro}Só me diz onde botaram o menino.'),
      ), ask('claudio', 'E o seu pai?', ['soltar', 'Soltar o Cláudio'], ['prender', 'Deixar o Cláudio preso'])),
      when(chose('marta', 'entregar'), say(
        narra('Os Vigias vão embora com a lista. No portão, um homem do grupo demora a olhar para você e não diz nada.'),
      )),
      say(
        narra('Mais tarde, em casa, a sua mãe abre os olhos por um instante.'),
        mae('{preocupado}Biel... a moça do sino falava os nomes da rua toda. A rua toda.'),
        eu('{preocupado}Que moça, mãe?'),
        narra('Ela já dormiu de novo.'),
      ),
    ],
  },
  {
    id: 'mapa-nome', map: 'square', when: (s) => !s.bells?.length && s.seen.includes('beat:claudio'),
    steps: [say(narra('Naquela noite você escreve no caderno os nomes de quem tirou, não só de quem perdeu. A caneta rasga a folha.'))],
  },
];
