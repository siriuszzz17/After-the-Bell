import { CORE_STAGES } from '../systems/CoreSystem.js';

// Os arcos da história. O jogo salva sozinho só quando um arco novo começa;
// no resto do tempo, o jogador salva pelo menu (Esc). Sem Phaser.
const atLeast = (core, stage) => Boolean(core) && CORE_STAGES.indexOf(core.stage) >= CORE_STAGES.indexOf(stage);

export const ARCS = [
  { id: 'manha', name: 'A manhã', reached: () => true },
  { id: 'fenda', name: 'A fenda', reached: (s) => s.riftOpened },
  { id: 'despertar', name: 'O despertar', reached: (s) => s.coreAwakened },
  { id: 'volta', name: 'A volta para casa', reached: (s) => s.escapedSchool },
  { id: 'noite', name: 'A noite', reached: (s) => s.night || s.dayTwo },
  { id: 'campos', name: 'Os Campos da Fenda', reached: (s) => s.dayTwo },
  { id: 'corrompido', name: 'O Núcleo Corrompido', reached: (s, c) => s.dayTwo && atLeast(c, 'corrompido') },
  { id: 'retorno', name: 'O retorno', reached: (s) => s.homeward },
  { id: 'praca', name: 'A Praça do Relógio', reached: (s) => s.reunited },
  { id: 'farm', name: 'As sombras voltam', reached: (s) => s.farmOpen },
  { id: 'escola', name: 'A escola vazia', reached: (s) => s.schoolOpen },
  { id: 'telhado', name: 'O Telhado', reached: (s) => s.roofDone },
  { id: 'defesa', name: 'A praça resiste', reached: (s) => s.plazaDefended },
  { id: 'dias', name: 'Os Dias Contados', reached: (s) => s.ch4Open },
  { id: 'convidado', name: 'O Convidado', reached: (s) => s.ch4Done },
  { id: 'energizado', name: 'O Núcleo Energizado', reached: (s, c) => s.farmOpen && atLeast(c, 'energizado') },
  { id: 'puro', name: 'O Núcleo Puro', reached: (s, c) => s.farmOpen && atLeast(c, 'puro') },
  { id: 'supremo', name: 'O Núcleo Supremo', reached: (s, c) => s.farmOpen && atLeast(c, 'supremo') },
  { id: 'salao', name: 'O Salão do Sino', reached: (s) => s.nobilisBack },
  ...[1, 2, 3, 4].map((n) => ({ id: 'sino-' + n, name: 'Os sinos (' + n + '/4)', reached: (s) => (s.bells?.length ?? 0) >= n })),
  { id: 'desperto', name: 'O outro', reached: (s) => Boolean(s.awakened) },
  { id: 'fim', name: 'Depois do Sino', reached: (s) => Boolean(s.ending) },
];

// O arco mais avançado que a história já alcançou.
export function arcOf(story, core = null) {
  let current = ARCS[0];
  for (const arc of ARCS) if (arc.reached(story, core)) current = arc;
  return current;
}

// Salva sozinho só quando o arco mudou desde o último save.
export const shouldAutosave = (savedArcId, story, core) => arcOf(story, core).id !== savedArcId;
