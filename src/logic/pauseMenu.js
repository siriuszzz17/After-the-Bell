// O que o menu de pausa oferece (sem Phaser). Em luta, nada que mexa na história ou salve pela metade.
export function pauseItems({ fight = false, cheats = false, muted = false, exit = null } = {}) {
  const items = [
    { id: 'resume', label: 'Continuar' },
    // sair de uma área funda direto, de qualquer andar
    ...(exit ? [{ id: 'exit', label: exit.mapId === 'square' ? 'Voltar à praça' : 'Voltar aos Campos' }] : []),
    { id: 'inventory', label: 'Inventário' },
    { id: 'journal', label: 'Diário' },
    ...(cheats ? [{ id: 'cheats', label: 'Cheats (teste)' }] : []),
    { id: 'save', label: 'Salvar jogo' },
    { id: 'controls', label: 'Controles' },
    { id: 'sound', label: muted ? 'Som: desligado' : 'Som: ligado' },
    { id: 'title', label: 'Voltar ao título' },
  ];
  return fight ? items.filter((i) => ['resume', 'controls', 'sound', 'title'].includes(i.id)) : items;
}
