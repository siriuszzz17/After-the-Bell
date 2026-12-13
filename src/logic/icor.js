// Quanto Ícor cada coisa rende (sem Phaser). O núcleo sobe pelo que o herói faz, não por farm:
// lugares mais fundos rendem mais por sombra, e missões, chefes e Ecos Perdidos pagam Ícor inteiro.
import { absorbEnergy } from '../systems/CoreSystem.js';

// Multiplicador por mapa: a cidade é rasa; as regiões dos sinos e as zonas da fenda, fundas.
export const TIER = {
  wilds: 1.5, north: 1.5, forest: 2,
  hospital: 3, metro: 3, dam: 3.5, drowned: 3.5,
  glass: 3, ruins: 4, ash: 4.5, cathedral: 5,
};

// As alas de uma região (`hospital-2`) valem o mesmo que a entrada.
export const tierOf = (mapId = '') => TIER[mapId] ?? TIER[mapId.split('-')[0]] ?? 1;

// Ícor que não passa pela eficiência do núcleo: missão, chefe, Eco Perdido.
export const grant = (core, amount) => absorbEnergy(core, amount);

// O que cada chefe e guardião paga ao cair.
export const BOSS_ICOR = {
  enfermeira: 1500, condutor: 1600, afogada: 1800, sineiro: 2000, zack: 1200,
  'guardiao-hospital': 700, 'guardiao-metro': 700, 'guardiao-dam': 800, 'guardiao-drowned': 800,
  'guardiao-glass': 900, 'guardiao-ruins': 1100, 'guardiao-ash': 1300, 'guardiao-cathedral': 2500,
};

// Cada Eco Perdido espalhado pelo mundo.
export const LOST_ECHO_ICOR = 150;
