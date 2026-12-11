# Etapa 6: refino do núcleo, batalhas, Campos da Fenda e o velho

Spec: pedido do usuário (2026-12-11): núcleos de difícil progressão, inimigos mais fortes (sombras e NPCs do mal),
vilão principal a criar depois, espelho com retrato, classes de núcleo, velho misterioso, mapa aberto, aparência pura.

## Tarefas
1. Lógica com testes: CoreSystem (6 classes, eficiência, refinos, itens), battle.js, enemies, appearance, world/StoryState.
2. Dados: Campos da Fenda (mapa aberto gerado por semente), casa do velho, falas, villains.js (gancho vazio).
3. Arte: retrato do espelho, herói puro, velho, caçador, sombra interior, chão/rocha/casa/fenda, ícones dos núcleos.
4. Cenas: BattleScene, PortraitScene, encontros no mapa, refino (canalização + sombra interior), HUD por classe.
5. Continuidade: amanhecer -> segundo dia -> Campos.
6. Verificação: testes, build, partida completa, CLAUDE.md.

## Decisões (rulings)
- As 6 classes substituem a lista antiga de estágios. O núcleo nasce Quebrado.
- A meditação da Etapa 5 deixa de converter energia: o refino agora é só pelo velho.
- Eficiência de absorção por classe: 1, .8, .6, .45, .3, .2. Cada sombra rende 20-40 antes da eficiência.
- Refino exige energia (100, 250, 600, 1500, 4000) e, a partir do segundo, um item de história.
- PV não persiste entre batalhas. Derrota custa 20% da energia e volta o jogador à entrada do mapa.
- Só o primeiro refino e o segundo (item da elite) são jogáveis agora; os demais itens dependem da história.
- Sombras derrotadas voltam ao reentrar nos Campos; a elite só cai uma vez.
- O NPC do mal é genérico (Caçador de Núcleos), pronto para ser trocado pelos seus vilões.
- Sem commits: o usuário testa e faz o commit.
