import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { AUDIO_KEY, AudioEngine } from '../src/audio/AudioEngine.js';
import { ambienceFor, interactSound, SOUND_NAMES, SOUNDS, stepFor, voiceFor } from '../src/audio/recipes.js';
import { createStoryState } from '../src/logic/StoryState.js';

// Um AudioContext de mentira que só conta o que foi criado.
function fakeContext(state = 'running') {
  const made = { oscillators: 0, sources: 0, gains: 0 };
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, cancelScheduledValues() {} });
  const node = (extra = {}) => ({ connect: (to) => to, start() {}, stop() {}, ...extra });
  return {
    made,
    state,
    currentTime: 1,
    sampleRate: 100,
    destination: node(),
    resume() { this.state = 'running'; },
    createGain() { made.gains++; return node({ gain: param() }); },
    createOscillator() { made.oscillators++; return node({ frequency: param(), type: '' }); },
    createBufferSource() { made.sources++; return node({}); },
    createBiquadFilter() { return node({ frequency: param(), Q: param(), type: '' }); },
    createDynamicsCompressor: () => node(),
    createBuffer: (_, length) => ({ getChannelData: () => new Float32Array(length) }),
  };
}
const memory = () => {
  const data = new Map();
  return { getItem: (k) => data.get(k) ?? null, setItem: (k, v) => data.set(k, v) };
};
const engine = (ctx, storage = memory()) => {
  const e = new AudioEngine({ createContext: () => ctx, storage, random: () => 0.5 });
  e.unlock();
  return e;
};

