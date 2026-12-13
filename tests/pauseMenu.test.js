import { describe, expect, it } from 'vitest';
import { pauseItems } from '../src/logic/pauseMenu.js';

const ids = (opts) => pauseItems(opts).map((i) => i.id);

describe('menu de pausa', () => {
  it('no mapa traz tudo', () => {
    expect(ids({ cheats: true })).toEqual(['resume', 'inventory', 'journal', 'cheats', 'save', 'controls', 'sound', 'title']);
    expect(ids({})).not.toContain('cheats');
  });
  it('em luta só continua, mexe no som ou sai: salvar e cheats não guardam a luta', () => {
    expect(ids({ fight: true, cheats: true })).toEqual(['resume', 'controls', 'sound', 'title']);
    expect(ids({ exit: { mapId: 'square' } })[1]).toBe('exit');
  });
  it('o rótulo do som acompanha o estado', () => {
    expect(pauseItems({ muted: true }).find((i) => i.id === 'sound').label).toBe('Som: desligado');
  });
});
