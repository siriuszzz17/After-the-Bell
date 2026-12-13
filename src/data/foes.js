// Como cada inimigo comum luta na arena (dados puros). Vida, dano e velocidade vêm de data/enemies.js,
// multiplicados para o ritmo do tempo real.
import { BOSSES } from './bosses.js';

// art: corpo em graphics/foeArt.js; theme: cenário; attacks: ordem dos golpes; rest: folga entre eles.
const FOES = {
  'Sombra Amarrada': { art: 'treino', theme: 'training', r: 30, attacks: ['aimed'], rest: 2.6, speed: 40, dmg: 2, hp: 180 },
  'Sombra Errante': { art: 'errante', theme: 'square', r: 30, attacks: ['aimed', 'charge'], rest: 1.6, speed: 90 },
  'Sombra Densa': { art: 'densa', theme: 'square', r: 36, attacks: ['charge', 'aimed', 'ring'], rest: 1.4, speed: 100 },
  'Sombra Espreitadora': { art: 'espreitadora', theme: 'metro', r: 32, attacks: ['charge', 'charge', 'aimed'], rest: 1.2, speed: 160 },
  'Sombra Carapaça': { art: 'carapaca', theme: 'metro', r: 40, attacks: ['slam', 'aimed'], rest: 1.7, speed: 70 },
  'Sentinela da Mata': { art: 'sentinela', theme: 'forest', r: 46, attacks: ['slam', 'ring', 'charge', 'sweep'], rest: 1.3, speed: 90 },
  'Sombra Ancestral': { art: 'ancestral', theme: 'wilds', r: 46, attacks: ['ring', 'rain', 'charge', 'sweep'], rest: 1.2, speed: 110 },
  // guardiões (data/enemies.js): cada um com o cenário do lugar onde vive
  'O Maqueiro': { art: 'sentinela', theme: 'hospital', r: 44, attacks: ['charge', 'slam', 'aimed', 'sweep'], rest: 1.4, speed: 110 },
  'O Bilheteiro': { art: 'carapaca', theme: 'metro', r: 44, attacks: ['slam', 'aimed', 'ring', 'slam'], rest: 1.5, speed: 80 },
  'O Comporteiro': { art: 'sentinela', theme: 'dam', r: 46, attacks: ['sweep', 'ring', 'charge', 'slam'], rest: 1.3, speed: 95 },
  'O Vizinho de Ninguém': { art: 'densa', theme: 'drowned', r: 42, attacks: ['charge', 'ring', 'rain', 'aimed'], rest: 1.2, speed: 130 },
  'O Jardineiro de Vidro': { art: 'sentinela', theme: 'glass', r: 46, attacks: ['rain', 'aimed', 'sweep', 'charge'], rest: 1.3, speed: 100 },
  'O Guardião do Badalo': { art: 'ancestral', theme: 'ruins', r: 48, attacks: ['ring', 'rain', 'slam', 'charge'], rest: 1.15, speed: 115 },
  'Sombra entre as Macas': { art: 'errante', theme: 'infirmary', r: 36, attacks: ['aimed', 'slam'], rest: 1.4, speed: 90 },
  'O que os Sinos Chamaram': { art: 'ancestral', theme: 'gate', r: 44, attacks: ['ring', 'charge', 'slam'], rest: 1.25, speed: 105 },
  'A Mãe das Cinzas': { art: 'ancestral', theme: 'ash', r: 48, attacks: ['rain', 'sweep', 'ring', 'charge', 'aimed'], rest: 1.1, speed: 120 },
  'O Primeiro Sineiro': { art: 'ancestral', theme: 'cathedral', r: 52, attacks: ['ring', 'rain', 'slam', 'sweep', 'charge'], rest: 1, speed: 125 },
  'Sombra Interior': { art: 'interior', theme: 'inner', r: 34, attacks: ['charge', 'aimed', 'slam'], rest: 1.2, speed: 170 },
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
