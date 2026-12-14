# After the Bell

RPG narrativo 2D top-down, no estilo Pokémon clássico. O jogador acompanha a manhã de um jovem comum
até um evento sobrenatural interromper a rotina: ao fim do sinal da escola, uma **fenda** rasga o céu.
O contraste é o ponto: o cotidiano precisa parecer calmo e reconhecível para a rachadura no céu pesar.

Todo o texto do jogo é em português do Brasil.

## Mapa do codebase

Antes de editar qualquer arquivo ou propor mudanças de código, leia `docs/CODEBASE_MAP.md`. Ele descreve a arquitetura, a função de cada arquivo, as dependências e os caminhos de navegação. Se o mapa não existir, avise antes de começar e sugira rodar `/cartographer`.

Se uma mudança alterar a estrutura do projeto (novos módulos, arquivos movidos ou dependências novas), atualize a seção correspondente em `docs/CODEBASE_MAP.md`.

## Visão geral do código

RPG em Phaser 3 + Vite, JavaScript puro, com arte e som gerados por código. Camadas: `src/data/` (mapas e textos), `src/logic/` e `src/systems/`
(regras sem Phaser), `src/graphics/` (pixel art), `src/scenes/` (Phaser) e `src/audio/`; testes em `tests/`.

Arquitetura, formatos de dados, fluxos, armadilhas conhecidas e "onde mexer para adicionar X": [docs/CODEBASE_MAP.md](docs/CODEBASE_MAP.md).

## Mundo e termos

- **Fenda:** a rachadura no céu. Atrás dela havia um selo, não um teto. Ela fala por memórias e deixa **Ecos** (pedras) nos Campos.
- **Ícor:** o nome da energia. Vem das sombras, é guardada no núcleo e refinada pelo velho. (Na interface e nos textos ainda aparece
  como "Energia"; trocar para "Ícor" é uma tarefa futura, em `UIScene.js`, `dialogues.js` e `StoryState.js`.)
- **Núcleo:** órgão de Ícor no peito de quem acorda. Seis classes, da pior para a melhor: `quebrado` (preto com rachaduras),
  `corrompido` (preto), `neutro` (cinza), `energizado` (ciano com raios pretos), `puro` (branco), `supremo` (roxo escuro com
  energia branca e preta). No **puro**, o protagonista fica de cabelo branco; um olho fica vermelho e o outro inteiramente roxo, que ele passa a cobrir com um tapa-olho (chapa vermelha com dois rebites). O cabelo dele é liso e caído, nunca espetado, e sem veias ou brilho roxo (pedido do autor).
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
7. **Fuga:** Zack e Emy seguem o jogador; Distorcidos surgem no corredor e um maior fecha a saída. **Sem magia:** o herói cega a coisa com o extintor (minijogo próprio, `trick.game` no evento); ao tocá-lo no peito, ela recua.
8. **O que acordou:** o herói não sabe o que é e não manda nisso. A palavra "núcleo" **não é dita antes do velho** (`tests/beginning.test.js`). O `core` é criado calado.
9. **A volta:** rua pós-fenda até em casa, com pessoas caídas, um vigia e um guardião na porta, distraído pelo alarme de um carro.
10. **Casa:** a mãe desmaiada na cozinha, levada ao sofá da sala.
11. **A noite:** jantar no chão com Zack e Emy, conversas, vigília e amanhecer.
12. **Segundo dia (investigação):** a mãe tem febre → água na geladeira → cuidar dela → rádio na TV → a vizinha da casa azul conta do homem a oeste (`momFever`, `hasWater`, `momTended`, `heardRadio`, `heardOfElder`). Na rua, uma sombra passa e o herói não consegue fazer nada (`FIRST_TRY`). Só então abre a saída para os Campos.
12b. **O velho e o primeiro treino:** ele dá o nome ao núcleo e ao Ícor, ensina a soltar (canalização) e solta a Sombra Amarrada (`treino-onda`, `elderStep` → `firstTraining`). **Só depois disso há combate e poder.**
13. **Campos:** mapa aberto, poucas sombras escondidas, três **Ecos da Fenda** e a casa do velho.
14. **Refino do Quebrado (grátis):** pede só os 3 Ecos. O Corrompido tem **três lições** do velho
    (**escolher a afinidade**, **forjar a espada** dela numa cutscene, controlar numa sombra amarrada) e o ritual que fecha a classe. Os Campos não têm sombras até a farm abrir.
15. **A volta (capítulo 2):** o velho manda o herói para casa (passaram 3 dias). Reencontro com Zack e Emy na sala, casa do Zack (Davi e o
    homem do telhado), casa da Emy (caderno da Vó Nina), **Praça do Relógio** (Seu Tomás), torre do relógio (o pêndulo preso; cada afinidade
    o solta de um jeito), visão do sino e o homem sem rosto no telhado da escola (gancho, sem nome). A praça acorda (Dra. Helena, Orlando, Bia)
    e o capítulo fecha abrindo a **farm** (`farmOpen`): as sombras voltam aos Campos e o refino do Neutro em diante cobra energia e itens.
16. **A escola e o telhado (capítulo 3):** com a farm aberta, a praça chama o herói: o sino da escola bateu sozinho (`schoolOpen`). A porta da escola na rua
    leva ao **telhado** (`schoolroof`, `chapterMaps.js`): Zack e Emy esperam, o sino rachado tem um fio vermelho, e um **Cristal Ciano** repousa sobre uma marca
    de sino queimada. Pegar o cristal (`roofDone`) faz o sino bater sozinho e a horda seguir para a praça: **defesa da praça** (duas lutas, `defendSquare`),
    fim do capítulo 3 (`plazaDefended`). O velho reage ao cristal (`elder-crystal`). O cristal fica sobre a marca do sino (sem colisão): `targetOf` dá prioridade ao que tem colisão, senão a marca roubaria o `E`. O homem sem rosto continua só gancho (a silhueta, o dedo nos lábios).
    Ninguém sabe quem deixou o cristal: o autor decide.

