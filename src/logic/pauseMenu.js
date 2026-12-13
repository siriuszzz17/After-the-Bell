// O que o menu de pausa oferece (sem Phaser). Em luta, nada que mexa na história ou salve pela metade.
export function pauseItems({ fight = false, cheats = false, muted = false } = {}) {
  const items = [
    { id: 'resume', label: 'Continuar' },
    { id: 'inventory', label: 'Inventário' },
    { id: 'journal', label: 'Diário' },
    ...(cheats ? [{ id: 'cheats', label: 'Cheats (teste)' }] : []),
    { id: 'save', label: 'Salvar jogo' },
    { id: 'sound', label: muted ? 'Som: desligado' : 'Som: ligado' },
    { id: 'title', label: 'Voltar ao título' },
  ];
  return fight ? items.filter((i) => ['resume', 'sound', 'title'].includes(i.id)) : items;
}
