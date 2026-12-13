// Cenas da história declaradas em dados (sem Phaser). Uma cena tem onde e quando acontece e uma lista de passos:
// falas, quadros pintados, escolha, luta ou mudança na história. scenes/beatScript.js toca os passos.
import { BEATS } from '../data/story/index.js';

export const beatKey = (id) => `beat:${id}`;
export const beatDone = (story, id) => story.seen.includes(beatKey(id));
export const markBeat = (story, id) => (beatDone(story, id) ? story : { ...story, seen: [...story.seen, beatKey(id)] });

const ready = (beat, story, core) => !beatDone(story, beat.id) && (!beat.when || beat.when(story, core));
const onMap = (beat, mapId) => [beat.map].flat().includes(mapId);

// A cena que dispara ao entrar no lugar (sem `talk`) ou ao falar com alguém/algo (`talk` = a interação).
export const pendingBeat = (story, core, mapId, talk = null, beats = BEATS) =>
  beats.find((b) => (b.talk ?? null) === talk && onMap(b, mapId) && ready(b, story, core)) ?? null;

// O que a história pede agora: a primeira cena principal que já pode acontecer e tem destino escrito.
export const beatGoal = (story, core, beats = BEATS) => beats.find((b) => b.goal && ready(b, story, core))?.goal ?? null;

// Um valor de passo pode depender da história: texto fixo ou função.
export const resolve = (value, story, core) => (typeof value === 'function' ? value(story, core) : value);