16. **Os dias contados (capítulo 4):** com a praça defendida (`plazaDefended`), a praça pede comida, remédio e sobreviventes (`ch4Open`). A saída **leste da praça**
    leva à **Avenida do Leste** (`avenue`, `data/cityMaps.js`): **Mercado** (comida, 5 buscas no total com o carrinho da Avenida), **Posto de Saúde** (remédio, 3 de 4 buscas; abre com `ch4Food`)
    e a trilha da **Floresta** (`forest`, `data/forest.js`, 64x48 por semente; abre com `ch4Med`) com três sobreviventes: Marta, Caio (filho dela) e o Seu Álvaro, no acampamento.
    Cada entrega dispara ao entrar na praça (`ch4-food`, `ch4-med`, `ch4-rescue`) com cartão "Dia 5/6/7". Depois chega **Nobilis**, o vilão principal (pálido, casaco vinho e ouro,
    educado e ameaçador): dá **três luas** e exige o portador do núcleo diante do relógio (`ch4Done`, "Fim do Capítulo 4: O Convidado"). Textos em `data/chapter4.js`, cena em `scenes/chapter4Script.js`.
    **Decisões** (`ChoiceScene`, `chapter4Script.choose`, guardadas em `story.choices`): a insulina (dar um frasco à Lia, escondida no Posto, ou levar os quatro), o cartão preto de Nobilis (mostrar à Dra. Helena ou guardar)
    e o Bolinha (prometer ao Caio ou dizer a verdade). Mudam falas na entrega, na chegada de Nobilis e na praça, onde Marta, Caio, Álvaro e Lia passam a morar depois do resgate.
    **Situações em vez de só buscar:** a caixa do Mercado esconde uma sombra (`crateAmbush`), Marta e Caio são resgatados derrotando a sombra que os cerca (`guardFight`), Zack e Emy seguem o herói nos lugares de procura e comentam cada um.
    **Nobilis quer o herói forte:** o núcleo é a "chave" da porta do Salão do Sino, e as sombras da mata são "um presente" para o herói crescer. Fala com a mãe (ela acorda por um instante, `mom-wake`, e tem um fio vermelho igual ao da Vó Nina).
    **Noites** (`logic/moons.js`): depois de Nobilis, seis sombras derrubadas = uma noite; em três ele volta (`nobilis-back`), não luta, aponta o Salão do Sino e fecha a "Parte 1: Antes do Sino" (`nobilisBack`).
    Nobilis ainda não luta; o Salão do Sino, o que ele é e o que a fenda faz com quem dorme são do autor.

17. **O Salão do Sino e os finais (Parte 2):** Nobilis é um **vilão de máscara**: porcelana branca com sorriso pintado e filete de ouro; o **nome verdadeiro dele fica oculto** (o sino engole a palavra) e só o herói vê o rosto,
    sem que o jogo o descreva. Depois que ele volta (`nobilisBack`), o **arco de pedra** sob a fenda, no extremo oeste dos Campos (`bell-arch`, `wilds.js`), leva ao **Salão do Sino** (`bellhall`, `cityMaps.js`). Exige núcleo
    **Energizado** (`BELL_STAGE`). Falar com Nobilis abre o duelo em duas fases (`nobilis-1`, `nobilis-2`, máscara rachada, `scenes/finalScript.js`), a decisão final e três finais (`data/finale.js`):
    **Selar** (o herói gasta o Ícor, núcleo volta a Quebrado, a mãe acorda), **Abrir** (final ruim: a fenda se escancara) e **Laços** (final verdadeiro, só com 2 ou mais decisões de confiança do capítulo 4:
    mostrar o cartão, dar a insulina à Lia, prometer o Bolinha). Depois do FIM o jogo volta à sala de casa (`ending`, evento `ending-mom`) e segue livre. Zack e Emy entram no Salão.

## História nova (`story.md` do autor)

- **Cenas em dados** (`data/story/*`, `logic/beats.js`, `scenes/beatScript.js`, `tests/story.test.js`): cada cena tem lugar, condição (`when`), objetivo (`goal`) e passos (`say`, `show`, `ask`, `fight`, `run`, `when`). Dispara ao entrar, ao andar ou ao falar (`talk`), uma vez (`seen: beat:<id>`).
- **Ato 4 (Vigias)** vem depois de `nobilisBack` e antes do 1º sino (mapa `quarter`). **Atos 7 e 8** vêm depois do despertar (mapa `vila`); o arco do Salão pede `beat:clara`.
- **Lembranças** (`logic/memories.js`): uma por classe, mais as entregues no cativeiro. O diário (`N`) mostra o caderno, as coisas caídas ("Pessoas" depois da confissão) e o que foi esquecido; `C` liga o acalmar (metade do Ícor, `spared`).
- **Finais** (`logic/endings.js`): chamada de nomes antes da escolha; `manha`, `selar`, `abrir`, `lacos`, `vigia`, e os forçados `velho` e `cozinha`.
- Quadros das cenas novas em `graphics/storyArt.js`. Atalhos: `vigias`, `marta`, `vazio`, `vila`.

- **Ninguém fala de longe:** quem tem fala numa cena vem a pé até o herói e vai embora no fim (`scenes/storyActors.js`, `logic/stage.js`, `tests/stage.test.js`). Personagem novo com fala precisa de entrada em `CHARACTERS`, `BUSTS` e `BUST_OF`.
- Quadros do Ato 4 ficam em `graphics/vigiaArt.js` (peças esculpidas; o sininho cai, quica e rola em curva: `bellAt`).

## Mundo grande (branch `mundo-grande`, aguarda teste)

- **Ícor sem farm** (`logic/icor.js`): `TIER` por mapa (cidade 1 a Catedral 3) multiplica o que cada sombra rende; missões, chefes (`BOSS_ICOR`) e Ecos Perdidos pagam Ícor sem o desconto da eficiência (`grant`). Refino pela classe atual: Corrompido 2000, Neutro 5000; Puro trancado.
- **Masmorras** (`logic/dungeon.js` gera por semente, sempre conexo; `data/dungeons.js` monta): cada sino tem três alas (`hospital`, `hospital-2`, `hospital-3`): três fios vermelhos (memórias), o guardião da Ala 2 tranca a descida, o selo da Ala 3 só abre com as três memórias e o chefe fala antes. Passagens: objeto `passage` ligado por `linkPassages` em `data/maps.js`; porta com `need(story)`/`hint` também vale.
- **Ambientação das áreas fundas** (`graphics/regionDetail.js`: versões do chão, coisas caídas, enfeites de parede, peças grandes e o que boia; `graphics/regionLayers.js` monta o mapa; `MapScene.drawRegion` assa tudo numa textura só; `tests/regionDetail.test.js`). Tema novo precisa de entrada em `DETAIL` e `WASH`.
- **Sair de uma área funda:** `Esc` → "Voltar aos Campos" ou "Voltar à praça" (`logic/dungeonExit.js`), de qualquer andar.
- **Ordem dos sinos** (`bellGate` em `logic/saga.js`): o 2º pede o mapa do Seu Tomás (`tomas-map`, Bairro Norte); represa e bairro pedem Energizado (a Essência Branca chega com o 2º sino); o 4º pede o badalo (`guardiao-ruins-down`).
- **Zonas da fenda** pela rachadura a sudoeste dos Campos (`RIFT_GATE`): Bosque de Vidro (`plazaDefended`), Ruínas Suspensas (`nobilisBack`), Mar de Cinzas (2 sinos), Catedral dos Ecos (`awakened`, Coração Supremo). Arte em `graphics/riftArt.js` e temas em `regionArt.js`.
- **Bairro Norte** (`data/north.js`) pela trilha no alto da Avenida.
- Quem é levado do Norte ou das alas usa o id `carry-*` (o capítulo 4 conta só `rescue-*`, os da Floresta). Guardiões têm `retry`: perder mostra "Levante.", como num chefe.
- **Mural e Diário**: `data/missions.js` + `logic/missions.js` (18 missões, 11 moradores); mural na praça (`missionBoard`), diário na tecla `Q` ou no menu (`JournalScene`). Atalhos: `alas`, `sino`, `norte`, `mural`, `bosque`, `ruinas`, `cinzas`, `catedral`.

