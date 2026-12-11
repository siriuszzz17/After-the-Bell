# After the Bell

RPG narrativo 2D top-down, no estilo Pokémon clássico. O jogador acompanha a manhã de um jovem comum
até um evento sobrenatural interromper a rotina: ao fim do sinal da escola, uma **fenda** rasga o céu.
O contraste é o ponto: o cotidiano precisa parecer calmo e reconhecível para a rachadura no céu pesar.

Todo o texto do jogo é em português do Brasil.

## Mundo e termos

- **Fenda:** a rachadura no céu. Atrás dela havia um selo, não um teto. Ela fala por memórias e deixa **Ecos** (pedras) nos Campos.
- **Ícor:** o nome da energia. Vem das sombras, é guardada no núcleo e refinada pelo velho. (Na interface e nos textos ainda aparece
  como "Energia"; trocar para "Ícor" é uma tarefa futura, em `UIScene.js`, `dialogues.js` e `StoryState.js`.)
- **Núcleo:** órgão de Ícor no peito de quem acorda. Seis classes, da pior para a melhor: `quebrado` (preto com rachaduras),
  `corrompido` (preto), `neutro` (cinza), `energizado` (ciano com raios pretos), `puro` (branco), `supremo` (roxo escuro com
  energia branca e preta). No **puro**, o protagonista fica de cabelo branco e olhos vermelhos.
- **Sombras / Distorcidos:** criaturas que saem da fenda. Cada uma rende de 20 a 40 de Ícor.
- **O velho ("???"):** mora sozinho numa casa perto da fenda. Metade do rosto e um olho estão tomados por veias roxas. Não tem nome:
  a fenda levou. O que sabe vem de memórias que ela lhe passa. Ensina um pouco a cada refino.
- **Vilões:** o principal e os demais **ainda serão criados pelo autor** e entram conforme a história. Gancho em `src/data/villains.js`
  (vazio de propósito). Os caçadores de núcleo, por exemplo, só aparecem mais adiante.
- **Personagens:** protagonista (cabelo preto, olhos castanhos, pele clara, sorriso), **Mãe**, **Zack** (cabelo ruivo espetado),
  **Emy** (cabelo índigo com rabo de cavalo), Professora.

## Roteiro jogável até agora

1. **Quarto:** acorda, se arruma no guarda-roupa ou no espelho (o espelho mostra um retrato detalhado) e sai pela porta.
2. **Cozinha:** conversa com a Mãe e come o café. Só então a porta da rua abre.
3. **Rua:** calçada, asfalto, árvores, postes, casas e faixa de pedestres até a escola.
4. **Escola:** corredor, sala de aula e a carteira junto à janela.
5. **Clímax:** transição para uma cena ilustrada em primeira pessoa; pela janela, a fenda se abre.
6. **Sala pós-fenda:** véu roxo, colegas caídos; só o protagonista, Zack e Emy de pé.
7. **Fuga:** Zack e Emy seguem o jogador; Distorcidos surgem no corredor e um maior fecha a saída.
8. **Despertar:** minigame de canalização, Onda de Energia Roxa e o primeiro Núcleo Quebrado.
9. **A volta:** rua pós-fenda até em casa, com pessoas caídas, um vigia e um guardião na porta.
10. **Casa:** a mãe desmaiada na cozinha, levada ao sofá da sala.
11. **A noite:** jantar no chão com Zack e Emy, conversas, vigília e amanhecer.
12. **Segundo dia:** despedida de Zack e Emy; a rua abre a saída oeste para os **Campos da Fenda**.
13. **Campos:** mapa aberto, poucas sombras escondidas, três **Ecos da Fenda** e a casa do velho.
14. **Refino:** Ícor suficiente + missões + itens, canalização e luta contra a **Sombra Interior**; o núcleo sobe de classe.

## Etapas

Uma etapa por vez. Ao concluir e validar, **pare** para o teste no navegador.

| Etapa | Conteúdo | Estado |
|---|---|---|
| 1 | Projeto, texturas, motor de mapas, Quarto e Cozinha | aprovada |
| 2 | Rua | implementada, aguarda teste |
| 3 | Corredor, Sala de Aula e cutscene da janela | implementada, aguarda teste |
| 4 | Pós-fenda, fuga, despertar e base do Núcleo | implementada, aguarda teste |
| 5 | Rua pós-fenda, casa, mãe desmaiada, noite com os colegas | implementada, aguarda teste |
| 6 | Classes de núcleo, batalha, Campos, velho, Ecos, refino, espelho, aparência pura, retratos | implementada, aguarda teste |
| 7 | Revisão visual: UI unificada, luz e detalhes nas cenas 2D | implementada, aguarda teste |

