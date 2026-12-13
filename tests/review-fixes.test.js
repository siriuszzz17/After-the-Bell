// Achados da revisão final do mundo grande: cada um com o caso que quebrava.
import { describe, expect, it } from 'vitest';
import { MAPS } from '../src/data/maps.js';
import { rescuedCount } from '../src/data/chapter4.js';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { restore, snapshot } from '../src/logic/saveGame.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { awakenCore } from '../src/systems/CoreSystem.js';
import { accept, journal, ready } from '../src/logic/missions.js';
import { ENEMIES } from '../src/data/enemies.js';

const base = () => ({ ...createStoryState(), ch4Open: true, plazaDefended: true });

describe('resgates fora da Floresta', () => {
  it('quem é levado do Bairro Norte ou das alas não conta para o resgate do capítulo 4', () => {
    let s = base();
    const people = ['north', 'hospital-2'].flatMap((id) => MAPS[id].objects.filter((o) => o.interact === 'rescue'));
    expect(people.length).toBeGreaterThan(2);
    for (const p of people) s = { ...s, ...INTERACTIONS.rescue(s, p).set };
    expect(rescuedCount(s)).toBe(0);
  });
});

describe('saves de antes do mundo grande', () => {
  it('quem já tem dois sinos e núcleo Neutro recebe a Essência Branca ao carregar', () => {
    const story = { ...base(), nobilisBack: true, bells: ['hospital', 'metro'] };
    const core = { ...awakenCore(300), stage: 'neutro' };
    const loaded = restore(snapshot({ where: { mapId: 'square', x: 10, y: 14, facing: 'down' }, story, core, now: 1 }));
    expect(loaded.core.items['essencia-branca']).toBe(1);
  });
  it('não dá a Essência duas vezes', () => {
    const story = { ...base(), nobilisBack: true, bells: ['hospital', 'metro'] };
    const core = { ...awakenCore(300), stage: 'neutro', items: { 'essencia-branca': 1 } };
    const loaded = restore(snapshot({ where: { mapId: 'square', x: 10, y: 14, facing: 'down' }, story, core, now: 1 }));
    expect(loaded.core.items['essencia-branca']).toBe(1);
  });
});

describe('quem pediu morreu', () => {
  it('missão de quem morreu sai do diário e não se entrega', () => {
    let s = { ...base(), ch4Rescued: true, survival: { food: 0, medicine: 0, scrap: 0, dead: [] } };
    s = accept(s, 'anel');
    s = { ...s, survival: { ...s.survival, dead: ['marta'] }, visited: ['drowned-2'], kills: { 'sombra-fraca': 99, 'sombra-densa': 99 } };
    expect(ready({ ...s, survival: { ...s.survival, dead: [] } }, 'anel')).toBe(true);
    expect(ready(s, 'anel')).toBe(false);
    expect(journal(s).active.map((m) => m.id)).not.toContain('anel');
  });
});

describe('guardiões', () => {
  it('perder para um guardião manda levantar, como num chefe', () => {
    for (const [id, e] of Object.entries(ENEMIES)) if (id.startsWith('guardiao-')) expect(e.retry, id).toBe(true);
  });
});
