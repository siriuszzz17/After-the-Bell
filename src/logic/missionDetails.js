// "Mais detalhes sobre a missão" (tecla U): o passo a passo do objetivo atual. Só texto, sem Phaser.
// Cada linha da tabela casa com um texto de `objectiveFor`; missão nova precisa de entrada aqui (o teste cobra).
import { questsMissing } from './quests.js';

const QUEST_STEPS = {
  'cacada-errantes': ['Sombras Errantes vivem nos Campos, a oeste da rua.', 'Saia para a cidade e volte para elas reaparecerem.'],
  'cacada-densas': ['Sombras Densas ficam mais fundo nos Campos, para o lado da fenda.', 'Saia para a cidade e volte para elas reaparecerem.'],
  'cacada-densas-2': ['Sombras Densas ficam mais fundo nos Campos, para o lado da fenda.', 'Saia para a cidade e volte para elas reaparecerem.'],
  'cacada-errantes-2': ['Sombras Errantes vivem nos Campos, a oeste da rua.', 'Saia para a cidade e volte para elas reaparecerem.'],
  'cacada-ancestral': ['A Sombra Ancestral fica no sudoeste dos Campos, longe de tudo.', 'É uma luta de arena. Vá com a vida cheia.'],
  'recado-orlando': ['Na praça, fale com o Orlando.', 'Depois leve o recado à Dra. Helena.'],
  'recado-bia': ['Na praça, fale com a Bia.', 'Depois leve o recado ao Seu Tomás.'],
  'recado-helena': ['Na praça, fale com a Dra. Helena.', 'Depois leve o recado ao Orlando.'],
};