Atalhos de teste (só com `npm run dev`): `?cena=rua`, `escola`, `sala`, `janela`, `fenda`, `fuga`, `despertar`,
`volta`, `guardiao`, `casa`, `noite`, `campos`, `velho` (já com os 3 Ecos e Ícor para o ritual), `espelho`.
Acrescente `&nucleo=quebrado|corrompido|neutro|energizado|puro|supremo` para trocar a classe do núcleo
(ex.: `?cena=espelho&nucleo=puro`).

## Stack

- Vite + Phaser 3 + JavaScript puro (ES Modules). Sem TypeScript por enquanto.
- Testes com Vitest (`npm test`). Rodar o jogo: `npm run dev`. Build: `npm run build`.
- Teste no localhost por enquanto.

## Distribuição (.exe, no futuro)

Plano: **Electron** + `electron-builder`, gerando instalador e versão portátil para Windows. O jogo roda como está dentro do Chromium
do Electron. Antes de empacotar: `base: './'` no `vite.config`, um `main` do Electron que abre `dist/index.html`, ícone e nome
"After the Bell". O salvamento já existe e usa `localStorage`, que no Electron persiste em `userData`; para usar arquivos, troque o `storage` em `src/scenes/saveStore.js`.
Exe sem assinatura dispara o aviso do SmartScreen; assinar custa um certificado. Tauri é uma alternativa menor, mas pede Rust.

## Salvamento

`src/logic/saveGame.js` (sem Phaser): `snapshot`, `restore` (valida e preenche campos novos, então saves antigos valem), `describeSave`, `createSaveStore`
(nunca lança; sem armazenamento devolve `false`). Um slot só, chave `after-the-bell:save` no `localStorage`, em `src/scenes/saveStore.js`.
Salva sozinho (`MapScene.autosave`) ao entrar num mapa e ao fim de cada cena, nunca durante conversa, cena ou passo. O aviso é o **sino rachado**
(`UIScene.saved`): sino dourado com a fenda no meio, anel violeta e a palavra "Salvo" no canto; com "reduzir movimento" fica parado.
`TitleScene` (Continuar, Novo jogo, Apagar save; os dois últimos pedem confirmação se há save). Se o save ficar ilegível, o jogo abre sem ele.
Atalhos `?cena=` não gravam save. Mudou o formato do save? Suba `SAVE_VERSION`.
Não guarda: progresso no meio de batalha, canalização ou cutscene (volta ao último ponto salvo).

## Regras

1. Separe a lógica do jogo (mapa, estado narrativo, interação, diálogo, batalha) da renderização do Phaser.
2. Uma etapa por vez; fora das etapas, uma mecânica por vez.
3. Antes de criar arquivos, mostre o plano curto do que vai fazer.
4. Não invente vilões nem o destino da história: o autor cria cada vilão e cada missão grande. Deixe o gancho.

## Direção visual

- Pixel art rica gerada por código em `src/graphics/` (`TextureGenerator.js` e módulos por tema). Sem imagens externas.
- Grade de 16 px ampliada 2x (tile de 32x32 px). Móveis com sombra, personagens com direção de olhar.
- Fonte VT323, empacotada via npm.
- Interface numa linguagem só (`src/scenes/uiKit.js`): painéis de tinta índigo com filete de ouro, texto creme, barras com brilho.
- Quem fala numa conversa aparece num **retrato ilustrado** (`src/graphics/bustArt.js`, `BUST_OF`) acima da caixa, do lado
  oposto ao do jogador. Narração não tem retrato.
- Salas têm pano de fundo, sombra junto às paredes e feixes de luz; ruas e Campos têm tufos, flores e pedras
  (`src/graphics/ambientTextures.js`).
- **Efeitos de Ícor nunca cegam nem lavam a imagem:** sem clarão de tela cheia, sem modos de mistura (`ADD`, `MULTIPLY`; já deixaram
  a tela opaca em alguns navegadores), só véu translúcido, vinheta e poucas partículas escuras (`src/scenes/aftermathFx.js`).
  Quem pede "reduzir movimento" no sistema vê menos partículas e nenhum tremor.

## Símbolos da história

