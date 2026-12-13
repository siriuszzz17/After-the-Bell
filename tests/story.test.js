// A história nova: cenas bem formadas, lembranças, chamada final e finais.
import { companionsOf, partyFollows } from '../src/logic/followers.js';
import { EPILOGUE, FINAL_CHOICES, MOM_ENDING } from '../src/data/finale.js';
import { fateOf, rollCall } from '../src/logic/endings.js';
import { describe, expect, it } from 'vitest';
import { BEATS } from '../src/data/story/index.js';
import { CAPTIVE_STEPS } from '../src/data/story/act5.js';
import { JULIA, RENAN_FALL } from '../src/data/story/act4.js';
import { DAVI_FALL } from '../src/data/story/act7.js';
import { MAPS } from '../src/data/maps.js';
import { ENEMIES } from '../src/data/enemies.js';
import { foeFor } from '../src/data/foes.js';
import { INTERACTIONS } from '../src/data/dialogues.js';
import { SOUND_NAMES } from '../src/audio/recipes.js';
import { beatDone, beatGoal, markBeat, pendingBeat } from '../src/logic/beats.js';
import { keepsakes, keepsakeTitle, lostMemories, notebook } from '../src/logic/memories.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { bellGate } from '../src/logic/saga.js';
import { createFrame } from '../src/graphics/cinemaArt.js';
import { STORY_ART } from '../src/graphics/storyArt.js';

const flat = (steps) => steps.flatMap((s) => (s.steps ? flat(s.steps) : [s]));
const all = [...BEATS.flatMap((b) => flat(b.steps)), ...flat(CAPTIVE_STEPS)];
const story = (more) => ({ ...createStoryState(), ...more });

describe('cenas', () => {
  it('ids únicos, mapas que existem, lutas com corpo', () => {
    expect(new Set(BEATS.map((b) => b.id)).size).toBe(BEATS.length);
    for (const b of BEATS) for (const map of [b.map].flat()) expect(MAPS[map], `${b.id}: ${map}`).toBeDefined();
    for (const s of all.filter((x) => x.fight)) expect(foeFor(ENEMIES[s.fight]).art, s.fight).toBeDefined();
    for (const id of ['quarter', 'vila']) {
      for (const o of MAPS[id].objects.filter((x) => x.interact)) expect(INTERACTIONS[o.interact], o.interact).toBeDefined();
    }
  });
  it('quadros pintados têm pintura, legenda curta e som que existe', () => {
    for (const p of [...JULIA, ...RENAN_FALL, ...DAVI_FALL]) {
      expect(STORY_ART[p.art], p.art).toBeTypeOf('function');
      expect(p.text.length, p.text).toBeLessThanOrEqual(120);
      if (p.sound) expect(SOUND_NAMES).toContain(p.sound);
    }
    for (const paint of Object.values(STORY_ART)) {
      const f = createFrame();
      paint(f, 2);
      for (let i = 3; i < f.data.length; i += 4) if (f.data[i] !== 255) throw new Error('buraco');
    }
  });
  it('a cena dispara uma vez só, no lugar certo', () => {
    let s = story({});
    const beat = pendingBeat(s, null, 'kitchen');
    expect(beat.id).toBe('cafe');
    s = markBeat(s, beat.id);
    expect(beatDone(s, 'cafe')).toBe(true);
    expect(pendingBeat(s, null, 'kitchen')).toBeNull();
  });
  it('os Vigias vêm antes do primeiro sino e dão o objetivo', () => {
    const s = story({ nobilisBack: true });
    expect(bellGate(s, { stage: 'energizado' }, 'hospital')).toMatch(/Vigias/);
    expect(beatGoal(s, null)).toBe('Os Vigias estão no portão da praça');
    expect(bellGate(markBeat(s, 'claudio'), { stage: 'energizado' }, 'hospital')).toBeNull();
  });
});

