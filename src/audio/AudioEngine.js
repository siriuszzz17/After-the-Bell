import { SOUNDS } from './recipes.js';

export const AUDIO_KEY = 'after-the-bell:audio';

const defaultContext = () => {
  const Ctx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  return Ctx ? new Ctx() : null;
};
const defaultStorage = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

// Camadas contínuas do fundo sonoro. Cada uma devolve os nós que precisam parar depois.
const AMBIENCE = {
  // vento: ruído filtrado cuja faixa passeia devagar
  wind(ctx, out, noise) {
    const src = ctx.createBufferSource();
    src.buffer = noise;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.7;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const depth = ctx.createGain();
    depth.gain.value = 180;
    lfo.connect(depth).connect(filter.frequency);
    src.connect(filter).connect(gain).connect(out);
    src.start();
    lfo.start();
    return [src, lfo];
  },
  // a fenda respira: dois graves ligeiramente desafinados, que batem um contra o outro
  rift(ctx, out) {
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 190;
    filter.connect(gain).connect(out);
    const oscs = [55, 55.8, 82.4].map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 2 ? 'sine' : 'sawtooth';
      osc.frequency.value = freq;
      osc.connect(filter);
      osc.start();
      return osc;
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const depth = ctx.createGain();
    depth.gain.value = 0.02;
    lfo.connect(depth).connect(gain.gain);
    lfo.start();
    return [...oscs, lfo];
  },
  // grilos: um tom agudo ligado e desligado depressa
  night(ctx, out) {
    const osc = ctx.createOscillator();
    osc.frequency.value = 4300;
    const gate = ctx.createGain();
    gate.gain.value = 0.006;
    const pulse = ctx.createOscillator();
    pulse.type = 'square';
    pulse.frequency.value = 7;
    const depth = ctx.createGain();
    depth.gain.value = 0.006;
    pulse.connect(depth).connect(gate.gain);
    osc.connect(gate).connect(out);
    osc.start();
    pulse.start();
    return [osc, pulse];
  },
};

// Distorção suave: quanto maior `amount`, mais a onda é achatada.
const curves = new Map();
function driveCurve(amount) {
  if (!curves.has(amount)) {
    curves.set(amount, Float32Array.from({ length: 256 }, (_, i) => {
      const x = i / 127.5 - 1;
      return ((1 + amount) * x) / (1 + amount * Math.abs(x));
    }));
  }
  return curves.get(amount);
}

// Motor de som sobre Web Audio. Nunca lança: sem suporte, sem gesto do jogador ou mudo, só fica quieto.
export class AudioEngine {
  constructor({ createContext = defaultContext, storage = defaultStorage(), random = Math.random } = {}) {
    this.createContext = createContext;
    this.storage = storage;
    this.random = random;
    this.ctx = null;
    this.muted = false;
    this.volume = 0.7;
    this.listeners = new Set();
    this.recent = new Map();
    this.wanted = [];
    this.live = null;
    this.level = 1;
    this.load();
  }

  load() {
    try {
      const saved = JSON.parse(this.storage?.getItem(AUDIO_KEY) ?? 'null');
      if (saved && typeof saved === 'object') {
        this.muted = saved.muted === true;
        if (typeof saved.volume === 'number') this.volume = Math.min(1, Math.max(0, saved.volume));
      }
    } catch {
      // preferência ilegível: fica o padrão
    }
  }

  save() {
    try {
      this.storage?.setItem(AUDIO_KEY, JSON.stringify({ muted: this.muted, volume: this.volume }));
    } catch {
      // sem onde guardar: a escolha vale só nesta sessão
    }
  }

  // Navegadores só liberam o som depois de um gesto. Chame isso a cada tecla ou clique.
  unlock() {
    try {
      if (!this.ctx) this.build();
      if (this.ctx?.state === 'suspended') this.ctx.resume();
      if (this.ctx && this.wanted.length && !this.live) this.ambience(this.wanted);
    } catch {
      this.ctx = null;
    }
  }

  build() {
    const ctx = this.createContext();
    if (!ctx) return;
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : this.volume;
    // o compressor segura picos quando vários sons coincidem
    const squeeze = ctx.createDynamicsCompressor();
    this.sfx = ctx.createGain();
    this.bed = ctx.createGain();
    this.sfx.connect(squeeze);
    this.bed.connect(squeeze);
    squeeze.connect(this.master).connect(ctx.destination);
    const length = ctx.sampleRate * 2;
    this.noise = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = this.random() * 2 - 1;
    this.buildRoom(squeeze);
  }