## Saga dos sinos (depois de `nobilisBack`)

`logic/saga.js`, `data/saga.js`, `scenes/sagaScript.js`. A Pedra da praça ganha "Ir atrás dos sinos": quatro regiões (`hospital`, `metro`, `dam`, `drowned`; uma planta por região em `data/regionMaps.js`, chão, parede e água em `graphics/regionArt.js`, `tests/regions.test.js`). O herói vai **sozinho** (Zack e Emy esperam na praça e falam na volta, `back`). Cada uma tem memórias, patrulhas e um chefe
(Enfermeira, Condutor, Afogada, Sineiro). Com os quatro sinos (`story.bells`), a praça dispara a **traição de Zack** (luta), o **cativeiro** (cutscene) e o **despertar** (núcleo Puro, `awakened`, Dona Cida e Jonas morrem).
Antes da luta, `CORRUPTION` mostra Nobilis corrompendo o Zack até ele virar o chefe; depois dela, `BETRAYAL_END` e `CAPTIVITY`. As três são quadros animados
(`StoryScene` + `graphics/dramaArt.js`, pintura 320x240 por código; o bicho usa as mesmas peças de `bossArt.js`; `tests/drama.test.js` cobra pintura e legenda de até 120 letras).
Só então o arco abre o Salão: Nobilis (duas formas), o **Reflexo** e a decisão final (os três finais de antes).

## Arena: chefes em tempo real (estilo Terraria)

Chefes não usam turnos. `logic/arena.js` (puro, passo fixo, testado em `tests/arena.test.js`) + `data/bosses.js` + `scenes/ArenaScene.js` + `scenes/heroRig.js` (herói): pulo duplo, esquiva com invulnerabilidade, golpe em três direções (para baixo quica),
plataformas, aviso antes de cada ataque e segunda fase. Perder mostra "Levante." e repete a luta. Controles: A/D ou setas, W/Espaço pula, J/E/clique golpeia, K/Shift esquiva, 1-7 técnicas; no toque há botões extras. `Esc` (ou o botão Menu) pausa a luta e abre o menu só com Continuar, Som e Voltar ao título (`logic/pauseMenu.js`).

### Chefes: pixel art esculpida

Direção do autor: chefes **enormes, muito detalhados e bem diferentes** (criaturas corrompidas, híbridos com bicho, cavaleiro colossal). **Quanto mais concentração de Ícor, mais corrompido e maior.**

- `graphics/sculpt.js` (puro): cada forma ganha volume, luz do alto à esquerda, textura de material (`MATERIALS`), contorno e sombra sobre o que está atrás. `surface(w, h, k)` amplia o desenho.
- `graphics/bossArt.js` (puro): os oito, em partes (`at`, `pivot`, `z`, `motion`, `role`: weapon/head/jaw, `glows`, `phase2`). Enfermeira-aranha, urso maquinista, moça-peixe abissal, Zack meio lobo, cavaleiro do sino, Nobilis meio corvo, o que há sob a máscara, o Reflexo.
- `scenes/bossRig.js`: pinta as texturas uma vez e anima as partes (respira, prepara o golpe, desaba ao morrer). `HEARTS` põe o coração pintado em cima do alvo.
- `data/bosses.js`: `power` 1 a 5 (tamanho e raio do alvo `r`), `home` e `low` (altura do núcleo).
- `graphics/arenaBackdrop.js`: um cenário por lugar de luta (`SCENES`: fundo, chão e plataforma próprios; floresta na Sentinela, praça no Zack, Salão no Nobilis...). Lugar novo de luta ganha cena nova, apontada pelo `theme` em `foes.js` ou `bosses.js` (`tests/arenaBackdrop.test.js`); chão sempre desenhado por cima do chefe.

### Golpes dos chefes

Cada chefe tem golpes próprios, tirados do desenho dele (`data/bossMoves.js`: `tell`, `dur`, `move` e `cast`, que solta `shot`, `zone`, `ring` ou `pull`); nenhum golpe se repete entre chefes (`tests/bossMoves.test.js`). A figura de cada um está em `graphics/attackArt.js` e o desenho na tela em `scenes/attackFx.js` (avisos em riscos finos, sem retângulo aceso). As sombras que vêm à arena usam `aimed`, `ring`, `rain`, `charge`, `slam` e `sweep`, em Ícor escuro. Golpe novo: entrada em `MOVES`, `look` em `ATTACK_ART` e o id em `phases`.

Os chefes são pintados no dobro da resolução (`RES` em `bossArt.js`); `graphics/bossHorror.js` é a segunda camada (olhos, bocas, suturas, veias, rostos presos), nas mesmas medidas de cada parte. Chefe entra saindo do escuro e ruge (não repete no "Levante."); o boneco escorre Ícor, pisca e pulsa (`scenes/bossRig.js`).

### Herói, espada e barra de luta

O herói da arena é um boneco de partes: `logic/heroPose.js` (poses puras: corrida, pulo, golpe em três tempos, conjuração, dano; `tests/heroPose.test.js`), `graphics/heroArt.js` (partes e a **espada da afinidade**, a da lição da forja; sem afinidade, lâmina de Ícor escuro) e `scenes/heroRig.js` (liga os ossos, jaqueta solta, rastro da lâmina). Nas lutas do mapa a mesma espada corta em arco (`skirmishScript.drawBlade`). A espada continua sem mudar a regra do combate.
`ArenaScene` interpola entre os passos fixos da lógica e segura o tempo por um instante quando um golpe acerta. A vida do chefe fica fixa no alto.
`scenes/hotbar.js` é a barra da arena e do mapa: medalhão da espada, vida, foco em gemas e casas com ícone. Cada técnica tem um ícone em `graphics/skillIcons.js` (técnica nova precisa de um; `tests/skillIcons.test.js` cobra).
`graphics/bossJoins.js` prende as peças dos chefes (pescoços, mangas, tendões) e diz quem acompanha quem (`FOLLOW`); peça nova que possa boiar precisa de junção.

## Técnicas

`data/skills.js`: seis por afinidade mais uma suprema (42). Liberam uma ou duas a cada núcleo (2 no Corrompido, 2 no Neutro, 1 no Energizado, 1 no Puro; a suprema no Supremo). Teclas 1-6 e R ou 7. A primeira de cada afinidade é uma barragem (`lance`, `BARRAGE`: 4 lanças, uma a cada 0,12 s, cada uma com dano próprio; `HOMING`: sombras, chamas e gelo perseguem, as outras vão retas). Tipos: `lance`, `nova`, `beam`, `rain`, `dash`, `ward`, `field` e `ult` (os dois últimos ferem em pulsos, `PULSES`; pulso não conta golpe para o limbo).

