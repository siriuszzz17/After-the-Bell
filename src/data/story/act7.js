// Atos 7 e 8: o herói volta vazio, o Bolinha, a noite do fio, o caderno lido e a travessia.
import { forgot } from '../../logic/memories.js';
import { ask, caio, chose, claudio, davi, emy, eu, fala, narra, nobilis, quadro, say, show, when, zack, cida, jonas } from './talk.js';

const back = (s) => s.awakened && !s.ending;
const after = (id) => (s) => back(s) && s.seen.includes(`beat:${id}`);

export const DAVI_FALL = [
  quadro('davi-desk', 'Quase amanhecendo. Davi desenha para não dormir. O giz vai ficando lento.'),
  fala('davi-desk', 'Davi', 'O Zack chegou? Então vou fechar o olho só um pouquinho. Me acorda quando ele chegar.'),
  quadro('davi-desk', 'O giz rola pela mesa e cai.', { sound: 'glassTick' }),
  quadro('davi-wall', 'De manhã, Davi desenha na parede com o dedo uma casa com duas pessoas na porta.'),
  quadro('davi-wall', 'Do outro lado do mesmo muro, Zack espera sentado no chão, sem saber.', { sound: 'heartbeat' }),
];

export const ACT7 = [
  {
    id: 'voce-nao-serve', map: 'square', when: back, goal: 'Volte à praça',
    steps: [say(
      narra('Os moradores olham para o chão quando você passa.'),
      zack('{triste}Eu... posso ajudar em alguma coisa?'),
      { speaker: 'Você', text: '{neutro}Você não serve.' },
      narra('Zack sai pelo portão. Daqui em diante ele dorme do lado de fora do muro, carrega água e enterra o que você derruba.'),
    )],
  },
  {
    id: 'noite-hospital', map: 'square', when: after('voce-nao-serve'), goal: 'A enfermaria está sem remédio',
    steps: [say(
      narra('Você vai sozinho, à noite, derruba quarenta sombras e volta antes de amanhecer com as caixas.'),
      eu('{neutro}Quanto tempo eles têm agora?'),
      narra('Ninguém comemora. A Dra. Helena pega as caixas e não agradece.'),
    )],
  },
  {
    id: 'bolinha', map: 'square', when: after('noite-hospital'), goal: 'O Caio está puxando a sua manga',
    steps: [
      say(
        caio('{preocupado}Você prometeu. Você falou que achava ele.'),
        narra('No canto do muro, uma sombra pequena, a coleira ainda no pescoço, abanando o que um dia foi rabo.'),
        eu('{neutro}É só uma sombra.'),
      ),
      when((s) => (s.spared ?? 0) >= 3, say(
        narra('A sua mão hesita um instante antes do golpe. O Bolinha foge pelo buraco do muro.'),
        narra('Mais tarde, Caio e Emy o encontram. Reconhecido, ele se deita e descansa.'),
      )),
      when((s) => (s.spared ?? 0) < 3, say(
        narra('O golpe é rápido. A plaquinha bate no chão e tilinta: "BOLINHA" e um número de telefone.'),
        narra('Caio limpa a plaquinha na camiseta, guarda no bolso e vai embora sem chorar.'),
        caio('{neutro}...'),
      )),
    ],
  },
  {
    id: 'fio-davi', map: 'square', when: after('bolinha'), goal: 'O fio do Davi está quase preto',
    steps: [
      say(
        eu('{neutro}Ele tem uma noite. Talvez.'),
        emy('{raiva}Você está falando do Davi.'),
        eu('{neutro}Estou falando de um fio.'),
        narra('Falar do que ele ama segura o fio. Você não sabe mais do que o Davi gosta. O Zack sabe.'),
      ),
      ask('zack-volta', 'Abrir o portão para o Zack?', ['sim', 'Deixar o Zack entrar'], ['nao', 'Ele não entra']),
      when(chose('zack-volta', 'sim'), say(
        davi('{sorriso}Conta a da galinha de novo.'),
        zack('{choro}Você já sabe o final.'),
        davi('{sorriso}Por isso.'),
        narra('Zack conta as piadas da mãe deles, uma por uma, até o fio clarear.'),
      )),
      when(chose('zack-volta', 'nao'), show(...DAVI_FALL)),
    ],
  },
  {
    id: 'caderno-lido', map: 'square', when: after('fio-davi'), goal: 'A Emy quer ler uma coisa para você',
    steps: [say(
      { speaker: 'Emy', text: '{serio}Você pode esquecer. Eu não vou. Senta.' },
      emy('{neutro}"Dia 3. A mãe fez café com sal de novo. Eu acho ruim e bebo tudo, porque quando eu bebo tudo ela ri."'),
      narra('Silêncio.'),
      eu('{preocupado}Fui eu que escrevi isso?'),
      emy('{choro}Foi. {sorriso}Você nunca põe o acento em "café".'),
      emy('{preocupado}"A Emy escreve o nome com y pra ninguém confundir. Eu nunca ia confundir."'),
      eu('{preocupado}A gente era...?'),
      emy('{sorriso}A gente ia ser.'),
    )],
  },
  {
    id: 'pai-volta', map: 'square', when: (s) => after('caderno-lido')(s) && s.choices?.claudio === 'soltar' && s.renanDead,
    steps: [
      say(
        claudio('{triste}Vim desarmado. {neutro}Só quero saber onde enterraram o menino.'),
        eu('{triste}Atrás da padaria. Terceira cova.'),
        claudio('{triste}Eu não sabia como voltar sem dar trabalho.'),
      ),
      ask('pai-fica', 'Ele se vira para ir embora.', ['fica', 'Fica.'], ['vai', 'Deixar ir']),
    ],
  },
  {
    id: 'travessia', map: 'wilds', when: after('caderno-lido'), goal: 'Vá aos Campos e atravesse a fenda',
    steps: [say(
      narra('Os desenhos do Davi são o mapa. Você e Emy atravessam de mãos dadas.'),
      emy('{serio}Diz o meu nome a cada passo. Eu digo o seu.'),
    )],
    restart: { mapId: 'vila', x: 9, y: 12, facing: 'up' },
  },
  {
    id: 'sala-outra', map: 'vila', when: back, goal: 'Procure Nobilis do outro lado',
    steps: [say(
      narra('A mesma cidade, mais apagada. Há uma sala igual à sua, com um menino junto à janela, sentado reto.'),
      narra('No diário aberto na mesa, um nome. Você lê em voz alta.'),
      { speaker: 'Menino', text: '{neutro}Presente.' },
      narra('Ele descansa. Outros mundos também tiveram alguém de dezessete anos. Não deu certo.'),
      cida('{sorriso}A capa aguentou?'),
      jonas('{sorriso}Meu nome ainda está aí?'),
      { speaker: 'Professor Alcides', text: '{neutro}Você respondeu a chamada?' },
    )],
  },
  {
    id: 'clara', map: 'vila', when: after('sala-outra'), goal: 'Procure Nobilis do outro lado',
    steps: [
      say(
        narra('Numa escada, uma menina de quinze anos trança o próprio cabelo. Nobilis se ajoelha.'),
        nobilis('{triste}Clara. Sou eu.'),
        narra('Ela continua trançando. Ele tira a máscara. Não há rosto.'),
        nobilis('{choro}Eu demorei. Me desculpa, eu demorei.'),
        narra('No fim da rua aparece o homem sem rosto, a culpa que ele arrancou. Clara levanta e segura a mão dele.'),
      ),
      ask('saida', 'Nobilis não se mexe.', ['nomes', '"Diz os nomes da Vila no sétimo sino."'], ['calar', 'Não dizer nada']),
      when(chose('saida', 'nomes'), say(nobilis('{triste}...Eu decorei todos. Quarenta anos.'))),
    ],
    restart: { mapId: 'square', x: 14, y: 7, facing: 'down' },
  },
];