const DETAILS = [
  [/^Arrume-se/, 'No quarto, aperte E no guarda-roupa ou no espelho.', 'Depois saia pela porta.'],
  [/^Fale com a sua mãe/, 'Vá à cozinha e aperte E perto da mãe.'],
  [/^Tome o café/, 'Coma na mesa da cozinha. Só então a porta da rua abre.'],
  [/^Saia para a escola/, 'Saia de casa pela porta da cozinha.'],
  [/^Atravesse na faixa/, 'O asfalto bloqueia: cruze pela faixa de pedestres.'],
  [/^Entre na sua sala/, 'Siga o corredor até a sala de aula, no fim.'],
  [/^Sente na sua carteira/, 'A carteira fica junto da janela. Aperte E nela.'],
  [/^(Saia da sala|Fujam|Saiam da escola)/, 'Ande pelo corredor até a saída. Zack e Emy seguem você.'],
  [/^(Vá para casa ver|Entre em casa)/, 'Volte pela rua até a porta de casa.'],
  [/^Veja como está a sua mãe/, 'Ela está na cozinha.'],
  [/^Leve a sua mãe/, 'Leve-a até o sofá da sala.'],
  [/^Converse com Zack e Emy/, 'Fale com os dois, um de cada vez.'],
  [/^Sente com eles/, 'Vá ao lado da mãe, na sala, e aperte E.'],
  [/^Veja como a sua mãe passou/, 'Examine a mãe no sofá da sala.'],
  [/^Busque água/, 'A água está na geladeira, na cozinha.'],
  [/^Leve a água/, 'Volte ao sofá e cuide dela.'],
  [/^Ligue a TV/, 'A TV da sala passa o aviso do rádio.'],
  [/^Pergunte à vizinha/, 'Saia para a rua e fale na casa azul.'],
  [/^Siga para os Campos/, 'Na rua, siga a trilha de terra para oeste.', 'A casa do velho fica no noroeste dos Campos.'],
  [/^Procure quem mora/, 'A casa do velho fica no noroeste dos Campos, perto da fenda.'],
  [/^Encontre os Ecos/, 'São três pedras nos Campos: sudeste, centro-norte e sudoeste.', 'Aperte E em cada uma. Depois volte ao velho.'],
  [/^Forje a sua espada/, 'Fale com o velho, na casa dele, para a lição.'],
  [/^Escolha a sua afinidade/, 'Fale com o velho. A escolha é feita uma vez só.'],
  [/^Treine o controle/, 'Fale com o velho e vença a sombra amarrada.'],
  [/^Volte ao velho/, 'A casa dele fica no noroeste dos Campos.', 'A mesa do refino mostra o que o núcleo pede.'],
  [/^Derrote sombras/, 'Sombras nos Campos rendem Ícor. Quanto mais fundo, mais fortes.', 'Saia para a cidade e volte para elas reaparecerem.'],
  [/^Consiga Essência Branca/, 'O velho só diz que a Essência Branca é entregue.', 'Siga a história.'],
  [/^Consiga Coração Supremo/, 'Ninguém conseguiu ainda. Siga a história.'],
  [/^Consiga/, 'O item vem da história. Fale com quem está na praça.'],
  [/(Volte para a cidade|Vá para casa: Zack)/, 'Zack e Emy esperam na sala de casa.'],
  [/^Visite a casa/, 'As casas ficam na rua. Entre e converse.'],
  [/^Procure o caderno/, 'Examine os móveis da casa da Emy.'],
  [/^Converse com a Emy/, 'Fale com ela dentro da casa dela.'],
  [/^Fale com (o )?Seu Tomás/, 'A praça fica descendo a estrada da rua. Fale com ele.'],
  [/^Suba a torre/, 'A torre do relógio fica na praça. Lá em cima, o pêndulo está preso.'],
  [/^(Escute o que a praça|Volte à praça do relógio)/, 'A praça fica descendo a estrada da rua.', 'Entre e fale com o pessoal.'],
  [/^Vá à escola/, 'Na rua, entre pela porta da escola e suba ao telhado.'],
  [/^Examine o cristal/, 'O cristal está sobre a marca de sino queimada. Aperte E.'],
  [/^Defenda a praça/, 'Volte à praça. São duas lutas.'],
  [/^Fale com a Dra\. Helena/, 'Na praça, fale com a Dra. Helena.'],
  [/^Leve a comida/, 'Volte à praça e entregue à Dra. Helena.'],
  [/^Procure comida/, 'Mercado, na Avenida do Leste (saída leste da praça).', 'Olhe prateleiras, caixas, a geladeira e o carrinho na Avenida.', 'Às vezes uma sombra guarda o achado.'],
  [/^Leve o remédio/, 'Volte à praça e entregue à Dra. Helena.'],
  [/^Procure remédio/, 'Posto de Saúde, na Avenida do Leste.', 'Olhe armários, gaveta da recepção e geladeira.'],
  [/^Conte à Dra/, 'Volte à praça e conte à Dra. Helena.'],
  [/^Ache os sobreviventes/, 'Na Avenida, siga a trilha até a Floresta.', 'Procure o acampamento. Derrote a sombra que cercar alguém.'],
  [/^Fale com o homem de máscara/, 'Ele espera na praça, diante do relógio. Fale com ele.'],
  [/^Veja a sua mãe/, 'Em casa, fale com ela no sofá da sala.'],
  [/^Nobilis em/, 'Cada 6 sombras derrubadas valem uma noite.'],
  [/^Fale com Nobilis/, 'Ele voltou: está na praça, diante do relógio.'],
  [/^Pegue o mapa dos sinos/, 'Saia da praça pela Avenida e suba a trilha entre o Posto e as casas.', 'A casa do Seu Tomás é a de esquina, com relógios na janela.'],
  [/^Busque o badalo/, 'A rachadura a sudoeste dos Campos leva ao Bosque de Vidro; dele se desce às Ruínas Suspensas.', 'O badalo está com o guardião da torre caída.'],
  [/^Refine o núcleo até Energizado/, 'A Essência Branca chegou com o segundo sino. Falta Ícor e as missões do velho.', 'O mural da praça, os guardiões e os Ecos Perdidos dão Ícor sem farm.'],
  [/^Restaure os sinos/, 'Na praça, toque a pedra e escolha "Ir atrás dos sinos".', 'Cada região tem três alas: ache os três fios vermelhos (memórias), vença o guardião da Ala 2 e o chefe no sino da Ala 3.'],
  [/^Volte à praça: algo/, 'Entre na praça.'],
  [/^Vá ao Salão do Sino/, 'O arco de pedra fica no extremo oeste dos Campos, sob a fenda.', 'Ao falar com Nobilis começa o duelo.'],
];

// Linhas de detalhe para o texto do objetivo (partes separadas por ' · '). Vazio se não há o que dizer.
// Depois da primeira parte, o que sobra é o refino do velho: ganha um título, senão parece passo do objetivo.
export function missionDetails(goal, story, core) {
  return goal.split(' · ').flatMap((part, i) => {
    const lines = stepsFor(part, story, core);
    const side = i > 0 && lines.length && !part.startsWith('Nobilis em');
    return side ? ['Outra missão, do velho (refinar o núcleo):', ...lines] : lines;
  });
}

function stepsFor(part, story, core) {
  if (part.startsWith('Missão: ')) return QUEST_STEPS[core && questsMissing(story, core)[0]] ?? [];
  const found = DETAILS.find(([pattern]) => pattern.test(part));
  return found ? found.slice(1) : [];
}
