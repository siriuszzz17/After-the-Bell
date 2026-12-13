// A chamada do final e quais finais estão abertos. Sem Phaser.
import { fallenCount, forgot } from './memories.js';

const done = (story, id) => story.seen.includes(`beat:${id}`);

// Os nomes na ordem em que sobem ao sino. `said` falso é um lugar que fica em silêncio.
export function rollCall(story) {
  const alive = (id) => !story.survival?.dead?.includes(id);
  const call = (who, name, said) => ({ who, name, said: Boolean(said) });
  const list = [
    call('Orlando', 'Socorro', true),
    call('Dra. Helena', 'Inês', true),
    call('Bia', 'Pedro', true),
    call('Caio', 'Bolinha', alive('caio')),
    call('Vera', 'Júlia', story.choices?.vera === 'proteger'),
    call('Cláudio', 'Renan', story.choices?.['pai-fica'] === 'fica'),
    call('Zack', 'Davi', story.choices?.['zack-volta'] !== 'nao'),
    call('Marta', 'Antônio', story.choices?.marta === 'proteger' && alive('marta')),
    call('???', 'Nina', story.choices?.velho === 'sim'),
    call('Nobilis', 'Clara', story.choices?.saida === 'nomes'),
  ];
  return done(story, 'radio') && alive('rute') ? [...list, call('Rute', 'a cidade inteira', true)] : list;
}
export const missingNames = (story) => rollCall(story).filter((n) => !n.said).length;

// Finais que dependem do que o herói fez. Os três de sempre continuam em data/finale.js.
export const canMorning = (story) => (story.choices?.saida === 'nomes' || done(story, 'radio')) && missingNames(story) <= 3 && !forgot(story, null, 'medo');
export const canVigil = (story) => story.choices?.marta === 'entregar';

// Alguns finais não se escolhem: acontecem quando se tenta selar.
export function fateOf(story, core) {
  if (forgot(story, core, 'medo') && forgot(story, core, 'voz-mae')) return 'cozinha';
  // só pesa em quem soube o que eram as sombras e mesmo assim nunca poupou nenhuma
  if (done(story, 'bolsos') && !story.spared && fallenCount(story) >= 80) return 'velho';
  return null;
}
