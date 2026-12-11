// Poderes de afinidade: cada um cabe numa linha de efeito. A lógica fica em logic/battle.js.
// mult: quanto do golpe base; effect: o que mais acontece; cor: tom da energia na batalha.
export const POWERS = {
  sombras: { name: 'Dreno Sombrio', mult: 1.3, effect: 'drain', color: 0x7a3fc4, line: 'A sombra sua puxa a dele, e você toma a força de volta.' },
  luz: { name: 'Lâmina de Luz', mult: 1.2, effect: 'heal', color: 0xfff1b8, line: 'A luz corta e, ao voltar, fecha as suas feridas.' },
  chamas: { name: 'Brasa Viva', mult: 1.4, effect: 'burn', color: 0xf2994a, line: 'A chama gruda e continua queimando.' },
  gelo: { name: 'Geada', mult: 1.2, effect: 'slow', color: 0x9fe0f0, line: 'O gelo trava os movimentos do inimigo.' },
  relampago: { name: 'Faísca Seca', mult: 1.3, effect: 'stun', color: 0xf5e663, line: 'O raio estala e paralisa o que toca.' },
  vento: { name: 'Corte de Vento', mult: 1.2, effect: 'evade', color: 0xbfe8d0, line: 'O vento carrega você para fora do alcance.' },
};

// Como o velho descreve cada afinidade na hora da escolha.
export const AFFINITY_INFO = {
  sombras: 'Sombras: toma força do que fere. Dreno de vida.',
  luz: 'Luz: cura enquanto corta. A mais gentil, e a mais cobrada.',
  chamas: 'Chamas: dano alto e brasa que continua queimando.',
  gelo: 'Gelo: trava o inimigo e enfraquece o golpe dele.',
  relampago: 'Relâmpago: rápido, pode paralisar o alvo por um turno.',
  vento: 'Vento: leve, esquiva o próximo golpe.',
};

// Nomes das afinidades para a interface.
export const AFFINITY_LABELS = { sombras: 'Sombras', luz: 'Luz', chamas: 'Chamas', gelo: 'Gelo', relampago: 'Relâmpago', vento: 'Vento' };