  // O eco: uma sala de mentira, feita de ruído que morre em dois segundos.
  buildRoom(out) {
    const { ctx } = this;
    if (!ctx.createConvolver) return;
    const length = Math.floor(ctx.sampleRate * 2.2);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let channel = 0; channel < 2; channel++) {
      const data = impulse.getChannelData(channel);
      for (let i = 0; i < length; i++) data[i] = (this.random() * 2 - 1) * (1 - i / length) ** 3;
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    this.room = ctx.createGain();
    this.room.connect(room).connect(out);
  }

  get running() {
    return Boolean(this.ctx) && this.ctx.state === 'running';
  }

  play(name, { volume = 1, pitch = 1, delay = 0 } = {}) {
    const recipe = SOUNDS[name];
    if (!recipe || this.muted || !this.running) return;
    // o mesmo som duas vezes no mesmo instante só soma volume
    const now = this.ctx.currentTime;
    if (now - (this.recent.get(name) ?? -1) < 0.03) return;
    this.recent.set(name, now);
    try {
      const jitter = 1 + (this.random() * 2 - 1) * (recipe.vary ?? 0);
      let send = null;
      if (recipe.verb && this.room) {
        send = this.ctx.createGain();
        send.gain.value = recipe.verb;
        send.connect(this.room);
      }
      for (const layer of recipe.layers) this.layer(layer, now + delay, volume, pitch * jitter, send);
    } catch {
      // um nó recusado não pode derrubar o jogo
    }
  }

  layer(layer, start, volume, pitch, send) {
    const { ctx } = this;
    const t0 = start + (layer.at ?? 0);
    const t1 = t0 + layer.dur;
    const attack = Math.min(layer.attack ?? 0.004, layer.dur * 0.8);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(Math.max(layer.gain * volume, 0.0002), t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, t1);

    let source;
    if (layer.kind === 'tone') {
      source = ctx.createOscillator();
      source.type = layer.wave;
      source.frequency.setValueAtTime(layer.freq * pitch, t0);
      if (layer.to) source.frequency.exponentialRampToValueAtTime(layer.to * pitch, t1);
    } else {
      source = ctx.createBufferSource();
      source.buffer = this.noise;
      source.loopStart = this.random() * 1.5;
    }
    let node = source;
    if (layer.drive && ctx.createWaveShaper) {
      const shaper = ctx.createWaveShaper();
      shaper.curve = driveCurve(layer.drive);
      node.connect(shaper);
      node = shaper;
    }
    if (layer.filter) {
      const filter = ctx.createBiquadFilter();
      filter.type = layer.filter.type;
      filter.Q.value = layer.filter.q ?? 1;
      filter.frequency.setValueAtTime(layer.filter.freq, t0);
      if (layer.filter.to) filter.frequency.exponentialRampToValueAtTime(layer.filter.to, t1);
      node.connect(filter);
      node = filter;
    }
    node.connect(gain);
    gain.connect(this.sfx);
    if (send) gain.connect(send);
    if (layer.kind === 'noise') source.start(t0, source.loopStart, layer.dur + 0.05);
    else source.start(t0);
    if (layer.kind === 'tone') source.stop(t1 + 0.05);
  }

  // Fundo sonoro por lista de camadas. Pedir a mesma lista de novo não reinicia nada.
  ambience(kinds) {
    const key = kinds.join('+');
    this.wanted = kinds;
    if (!this.running) return;
    if (this.live?.key === key) return;
    this.stopAmbience();
    if (!kinds.length) return;
    const { ctx } = this;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.linearRampToValueAtTime(this.level, ctx.currentTime + 1.2);
    out.connect(this.bed);
    const nodes = kinds.flatMap((kind) => AMBIENCE[kind]?.(ctx, out, this.noise) ?? []);
    this.live = { key, out, nodes };
  }

  stopAmbience() {
    const old = this.live;
    this.live = null;
    if (!old) return;
    const { currentTime } = this.ctx;
    old.out.gain.cancelScheduledValues(currentTime);
    old.out.gain.setValueAtTime(old.out.gain.value, currentTime);
    old.out.gain.linearRampToValueAtTime(0.0001, currentTime + 0.6);
    for (const node of old.nodes) node.stop(currentTime + 0.7);
  }

  // Abaixa o fundo durante a batalha, por exemplo.
  ambienceLevel(level, seconds = 0.5) {
    this.level = level;
    if (!this.live || !this.running) return;
    const { currentTime } = this.ctx;
    this.live.out.gain.cancelScheduledValues(currentTime);
    this.live.out.gain.setValueAtTime(this.live.out.gain.value, currentTime);
    this.live.out.gain.linearRampToValueAtTime(level, currentTime + seconds);
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : this.volume;
    this.save();
    this.listeners.forEach((fn) => fn(this.muted));
    return this.muted;
  }

  onChange(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
}