**Desenho das técnicas:** nada é redesenhado por quadro (o `Graphics` travava). `graphics/spellSprites.js` pinta uma vez as peças de cada afinidade (motor de `sculpt.js`), `logic/spellShow.js` é a coreografia pura de cada técnica (`tests/spells.test.js`) e `scenes/spellFx.js` move um estoque de imagens. Técnica nova: entrada em `skills.js` e receita em `RECIPES`.

## Tom: fim do mundo

O mundo é pós-apocalíptico: as sombras dominam a cidade e a praça é o último abrigo. Nada de passeio. Regras que valem para texto e mapas:
- **Rua e Avenida têm patrulhas** (`patrol` + `needs` em `maps.js`/`cityMaps.js`, filtradas por `withPatrols` em `logic/world.js`). Notam o herói a 4 tiles (todas as sombras; aparecem a 6). Caem por visita (`defeated` zera ao sair da praça) e voltam. Perder uma luta na cidade leva à praça.
- **Saque tem dono:** comida e remédio melhores ficam atrás de uma sombra (`AMBUSH` em `data/chapter4.js`, `chapter4Script.lootAmbush`): a luta vem antes do achado.
- **Ninguém fala de longe:** a conversa de grupo (`chat` com `gather`) faz os NPCs andarem até os quatro lados do herói e voltarem (`escapeScript.gatherNpcs`). O pedido e as entregas do capítulo 4 são conversa direta com a Dra. Helena (`helenaStep`, interação `helenaTalk`), e Nobilis só fala quando o herói fala com ele (`nobilisSquare`); a mãe acorda ao falar com ela no sofá (`sofaMom`). No final bom ela fica de pé na sala (`momEnding`).
- **Cenário:** barricadas, entulho e tambores de fogo (`ruinTextures` em `cityTextures.js`) na rua, na avenida e nos portões da praça.
- Falas: sem piada, sem exclamação à toa. Escassez, medo e perda aparecem nas conversas.

## Sobrevivência (entrega 1 da história de 30h)

A partir de `ch4Open`: `logic/survival.js` (dias, mochila de 6, comida, remédio, sucata, barricada, febre, fome, ataque a cada 3 noites; quem morre some do mapa), `data/shelter.js` (6 pontos de saque na Avenida, que voltam a cada noite; a Pedra na praça) e `scenes/shelterScript.js` (ver contas, reforçar, dormir). Entrar na praça guarda a mochila; perder uma luta a esvazia. Mortais: Dona Cida, Jonas, Rute e, depois do resgate, Marta, Caio, Álvaro e Lia. Quem é necessário à história não morre.

## Praça e a Pedra

A praça (`data/chapterMaps.js`) tem eixo torre → pedra (lajes `m`, anel `o`), fonte e acampamento a oeste, feira a sudeste, padaria a nordeste. O antigo quadro do abrigo virou **a Pedra** (`bell-stone`, interação `bellStone`, `data/stone.js`, `logic/stone.js`, `graphics/stoneArt.js`, `scenes/stoneFx.js`, `tests/stone.test.js`): sai do chão em cinco estágios (rachadura, ponta na torre libertada, capítulo 4, Nobilis, inteira em `nobilisBack`). Pulsa e reage ao Ícor do herói perto dela. Só o herói a usa; os acordados têm Ícor mas não conseguem. Inteira, todos se juntam em volta (`stone-risen`). Gancho do autor: o "???" sairá de casa bem mais adiante para explicá-la (não escrever antes).

### O abrigo que cresce

A praça tem 44x34. Cada objeto pode ter `level` e só aparece a partir dele (`logic/shelterGrowth.js`: 1 torre libertada, 2 capítulo 4, 3 sobreviventes resgatados, 4 Nobilis de volta). A horta (12 canteiros) anda um estágio por dia. Ao sul ficam horta, poço, cozinha e barracos; a leste, feira, enfermaria e oficina. O Davi vai morar na praça em `ch4Open`.
Os moradores têm rotina (`data/shelterLife.js`, `scenes/residentsFx.js`, caminho em `logic/routine.js`): andam, regam, plantam, martelam, varrem, cozinham, brincam e conversam em balões; param quando o herói encosta. **Personagem novo que for para o abrigo precisa de entrada em `SQUARE_NPCS`/`aftermath.js`, `ROUTINES` e `CHATS`** (`tests/shelterLife.test.js` cobra que todo lugar seja alcançável).

## Clima visual

`data/mood.js` (por mapa: escuro, névoa, partículas, luzes), `graphics/moodArt.js` e `scenes/moodFx.js`: escuro em volta do herói, halos nas fontes de luz, névoa, cinzas e silhuetas em primeiro plano. Só mistura normal. Antes da fenda o mundo continua claro. Painéis (`uiKit.panel`) têm arabescos; a tela de título vem de `graphics/titleArt.js`.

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
| 8 | Refino grátis, afinidades e poderes, lições do velho, capítulo 2 (volta, praça, torre), detalhe e vida nos personagens | implementada, aguarda teste |
| 9 | Polimento de ritmo e história do poder, controles de toque, capítulo 3 (escola, telhado, Cristal Ciano, defesa da praça) | implementada, aguarda teste |
| 10 | Capítulo 4: Avenida do Leste, Mercado, Posto de Saúde, Floresta e acampamento, comida/remédio/sobreviventes, chegada de Nobilis | implementada, aguarda teste |
| 11 | Parte 2: Salão do Sino, Nobilis de máscara em duas fases, três finais e epílogos | implementada, aguarda teste |
| extra | Som procedural, fiapos de Ícor em quem está desmaiado, publicação no GitHub Pages | feito, aguarda teste |

Atalhos de teste (só com `npm run dev`): `?cena=manha` (a investigação do segundo dia), `rua`, `escola`, `sala`, `janela`, `fenda`, `fuga`, `despertar`,
`volta`, `guardiao`, `casa`, `noite`, `campos`, `velho` (já com os 3 Ecos), `espelho`; etapa 8: `treino`, `afinidade`, `ritual2`, `retorno`,
`reencontro`, `casazack`, `casaemy`, `praca`, `torre`, `farm`; etapa 9: `chamado`, `telhado`, `defesa`; etapa 10: `avenida`, `mercado`, `posto`, `floresta`, `acampamento`, `nobilis`, `lia`, `mae`, `nobilisvolta`; etapa 11: `arco` (entrada do Salão), `salao` (dentro, com núcleo Puro); saga: `sinos`, `pedra` (a Pedra terminando de sair), `hospital`, `traicao`, `desperto`.
Acrescente `&nucleo=quebrado|corrompido|neutro|energizado|puro|supremo` para trocar a classe do núcleo
(ex.: `?cena=espelho&nucleo=puro`).

## Stack

