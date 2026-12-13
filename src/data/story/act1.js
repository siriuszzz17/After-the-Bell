// Atos 1 a 3: os três detalhes da manhã, a chamada cortada, as primeiras pistas, a assembleia e o primeiro que vira.
import { forgot } from '../../logic/memories.js';
import { alvaro, ask, chose, cida, emy, eu, fight, helena, jonas, mae, narra, nobilis, orlando, say, velho, when, zack } from './talk.js';

export const ACT1 = [
  {
    id: 'cafe', map: 'kitchen', when: (s) => !s.riftOpened && !s.talkedToMom,
    steps: [say(
      mae('{sorriso}Toma o café inteiro, Biel. Eu sei que você acha ruim.'),
      eu('{sorriso}Não acho ruim.'),
      mae('{sorriso}Acha. Você faz careta e bebe tudo pra eu não ficar chateada.'),
      mae('{neutro}Coado com uma pitada de sal. A minha mãe fazia assim.'),
      narra('Na geladeira, um desenho antigo: a mãe de capa e, em letra torta, "MINHA MÃE É A MAIS FORTE".'),
    )],
  },
  {
    id: 'chamada', map: 'classroom', when: (s) => !s.riftOpened,
    steps: [say(
      narra('O Professor Alcides ajeita os óculos, remendados com durex na haste, e abre o diário de classe.'),
      { speaker: 'Professor Alcides', text: '{neutro}Chamada. Sentem. O sinal ainda não bateu, mas eu já.' },
      narra('Os nomes vão saindo em ordem. O seu é um dos do meio. Ainda falta um pouco.'),
    )],
  },
  {
    id: 'lurdes', map: 'livingroom', when: (s) => s.dayTwo && !s.momFever,
    steps: [say(
      narra('De madrugada você ouviu a porta do lado. Dona Lurdes, que estava desmaiada na varanda, estava de pé.'),
      narra('Atravessou a rua devagar, de chinelo, e parou no portão da casa da frente, que era da irmã dela.'),
      narra('Você não chamou. De manhã ela não estava mais lá. No portão ficou um chinelo.'),
    )],
  },
  {
    id: 'cracha', map: 'elderhouse', when: (s) => s.seen.includes('licao-controle'),
    steps: [say(
      narra('Uma sombra deixou um crachá na soleira. Colégio, 2º ano B. A sua turma é a A.'),
      velho('{neutro}Me dá isso aqui.'),
      narra('Ele guarda no bolso, que já está pesado, e muda de assunto.'),
      velho('{neutro}Você já comeu hoje?'),
    )],
  },
  {
    id: 'vassoura', map: 'wilds', when: (s) => s.farmOpen,
    steps: [say(
      narra('Uma sombra varre um pedaço de chão que não é calçada. Quando ela cai, a vassoura fica de pé um segundo.'),
      narra('Depois tomba. Você vomita atrás de uma pedra.'),
      eu('{triste}Desculpa.'),
      narra('Ninguém responde. Você não sabe para quem pediu.'),
    )],
  },
  {
    id: 'cida-capa', map: 'square', when: (s) => s.towerDone && !s.awakened,
    steps: [say(
      narra('A capa do seu caderno rasgou. Dona Cida, a costureira, o pega sem pedir.'),
      narra('No dia seguinte ele volta coberto de chita florida, com pontos pequenos e iguais.'),
      cida('{sorriso}Caderno de nome tem que ser bonito, meu filho. Nome é coisa séria.'),
      eu('{preocupado}Não precisava, Dona Cida. Desculpa o trabalho.'),
      cida('{sorriso}Trabalho é o que eu tenho de sobra. Deixa eu ter alguma coisa pra fazer.'),
    )],
  },
  {
    id: 'jonas-nome', map: 'square', when: (s) => s.ch4Open && !s.awakened,
    steps: [say(
      narra('Jonas, dez anos, imita a sua postura de espada com um cabo de vassoura.'),
      jonas('{sorriso}Escreve o meu também. Pra eu ficar na lista.'),
      eu('{neutro}Esse caderno não é lista de nada, Jonas.'),
      jonas('{serio}É sim. Todo mundo que tá aí você lembra.'),
      narra('Você escreve "Jonas" com a letra mais caprichada do caderno inteiro.'),
    )],
  },
  {
    id: 'assembleia', map: 'square', when: (s) => s.ch4Food && !s.ch4Done,
    steps: [
      say(
        orlando('{preocupado}A comida dá para dezoito. A praça tem vinte e três.'),
        helena('{serio}A gente votou. Quem luta decide.'),
        narra('Todos olham para você. Você tem dezessete anos e ninguém mais quer decidir.'),
      ),
      ask('comida', 'Como dividir a comida?', ['igual', 'Dividir em vinte e três partes iguais'], ['fora', 'Deixar o Orlando e mais quatro sem comer']),
      when(chose('comida', 'igual'), say(
        narra('Ninguém come o bastante. Quem cuida dos que dormem cochila em cima da cabeceira.'),
        emy('{preocupado}Foi justo. {triste}Não sei se foi bom.'),
      )),
      when(chose('comida', 'fora'), say(
        orlando('{triste}Tudo bem. Padeiro já passou fome antes.'),
        narra('Ele não olha para você o resto da noite, nem na seguinte.'),
      )),
      say(eu('{preocupado}Eu prometo que amanhã tem mais.')),
    ],
  },
  {
    id: 'professor', map: 'square', when: (s) => s.ch4Med && !s.awakened,
    steps: [
      say(
        narra('O Professor Alcides foi trazido desmaiado para a praça. Na terceira noite, ninguém reparou no fio dele.'),
        narra('De madrugada, uma sombra anda entre as macas.'),
        eu('{susto}Atrás de mim. Todo mundo.'),
      ),
      fight('sombra-alcides'),
      say(
        narra('A poeira assenta entre os colchões. No chão, um par de óculos com durex na haste.'),
        eu('{preocupado}Cadê o professor?'),
        alvaro('{neutro}A sombra levou. Levou e você pegou ela. Pronto.'),
        eu('{preocupado}Levou pra onde?'),
        velho('{serio}Sombra leva gente, menino. Sempre levou. Guarda os óculos se quiser. Não vai fazer bem.'),
      ),
    ],
  },
  // o que cada classe leva aparece só como um tropeço: o jogo não avisa antes
  {
    id: 'sem-cafe', map: ['kitchen', 'livingroom'], when: (s, core) => s.dayTwo && forgot(s, core, 'cafe'),
    steps: [say(narra('Sobrou café no bule. Você prova e não sabe dizer se é bom ou ruim. Antes você sabia.'))],
  },
  {
    id: 'sem-caminho', map: 'street', when: (s, core) => s.dayTwo && forgot(s, core, 'caminho'),
    steps: [say(narra('Na esquina você para. Por um momento, não sabe para que lado fica a escola.'))],
  },
  {
    id: 'sorte', map: 'square', when: (s) => s.ch4Done && !s.awakened,
    steps: [say(
      narra('Depois que Nobilis sai, Zack demora a voltar do portão.'),
      zack('{triste}Ele falou uma coisa só pra mim.'),
      nobilis('{sorriso}"Você não era pra estar de pé. Foi sorte. E sorte acaba."'),
      zack('{sorriso}Engraçado, né? {triste}Eu sempre achei isso.'),
    )],
  },
];
