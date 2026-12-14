---
last_mapped: 2026-12-14T01:46:00Z
total_files: 335
total_tokens: 722123
---

# Mapa do código: After the Bell

> Gerado pelo Cartographer em 2026-12-14 (commit `dab9056`), a partir de leitura do código. Os totais incluem arquivos gerados em `android/`.
> Onde este mapa e o `CLAUDE.md` discordam, o mapa descreve o que o código faz (ver [Divergências](#divergências-do-claudemd)).

## Visão geral

RPG narrativo 2D top-down em Phaser 3 + Vite, JavaScript puro, texto em pt-BR. Não há imagens nem áudio externos: arte e som são gerados por código.
O projeto é separado em **dados** (mapas, textos), **lógica pura** (regras, sem Phaser), **pintura pura** (pixel art) e **cenas** (única camada que usa Phaser para valer).

```mermaid
graph TB
    subgraph Entrada
        KB[Teclado] --> CT[controls.js]
        TOUCH[touch.js] --> CT
        MAIN[main.js]
    end
    subgraph Cenas["scenes/ (Phaser)"]
        BOOT[BootScene]
        TITLE[TitleScene]
        MAP["MapScene + scripts"]
        ARENA[ArenaScene]
        UI[UIScene]
        OVER["Pause, Story, Channeling, Refine..."]
    end
    subgraph Puro["sem Phaser"]
        DATA[data/]
        LOGIC[logic/ e systems/]
        GFX[graphics/]
        AUDIO[audio/]
    end
    MAIN --> BOOT --> TITLE --> MAP
    CT --> MAP
    CT --> ARENA
    MAP --> ARENA
    MAP --> OVER
    MAP --> UI
    MAP --> DATA
    MAP --> LOGIC
    ARENA --> LOGIC
    DATA --> LOGIC
    GFX --> BOOT
    GFX --> ARENA
    MAP --> AUDIO
    LOGIC --> SAVE[(localStorage)]
```

## Estrutura

```
src/
  main.js        cria o jogo, texto 2x, som, tecla M, velocidade dos cheats
  controls.js    remapeamento de teclas e tela de ajustes (DOM)
  touch.js       botões na tela que enviam as mesmas teclas
  data/          mapas, textos, inimigos, chefes, técnicas, missões (story/ = cenas em dados)
  logic/         regras puras: estado, save, combate, mundo, geração
  systems/       CoreSystem.js (núcleo, refino, afinidade, itens)
  graphics/      pixel art por código
  scenes/        cenas Phaser e scripts do MapScene
  audio/         receitas e motor Web Audio
tests/           80 arquivos *.test.js (Vitest) + helpers.js
android/         projeto Capacitor (parte gerada, parte versionada)
docs/superpowers planos e specs (histórico)
story.md         complemento da história (autor)
story-anterior.md roteiro base, ainda vale
```

## Guia por módulo

### Cenas (`src/scenes/`, ~99 mil tokens)

**Ordem em `main.js`** (quem vem depois desenha por cima): boot, title, map, cutscene, channeling, forge, arena, story, affinity, portrait, refine, ui, pause, inventory, limbo, cheats, choice, journal.

| Cena | Papel |
|---|---|
| `BootScene` | gera texturas, lança `ui`, abre o título ou o atalho `?cena=` |
| `TitleScene` | continuar, novo jogo, carregar, apagar (`titleStage.js` é o palco) |
| `MapScene` | única cena de mundo: desenho, movimento, ação, portas, câmera, save; reinicia a cada porta |
| `UIScene` | objetivo, diálogo, retrato, avisos, sino de save; lançada uma vez |
| `ArenaScene` | chefes e sombras não básicas |
| `CutsceneScene` | a fenda pela janela |
| `ChannelingScene` / `ForgeScene` | minijogos de canalização / cutscene da espada |
| `StoryScene` | quadros animados com legenda |
| `AffinityScene`, `RefineScene`, `PortraitScene` | afinidade, mesa do refino, espelho |
| `PauseScene`, `InventoryScene`, `JournalScene`, `CheatsScene`, `ChoiceScene`, `LimboScene` | telas sobrepostas |

**Scripts misturados no `MapScene`** (`Object.assign`, um só namespace):

| Script | Cuida de |
|---|---|
| `escapeScript` | grupo que segue, sombras no mapa, `checkEvents`, `resume` |
| `homeScript` | noite, vigília, segundo dia, `showCard` |
| `wildsScript` | surgimento, respawn, `fight`, velho, ritual, espelho |
| `skirmishScript` | luta no próprio mapa, limbo, lugares de afinidade |
| `chapterScript`, `chapter4Script` | capítulos 2 e 3; capítulo 4 |
| `sagaScript`, `finalScript` | sinos, traição, despertar; Salão e finais |
| `beatScript`, `storyActors` | cenas em dados; quem fala vem a pé |
| `shelterScript`, `worldScript` | abrigo; lugar, passagens, mural, Ecos Perdidos |
| `lifeScript`, `residentsFx`, `stoneFx` | respiração e piscar, rotina dos moradores, a Pedra |

**Efeitos e apoio:** `aftermathFx`, `attackFx`, `spellFx`, `summonFx`, `moodFx`, `riftFx`, `coreFx`, `bossRig`, `heroRig`, `hotbar`, `cinemaStage`, `uiKit`, `grid`, `saveStore`, `devStart`.

**Quem pausa o quê:** o mapa se pausa para `pause`, `journal`, `story` e arena via `sagaScript.bossFight`. Arena via `wildsScript.fight`, `channeling`, `forge`, `affinity`, `refine`, `portrait`, `choice` e `limbo` abrem **sem** pausar; a proteção é a flag `scripted`.

### Lógica (`src/logic/` + `src/systems/`, ~65 mil tokens)

Nada aqui importa Phaser, cenas ou DOM. O único acesso ao navegador é `globalThis.localStorage` em `saveGame.js`, injetável.

| Área | Arquivos |
|---|---|
| Estado e save | `StoryState` (estado e objetivo), `saveGame`, `arcs` (autosave), `titleMenu`, `pauseMenu`, `controls` |
| História | `beats`, `saga`, `quests`, `elderFlow`, `missions`, `missionDetails`, `memories`, `endings`, `moons`, `faces`, `dialogue`, `stage` |
| Progressão | `systems/CoreSystem`, `icor`, `inventory`, `limbo`, `survival`, `shelterGrowth`, `stone`, `appearance`, `cheats` |
| Mundo | `map`, `player`, `interaction` (portas), `world` (`mapFor`), `spawns`, `dungeon`, `dungeonExit`, `followers`, `routine`, `encounter`, `spellSpots`, `stairs`, `terrain` |
| Luta | `arena` (tempo real, passo fixo), `skirmish` (no mapa), `spellShow`, `heroPose`, `summon`, `battle` (regra antiga; só `rewardFor` em uso) |
| Geometria e minijogos | `crack`, `storm`, `gather`, `tricks` |

### Dados (`src/data/`, ~110 mil tokens)

| Grupo | Arquivos |
|---|---|
| Mapas | `maps` (registro `MAPS`), `chapterMaps`, `cityMaps`, `wilds`, `forest`, `north`, `regionMaps`, `dungeons`, `aftermath` (variações pós-fenda), `story/maps` |
| Texto e história | `dialogues` (central de interações), `chapter`, `chapter4`, `finale`, `saga`, `stone`, `shelter`, `shelterLife`, `missions`, `sideQuests`, `story/act1,4,5,7,residents,talk,index` |
| Combate | `enemies`, `foes`, `bosses`, `bossMoves`, `skills`, `powers` |
| Visual e gancho | `mood`, `spellSpots`, `coreLook`, `villains` (vazio) |

**Formatos**

- **Mapa:** `{rows, objects, npcs, doors}` + `floor, wall, outdoor, theme, name, entry, labels, baseGround, events`. Bloqueiam `#`, `a`, `w`, `~`.
- **Objeto:** `{type, x, y, w?, h?, solid?, interact?, id?}`; inimigo: `enemy, monster, patrol, needs, once, guard`; passagem: `toMap, toPass, say, need, hint`.
- **Porta:** `{x, y, targetMap, targetX, targetY, facingDirection, requires?, need?, hint?}`. Flag em `requires` precisa de `DOOR_HINTS`.
- **Interação:** `(story, target) => {lines, set?, effect?}`. `set` só vale quando a fala termina; `effect` é nome de método do `MapScene`.
- **Evento:** `{id, type, area?, when?, lines, set?, then?, gather?}`, `type` em `chat|ambush|boss|regroup|settle|stoneRise`; uma vez só (`seen`).
- **Cena (beat):** `{id, map, talk?, when, goal?, steps, restart?}`; passos `say`, `show`, `ask`, `when`, `run`, `fight`. Uma cena com `talk` substitui a interação normal, inclusive o `set` dela.

**Ligações entre mapas**

```
bedroom <-> kitchen <-> livingroom
kitchen <-> street           (vestido, falou com a mãe, café)
street  <-> hall <-> classroom     (some depois da fenda)
street  <-> schoolroof | zackhouse | emyhouse | square | wilds
square  <-> clocktower | avenue
square  --(Pedra)--> hospital | metro | dam | drowned  (cada um: -2, -3)
avenue  <-> market | north | clinic (ch4Food) | forest (ch4Med)
wilds   <-> elderhouse | bellhall (awakened + beat:clara)
wilds   <-> glass <-> glass-2 <-> ruins(-2) <-> ash(-2) <-> cathedral(-2)
quarter, vila: entram por cena; porta de saída -> square
```

**Coordenadas que precisam casar:** `GATE` (rua e praça), praça x Avenida (linhas 8-10 / 7-9), Avenida x Floresta (`x=58/59`, `y 22..24`), Avenida x Norte (`x 39,40` / `35,36`), rua x Campos (`x=62`, `y 30..32`).

### Gráficos (`src/graphics/`, ~279 mil tokens)

**Fluxo:** `sculpt.js` pinta uma superfície (uma cor por pixel, -1 vazio), `upload.js` vira textura, a cena só move imagens. `BootScene` chama `generateTextures` (`TextureGenerator.js`); arena, chefes, golpes, técnicas e regiões são pintados sob demanda.

| Grupo | Arquivos |
|---|---|
| Base | `sculpt`, `artKit`, `pixels`, `upload`, `TextureGenerator`, `worldTextures` |
| Mapas | `indoorArt`, `outdoorArt`, `wildsArt`, `riftArt`, `shelterArt`, `stoneArt`, `regionArt`, `regionDetail`, `regionLayers`, `ambientTextures`, `moodArt`, `aftermathTextures`, `spellArt` |
| Personagens | `charArt` (sprite 32x48, busto 128x160), `bustArt`, `portraitArt`, `heroTitleArt` |
| Luta | `bossArt`, `bossHorror`, `bossJoins`, `foeArt`, `foeSprite`, `heroArt`, `arenaBackdrop`, `attackArt`, `spellSprites`, `skillIcons` |
| Cenas | `cinemaArt`, `shots`, `elementArt`, `gameArt`, `dramaArt`, `vigiaArt`, `storyArt`, `cutsceneArt`, `limboArt` |
| Marca e núcleo | `symbolArt`, `titleArt`, `bellArt`, `coreArt`, `affinityArt` |

**Armadilhas**

- Quase todo registro testa `textures.exists`: **chave repetida é ignorada em silêncio**. O mesmo vale para o cache de `piece` em `dramaArt`.
- Na ordem de pintura do `sculpt`, cada `form` escurece o que já está atrás. Opção desconhecida é ignorada sem erro.
- `charArt`: quadro 3 é o piscar, a direita é a esquerda espelhada, e o busto `pure` usa a pintura do título (ignora quase todo o `look`).
- Chefe sem `HEARTS[id]` ou `BOSSES[id]` quebra o import. Id de parte errado em `bossHorror` só não aparece.
- Peça de região sem `DETAIL` gera chaves `undefined`.
- Nome de inimigo ausente em `FOES` vira "Sombra Errante" (o índice é o **nome exibido**).

### Áudio (`src/audio/`)

`recipes.js` (`SOUNDS`, `stepFor`, `voiceFor`, `ambienceFor`, com listas fixas de ids de mapa), `AudioEngine.js` (nunca lança), `index.js` (`audio` único).

### Testes (`tests/`, ~80 mil tokens)

Quase tudo é lógica, dados e pintura, sem subir o Phaser.

| Ao adicionar | Precisa de | Teste que cobra |
|---|---|---|
| `audio.play('x')` em cena | receita em `SOUNDS` | `audio` |
| Técnica (7 por afinidade) | ícone, coreografia, sprites | `skillIcons`, `spells` |
| Morador da praça | `ROUTINES` (3+), `CHATS`, lugares alcançáveis | `shelterLife` |
| Falante dos capítulos 2-4 | `BUST_OF`, `BUSTS`, `VOICES` | `chapter`, `chapter4` |
| Marca `{rosto}` | expressão existente | `faces` |
| Objetivo novo | entrada em `missionDetails` | `missionDetails` |
| `interact` em mapa | função em `INTERACTIONS` | `maps`, `home` |
| Objeto ou tile | pintura | `worldArt`, `wildsArt`, `dungeons`, `regions` |
| Tema de região | chãos, detalhes, paredes, peça grande | `regionDetail` |
| Chefe | 5+ partes, 5+ golpes exclusivos, cenário próprio, `r = 36 + 5 × power` | `bossArt`, `bossMoves`, `arenaBackdrop`, `arena` |
| Inimigo | arte própria, `energy` 20-40 | `arenaFoes`, `battle`, `summon` |
| Cena em `data/story` | id único, mapa, arte, legenda até 120 letras | `story`, `drama` |

**Buracos:** falantes de `data/story` não têm retrato nem voz cobrados; `worldArt` usa lista fixa de mapas (sem `forest`, `elderhouse`, `bellhall`, `schoolroof`, `quarter`, `vila`); `audio` só vê nomes literais; `missionDetails` só lê parte dos objetivos.

## Fluxos

### Estado, portas e save

```mermaid
sequenceDiagram
    participant J as Jogador
    participant M as MapScene
    participant L as logic/
    participant R as registry
    participant S as localStorage
    J->>M: anda até a porta
    M->>L: tryStep(mapa, porta)
    L-->>M: passa ou mostra dica
    M->>L: passThrough(story)
    M->>R: story atualizada
    M->>M: restart no novo mapa (mapFor)
    M->>L: shouldAutosave(arco)
    L->>S: snapshot no espaço escolhido
```

- **Registry:** `story`, `core`, `mapId`, `savedArc` são o estado do jogo; `cheats`, `nosave`, `nightReport`, `arriving` são de sessão (`nosave` e `cheats` não são limpos ao voltar ao título).
- As regras devolvem objeto novo. `MapScene.setStory` grava **e** recalcula o mapa; `registry.set` direto não recalcula.
- `interact` calcula a história nova antes da conversa e aplica no fim: mudança feita no meio é sobrescrita.
- Vale o **último** arco alcançado em `ARCS`: `salao` vem depois dos arcos de núcleo.

### Lutas

```mermaid
sequenceDiagram
    participant M as MapScene
    participant SK as skirmish
    participant A as ArenaScene
    M->>M: checkEncounter (4 tiles)
    alt sombra básica
        M->>SK: addFoe + stepSkirmish (no próprio mapa)
        SK-->>M: won: rewardFor, kills, autosave
    else chefe
        M->>A: launch (wildsScript.fight ou sagaScript.bossFight)
        A->>A: arena.step em passo fixo
        A-->>M: onDone(won | lost | fled)
    end
```

- `isBasic` e `MOVES` do skirmish casam pelo **nome** da sombra.
- `bossFight` pausa o mapa e repete na derrota; `fight` não pausa e devolve `lost`, salvo com `retry`.
- O limbo (15º golpe) pode acontecer na arena ou no mapa.

## Convenções

- Lógica e pintura puras e testáveis; Phaser só em `scenes/`, `main.js` e alguns ajudantes de textura.
- Determinismo: variação por semente (`hash`, `vnoise`), sem sorteio real na arte.
- Falas com marcas de rosto (`{triste}`); sem marca, rosto neutro.
- `add.text` é substituído em `main.js` e todo texto passa por `hint()`: frase começando como "E vai..." pode virar aviso de tecla.
- Trabalho direto no `main`; um push publica no GitHub Pages se os testes passarem.

## Armadilhas e problemas conhecidos

### Conferidos no código

| Problema | Onde |
|---|---|
| Cheat "Vida e foco infinitos" não funciona: o menu grava `god`/`focus`, as lutas leem `godMode` | `CheatsScene.js:85`, `ArenaScene.js:218`, `skirmishScript.js:154` |
| Nomes de lugar faltando no save (Bairro Norte, `quarter`, `vila`, alas `-2/-3`, zonas da fenda) | `logic/saveGame.js:12` (`PLACES`) |
| "Voltar à praça" pela pausa não passa por `passThrough`: a mochila não é guardada e `defeated` não zera | `MapScene.js:324` (`leaveTo`) |
| `limboDue` não é zerado ao reabrir a arena: se o 15º golpe mata o chefe, o limbo aparece na luta seguinte | `ArenaScene.js:221`, `252` |
| Subir `SAVE_VERSION` descarta todos os saves (não há migração) | `logic/saveGame.js:34` |
| `.vitest/json/output.json` está versionado, com caminho local de usuário | raiz |

### Apontados pela leitura (não reproduzidos)

- Cipós do nódulo não são pintados: `vine` é chamada com argumentos errados (`graphics/spellArt.js:33`; o leitor mediu 0 pixels).
- "Acalmar" (tecla `C`) não tem botão no toque (`JournalScene.js:40`).
- Armação do espelho usa `time.now < 700`, que quase nunca vale (`PortraitScene.js:31`).
- Atores do cativeiro não são dispensados (`sagaScript.js:142`).
- `checkEvents` não verifica `chased()`, ao contrário de `startBeat` (`MapScene.js:620`).
- Fala de antes da fenda no banco da Avenida e do Norte; `lessonChosen` e `AFFINITY_INFO` ainda falam em "Defender" e "turno".
- `BELL_ENTER` tem falas do Zack mesmo quando ele fica fora do grupo; missão `febre-2` pede 3 e conclui "Seis".
- Sobreposições na Avenida (`spot4` com um caído, `spot5` com um poste).

### Código e dados mortos

- `logic/battle.js` (menos `rewardFor`), `applyBattleCheats`, `saga.actOf`, `graphics/battleArt.js` (texturas sem consumidor).
- `AFTERMATH.wilds` nunca é aplicado (`mapFor` retorna antes), então `wilds-arrive` não toca.
- Finais da mãe `vigia`/`velho` inalcançáveis; sons sem chamador (`pickup`, `foeAttack`, `coreAwaken`, `crack`, `shards`, `power*`).
- Texturas sem consumidor: `prompt`, `vignette`, `sym-fenda`, `sym-eco`, `sym-selo`, personagem `shade`.
- Essência Branca não é exigida por refino nenhum; o refino do Puro é `locked`.

## Build, publicação e Android

- **Scripts:** `npm run dev`, `npm run build`, `npm test`. `vite.config.js` usa `base: './'`.
- **Pages:** `.github/workflows/pages.yml`, push no `main`: `npm ci`, testes, build, publica `dist/`.
- **Android (Capacitor):** `npm run build`, `npx cap sync android`, `gradlew assembleDebug` em `android/`. Java 21. Sem o `cap sync`, o APK leva a versão web antiga. Não há assinatura de release, `versionCode` é 1, e o `.gitignore` do Android não ignora `*.jks`/`*.keystore`.
- **Cheats:** `CHEATS_ENABLED = true` em `logic/cheats.js` vai para o Pages e para o APK.

## Divergências do CLAUDE.md

- Testes: diz 62 arquivos; há 80.
- Dependências: diz duas de execução; são quatro (inclui Capacitor). Distribuição ainda fala em Electron/`.exe`; não cita o Android.
- Salão do Sino: diz exigir Energizado; a porta exige `awakened` e `beat:clara`.
- Finais: o item 17 fala em três; o código tem sete.
- Cita `cityTextures.js`, `wildsTextures` e `BattleScene`, que não existem.
- Cheats: diz oito teleportes; são 11.
- "Branch `mundo-grande`": só existe `main`.
- "A `UIScene` desenha por cima de tudo": seis cenas ficam acima dela.
- A seção Estrutura não lista várias cenas e scripts (Forge, Story, Limbo, Cheats, Journal, saga, final, beat, skirmish...).
- `AGENTS.md` é uma cópia antiga do `CLAUDE.md` (refino, limbo, aparência do herói e outras seções desatualizadas).

## Guia de navegação

| Para adicionar | Mexa em |
|---|---|
| **Mapa** | `data/` (`createMap`), `MAPS`, portas dos dois lados, arte, `mood.js`, `stepFor`/`ambienceFor`, `PLACES` em `saveGame.js`; se couber: `aftermath.js`, `icor.js` (`TIER`), `spawns.js` |
| **Masmorra ou tema** | `data/dungeons.js`, `FALL_BACK`, `regionArt` (`THEMES`), `regionDetail` (`DETAIL`, `WASH`) |
| **NPC** | `npcs` no mapa, interação, `CHARACTERS`, `BUSTS`, `BUST_OF`, `VOICES`; na praça: `SQUARE_NPCS`, `ROUTINES`, `CHATS`; se puder morrer: `PEOPLE` em `survival.js` |
| **Cena de história** | beat em `data/story/actN.js` (a ordem importa), quadros em `storyArt`/`vigiaArt`/`dramaArt` |
| **Flag de história** | `createStoryState`, quem liga, `objectiveFor`; se couber: `mapFor`, `DOOR_HINTS`, `ARCS`, `cheats.skipToFarm`, `devStart` |
| **Objetivo** | `StoryState.js` (ou `goal` do beat) e regex em `missionDetails.js` |
| **Campo no save** | `createStoryState`; objeto aninhado pede mesclagem em `restore`. Não suba `SAVE_VERSION` sem migração |
| **Missão** | `missions.js` (mural) ou `sideQuests.js` + `RECADOS` (refino) |
| **Inimigo** | `enemies.js`, `foes.js` (mesmo nome), `foeArt.js`, `SHRINK` em `foeSprite`, um mapa |
| **Chefe** | `bosses.js`, `bossMoves.js`, `attackArt.js`, `bossArt.js`, `bossJoins.js`, `bossHorror.js` (opcional), `arenaBackdrop.js`, `BOSS_ICOR`, chamada `bossFight` |
| **Técnica** | `skills.js`, `RECIPES` em `spellShow.js`, `skillIcons.js`, `spellSprites.js` |
| **Objeto de mapa** | `indoorArt`/`outdoorArt`/`riftArt`/`wildsArt`/`shelterArt` (chave = `type`); de parede: `ON_WALL` |
| **Cena de UI** | classe em `scenes/`, posição em `main.js`, quem chama põe `scripted` e passa callback |
| **Minijogo** | `GAMES` em `ChannelingScene`, `tricks.js`, `gameArt.js`, evento com `trick.game` |
| **Controle** | `ACTIONS` em `logic/controls.js`, listener na cena; no toque: `touch.js` |
| **Som** | `SOUNDS` e `audio.play('nome')` |
| **Atalho `?cena=`** | `scenes/devStart.js` |
