// As técnicas de cada afinidade (dados puros). Valem na luta por turnos e contra os chefes.
// stage: classe mínima do núcleo. mult: dano sobre o golpe base. cost: foco. cool: recarga (s).
// kind: shot (projéteis), nova (explosão em volta), beam (feixe), rain (cai do alto), dash (investida), ward (cura e protege).
import { CORE_STAGES } from '../systems/CoreSystem.js';

const set = (affinity, color, light, list) => list.map(([id, name, kind, mult, cost, cool, desc], i) => ({
  id, affinity, color, light, name, kind, mult, cost, cool, desc, stage: ['corrompido', 'neutro', 'energizado'][i],
}));

export const SKILLS = [
  ...set('sombras', 0x7a3fc4, 0xd9b3ff, [
    ['garra', 'Garra do Abismo', 'shot', 1.6, 1, 1.2, 'Três garras de sombra que perseguem.'],
    ['eclipse', 'Eclipse', 'nova', 2.2, 2, 4, 'Um sol negro se abre em volta de você.'],
    ['devorar', 'Devorar', 'dash', 2.6, 2, 5, 'Atravessa o alvo e toma a vida dele.'],
  ]),
  ...set('luz', 0xf2d27a, 0xfffbe6, [
    ['lamina', 'Lâmina de Luz', 'shot', 1.5, 1, 1, 'Meias-luas que cortam em linha reta.'],
    ['santuario', 'Santuário', 'ward', 0, 2, 9, 'Cura e ergue um halo que segura um golpe.'],
    ['julgamento', 'Julgamento', 'beam', 3, 3, 7, 'Uma coluna de luz atravessa o campo.'],
  ]),
  ...set('chamas', 0xf2744a, 0xffd27a, [
    ['brasa', 'Brasa Viva', 'shot', 1.7, 1, 1.1, 'Bolas de brasa que caem em arco.'],
    ['roda', 'Roda de Fogo', 'nova', 2.3, 2, 4, 'Um anel em chamas que se expande.'],
    ['meteoro', 'Chuva de Cinzas', 'rain', 3.2, 3, 8, 'Meteoros caem sobre o inimigo.'],
  ]),
  ...set('gelo', 0x7ac8ee, 0xe8fbff, [
    ['estilhaco', 'Estilhaços', 'shot', 1.5, 1, 0.9, 'Um leque de cristais de gelo.'],
    ['geada', 'Coroa de Geada', 'nova', 2, 2, 4.5, 'Espinhos de gelo congelam o que está perto.'],
    ['glaciar', 'Glaciar', 'rain', 3, 3, 8, 'Lanças de gelo desabam do alto.'],
  ]),
  ...set('relampago', 0xf5e05a, 0xfffbd0, [
    ['faisca', 'Faísca Seca', 'shot', 1.4, 1, 0.7, 'Raios rápidos, um atrás do outro.'],
    ['passo', 'Passo do Trovão', 'dash', 2.2, 1, 3, 'Vira raio e atravessa o campo.'],
    ['tempestade', 'Tempestade', 'beam', 3.1, 3, 7, 'O céu inteiro descarrega num ponto.'],
  ]),
  ...set('vento', 0x8fe0c0, 0xecfff6, [
    ['navalha', 'Navalhas de Vento', 'shot', 1.4, 1, 0.8, 'Lâminas curvas que atravessam.'],
    ['rajada', 'Rajada', 'dash', 2, 1, 2.6, 'Salta no vento e corta na passagem.'],
    ['ciclone', 'Ciclone', 'nova', 2.6, 3, 6, 'Um redemoinho engole tudo em volta.'],
  ]),
];

export const skillsFor = (affinity, stage) =>
  SKILLS.filter((s) => s.affinity === affinity && CORE_STAGES.indexOf(stage) >= CORE_STAGES.indexOf(s.stage));
