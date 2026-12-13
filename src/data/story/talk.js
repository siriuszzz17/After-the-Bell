// Atalhos para escrever as cenas.
const who = (speaker) => (text) => ({ speaker, text });
export const eu = who('Você');
export const zack = who('Zack');
export const emy = who('Emy');
export const mae = who('Mãe');
export const velho = who('???');
export const nobilis = who('Nobilis');
export const helena = who('Dra. Helena');
export const orlando = who('Orlando');
export const bia = who('Bia');
export const tomas = who('Seu Tomás');
export const davi = who('Davi');
export const caio = who('Caio');
export const marta = who('Marta');
export const alvaro = who('Seu Álvaro');
export const lia = who('Lia');
export const cida = who('Dona Cida');
export const jonas = who('Jonas');
export const vera = who('Vera');
export const claudio = who('Cláudio');
export const renan = who('Renan');
export const rute = who('Rute');
export const narra = (text) => ({ text });

// Passos
export const say = (...lines) => ({ say: lines });
export const show = (...panels) => ({ show: panels });
export const quadro = (art, text, extra = {}) => ({ art, text, ...extra });
export const fala = (art, speaker, text, extra = {}) => ({ art, speaker, text, ...extra });
export const ask = (id, prompt, ...options) => ({ ask: { id, prompt, options: options.map(([value, label]) => ({ value, label })) } });
// passo que só acontece se a condição valer
export const when = (cond, ...steps) => ({ when: cond, steps });
export const run = (fn) => ({ run: fn });
export const fight = (enemy) => ({ fight: enemy });
export const chose = (id, value) => (story) => story.choices?.[id] === value;
