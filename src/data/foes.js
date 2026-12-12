// Como cada inimigo comum luta na arena (dados puros). Vida, dano e velocidade vêm de data/enemies.js,
// multiplicados para o ritmo do tempo real.
import { BOSSES } from './bosses.js';

// art: corpo em graphics/foeArt.js; theme: cenário; attacks: ordem dos golpes; rest: folga entre eles.
const FOES = {
  'Sombra Amarrada': { art: 'treino', theme: 'drowned', r: 30, attacks: ['aimed'], rest: 2.6, speed: 40, dmg: 2, hp: 180 },
  'Sombra Errante': { art: 'errante', theme: 'square', r: 30, attacks: ['aimed', 'charge'], rest: 1.6, speed: 90 },
  'Sombra Densa': { art: 'densa', theme: 'square', r: 36, attacks: ['charge', 'aimed', 'ring'], rest: 1.4, speed: 100 },
  'Sombra Espreitadora': { art: 'espreitadora', theme: 'metro', r: 32, attacks: ['charge', 'charge', 'aimed'], rest: 1.2, speed: 160 },
  'Sombra Carapaça': { art: 'carapaca', theme: 'metro', r: 40, attacks: ['slam', 'aimed'], rest: 1.7, speed: 70 },
  'Sentinela da Mata': { art: 'sentinela', theme: 'dam', r: 46, attacks: ['slam', 'ring', 'charge', 'sweep'], rest: 1.3, speed: 90 },
  'Sombra Ancestral': { art: 'ancestral', theme: 'bell', r: 46, attacks: ['ring', 'rain', 'charge', 'sweep'], rest: 1.2, speed: 110 },
  'Sombra Interior': { art: 'interior', theme: 'limbo', r: 34, attacks: ['charge', 'aimed', 'slam'], rest: 1.2, speed: 170 },
};

const HP = 6;

// Devolve o "chefe" que a arena entende. Nobilis usa o corpo de chefe que já tem.
export function foeFor(enemy) {
  if (enemy.name === 'Nobilis') {
    const art = enemy.frames[0].includes('cracked') ? 'nobilis2' : 'nobilis1';
    return { ...BOSSES[art], art, traits: enemy.traits ?? [] };
  }
  const look = FOES[enemy.name] ?? FOES['Sombra Errante'];
  const list = [...look.attacks];
  return {
    name: enemy.name,
    art: look.art,
    theme: look.theme,
    r: look.r,
    home: 352,
    low: 376,
    hp: look.hp ?? enemy.hp * HP,
    dmg: look.dmg ?? Math.max(4, Math.round(enemy.atk * 0.8)),
    speed: look.speed,
    rest: look.rest,
    phases: [list, list],
    traits: enemy.traits ?? [],
  };
}
