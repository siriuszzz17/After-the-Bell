# Etapa 5: rua pós-fenda, casa, mãe desmaiada e a noite com os colegas

Spec: pedido do usuário (2026-12-11): amenizar o brilho roxo e continuar o jogo até a casa da mãe, a mãe desmaiada e a noite com os colegas.

## Tarefas
1. Brilho: sem clarões nem partículas aditivas; véu mais escuro com vinheta.
2. Lógica com testes: CoreSystem.refine, canalização com nível, flags e objetivos, eventos da rua, cozinha e sala.
3. Dados: mapa Sala de Estar, variações pós-fenda (rua, quarto, cozinha, sala), falas.
4. Arte: sofá, TV, foto, abajur, sacos de dormir, caídos novos.
5. Cenas: eventos genéricos (conversa, guardião), carregar a mãe, noite, vigília, meditação, amanhecer, HUD da Energia Refinada.
6. Verificação: testes, build, partida completa, CLAUDE.md.

## Decisões
- A mãe vai para o sofá da sala (não para um quarto novo): um mapa novo basta.
- O guardião da porta reusa o minigame, com nível 1 (mais rápido, zona menor).
- O mundo de noite tem véu azul e luz quente do abajur; o dia pós-fenda segue roxo.
- Sem commits: o usuário testa e faz o commit.