describe('recipes', () => {
  const FILTERS = ['lowpass', 'highpass', 'bandpass'];
  const WAVES = ['sine', 'square', 'sawtooth', 'triangle'];

  it('every layer is something the engine can play', () => {
    for (const name of SOUND_NAMES) {
      expect(SOUNDS[name].layers.length, name).toBeGreaterThan(0);
      for (const layer of SOUNDS[name].layers) {
        expect(['tone', 'noise'], name).toContain(layer.kind);
        expect(layer.dur, name).toBeGreaterThan(0);
        expect(layer.dur + (layer.at ?? 0), name).toBeLessThanOrEqual(4.6);
        expect(layer.gain, name).toBeGreaterThan(0);
        expect(layer.gain, name).toBeLessThanOrEqual(0.4);
        if (layer.kind === 'tone') {
          expect(WAVES, name).toContain(layer.wave);
          expect(layer.freq, name).toBeGreaterThanOrEqual(20);
          expect(layer.freq, name).toBeLessThanOrEqual(12000);
          if (layer.to) expect(layer.to, name).toBeGreaterThan(0);
        }
        if (layer.filter) {
          expect(FILTERS, name).toContain(layer.filter.type);
          expect(layer.filter.freq, name).toBeGreaterThan(0);
        }
      }
    }
  });

  it('every sound named in the scenes exists', () => {
    const files = readdirSync('src/scenes').map((f) => `src/scenes/${f}`);
    const used = new Set();
    for (const file of files) {
      for (const [, name] of readFileSync(file, 'utf8').matchAll(/audio\.play\('([A-Za-z]+)'/g)) used.add(name);
    }
    expect(used.size).toBeGreaterThan(20);
    for (const name of used) expect(SOUND_NAMES, `${name} is used but has no recipe`).toContain(name);
  });

  it('steps depend on the floor', () => {
    expect(stepFor('wilds')).toBe('stepGrass');
    expect(stepFor('street')).toBe('stepStone');
    expect(stepFor('kitchen')).toBe('stepTile');
    expect(stepFor('bedroom')).toBe('stepWood');
  });

  it('each speaker has a voice, and narration is soft', () => {
    expect(voiceFor('Zack').pitch).toBeLessThan(voiceFor('Emy').pitch);
    expect(voiceFor('???').pitch).toBeLessThan(voiceFor('Você').pitch);
    expect(voiceFor('').name).toBe('talkSoft');
    expect(voiceFor('Alguém novo')).toEqual({ name: 'talk', pitch: 1 });
  });

  it('objects pick their own sound', () => {
    expect(interactSound('echo2')).toBe('echo');
    expect(interactSound('wardrobe')).toBe('cloth');
    expect(interactSound('mailbox')).toBe('interact');
  });

  it('the air gets heavier after the rift and sings crickets at night', () => {
    const story = createStoryState();
    expect(ambienceFor('bedroom', story)).toEqual([]);
    expect(ambienceFor('street', story)).toEqual(['wind']);
    expect(ambienceFor('wilds', story)).toEqual(['wind', 'rift']);
    expect(ambienceFor('hall', { ...story, riftOpened: true })).toEqual(['rift']);
    expect(ambienceFor('livingroom', { ...story, riftOpened: true, night: true })).toEqual(['night']);
  });
});

describe('engine', () => {
  it('plays one oscillator per tone layer and one source per noise layer', () => {
    const ctx = fakeContext();
    const e = engine(ctx);
    e.play('stepWood');
    const layers = SOUNDS.stepWood.layers;
    expect(ctx.made.oscillators).toBe(layers.filter((l) => l.kind === 'tone').length);
    expect(ctx.made.sources).toBe(layers.filter((l) => l.kind === 'noise').length);
  });

  it('stays silent when muted, locked, unsupported or asked for an unknown sound', () => {
    const locked = fakeContext('suspended');
    const e = new AudioEngine({ createContext: () => locked, storage: memory() });
    e.build();
    e.play('save');
    expect(locked.made.oscillators).toBe(0);

    const ctx = fakeContext();
    const muted = engine(ctx);
    muted.toggleMute();
    muted.play('save');
    muted.play('no-such-sound');
    expect(ctx.made.oscillators).toBe(0);

    const none = new AudioEngine({ createContext: () => null, storage: memory() });
    expect(() => { none.unlock(); none.play('save'); none.ambience(['wind']); }).not.toThrow();
  });

  it('does not stack the same sound within a blink', () => {
    const ctx = fakeContext();
    const e = engine(ctx);
    e.play('menuMove');
    e.play('menuMove');
    expect(ctx.made.oscillators).toBe(1);
  });

  it('survives a context that throws', () => {
    const boom = new AudioEngine({ createContext: () => { throw new Error('no audio'); }, storage: memory() });
    expect(() => { boom.unlock(); boom.play('save'); }).not.toThrow();
    const ctx = fakeContext();
    const e = engine(ctx);
    ctx.createOscillator = () => { throw new Error('refused'); };
    expect(() => e.play('save')).not.toThrow();
  });

  it('remembers mute between visits, and notifies listeners', () => {
    const storage = memory();
    const a = engine(fakeContext(), storage);
    const heard = [];
    a.onChange((muted) => heard.push(muted));
    expect(a.toggleMute()).toBe(true);
    expect(heard).toEqual([true]);
    expect(JSON.parse(storage.getItem(AUDIO_KEY)).muted).toBe(true);
    expect(new AudioEngine({ createContext: () => null, storage }).muted).toBe(true);
    expect(new AudioEngine({ createContext: () => null, storage: { getItem: () => '{oops', setItem() {} } }).muted).toBe(false);
  });

  it('keeps the same ambience running and swaps it when it changes', () => {
    const ctx = fakeContext();
    const e = engine(ctx);
    e.ambience(['wind']);
    const first = e.live;
    const count = ctx.made.oscillators;
    e.ambience(['wind']);
    expect(e.live).toBe(first);
    expect(ctx.made.oscillators).toBe(count);
    e.ambience(['rift']);
    expect(e.live.key).toBe('rift');
    e.ambience([]);
    expect(e.live).toBeNull();
  });

  it('starts the ambience that was asked for before the first click', () => {
    const ctx = fakeContext('suspended');
    const e = new AudioEngine({ createContext: () => ctx, storage: memory(), random: () => 0.5 });
    e.ambience(['night']);
    expect(e.live).toBeNull();
    e.unlock();
    expect(e.live.key).toBe('night');
  });
});

describe('vidro quebrando e sala com eco', () => {
  it('a fenda tem sons de quebra próprios', () => {
    for (const name of ['glassTick', 'glassCrack', 'glassShatter', 'tear', 'eyeOpen', 'whispers']) expect(SOUND_NAMES).toContain(name);
    expect(SOUNDS.glassShatter.layers.length).toBeGreaterThan(20);
    expect(SOUNDS.glassShatter.verb).toBeGreaterThan(0);
  });
  it('manda para o eco e distorce quando o navegador sabe fazer isso', () => {
    const ctx = fakeContext();
    const made = { convolver: 0, shaper: 0 };
    const node = (extra) => ({ connect: (to) => to, ...extra });
    ctx.createConvolver = () => (made.convolver++, node({}));
    ctx.createWaveShaper = () => (made.shaper++, node({}));
    const e = engine(ctx);
    e.play('tear');
    expect(made.convolver).toBe(1);
    expect(made.shaper).toBeGreaterThan(0);
  });
});
