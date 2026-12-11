import { describe, expect, it } from 'vitest';
import { ARCS, arcOf, shouldAutosave } from '../src/logic/arcs.js';
import { createStoryState } from '../src/logic/StoryState.js';
import { awakenCore, createCore } from '../src/systems/CoreSystem.js';

const story = (extra = {}) => ({ ...createStoryState(), ...extra });
const core = (stage) => ({ ...createCore(), stage });

describe('story arcs', () => {
  it('start in the morning and follow the story', () => {
    expect(arcOf(story()).id).toBe('manha');
    expect(arcOf(story({ riftOpened: true })).id).toBe('fenda');
    expect(arcOf(story({ riftOpened: true, coreAwakened: true }), awakenCore(5)).id).toBe('despertar');
    expect(arcOf(story({ riftOpened: true, coreAwakened: true, escapedSchool: true })).id).toBe('volta');
    expect(arcOf(story({ night: true, escapedSchool: true })).id).toBe('noite');
    expect(arcOf(story({ dayTwo: true })).id).toBe('campos');
  });

  it('count the class of the core and the chapter flags', () => {
    expect(arcOf(story({ dayTwo: true }), core('corrompido')).id).toBe('corrompido');
    expect(arcOf(story({ dayTwo: true, homeward: true }), core('neutro')).id).toBe('retorno');
    expect(arcOf(story({ dayTwo: true, homeward: true, reunited: true }), core('neutro')).id).toBe('praca');
    expect(arcOf(story({ dayTwo: true, homeward: true, reunited: true, farmOpen: true }), core('neutro')).id).toBe('farm');
    expect(arcOf(story({ dayTwo: true, farmOpen: true }), core('energizado')).id).toBe('energizado');
    expect(arcOf(story({ dayTwo: true, farmOpen: true }), core('supremo')).id).toBe('supremo');
  });

  it('has unique ids and a name each', () => {
    expect(new Set(ARCS.map((a) => a.id)).size).toBe(ARCS.length);
    for (const arc of ARCS) expect(arc.name).toBeTruthy();
  });

  it('autosaves only when the arc changes, never inside one', () => {
    const early = story({ dayTwo: true });
    expect(shouldAutosave('campos', early, core('quebrado'))).toBe(false);
    expect(shouldAutosave('campos', { ...early, seen: ['eco-1'], defeated: ['r1'] }, core('quebrado'))).toBe(false);
    expect(shouldAutosave('campos', early, core('corrompido'))).toBe(true);
    expect(shouldAutosave('manha', story({ riftOpened: true }))).toBe(true);
  });
});
