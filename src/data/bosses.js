// Os chefes em tempo real (dados puros). hp em pontos; cada fase é a lista de ataques, em ordem.
// `power` é a concentração de Ícor (1 a 5): quanto mais, mais corrompido, maior o corpo e o alvo. `home` é a altura do núcleo.
// Ataques: aimed (mira no herói), ring (anel), rain (cai do alto), charge (investida), slam (queda com onda no chão), sweep (faixa horizontal).
const boss = (name, power, home, low, hp, dmg, speed, one, two, theme) => ({ name, power, r: 36 + power * 5, home, low, hp, dmg, speed, phases: [one, two], theme });

export const BOSSES = {
  enfermeira: boss('A Enfermeira Sem Rosto', 1, 314, 342, 700, 9, 110,
    ['aimed', 'charge', 'aimed', 'rain'], ['ring', 'charge', 'aimed', 'rain', 'charge'], 'hospital'),
  condutor: boss('O Condutor', 2, 288, 330, 900, 11, 130,
    ['charge', 'sweep', 'aimed'], ['charge', 'sweep', 'charge', 'ring', 'sweep'], 'metro'),
  afogada: boss('A Afogada', 2, 250, 320, 1000, 11, 100,
    ['rain', 'ring', 'aimed'], ['rain', 'ring', 'slam', 'rain', 'aimed'], 'dam'),
  sineiro: boss('O Sineiro', 3, 220, 270, 1200, 13, 105,
    ['slam', 'aimed', 'ring'], ['slam', 'ring', 'sweep', 'slam', 'rain'], 'drowned'),
  zack: boss('Zack', 2, 259, 312, 800, 10, 190,
    ['charge', 'aimed', 'charge', 'slam'], ['charge', 'charge', 'ring', 'slam', 'aimed'], 'square'),
  nobilis1: boss('Nobilis', 4, 272, 322, 1300, 13, 140,
    ['aimed', 'sweep', 'ring', 'charge'], ['ring', 'sweep', 'rain', 'charge', 'aimed'], 'bell'),
  nobilis2: boss('Nobilis, sem a máscara', 5, 280, 330, 1600, 15, 160,
    ['ring', 'slam', 'rain', 'charge'], ['ring', 'sweep', 'slam', 'rain', 'ring', 'charge'], 'bell'),
  reflexo: boss('O Reflexo', 5, 225, 290, 1500, 14, 210,
    ['charge', 'aimed', 'slam'], ['charge', 'charge', 'ring', 'sweep', 'charge'], 'limbo'),
};