- Vite 8 + Phaser 3.90 + JavaScript puro (ES Modules). Sem TypeScript por enquanto. Fonte VT323 (`@fontsource/vt323`). Só duas dependências de execução.
- Testes com Vitest 5 (`npm test`: 62 arquivos, 622 testes). Rodar o jogo: `npm run dev`. Build: `npm run build`.
- Tela de 640x480 (`Phaser.Scale.FIT`, centralizada), `pixelArt` e `roundPixels` ligados. `src/main.js` troca `add.text` por uma versão que desenha o texto
  em resolução 2x com filtro suave, para não borrar na ampliação. A ordem das cenas em `main.js` importa: o minigame cobre o mapa e a `UIScene` desenha por cima de tudo.
- `window.game` e `window.audio` só existem com `npm run dev`.

## Controles

- Teclas e botões são escolhidos pelo jogador (pausa → Controles; `logic/controls.js`, `controls.js`, guardado em `after-the-bell:controls`). As cenas escutam sempre as teclas padrão: a tecla escolhida é traduzida antes do Phaser. No toque há botão próprio de Golpe, editor de posição, tamanho e opacidade, e os avisos ("aperte E") viram o nome do botão ou da tecla (`adaptHint`). O golpe procura o chefe ou a sombra mais próxima.
- Teclado: setas ou WASD andam; `E` ou Espaço interagem e avançam texto; `Esc` abre o menu de pausa; `I` abre o inventário; `U` (ou toque no objetivo) mostra o passo a passo da missão (`logic/missionDetails.js`; objetivo novo precisa de entrada ali); `M` liga e desliga o som.
- Toque (`src/touch.js`): botões na tela (direcional, ação, menu, bolsa) que **mandam as mesmas teclas** do teclado, então nenhuma cena sabe se é toque ou teclado.
  Só aparecem em tela de toque (`pointer: coarse`). Em retrato mostra um aviso para girar o aparelho; no primeiro toque pede tela cheia e trava na horizontal onde o navegador deixar.
  Com "reduzir movimento" o aviso fica parado.

## Publicação (GitHub Pages)

`.github/workflows/pages.yml`: a cada push em `main` roda `npm ci`, `npm test`, `npm run build` e publica `dist/`. Teste vermelho barra a publicação.
`vite.config.js` usa `base: './'`, então o jogo roda em subpasta do Pages e dentro de um `.exe`.

## Distribuição (.exe, no futuro)

Plano: **Electron** + `electron-builder`, gerando instalador e versão portátil para Windows. O jogo roda como está dentro do Chromium
do Electron. Antes de empacotar: `base: './'` no `vite.config`, um `main` do Electron que abre `dist/index.html`, ícone e nome
"After the Bell". O salvamento já existe e usa `localStorage`, que no Electron persiste em `userData`; para usar arquivos, troque o `storage` em `src/scenes/saveStore.js`.
Exe sem assinatura dispara o aviso do SmartScreen; assinar custa um certificado. Tauri é uma alternativa menor, mas pede Rust.

## Salvamento

`src/logic/saveGame.js` (sem Phaser): `snapshot`, `restore` (valida e preenche campos novos, então saves antigos valem), `describeSave`, `createSaveStore`, `createSaveSlots`
(nunca lança; sem armazenamento devolve `false`). Três espaços (`SLOT_COUNT`) no `localStorage`: o primeiro usa a chave `after-the-bell:save`, os outros `:2` e `:3`; `src/scenes/saveStore.js` grava sempre no espaço escolhido no título.
Salva sozinho **por arco** (`src/logic/arcs.js`: `ARCS`, `arcOf`, `shouldAutosave`): só quando um arco novo começa (fenda, despertar, volta, noite, Campos,
Corrompido, retorno, praça, farm e as classes seguintes), nunca dentro do arco, nunca durante conversa, cena ou passo. `registry.savedArc` guarda o último arco salvo.
**Salvamento manual:** `Esc` abre o menu de pausa (`PauseScene`: Continuar, Salvar jogo, Som, Voltar ao título); `MapScene.saveNow`. Não abre em conversa ou cena.
O aviso é o **sino rachado** (`UIScene.saved`), que só toca no salvamento automático de arco novo; com "reduzir movimento" fica parado.
`TitleScene` (Continuar o save mais recente, Novo jogo em um espaço, Carregar jogo com Apagar; sobrescrever e apagar pedem confirmação; regras em `logic/titleMenu.js`, `tests/title.test.js`). Save ilegível aparece como vazio.
O palco do título é `scenes/titleStage.js` (breu, chuva em três camadas, rajadas de vento) + `graphics/heroTitleArt.js` (close do herói desperto com tapa-olho: depois do cabelo branco um olho fica todo roxo e ele passa a cobri-lo), `titleArt.js` e `bellArt.js` (o sino, logo e ícone `sym-sino` 24x24); raios em `logic/storm.js`, sem clarão de tela cheia. Com "reduzir movimento" saem os raios e os balanços; chuva, vento e cabelo continuam (pedido do autor).
Atalhos `?cena=` não gravam save. Mudou o formato do save? Suba `SAVE_VERSION`.
Não guarda: progresso no meio de batalha, canalização ou cutscene (volta ao último ponto salvo).

## Regras

1. Separe a lógica do jogo (mapa, estado narrativo, interação, diálogo, batalha) da renderização do Phaser.
2. Uma etapa por vez; fora das etapas, uma mecânica por vez.
3. Antes de criar arquivos, mostre o plano curto do que vai fazer.
4. Não invente vilões nem o destino da história: o autor cria cada vilão e cada missão grande. Deixe o gancho.

## Direção visual

- **Mapas em resolução cheia** (puro, motor de `sculpt.js`): `graphics/indoorArt.js` (pisos, paredes, móveis, escola, torre, `fallenArt`) e `graphics/outdoorArt.js` (chão, casas, escola, árvores, praça, Avenida); cada chave é `[largura, altura, pintura]` em pixels de tela. `graphics/artKit.js` tem `mat(cor, textura)`, `block`, `glass`, `door`. `graphics/worldTextures.js` pinta tudo uma vez; `graphics/upload.js` vira textura. Objeto novo de mapa precisa de entrada ali (o teste cobra).

- Pixel art rica gerada por código em `src/graphics/` (`TextureGenerator.js` e módulos por tema). Sem imagens externas.
- **Personagens** (`graphics/charArt.js`, puro e testado em `tests/charArt.test.js`): sprite 32x48 e busto 128x160 montados em camadas com contorno e três tons; o espelho usa o mesmo busto. O herói desperto (Puro) tem cabelo branco liso até o queixo, olho vermelho, tapa-olho e casaco negro.
- **Arco aprovado** (ainda por implementar): `docs/superpowers/specs/2026-12-12-historia-30h-design.md` (~30h, queda traumática do herói, Zack trai, mortes no Refúgio, fome e remédio por noite). Ele substitui a regra 4 abaixo para esta história.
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

## Som

