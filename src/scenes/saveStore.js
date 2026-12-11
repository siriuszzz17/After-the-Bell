import { createSaveStore } from '../logic/saveGame.js';

// O save mora no armazenamento do navegador (localStorage). Para trocar por arquivos no futuro
// (Electron), basta passar outro `storage` com getItem/setItem/removeItem.
export const saves = createSaveStore();
