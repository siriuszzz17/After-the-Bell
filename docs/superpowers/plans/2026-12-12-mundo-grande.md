# Mundo grande: missões, masmorras dos sinos, zonas da fenda e o Ícor sem farm

Pedido do autor (2026-12-12): o jogo acaba rápido; os chefes dos sinos vêm um atrás do outro sem preparo; evoluir o núcleo
demora demais (é farm); o mundo é pequeno. Quer mapa grande, mais lugares (alguns vindos com a fenda), missões e objetivos.

Spec: `docs/superpowers/specs/2026-12-12-historia-30h-design.md` (atos, sinos, Refúgio, "nenhuma missão pede só traga N").

## Diagnóstico (números)
- Sombra rende 20 a 40 de Ícor; com a eficiência do núcleo (.6 no Neutro, .45 no Energizado, .3 no Puro) o Energizado pede ~600 sombras.
- A Essência Branca não existe no jogo: o refino para Energizado não tem como acontecer.
- Cada região dos sinos é um mapa só: entrar, andar até o sino, chefe. Quatro chefes em sequência, sem nada entre eles.

## Global Constraints
- Lógica pura separada do Phaser; dados em `src/data`, regras em `src/logic`, testes em `tests/`.
- Texto em pt-BR, tom de fim do mundo, sem exclamação à toa; falas com marca de rosto (`{serio}` etc.).
- Mapas novos usam o motor de regiões (`theme`, `graphics/regionArt.js`): todo tile pintado, todo objeto com arte.
- Porta: `targetMap`, `targetX`, `targetY`, `facingDirection`; destino é tile livre (o teste de mapas cobra).
- Sem imagens externas; sem modos de mistura.

## Tasks

### Task 1: Ícor sem farm (`logic/icor.js`)
- `TIER` por mapa (cidade 1, Campos 1.5, regiões dos sinos 3, zonas da fenda 3 a 5). `killYield(core, roll, mapId)`.
- `REFINEMENTS`: Neutro 2000, Energizado 6000, Puro 15000.
- `grant(core, amount)`: Ícor de missão, chefe e Eco Perdido entra inteiro (não passa pela eficiência).
- `BOSS_ICOR`: cada chefe de sino 1500; guardiões 700; Zack 1200.
- Teste: Ícor garantido (missões + chefes + ecos) antes de cada portão cobre pelo menos 70% do refino.

### Task 2: Gerador de masmorras (`logic/dungeon.js`)
- `carve({ width, height, seed, rooms, water })`: salas e corredores por semente, sempre conexo; devolve `rows`, `rooms` (centros).
- `reachable(rows, from)`: busca em largura; testes de conexidade e determinismo.

### Task 3: Portas condicionais
- Porta aceita `need(story)` e `hint` (linhas); `tryStep` trava e mostra a dica. Teste em `tests/interaction`.

### Task 4: Masmorras dos sinos (três alas por região)
- `hospital`, `hospital-2`, `hospital-3` (idem metrô, represa, bairro). Ala 1: entrada e uma memória; ala 2: memória, sobreviventes e o
  **guardião** (arena) que tranca a passagem; ala 3: memória, selo (abre com as 3 memórias) e o sino com o chefe.
- Ao chegar diante do selo aberto, o chefe fala antes da luta. Chefe dá `BOSS_ICOR`.
- O 2º sino restaurado entrega a **Essência Branca** (o velho a manda pela Emy).
- Represa e Bairro Afogado exigem núcleo Energizado; entre um sino e outro há um **intervalo** na praça (conversa + missão) antes do próximo abrir.

### Task 5: Zonas da fenda e o Bairro Norte
- Bairro Norte (`north`, rua, ~72x48, casas saqueáveis, patrulhas), pela Avenida (abre em `ch4Open`).
- Vindas com a fenda, pelos Campos: **Bosque de Vidro** (`glass`, abre em `plazaDefended`), **Ruínas Suspensas** (`ruins`, `nobilisBack`),
  **Mar de Cinzas** (`ash`, 2 sinos), **Catedral dos Ecos** (`cathedral`, `awakened`: o Coração Supremo, guardado pelo Primeiro Sineiro).
- Cada uma: tema próprio de chão/parede/vazio, sombras mais fortes (TIER), memórias de lore, um guardião, Ecos Perdidos.

### Task 6: Missões e o Diário
- `data/missions.js` + `logic/missions.js` (puro): passos `seen`, `hunt`, `visit`, `have`, `rescue`; aceitar no **Mural da praça**,
  entregar no Mural; recompensa Ícor, sucata, comida, remédio, item.
- Cadeias de três partes para Helena, Orlando, Bia, Tomás, Davi, Marta, Lia e Álvaro, além de Ecos Perdidos e caçadas das zonas.
- `JournalScene` (tecla `Q` e menu de pausa): missões ativas, passos, recompensas; a principal no topo.

### Task 7: Atalhos, docs e verificação
- `?cena=` para cada zona e ala; CLAUDE.md; `npm test`, `npm run build`.