Tudo sintetizado por código (Web Audio), sem arquivos de áudio. `src/audio/recipes.js` guarda as receitas (camadas de tom e ruído, só dados) e as escolhas
que dependem do jogo (`stepFor` por piso, `voiceFor` por quem fala, `interactSound`, `ambienceFor`); `AudioEngine.js` toca; `index.js` exporta o `audio` único.
Nas cenas: `audio.play('nome')`. O teste `tests/audio.test.js` confere que todo nome usado nas cenas tem receita.
Cobre passos (madeira, ladrilho, pedra, grama), voz de cada personagem no texto, portas, objetos, menus, autosave (sino), batalha (onda, golpes, defesa, vitória, derrota),
canalização, o sinal da escola, a fenda (estalos, ronco, abertura, cacos), o despertar do núcleo, o refino e o fundo (vento, ar pesado da fenda, grilos à noite).
O navegador só libera som depois de um gesto: `audio.unlock()` roda a cada tecla ou clique. `M` liga e desliga (guardado em `after-the-bell:audio`).
Para um som novo: acrescente a receita em `SOUNDS`, chame `audio.play`. Sons curtos e graves, nada estridente.

## Símbolos da história

`src/graphics/symbolArt.js`, 16x16: `sym-sino` (o sinal da escola rachado pela fenda; marca do jogo e do salvamento), `sym-fenda`, `sym-icor` (gota de Ícor,
no inventário), `sym-eco` e `sym-selo`. Aparecem na tela de título, na canalização (três símbolos, Ícor → fenda → selo, que se acendem a cada acerto) e servem de marca para novas telas. Novo símbolo: use `shape()` do mesmo arquivo.

## Fiapos de Ícor

`aftermathFx.sleepWisps` (chamado pelo `MapScene` quando `story.riftOpened`): fiapos roxos escuros saem da cabeça de quem está desmaiado
(colegas caídos, mãe no sofá, cama da Nina). `headOf(objeto, tile)` acha a cabeça e devolve `null` para o que não é alguém deitado (`tests/wisps.test.js`).
Vale a regra visual: poucas partículas, nada que ofusque.

## Mapas e portas

- **Rua da Praça:** a estrada que desce da rua (tile `r`, asfalto que se anda, entre sebes que impedem contornar o asfalto) continua dentro da praça como asfalto com calçadas, faz a curva para o leste e segue pela Avenida (`tests/worldArt.test.js` confere que não há interrupção). Faixas de pedestres: `z` em rua deitada, `y` em rua em pé. `MapScene.drawStreet` desenha meio-fio e tracejado. As quatro portas da rua e as quatro da praça são simétricas (`GATE` em `chapterMaps.js`; `tests/maps.test.js` confere).
- **Saída oeste da rua:** a calçada acaba numa trilha de terra (`d`, com borda escura) e uma placa dos Campos; a mesma trilha entra no mapa dos Campos pelo leste. Ligações entre ambientes devem sempre ter caminho visível nos dois lados.
- **Escadas** (`logic/stairs.js`): portas que entram na torre do relógio ou no telhado sobem, as que saem descem. `MapScene.climb` toca 7 passos, avisa na tela e escurece em 1,5 s.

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
`homeward` (o velho mandou voltar), `reunited`, `zackVisited`, `emyVisited`, `plazaOpen`, `towerDone`, `farmOpen`, `schoolOpen`, `roofDone`, `plazaDefended`,
`ch4Open`, `ch4Food`, `ch4Med`, `ch4Rescued`, `ch4Done`, `momWoke`, `nobilisBack`, `moonBase`, `choices`, `ending` (capítulo 4 e finais; comida, remédio e resgates contam pelos ids `food-*`, `med-*`, `rescue-*` em `seen`), `kills` (sombras derrubadas por tipo desde que a farm abriu), `strikes` (golpes dados em todas as lutas), `defeated` (sombras derrubadas na visita atual aos Campos) e `seen` (acontecimentos já disparados, inclusive `eco-1..3`).
`passThrough` muda a história ao cruzar uma porta (sair da escola marca `escapedSchool`; ir da rua aos Campos zera `defeated`).
O objetivo atual (`objectiveFor`) depende do estado, do mapa e do núcleo.

## Sistema de Núcleo e Ícor

`src/systems/CoreSystem.js`, sem Phaser.

- **O núcleo não fica na tela.** Não há HUD. Ele mora no **inventário** (`InventoryScene`, tecla `I` ou item do menu `Esc`; `logic/inventory.js`),
  que só mostra algo **depois de conversar com o "???"** (`story.metElder`), quem explica o Ícor e o núcleo. Antes disso, só uma dica.
- **As sombras do tutorial (a da escola e o guardião) não dão energia** (`energy: 0` em `data/aftermath.js`): só despertam o núcleo e caem.

- O núcleo nasce **Quebrado** (primeiro monstro da escola) e só sobe de classe pelo **refino**, feito com o velho.
- **Só o primeiro refino é grátis** (`REFINEMENTS[...].free`). Fechadas as três lições, o velho manda o herói para casa ainda Corrompido (`sendHome`); o Neutro vem depois da farm (2000 de Ícor e a caçada `cacada-primeira`). Refinos: 2000 (Neutro) e 5000 (Energizado); o ritual consome todo o Ícor (só o grátis preserva). O Puro só vem no cativeiro e o **Supremo está trancado** (`locked` em `REFINEMENTS.puro`) até o fim do jogo, que o autor ainda vai escrever. Nobilis não é o vilão final. Chefes, missões e Ecos Perdidos pagam pouco de propósito (`tests/ritmo.test.js`).
- **Afinidade:** escolhida uma vez, na lição 1 do Corrompido (`AffinityScene`): `sombras`, `luz`, `chamas`, `gelo`, `relampago`, `vento`.
  Cada uma dá um **poder** na batalha (`data/powers.js`, ação "Poder"; gasta foco, Defender devolve). `CONTROL` por classe
  (`controlOf`) dosa o dano e a duração dos efeitos; `maxFocusOf` sobe com a classe.
- O núcleo aproveita só uma fração de cada sombra (`EFFICIENCY`: 1, .8, .6, .45, .3, .2): quanto mais refinado, mais difícil.
- `REFINEMENTS` (pela classe atual): Ícor exigido (0, 2000, 5000, sem refino no Energizado; Puro trancado) e, do Neutro em diante, um item de história
  (Cristal Ciano, Essência Branca, Coração Supremo). O **Selo Cinza** (Sombra Ancestral) ficou sem uso por ora.
- O primeiro refino exige as **três missões dos Ecos** (`src/logic/quests.js`), agora sem guardas; o segundo exige as **três lições** (`LESSONS`).
  `logic/elderFlow.js` (`elderStep`) decide o que o velho faz; `wildsScript.elder` executa.
