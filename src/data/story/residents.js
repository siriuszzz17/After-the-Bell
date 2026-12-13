// A terceira parte de cada morador (falando com eles depois da verdade das sombras), Vera adormecida e Rute no rádio.
import { alvaro, ask, bia, chose, emy, eu, helena, lia, narra, orlando, rute, say, tomas, vera, when, run } from './talk.js';

const knows = (s) => s.seen.includes('beat:bolsos') && !s.ending;
const alive = (id) => (s) => knows(s) && !s.survival?.dead?.includes(id);

export const RESIDENTS = [
  {
    id: 'pao', map: 'square', talk: 'orlandoTalk', when: knows,
    steps: [
      say(
        orlando('{triste}Queria fazer o pão que a Socorro fazia no aniversário dela. Não sei a receita.'),
        narra('As suas mãos sabem dobrar a massa. Você absorveu a sombra dela há muito tempo.'),
      ),
      ask('pao', 'O que você diz ao Orlando?', ['verdade', '"Eu sei porque fui eu que derrubei ela."'], ['mentira', '"Minha mãe fazia um parecido."']),
      when(chose('pao', 'verdade'), say(
        narra('Orlando sai da padaria e passa um dia fora. Volta e acende o forno.'),
        orlando('{triste}Então você me ensina. Ela ia querer que alguém soubesse.'),
      )),
      when(chose('pao', 'mentira'), say(narra('O pão sai perfeito. Orlando chora de felicidade.'))),
    ],
  },
  {
    id: 'leito-fim', map: 'square', talk: 'helenaTalk', when: (s) => knows(s) && s.seen.includes('beat:leito-12'),
    steps: [say(
      helena('{serio}Voltei ao hospital. Sentei no leito 12 e contei em voz alta a escolha que fiz.'),
      helena('{choro}Ela virou o rosto para mim. Depois ficou quieta.'),
      eu('{triste}Ela ouviu.'),
    )],
  },
  {
    id: 'pedro', map: 'square', talk: 'biaTalk', when: knows,
    steps: [say(
      bia('{preocupado}Tem uma sombra que assobia a música do meu irmão.'),
      bia('{triste}Fiquei ouvindo até ela parar. Agora eu planto ali.'),
    )],
  },
  {
    id: 'sineiro', map: 'square', talk: 'tomasTalk', when: (s) => knows(s) && s.seen.includes('tomas-map'),
    steps: [say(
      tomas('{preocupado}Fui aprendiz de sineiro da Nina, com catorze anos. Lembrei hoje.'),
      tomas('{serio}O sino lê. Alguém tem que responder. Sem resposta, é só bronze.'),
    )],
  },
  {
    id: 'turno', map: 'square', talk: 'alvaroSquare', when: alive('alvaro'),
    steps: [say(
      alvaro('{triste}Na floresta eu corri. Deixei o filho do vizinho para trás.'),
      alvaro('{serio}Hoje o turno que ninguém quer é meu. Não corro mais.'),
    )],
  },
  {
    id: 'confiar', map: 'square', talk: 'liaSquare', when: alive('lia'),
    steps: [say(lia('{preocupado}Tentaram roubar a minha insulina uma vez. {sorriso}Hoje eu cuido de quem dorme.'))],
  },
  {
    id: 'vera-dorme', map: 'square', when: (s) => s.awakened && !s.ending && s.seen.includes('beat:caderno-lido'),
    goal: 'Vera adormeceu na praça',
    steps: [
      say(
        narra('Vera adormeceu. Pela regra dela, os Vigias vão levá-la para fora.'),
        vera('{neutro}...se a mão cair... confere...'),
      ),
      ask('vera', 'Os Vigias esperam você.', ['proteger', 'Ninguém leva a Vera'], ['regra', 'Deixar a regra dela valer']),
    ],
  },
  {
    id: 'rute', map: 'square', when: (s) => !s.ending && s.bells?.includes('metro') && !s.survival?.dead?.includes('rute'), goal: 'Fale com a Rute, na praça',
    steps: [
      say(
        narra('Rute apresentava o programa da manhã na rádio. Ela não fala com ninguém desde a primeira noite.'),
        narra('Foi ela quem leu no ar: "Fiquem em casa, descansem, não saiam." Milhares deitaram.'),
        emy('{preocupado}Achei peças de transmissor no metrô. Com a voz dela, a cidade inteira ouve a lista.'),
      ),
      ask('rute', 'Rute olha para o microfone.', ['insistir', 'Ensaiar os nomes com ela'], ['deixar', 'Deixar a Rute em paz']),
      when(chose('rute', 'insistir'), say(rute('{choro}Eu pus a cidade para dormir. {serio}Então eu acordo.')),
        run((s) => ({ story: { seen: [...s.seen, 'beat:radio'] } }))),
      when(chose('rute', 'deixar'), say(rute('{neutro}Fiquem em casa.'))),
    ],
  },
];
