# After the Bell: proposta de história e gameplay (~30h)

Estado: **aguardando aprovação**. Nada foi implementado.

## Objetivo
Fechar a história num mundo pós-apocalíptico coeso, com cerca de 30 horas: ~20h de campanha e ~10h de conteúdo opcional.
As 30h são meta de projeto, não medida. Só teste de jogador confirma.

## Caminhos considerados
| Caminho | Ganho | Custo |
|---|---|---|
| A. Campanha linear longa | história controlada | muito texto e mapa; vira enrolação |
| **B. Refúgio + regiões + sistemas (escolhido)** | história forte, horas vindas de decisão e risco | exige sistemas novos |
| C. Expedições roguelike | horas baratas | enfraquece a história |

## Premissa e segredo central
A fenda é um selo partido. Atrás dele há a **Maré**, que se alimenta de memória. Sete sinos mantinham o selo; o sinal da
escola era o último inteiro. Quem dorme está tendo a memória puxada por um fio vermelho.

Há quarenta anos, três jovens selaram a fenda: **Nina** (avó de Emy), o rapaz que hoje é o **"???"** e um terceiro.
Selar cobrava um preço: Nina guardou o segredo, o "???" pagou com o nome, o terceiro se recusou a pagar e ficou com o poder.
É **Nobilis**. Sem rosto próprio, usa a máscara.
O **homem sem rosto** do telhado é a parte humana que Nobilis arrancou de si. Não pode falar o próprio nome. Foi ele que deixou o Cristal Ciano.
O **reflexo** do limbo é o que o herói vira se repetir a escolha de Nobilis.
O trio de hoje (herói, Zack, Emy) repete o trio de ontem. Essa é a espinha da história.

## Atos
| Ato | Horas | Lugares | O que acontece | Chefe | Núcleo ao fim |
|---|---|---|---|---|---|
| 1. O Último Sinal | 4 | casa, escola, rua, Campos | a fenda abre, fuga, mãe desmaiada, o "???" ensina o Ícor | Sombra Interior | Corrompido |
| 2. O Refúgio | 6 | praça, Avenida, Mercado, Posto, Mata | montar o último abrigo; fome, febre, resgates; o 1º sino restaurado | a Sentinela da Mata | Neutro |
| 3. Os Sinos | 10 | Hospital, Túneis do Metrô, Represa, Bairro Afogado | um sino por região, cada um guarda uma memória dos três antigos | um Guardião por região | Energizado |
| 4. O Convidado | 6 | o Refúgio cercado, o Teatro de Nobilis | Nobilis, que "ajudava", cobra: a praça cai e Zack aceita a oferta dele | Zack possuído; Nobilis (fuga) | Puro |
| 5. Depois do Sino | 4 | Salão do Sino, Limbo | reaver Zack, ouvir o nome, decidir o preço | Nobilis; o Reflexo | Supremo |

### Arcos dos personagens
- **Zack:** quer proteger e não consegue; a culpa o leva a Nobilis. Pode voltar, ficar ferido ou se perder, conforme o vínculo.
- **Emy:** decifra o caderno de Nina e descobre o que a avó fez para sobreviver.
- **"???":** recupera o nome aos pedaços, um por sino. As veias avançam a cada memória.
- **Mãe:** acorda por instantes, cada vez lembrando menos do filho. É o relógio emocional.
- **Nobilis:** educado, ajuda de verdade no começo (remédio, pistas), porque precisa do herói forte.
- **Praça:** Helena, Orlando, Bia, Tomás, Marta, Caio, Álvaro e Lia têm função no abrigo e uma missão própria em três partes. Podem morrer.

## Finais
1. **Selar:** o herói paga com o próprio nome, e a mãe acorda sem saber quem ele é.
2. **Abrir:** o herói vira o reflexo.
3. **Partir o preço:** verdadeiro. Exige o nome de Nobilis (memórias dos sete sinos) e vínculos altos: o preço é dividido entre os três.

## Gameplay
**Ciclo:** amanhecer (escolher destino e quem vai), expedição, anoitecer (voltar antes que piore), noite no Refúgio (cuidar, construir, conversar, decidir).

- **Expedição:** mochila limitada; barulho atrai sombras; dá para desviar, se esconder ou lutar; perder a luta perde o saque da saída.
- **Refúgio:** barricada, enfermaria, cozinha, oficina, rádio. Cada melhoria abre algo jogável. Comida e remédio são consumidos por noite.
- **Batalha:** grupo de três; fraqueza por afinidade; golpe inimigo anunciado; golpes combinados conforme o vínculo.
- **Afinidades no mapa:** chamas queima raízes, gelo faz ponte, relâmpago liga portões, luz revela, vento derruba, sombras atravessa frestas. Zack e Emy cobrem outras.
- **Progressão:** classe do núcleo (história), árvore de poder por classe, equipamento feito na oficina.
- **Opcional:** missões do Refúgio, Ecos perdidos, sombras grandes caçadas à noite, memórias dos três antigos.
- **Sem enrolação:** cada região traz um inimigo e uma regra nova; nenhuma missão pede só "traga N".

## Entregas (cada uma jogável, com teste no navegador)
1. Ciclo dia/noite, mochila, Refúgio.
2. Batalha em grupo.
3. Ato 2 reescrito sobre os sistemas; Ato 1 enxugado.
4. a 7. Uma região do Ato 3 por entrega.
8. Ato 4.
9. Ato 5 e finais.
10. Conteúdo opcional, equilíbrio e medição do tempo.

## Impacto no que existe
- Capítulos 2 a 4 e o duelo final são reescritos; mapas e arte são reaproveitados.
- Saves antigos deixam de valer (sobe `SAVE_VERSION`).
- Substitui a regra do CLAUDE.md "não invente vilões nem o destino da história" para esta história.

## Aprovado em 2026-12-12
Zack trai o grupo; personagens do Refúgio podem morrer; fome e remédio por noite entram. Tom pesado liberado.

## A queda do protagonista (evolução no molde pedido: Kaneki, de Tokyo Ghoul, sem copiar cenas nem símbolos da obra)
| Fase | Ato | Como ele está | Visual |
|---|---|---|---|
| Garoto | 1 | tímido, sorri, quer a mãe de volta | cabelo preto, uniforme |
| Rachado | 2 | esconde a fome que o núcleo sente; promete proteger todos e falha | olheiras, curativos |
| O Cativeiro | 3 para 4 | entregue a Nobilis por Zack; dias acorrentado, núcleo aberto e refeito à força, obrigado a escolher quem vive; a voz do reflexo o convence a parar de ser vítima | cutscene |
| Desperto | 4 | frio, eficiente, assustador para os amigos; volta a lutar sem querer ser salvo | cabelo branco, um olho negro e vermelho, casaco negro |
| Inteiro | 5 | aceita o que virou e escolhe o preço | branco, olhar calmo |

A violência fica sugerida (som, corte, consequência), sem gore detalhado.