- Ritual (`wildsScript.js`): canalização e depois luta contra a **Sombra Interior**, que cresce com a classe.
- Visual de cada classe em `src/data/coreLook.js`; aparência do herói em `src/logic/appearance.js`.
- Poderes (`data/powers.js`): `sombras` Dreno Sombrio (drena), `luz` Lâmina de Luz (cura), `chamas` Brasa Viva (queima), `gelo` Geada (trava),
  `relampago` Faísca Seca (paralisa), `vento` Corte de Vento (esquiva). `AFFINITY_INFO` traz o texto da escolha.
- Menu de pausa (`PauseScene`) e inventário (`InventoryScene`) abrem por cima do mapa, que fica parado e volta de onde parou.
- **Mesa do refino** (`RefineScene`, `refinementPlan` em `logic/quests.js`): a escada das seis classes, o núcleo de agora, o próximo e a lista do que falta. O velho a abre depois de falar; o ritual só começa se o jogador confirmar. Na canalização do ritual o núcleo aparece e vira o próximo conforme a esfera fecha. Arte em `graphics/coreArt.js`. O núcleo é animado (laço de `CORE_FRAMES` quadros, `paint(s, quadro)`): toda tela usa `liveCore` (`scenes/coreFx.js`), que pinta cada quadro na primeira vez que aparece e anda devagar com "reduzir movimento".
- **Afinidade:** `AffinityScene` tem seis cartas com símbolo próprio (`graphics/affinityArt.js`), setas ou toque, com as três técnicas de cada uma.

## Cheats (só para testar)

Aba **Cheats (teste)** no menu de pausa (`Esc`): `CheatsScene` + `logic/cheats.js` (sem Phaser, testado em `tests/cheats.test.js`). Dá Ícor (+500, +5000), sobe o núcleo uma classe sem cobrar,
cumpre as missões do refino, pula a história até a farm e o capítulo 3 (com o Cristal Ciano), entrega um de cada item, troca a afinidade, escolhe a velocidade do jogo (1x, 2x, 3x, 5x;
`main.js` ajusta `tweens.timeScale` e `time.timeScale` de todas as cenas), liga vida e foco infinitos e golpe que mata na hora (`applyBattleCheats` na `BattleScene`), arma o limbo e
teleporta para oito lugares. O estado dos toggles fica em `registry.cheats` e **não vai para o save** (o que muda história e núcleo vai). **Antes de publicar para jogadores,
troque `CHEATS_ENABLED` para `false` em `logic/cheats.js`**: a aba some do menu.

## Missões do refino (do Neutro em diante)

O refino é uma **missão secundária constante**: antes de Ícor e item, o velho cobra missões (`src/data/sideQuests.js`, `logic/quests.js`: `questDone`, `questLabel`, `sideQuestsOf`).
- **Caçadas** (`kind: 'hunt'`) contam `story.kills[tipo]`, incrementado em `wildsScript.winAgainst` depois que `farmOpen`. Ex.: 10 Sombras Errantes e 4 Densas no Neutro.
- **Recados** (`kind: 'seen'`) são conversas na praça (`RECADOS` e `recadoTalk` em `data/chapter.js`): Orlando→Helena, Bia→Seu Tomás, Helena→Orlando. Um libera o seguinte.
- `elderStep` devolve `waitQuest` antes de `waitEnergy`; o objetivo mostra "Missão: ..." e o inventário lista cada missão com o progresso.
- Saves antigos começam com `kills: {}` e refazem as caçadas.

## Limbo (15º golpe)

`logic/limbo.js`: `addStrike` conta cada golpe (cada acerto na `ArenaScene`). No 15º, somando todas as lutas, o herói cai de joelhos
(batidas do coração, escuro nas bordas, tremor), a tela escurece e abre a `LimboScene`: caverna de cristais, um cristal enorme e o **reflexo** num espelho embaçado (o busto desperto, nítido só no rosto; arte pura em `graphics/limboArt.js`, `tests/limboArt.test.js`:
cabelo branco, olhos vermelhos, cicatrizes, roupa em farrapos, boca séria) que o manda tomar cuidado. Falas em `LIMBO_LINES` (`dialogues.js`). Uma vez só (`seen: 'limbo'`);
depois a luta continua. `estimateStrikes`: save sem contador vale 15 do Corrompido em diante (vê a cena no próximo golpe), 4 se só passou o tutorial.
O reflexo é o próprio herói; não é um vilão e não revela nada da trama (isso é do autor).

## Batalha e inimigos

Toda luta é em tempo real; não há mais luta por turnos. **Sombras básicas** (Errante, Densa, Espreitadora, Carapaça; `isBasic`) lutam **no próprio mapa** (`logic/skirmish.js`, puro, testado em `tests/skirmish.test.js`; `scenes/skirmishScript.js`): notam o herói, saem do lugar e perseguem contornando obstáculos, avisam antes do bote e desistem a mais de 9 tiles (as de cena da história não desistem, e portas e menu ficam travados). `E`, `J` ou clique golpeia; `1` a `7` (ou `R`, a suprema) soltam técnicas, também fora de luta; o HUD só aparece durante a luta. **Chefes, treino, Sombra Interior, Ancestral e Sentinela** vão para a arena (`ArenaScene`, `logic/arena.js`). `wildsScript.fight(enemy, onDone)` escolhe sozinho e devolve `won`, `lost` ou `fled` (na arena, tecla `F`, só com `canFlee`).
`data/foes.js` transforma cada inimigo de `data/enemies.js` em corpo, vida, golpes e cenário; `graphics/foeArt.js` pinta as sombras em partes (Nobilis usa o corpo de chefe). Sem afinidade não há técnica: só o golpe.
**Carapaça** corta o golpe comum pela metade. Perder contra sombra comum chama a consequência de quem iniciou (perde Ícor, volta); contra chefe, "Levante." e repete. O limbo (15º golpe) acontece dentro da arena.
`logic/battle.js` ainda tem a regra antiga por turnos, usada só por `rewardFor` e por testes: pode ser removida numa limpeza.

**Sombras, desenho e surgimento:** cada espécie tem anatomia própria em `graphics/foeArt.js` (desenhada em coordenadas do bicho: núcleo em 0,0, chão em y=16). O sprite do mapa sai do mesmo corpo (`graphics/foeSprite.js`), então não há segundo desenho para manter. Nenhuma sombra aparece pronta: fica escondida até o herói chegar a 6 tiles e se monta (`logic/summon.js` + `scenes/summonFx.js`: poça, tendões trançados, massa, corpo de baixo para cima), no mapa e na arena. Enquanto se forma (`born`) não anda, não ataca e não apanha. Com "reduzir movimento" o corpo ainda se forma, sem massa voando nem fios tremendo.

## Lugares de afinidade

`data/spellSpots.js` e `logic/spellSpots.js` (testado em `tests/spellSpots.test.js`): cada afinidade tem um lugar nos Campos e outro na Floresta, injetados por `mapFor`. Gelo congela um rio (tile `w` bloqueia, `i` anda) e libera uma caixa; luz desfaz um breu (e alumia o herói por uns segundos); sombras bebem um nódulo de Ícor; chamas queimam espinhos; relâmpago abre um armário; vento leva a cinza. Qualquer técnica perto abre, ou `E` diante do lugar. Nada disso trava a história.

