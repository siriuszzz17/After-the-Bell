// A vida do abrigo (dados puros): por onde cada morador anda, o que faz lá e o que conversa.
// act: idle, sit, water, plant, hammer, sweep, cook, care, play, guard. `level`: só depois que o lugar existe.
const s = (x, y, face, act = 'idle', level = 0) => ({ x, y, face, act, level });

export const ROUTINES = {
  tomas: [s(9, 13, 'right'), s(12, 6, 'up', 'sweep'), s(10, 17, 'down', 'sweep'), s(7, 6, 'up', 'sit'), s(20, 25, 'up', 'sit', 2)],
  helena: [s(21, 13, 'left'), s(21, 15, 'down', 'care'), s(7, 12, 'up', 'care'), s(33, 16, 'up', 'care', 2), s(21, 25, 'up', 'idle', 2)],
  orlando: [s(25, 18, 'up', 'hammer'), s(22, 12, 'down'), s(29, 18, 'up', 'hammer'), s(39, 12, 'right', 'hammer'), s(23, 27, 'left', 'cook', 2), s(31, 25, 'up', 'hammer', 3)],
  bia: [s(9, 9, 'left'), s(5, 6, 'up', 'water'), s(10, 5, 'up', 'plant'), s(5, 23, 'up', 'water', 2), s(8, 25, 'up', 'plant', 2), s(13, 24, 'right', 'water', 2)],
  marta: [s(7, 14, 'down'), s(4, 23, 'up', 'plant', 2), s(11, 27, 'up', 'plant', 2), s(20, 26, 'down', 'cook', 2), s(20, 22, 'down', 'cook', 2), s(37, 26, 'up', 'idle', 3)],
  caio: [s(7, 17, 'left'), s(11, 7, 'down', 'play'), s(12, 17, 'up', 'play'), s(18, 21, 'right', 'play', 2), s(25, 24, 'left', 'play', 2), s(31, 21, 'down', 'play', 3)],
  lia: [s(19, 16, 'left'), s(12, 8, 'left', 'play'), s(18, 17, 'up', 'play'), s(17, 22, 'right', 'play', 2), s(24, 24, 'left', 'play', 2), s(9, 29, 'up', 'water', 3)],
  alvaro: [s(19, 17, 'left'), s(38, 11, 'right', 'guard'), s(15, 7, 'left', 'guard'), s(30, 18, 'up', 'hammer', 2), s(24, 30, 'down', 'guard', 3), s(36, 4, 'right', 'guard', 4)],
  davi: [s(8, 16, 'left', 'sit'), s(10, 10, 'up', 'play'), s(15, 17, 'up'), s(23, 22, 'left', 'sit', 2), s(16, 27, 'left', 'play', 2), s(31, 26, 'down', 'play', 3)],
};

// Falas soltas: quem está perto de alguém puxa assunto; o outro responde com a dele.
export const CHATS = {
  tomas: ['O relógio atrasou de novo.', 'Varro. Ajuda a pensar.', 'Dormiu alguma coisa?'],
  helena: ['A febre baixou.', 'Ferva a água antes.', 'Contei de novo. Falta.'],
  orlando: ['Essa tábua não segura.', 'Preciso de prego.', 'Ouvi arranhar de noite.'],
  bia: ['Brotou uma.', 'A terra ainda presta.', 'Pouca água hoje.'],
  marta: ['A panela dá para hoje.', 'Guarda o pão para eles.', 'Não sai de perto.'],
  caio: ['Minha vez de contar.', 'Você ouviu o sino?', 'Eu não fui lá fora.'],
  lia: ['Achei uma pedrinha.', 'Vamos até o poço?', 'Ela brilhou agora.'],
  alvaro: ['Nada no portão.', 'O vento mudou.', 'Durmam. Eu vigio.'],
  davi: ['Desenhei o sino.', 'O Zack volta?', 'Posso ficar aqui?'],
};