describe('a chamada e os finais', () => {
  it('a chamada deixa silêncio onde falta um nome', () => {
    expect(rollCall(story({ choices: { saida: 'nomes' } })).find((n) => n.name === 'Clara').said).toBe(true);
    expect(rollCall(story({})).find((n) => n.name === 'Clara').said).toBe(false);
  });
  it('a manhã pede a lista quase inteira; o Vigia pede ter entregado a Marta', () => {
    const good = story({ choices: { saida: 'nomes', 'pai-fica': 'fica', velho: 'sim', marta: 'proteger' } });
    expect(FINAL_CHOICES(good).map((c) => c.value)).toContain('manha');
    expect(FINAL_CHOICES(story({})).map((c) => c.value)).toEqual(['selar', 'abrir']);
    expect(FINAL_CHOICES(story({ choices: { marta: 'entregar' } })).map((c) => c.value)).toContain('vigia');
  });
  it('perder o medo e a voz leva à cozinha; nunca poupar leva ao velho', () => {
    expect(fateOf(story({ given: ['medo', 'voz-mae'] }), null)).toBe('cozinha');
    expect(fateOf(story({ kills: { 'sombra-fraca': 90 }, seen: ['beat:bolsos'] }), null)).toBe('velho');
    expect(fateOf(story({ spared: 5 }), null)).toBeNull();
  });
  it('todo final tem epílogo e uma fala da mãe', () => {
    for (const kind of ['selar', 'abrir', 'lacos', 'manha', 'vigia', 'velho', 'cozinha']) {
      expect(EPILOGUE[kind].length, kind).toBeGreaterThan(2);
      expect(MOM_ENDING[kind].length, kind).toBeGreaterThan(0);
    }
  });
});

describe('o Vazio', () => {
  it('anda sozinho até o caderno ser lido', () => {
    const s = story({ nobilisBack: true, awakened: true, seen: ['beat:voce-nao-serve'] });
    expect(partyFollows(s, 'bellhall')).toBe(false);
    expect(partyFollows(markBeat(s, 'caderno-lido'), 'bellhall')).toBe(true);
  });
});

describe('lembranças e caderno', () => {
  it('cada classe leva uma, e o cativeiro leva as escolhidas', () => {
    expect(lostMemories(story({}), { stage: 'quebrado' })).toHaveLength(0);
    expect(lostMemories(story({ given: ['medo'] }), { stage: 'puro' }).map((m) => m.id)).toEqual(['cafe', 'caminho', 'casa-azul', 'rosto', 'medo']);
  });
  it('o bolso vira "Pessoas" depois da confissão, e o caderno cresce', () => {
    const s = story({ kills: { 'sombra-fraca': 2 } });
    expect(keepsakes(s)).toHaveLength(1);
    expect(keepsakeTitle(s)).toBe('Coisas caídas');
    expect(keepsakeTitle(markBeat(s, 'bolsos'))).toBe('Pessoas');
    expect(notebook(markBeat(s, 'jonas-nome'))).toContain('Jonas');
  });
});

describe('achados da revisão', () => {
  it('dá para entregar o medo e a voz da mãe (o final da cozinha existe)', () => {
    const asks = CAPTIVE_STEPS.filter((s) => s.ask?.id.startsWith('dia-')).map((s) => s.ask.options.map((o) => o.value));
    const day = (id) => asks.findIndex((o, i) => o.includes(id) && i >= 0);
    expect(asks.some((o) => o.includes('medo') && !o.includes('voz-mae'))).toBe(true);
    expect(day('voz-mae')).not.toBe(day('medo'));
  });
  it('a confissão do velho continua possível depois do despertar, e sem ela o final não é forçado', () => {
    const late = story({ awakened: true, bells: ['hospital', 'metro', 'dam', 'drowned'] });
    expect(pendingBeat(late, null, 'elderhouse').id).toBe('bolsos');
    expect(fateOf(story({ kills: { 'sombra-fraca': 90 } }), null)).toBeNull();
  });
  it('Rute morta não fala nem entra na chamada', () => {
    const s = story({ bells: ['metro'], survival: { dead: ['rute'] }, seen: ['beat:radio'] });
    expect(BEATS.find((b) => b.id === 'rute').when(s)).toBe(false);
    expect(rollCall(s).some((n) => n.who === 'Rute')).toBe(false);
  });
  it('quem não deixou o Zack voltar não o tem ao lado', () => {
    const s = story({ nobilisBack: true, choices: { 'zack-volta': 'nao' } });
    expect(companionsOf(s).map((c) => c.id)).toEqual(['emy']);
    expect(companionsOf(story({})).map((c) => c.id)).toEqual(['zack', 'emy']);
  });
});
