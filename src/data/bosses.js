// Os chefes em tempo real (dados puros). hp em pontos; cada fase é a lista de ataques, em ordem.
// `power` é a concentração de Ícor (1 a 5): quanto mais, mais corrompido, maior o corpo e o alvo. `home` é a altura do núcleo.
// Os golpes de cada um estão em data/bossMoves.js: nenhum chefe repete o golpe de outro.
const boss = (name, power, home, low, hp, dmg, speed, one, two, theme) => ({ name, power, r: 36 + power * 5, home, low, hp, dmg, speed, phases: [one, two], theme });

export const BOSSES = {
  enfermeira: boss('A Enfermeira Sem Rosto', 1, 314, 342, 700, 9, 110,
    ['seringas', 'teia', 'patas', 'soro'], ['ninhada', 'bote', 'seringas', 'patas', 'teia', 'soro'], 'hospital'),
  condutor: boss('O Condutor', 2, 288, 330, 900, 11, 130,
    ['garras', 'locomotiva', 'lampiao', 'trilhos'], ['apito', 'locomotiva', 'carvao', 'trilhos', 'garras', 'lampiao'], 'metro'),
  afogada: boss('A Afogada', 2, 250, 320, 1000, 11, 100,
    ['cardume', 'mordida', 'bolhas', 'abissais'], ['mare', 'isca', 'abissais', 'cardume', 'mordida', 'bolhas'], 'dam'),
  sineiro: boss('O Sineiro', 3, 220, 270, 1200, 13, 105,
    ['espadada', 'badalada', 'sinos'], ['corte', 'correntes', 'badalada', 'sinos', 'espadada'], 'drowned'),
  zack: boss('Zack', 2, 259, 312, 800, 10, 190,
    ['rasante', 'rasgo', 'salto', 'espinhos'], ['uivo', 'salto', 'espinhos', 'rasante', 'rasgo'], 'square'),
  nobilis1: boss('Nobilis', 4, 272, 322, 1300, 13, 140,
    ['penas', 'bengala', 'reverencia', 'corvos'], ['luas', 'corvos', 'bengala', 'reverencia', 'penas'], 'bellhall'),
  nobilis2: boss('Nobilis, sem a máscara', 5, 280, 330, 1600, 15, 160,
    ['maos', 'olhares', 'galhada'], ['vazio', 'costelas', 'maos', 'olhares', 'galhada'], 'bellhall'),
  reflexo: boss('O Reflexo', 5, 225, 290, 1500, 14, 210,
    ['investida', 'asas', 'queda'], ['ecos', 'cacos', 'investida', 'asas', 'queda'], 'limbo'),
};
