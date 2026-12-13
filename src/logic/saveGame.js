import { MAPS } from '../data/maps.js';
import { addItem, CORE_STAGES, createCore, STAGE_NAMES } from '../systems/CoreSystem.js';
import { estimateStrikes } from './limbo.js';
import { createStoryState } from './StoryState.js';

// Salvamento: só dados e validação, sem Phaser. O armazenamento entra por parâmetro
// (navegador: localStorage; no .exe com Electron, o mesmo localStorage ou um arquivo).
export const SAVE_VERSION = 1;
export const SAVE_KEY = 'after-the-bell:save';

const FACINGS = ['up', 'down', 'left', 'right'];
const PLACES = {
  bedroom: 'Quarto', kitchen: 'Cozinha', livingroom: 'Sala de estar', street: 'Rua', hall: 'Corredor da escola',
  classroom: 'Sala de aula', elderhouse: 'Casa do velho', wilds: 'Campos da Fenda',
  zackhouse: 'Casa do Zack', emyhouse: 'Casa da Emy', square: 'Praça do Relógio', clocktower: 'Torre do Relógio', schoolroof: 'Telhado da escola',
  avenue: 'Avenida do Leste', market: 'Mercado', clinic: 'Posto de Saúde', forest: 'Floresta', hospital: 'Hospital', metro: 'Metrô', dam: 'Represa', drowned: 'Bairro Afogado', bellhall: 'Salão do Sino',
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
  const loaded = { ...createStoryState(), ...copy(story) };
  if (typeof story.strikes !== 'number') loaded.strikes = estimateStrikes(loaded, core);
  // Saves de antes do capítulo 2: quem já passou do Corrompido não pode ficar sem sombras para caçar.
  if (core && CORE_STAGES.indexOf(core.stage) >= CORE_STAGES.indexOf('neutro') && !loaded.homeward) loaded.farmOpen = true;
  let loadedCore = core ? { ...createCore(), ...copy(core) } : null;
  // Antes o velho também levava ao Puro: quem ainda não despertou volta a Energizado (e ao cabelo preto).
  if (loadedCore && ['puro', 'supremo'].includes(loadedCore.stage) && !loaded.awakened && !loaded.ending) loadedCore.stage = 'energizado';
  const late = loadedCore && (loaded.bells?.length ?? 0) >= 2 && CORE_STAGES.indexOf(loadedCore.stage) < CORE_STAGES.indexOf('energizado');
  if (late && !loadedCore.items['essencia-branca']) loadedCore = addItem(loadedCore, 'essencia-branca');
  return {
    where: { mapId: where.mapId, x: where.x, y: where.y, facing: where.facing },
    savedAt: save.savedAt,
    story: loaded,
    core: loadedCore,
  };
}

export function describeSave(save) {
  return {
    place: PLACES[save.where.mapId] ?? '',
    core: save.core ? STAGE_NAMES[save.core.stage] : '',
    savedAt: save.savedAt,
  };
}

export const SLOT_COUNT = 3;

// Vários saves. O primeiro espaço usa a chave antiga, então o save de antes continua lá.
export function createSaveSlots(storage = globalThis.localStorage) {
  const stores = Array.from({ length: SLOT_COUNT }, (_, i) => createSaveStore(storage, i ? `${SAVE_KEY}:${i + 1}` : SAVE_KEY));
  let slot = 0;
  return {
    get slot() {
      return slot;
    },
    use(n) {
      if (stores[n]) slot = n;
    },
    write: (save) => stores[slot].write(save),
    read: () => stores[slot].read(),
    // Cada espaço já validado; vazio ou quebrado vira null.
    list: () => stores.map((store) => restore(store.read()) && store.read()),
    erase: (n) => stores[n]?.clear(),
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