## Campos da Fenda

`src/data/wilds.js`: mapa aberto de 64x44, gerado por semente (sai igual sempre). **Sem sombras até `story.farmOpen`** (`world.js`: `wildsFor`). Do leste (cidade) para o oeste (fenda) cada zona
é mais perigosa. As sombras são poucas, ficam escondidas e só aparecem a 6 tiles; notam o jogador a 4 (`logic/encounter.js`).
As derrubadas voltam quando se sai da cidade para os Campos de novo; a elite não. A casa do velho é o mapa `elderhouse`.

## Capítulo 2 e personagens

- Mapas novos em `src/data/chapterMaps.js` (`zackhouse`, `emyhouse`, `square`, `clocktower`); texto e interações em `src/data/chapter.js`;
  cenas em `src/scenes/chapterScript.js`. Portas da rua só abrem com `reunited` e `plazaOpen`. Eventos aceitam `when(story)`, `set` e `then`.
- Zack e Emy só seguem onde a cena pede (`partyFollows` em `logic/followers.js`): a fuga, as visitas do capítulo 2 (casa, rua, casas deles, praça; esperam fora da torre), os lugares de procura do capítulo 4 e o Salão do Sino.
- **Vida nos personagens** (`scenes/lifeScript.js`): respiração, piscar (frame `-3` de cada textura), NPCs olham para o herói. Detalhes
  (acessórios, sombras, punhos, sola) em `TextureGenerator.character`. Fora de "reduzir movimento".
- Os vilões continuam por criar: o homem sem rosto do telhado é só um gancho, sem nome nem regras.

## Estrutura

- `src/main.js`: cria o jogo, texto nítido, desbloqueio do som, tecla `M`. `src/touch.js`: controles de toque.
- `src/data/`: `maps.js`, `wilds.js`, `chapterMaps.js` (mapas); `dialogues.js`, `chapter.js` (textos e interações); `aftermath.js` (variações pós-fenda);
  `enemies.js`, `powers.js`, `coreLook.js`, `villains.js` (gancho vazio).
- `src/logic/` e `src/systems/` (sem Phaser): `StoryState`, `map`, `player`, `interaction`, `dialogue`, `battle`, `gather`, `tricks`, `crack` (geometria da rachadura),
  `encounter` (raio de percepção das sombras), `followers` (Zack e Emy seguindo), `world` (`mapFor`, `wildsFor`, vilões), `quests`, `elderFlow`, `inventory`,
  `appearance`, `arcs`, `saveGame`; `systems/CoreSystem.js`.
- `src/audio/`: `recipes.js`, `AudioEngine.js`, `index.js` (sem Phaser).
- `src/graphics/`: `TextureGenerator` (personagens e base), `sculpt`, `artKit`, `indoorArt`, `outdoorArt`, `worldTextures`, `upload`, `wildsTextures`, `aftermathTextures`,
  `ambientTextures`, `battleArt`, `bustArt`, `portraitArt`, `cutsceneArt`, `symbolArt`, `pixels` (helpers).
- `src/scenes/`: `Boot`, `Title`, `Map`, `Cutscene`, `Channeling`, `Arena`, `Affinity`, `Refine`, `Portrait`, `UI`, `Pause`, `Inventory`, `Choice`; scripts do mapa
  (`escapeScript`, `homeScript`, `wildsScript`, `chapterScript`, `lifeScript`), `aftermathFx` (véu, tremor, fiapos), `uiKit` (painéis, barras, paleta `PAL`),
  `grid` (`TILE`=32, `STEP_MS`, `feet`), `saveStore` (armazenamento), `devStart` (atalhos `?cena=`).
- `tests/`: um arquivo por assunto (audio, battle, save, arcs, chapter, chapter3, wilds, elder, quests, followers, maps, wisps etc.).
- `docs/superpowers/plans/`: planos das etapas.
- `.github/workflows/pages.yml`: publicação.

## Canalização e cutscenes de Ícor

`ChannelingScene` é uma casca só (abertura, jogo, desfecho) com três minijogos (lógica pura em `logic/gather.js` e `logic/tricks.js`, desenho em `graphics/gameArt.js`, `tests/gather.test.js` e `tests/tricks.test.js`). **Canalizar:** pedaços de Ícor saltam do núcleo; a mão pega (segurar `E`/toque) e joga de volta (soltar); fase 2 há pedaços instáveis que queimam, fase 3 o núcleo só aceita pela abertura que gira; fase vencida não se perde. **Sem magia:** `trick.game` `spray` (extintor: mirar nos olhos, o jato acaba e recarrega) e `sneak` (carro: andar só quando o guardião não olha).
`ForgeScene` é a lição da espada (`licao-espada`): a esfera vira a arma da afinidade e o elemento sobe pela mão. A espada é narrativa: não muda o combate.
Os quadros são pintados em 320x240 por código puro: `graphics/cinemaArt.js` (mãos, rosto, esfera), `elementArt.js` (lâmina e pele por afinidade) e `shots.js` (planos e legendas); `scenes/cinemaStage.js` leva o quadro à tela a 30 fps. Atalho de teste: `?cena=espada`.

## Expressões dos retratos

`logic/faces.js`: marcas como `{triste}` ou `{medo}` dentro do texto da fala trocam o rosto dali em diante, enquanto o texto é digitado; a marca não aparece. Sem marca, o rosto é **neutro** (ninguém sorri sem a fala pedir). Toda fala nova deve ser marcada; `tests/faces.test.js` recusa nome que não existe.
Rostos: `neutro`, `sorriso`, `feliz`, `triste`, `choro`, `preocupado`, `medo`, `susto`, `serio`, `raiva`, `dor` (desenho em `EXPRESSIONS`, `charArt.js`). O retrato pisca e mexe a boca (`UIScene.animateFace`). Limbo e quadros da `StoryScene` não usam marcas.

## Terreno dos Campos

`graphics/wildsArt.js` (trilha, corrupção, casa do velho, pedra, fenda, Eco, Arco do Sino). Os tiles `d` e `c` não têm imagem própria: a grama vai por baixo e `MapScene.drawTerrain` pinta o contorno suave em blocos de 8x8 (`logic/terrain.js`), em todo mapa que usar esses tiles.

## Farm de sombras

`logic/spawns.js` (puro, `tests/spawns.test.js`): sombra comum (patrulhas, Campos, Floresta, alas) nasce num tile sorteado perto da casa dela (`ROAM_RADIUS`), nunca em obstáculo, sob copa/telhado ou perto de porta. Sorteia de novo a cada entrada no mapa (`story.roam`); derrubada, renasce em 30-60 s fora da vista (`wildsScript.startRespawns`, `story.lives`). Quem é `once` (elite, guardião, Sentinela, vilão) não muda nem volta.
