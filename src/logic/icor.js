// Quanto Ícor cada coisa rende (sem Phaser). O núcleo sobe pelo que o herói faz, não por farm:
// lugares mais fundos rendem mais por sombra, e missões, chefes e Ecos Perdidos pagam Ícor inteiro.
import { absorbEnergy } from '../systems/CoreSystem.js';

// Multiplicador por mapa: a cidade é rasa; as regiões dos sinos e as zonas da fenda, fundas.
export const TIER = {
  wilds: 1.25, north: 1.25, forest: 1.5,
  hospital: 2, metro: 2, dam: 2.25, drowned: 2.25,
  glass: 2, ruins: 2.5, ash: 2.75, cathedral: 3,
};

// As alas de uma região (`hospital-2`) valem o mesmo que a entrada.
export const tierOf = (mapId = '') => TIER[mapId] ?? TIER[mapId.split('-')[0]] ?? 1;

// Ícor que não passa pela eficiência do núcleo: missão, chefe, Eco Perdido.
export const grant = (core, amount) => absorbEnergy(core, amount);

// O que cada chefe e guardião paga ao cair.
export const BOSS_ICOR = {
  enfermeira: 500, condutor: 550, afogada: 600, sineiro: 700, zack: 400,
  'guardiao-hospital': 250, 'guardiao-metro': 250, 'guardiao-dam': 300, 'guardiao-drowned': 300,
  'guardiao-glass': 350, 'guardiao-ruins': 400, 'guardiao-ash': 500, 'guardiao-cathedral': 900,
};

// Cada Eco Perdido espalhado pelo mundo.
export const LOST_ECHO_ICOR = 60;
