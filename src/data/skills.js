// As técnicas de cada afinidade (dados puros). Valem na arena e nas lutas no mapa.
// stage: classe mínima do núcleo. mult: dano sobre o golpe base. cost: foco. cool: recarga (s).
// kind: lance (barragem de lanças, uma depois da outra; homing persegue), nova (explosão em volta), beam (feixe), rain (cai do alto), field (chão que fere por um tempo),
// dash (investida), ward (cura e protege), ult (a suprema: varre o campo inteiro).
import { CORE_STAGES } from '../systems/CoreSystem.js';

// Seis técnicas, uma ou duas a cada núcleo, e a suprema no Supremo.
const UNLOCK = ['corrompido', 'corrompido', 'neutro', 'neutro', 'energizado', 'puro', 'supremo'];

const set = (affinity, color, light, list) => list.map(([id, name, kind, mult, cost, cool, desc], i) => ({
  id, affinity, color, light, name, kind, mult, cost, cool, desc, stage: UNLOCK[i],
}));

// A primeira técnica: quantas lanças e o intervalo entre elas. Cada uma fere sozinha.
export const BARRAGE = { count: 4, every: 0.12, share: 1 / 3 };

export const SKILLS = [
  ...set('sombras', 0x7a3fc4, 0xd9b3ff, [
    ['garra', 'Lanças de Sombra', 'lance', 1.6, 1, 1.2, 'Quatro lanças de sombra que perseguem.'],
    ['espinhos', 'Espinhos do Abismo', 'field', 2.2, 2, 5, 'O chão se abre em espinhos negros.'],
    ['eclipse', 'Eclipse', 'nova', 2.2, 2, 4, 'Um sol negro se abre em volta de você.'],
    ['devorar', 'Devorar', 'dash', 2.6, 2, 5, 'Atravessa o alvo e toma a vida dele.'],
    ['maos', 'Mãos do Fundo', 'field', 3, 3, 8, 'Mãos sobem da treva e não largam.'],
    ['corvos', 'Revoada Negra', 'rain', 3.4, 3, 8, 'Corvos de sombra mergulham no alvo.'],
    ['noite', 'Noite Sem Fim', 'ult', 8, 5, 28, 'A noite desce inteira sobre o campo.'],
  ]),
  ...set('luz', 0xf2d27a, 0xfffbe6, [
    ['lamina', 'Lanças de Luz', 'lance', 1.5, 1, 1, 'Quatro lanças de luz, em linha reta.'],
    ['santuario', 'Santuário', 'ward', 0, 2, 9, 'Cura e ergue um halo que segura um golpe.'],
    ['lancas', 'Lanças da Aurora', 'rain', 2.4, 2, 5, 'Lanças douradas descem em fileira.'],
    ['prisma', 'Prisma', 'nova', 2.3, 2, 4.5, 'Cristais de luz se abrem em leque.'],
    ['julgamento', 'Julgamento', 'beam', 3, 3, 7, 'Uma coluna de luz atravessa o campo.'],
    ['selo', 'Selo Radiante', 'field', 3.4, 3, 9, 'Um selo no chão queima com claridade.'],
    ['alvorada', 'Alvorada', 'ult', 8, 5, 28, 'O sol nasce dentro da fenda.'],
  ]),
  ...set('chamas', 0xf2744a, 0xffd27a, [
    ['brasa', 'Lanças de Fogo', 'lance', 1.7, 1, 1.1, 'Quatro lanças em chamas que perseguem.'],
    ['pilar', 'Pilar de Fogo', 'beam', 2.2, 2, 4.5, 'Uma coluna de fogo irrompe sob o alvo.'],
    ['roda', 'Roda de Fogo', 'nova', 2.3, 2, 4, 'Um anel em chamas que se expande.'],
    ['cometa', 'Cometa', 'dash', 2.4, 2, 4, 'Vira um cometa e atravessa em chamas.'],
    ['meteoro', 'Chuva de Cinzas', 'rain', 3.2, 3, 8, 'Meteoros caem sobre o inimigo.'],
    ['lava', 'Solo em Brasa', 'field', 3.4, 3, 9, 'O chão racha e cospe labaredas.'],
    ['solcaido', 'Sol Caído', 'ult', 8, 5, 28, 'Um sol desaba sobre tudo.'],
  ]),
  ...set('gelo', 0x7ac8ee, 0xe8fbff, [
    ['estilhaco', 'Lanças de Geada', 'lance', 1.5, 1, 0.9, 'Quatro lanças de gelo que perseguem.'],
    ['glaciar', 'Glaciar', 'field', 2.4, 2, 6, 'O chão congela e cristais sobem retos.'],
    ['geada', 'Coroa de Geada', 'nova', 2, 2, 4.5, 'Espinhos de gelo em volta de você.'],
    ['lancasgelo', 'Lanças de Gelo', 'rain', 2.6, 2, 5, 'Lanças de gelo desabam do alto.'],
    ['couraca', 'Couraça de Cristal', 'ward', 0, 3, 10, 'Placas de gelo giram e seguram um golpe.'],
    ['prisao', 'Prisão Glacial', 'beam', 3.6, 3, 9, 'O alvo é engolido por um bloco de cristal.'],
    ['eradogelo', 'Era do Gelo', 'ult', 8, 5, 28, 'O campo inteiro vira geleira.'],
  ]),
  ...set('relampago', 0xf5e05a, 0xfffbd0, [
    ['faisca', 'Lanças Voltaicas', 'lance', 1.4, 1, 0.7, 'Quatro lanças de raio, retas e rápidas.'],
    ['passo', 'Passo do Trovão', 'dash', 2.2, 1, 3, 'Vira raio e atravessa o campo.'],
    ['esfera', 'Esfera Voltaica', 'nova', 2.2, 2, 4.5, 'Uma esfera estala em volta de você.'],
    ['corrente', 'Corrente', 'beam', 2.6, 2, 5, 'O raio salta da sua mão até o alvo.'],
    ['estatico', 'Campo Estático', 'field', 3, 3, 8, 'O chão fica carregado e não para de morder.'],
    ['tempestade', 'Tempestade', 'rain', 3.4, 3, 8, 'Raios caem um depois do outro.'],
    ['iradoceu', 'Ira do Céu', 'ult', 8, 5, 28, 'O céu inteiro descarrega.'],
  ]),
  ...set('vento', 0x8fe0c0, 0xecfff6, [
    ['navalha', 'Lanças de Vento', 'lance', 1.4, 1, 0.8, 'Quatro lanças de ar, em linha reta.'],
    ['rajada', 'Rajada', 'dash', 2, 1, 2.6, 'Salta no vento e corta na passagem.'],
    ['ciclone', 'Ciclone', 'nova', 2.4, 2, 5, 'Um redemoinho engole tudo em volta.'],
    ['manto', 'Manto de Ar', 'ward', 0, 2, 9, 'Folhas e ar giram e desviam um golpe.'],
    ['tufao', 'Tufão', 'field', 3, 3, 8, 'Um funil gira sobre o inimigo.'],
    ['guilhotina', 'Guilhotina', 'rain', 3.4, 3, 8, 'Lâminas enormes caem do alto.'],
    ['olho', 'Olho da Tormenta', 'ult', 8, 5, 28, 'A tormenta fecha o campo num só olho.'],
  ]),
];

export const skillsFor = (affinity, stage) =>
  SKILLS.filter((s) => s.affinity === affinity && CORE_STAGES.indexOf(stage) >= CORE_STAGES.indexOf(s.stage));

// Campo e suprema ferem em pulsos: quantos, de quanto em quanto tempo.
export const HOMING = new Set(['sombras', 'chamas', 'gelo']);
export const LANCE_SPEED = { relampago: 1.3, vento: 1.15 };

// vira a velocidade na direção do alvo sem mudar o módulo (não fica orbitando)
export function steer(shot, target, rate) {
  const now = Math.atan2(shot.vy, shot.vx);
  const want = Math.atan2(target.y - shot.y, target.x - shot.x);
  const off = Math.atan2(Math.sin(want - now), Math.cos(want - now));
  const next = now + Math.max(-rate, Math.min(rate, off));
  const speed = Math.hypot(shot.vx, shot.vy);
  shot.vx = Math.cos(next) * speed;
  shot.vy = Math.sin(next) * speed;
}

export const PULSES = { field: { ticks: 6, every: 0.25 }, ult: { ticks: 8, every: 0.3 } };
