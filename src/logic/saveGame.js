import { MAPS } from '../data/maps.js';
import { CORE_STAGES, createCore, STAGE_NAMES } from '../systems/CoreSystem.js';
import { createStoryState } from './StoryState.js';

// Salvamento: só dados e validação, sem Phaser. O armazenamento entra por parâmetro
// (navegador: localStorage; no .exe com Electron, o mesmo localStorage ou um arquivo).
export const SAVE_VERSION = 1;
export const SAVE_KEY = 'after-the-bell:save';

const FACINGS = ['up', 'down', 'left', 'right'];
const PLACES = {
  bedroom: 'Quarto', kitchen: 'Cozinha', livingroom: 'Sala de estar', street: 'Rua', hall: 'Corredor da escola',
  classroom: 'Sala de aula', elderhouse: 'Casa do velho', wilds: 'Campos da Fenda',
};

const copy = (value) => JSON.parse(JSON.stringify(value));

export function snapshot({ story, core, where, now = Date.now() }) {
  return copy({
    version: SAVE_VERSION,
    savedAt: now,
    where: { mapId: where.mapId, x: where.x, y: where.y, facing: where.facing },
    story,
    core: core ?? null,
  });
}

// Devolve { story, core, where } pronto para usar, ou null se o save estiver quebrado.
// Campos criados depois do save recebem o valor padrão, então saves antigos continuam valendo.
export function restore(save) {
  if (!save || typeof save !== 'object' || save.version !== SAVE_VERSION) return null;
  const { where, story, core } = save;
  if (!where || !MAPS[where.mapId] || !Number.isInteger(where.x) || !Number.isInteger(where.y) || !FACINGS.includes(where.facing)) return null;
  if (!story || typeof story !== 'object' || !Array.isArray(story.seen)) return null;
  if (core !== null && core !== undefined) {
    if (typeof core !== 'object' || !CORE_STAGES.includes(core.stage)) return null;
  }
  return {
    where: { mapId: where.mapId, x: where.x, y: where.y, facing: where.facing },
    story: { ...createStoryState(), ...copy(story) },
    core: core ? { ...createCore(), ...copy(core) } : null,
  };
}

export function describeSave(save) {
  return {
    place: PLACES[save.where.mapId] ?? '',
    core: save.core ? STAGE_NAMES[save.core.stage] : '',
    savedAt: save.savedAt,
  };
}

// Guarda e lê o save. Nunca lança: se o aparelho não deixar gravar, devolve false.
export function createSaveStore(storage = globalThis.localStorage, key = SAVE_KEY) {
  const read = () => {
    try {
      const text = storage?.getItem(key);
      return text ? JSON.parse(text) : null;
    } catch {
      return null;
    }
  };
  return {
    write(save) {
      try {
        storage.setItem(key, JSON.stringify(save));
        return true;
      } catch {
        return false;
      }
    },
    read,
    exists: () => restore(read()) !== null,
    clear() {
      try {
        storage?.removeItem(key);
      } catch {
        // sem acesso ao armazenamento: nada a apagar
      }
    },
  };
}
