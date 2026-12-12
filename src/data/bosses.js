// Os chefes em tempo real (dados puros). hp em pontos; cada fase é a lista de ataques, em ordem.
// Ataques: aimed (mira no herói), ring (anel), rain (cai do alto), charge (investida), slam (queda com onda no chão), sweep (faixa horizontal).
const boss = (name, shape, color, eye, hp, dmg, speed, one, two, theme) => ({ name, shape, color, eye, hp, dmg, speed, phases: [one, two], theme });

export const BOSSES = {
  enfermeira: boss('A Enfermeira Sem Rosto', 'nurse', 0xcfd6e4, 0xe0485a, 700, 9, 110,
    ['aimed', 'charge', 'aimed', 'rain'], ['ring', 'charge', 'aimed', 'rain', 'charge'], 'hospital'),
  condutor: boss('O Condutor', 'conductor', 0x6b5a48, 0xffc45a, 900, 11, 130,
    ['charge', 'sweep', 'aimed'], ['charge', 'sweep', 'charge', 'ring', 'sweep'], 'metro'),
  afogada: boss('A Afogada', 'drowned', 0x2f8f9a, 0xb8fff0, 1000, 11, 100,
    ['rain', 'ring', 'aimed'], ['rain', 'ring', 'slam', 'rain', 'aimed'], 'dam'),
  sineiro: boss('O Sineiro', 'ringer', 0x4a3a6a, 0xf2c14e, 1200, 13, 105,
    ['slam', 'aimed', 'ring'], ['slam', 'ring', 'sweep', 'slam', 'rain'], 'drowned'),
  zack: boss('Zack', 'zack', 0xc9482f, 0x8a4fd0, 800, 10, 190,
    ['charge', 'aimed', 'charge', 'slam'], ['charge', 'charge', 'ring', 'slam', 'aimed'], 'square'),
  nobilis1: boss('Nobilis', 'nobilis', 0x4a1f3d, 0xe8c24a, 1300, 13, 140,
    ['aimed', 'sweep', 'ring', 'charge'], ['ring', 'sweep', 'rain', 'charge', 'aimed'], 'bell'),
  nobilis2: boss('Nobilis, sem a máscara', 'nobilisTrue', 0x1b1030, 0xffffff, 1600, 15, 160,
    ['ring', 'slam', 'rain', 'charge'], ['ring', 'sweep', 'slam', 'rain', 'ring', 'charge'], 'bell'),
  reflexo: boss('O Reflexo', 'reflex', 0xecebf4, 0xe0222f, 1500, 14, 210,
    ['charge', 'aimed', 'slam'], ['charge', 'charge', 'ring', 'sweep', 'charge'], 'limbo'),
};