`src/graphics/symbolArt.js`, 16x16: `sym-sino` (o sinal da escola rachado pela fenda; marca do jogo e do salvamento), `sym-fenda`, `sym-icor` (gota de Ícor,
no HUD do núcleo), `sym-eco` e `sym-selo`. Aparecem na tela de título e servem de marca para novas telas. Novo símbolo: use `shape()` do mesmo arquivo.

## Mapas e portas

- Mapas são dados (`src/data/maps.js`, `wilds.js`); `MapScene` serve para todos. Não crie uma cena por ambiente.
- Colisão em grade. Movimento em 4 direções (WASD ou setas). Interação com `E` ou Espaço.
- Toda porta declara `targetMap`, `targetX`, `targetY` e `facingDirection`; o destino é um tile livre, nunca outra porta
  (`tests/maps.test.js` garante).
- Troca de ambiente com fade preto rápido. Mapas maiores que a tela seguem o jogador. Na rua, o asfalto bloqueia: só a faixa atravessa.
- Os mapas pós-fenda são variações em `src/data/aftermath.js`, resolvidas por `src/logic/world.js` (`mapFor`).
- Porta bloqueada mostra uma dica sutil na caixa de diálogo, nunca um erro seco.

## Estado narrativo

`src/logic/StoryState.js` guarda `isDressed`, `talkedToMom`, `hasAteBreakfast`, `isSeated`, `riftOpened`, `coreAwakened`,
`escapedSchool`, `foundMom`, `carriedMom`, `night`, `talkedZack`, `talkedEmy`, `meditated`, `dayTwo`, `metElder`,
`defeated` (sombras derrubadas na visita atual aos Campos) e `seen` (acontecimentos já disparados, inclusive `eco-1..3`).
O objetivo atual (`objectiveFor`) depende do estado, do mapa e do núcleo.

## Sistema de Núcleo e Ícor

`src/systems/CoreSystem.js`, sem Phaser.

- O núcleo nasce **Quebrado** (primeiro monstro da escola) e só sobe de classe pelo **refino**, feito com o velho.
- O núcleo aproveita só uma fração de cada sombra (`EFFICIENCY`: 1, .8, .6, .45, .3, .2): quanto mais refinado, mais difícil.
- `REFINEMENTS`: Ícor exigido (300, 700, 1500, 3500, 8000) e, do segundo refino em diante, um item de história
  (Selo Cinza, Cristal Ciano, Essência Branca, Coração Supremo). Hoje só o **Selo Cinza** tem fonte (Sombra Ancestral);
  os outros esperam as missões da história.
- O primeiro refino também exige as **três missões dos Ecos** (`src/logic/quests.js`): pedras guardadas por sombras densas,
  cada uma com uma visão da fenda. O velho só aceita o ritual depois delas.
- Ritual (`wildsScript.js`): canalização e depois luta contra a **Sombra Interior**, que cresce com a classe.
- Visual de cada classe em `src/data/coreLook.js`; aparência do herói em `src/logic/appearance.js`.
- Afinidades futuras: `sombras`, `chamas`, `relampago`, `gelo`. Ainda não há escolha de afinidade.

## Batalha e inimigos

`src/logic/battle.js` (turnos, sem Phaser) e `BattleScene`. Ataque com cursor de timing, Defender (reduz o golpe e cura um pouco),
Fugir (não vale contra a Sombra Ancestral nem a Sombra Interior). Perder custa 20% do Ícor e volta à entrada dos Campos.
Inimigos em `src/data/enemies.js`: Sombra Errante, Sombra Densa, Sombra Ancestral (guarda o Selo Cinza, nunca volta) e Sombra Interior.
Arte da batalha em `src/graphics/battleArt.js`.

## Campos da Fenda

`src/data/wilds.js`: mapa aberto de 64x44, gerado por semente (sai igual sempre). Do leste (cidade) para o oeste (fenda) cada zona
é mais perigosa. As sombras são poucas, ficam escondidas e só aparecem a 4 tiles; notam o jogador a 2 (`logic/encounter.js`).
As derrubadas voltam quando se sai da cidade para os Campos de novo; a elite não. A casa do velho é o mapa `elderhouse`.

## Estrutura

- `src/data/`: mapas, textos, inimigos, vilões, aparência dos núcleos.
- `src/logic/` e `src/systems/`: regras do jogo, sem importar Phaser.
- `src/graphics/`: geração de texturas.
- `src/scenes/`: renderização e entrada com Phaser (`MapScene` + scripts `escapeScript`, `homeScript`, `wildsScript`).
- `tests/`: testes da lógica.
- `docs/superpowers/plans/`: planos das etapas.
