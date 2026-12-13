import { createSaveSlots } from '../logic/saveGame.js';

// Os saves moram no armazenamento do navegador (localStorage). Para trocar por arquivos no futuro
// (Electron), basta passar outro `storage` com getItem/setItem/removeItem.
export const saves = createSaveSlots();
