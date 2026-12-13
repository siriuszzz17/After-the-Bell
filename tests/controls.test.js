import { describe, it, expect } from 'vitest';
import { adaptHint, clampButton, defaultKeys, DEFAULT_LAYOUT, keyName, loadControls, rebind, translate } from '../src/logic/controls.js';

describe('controles', () => {
  it('a tecla nova faz o papel da ação e a antiga deixa de fazer', () => {
    const keys = rebind(defaultKeys(), 'attack', 'KeyX');
    expect(translate(keys, 'KeyX')).toBe('attack');
    expect(translate(keys, 'KeyJ')).toBe(null); // engolida
    expect(translate(keys, 'Enter')).toBe(undefined); // passa direto
  });

  it('pegar a tecla de outra ação troca as duas', () => {
    const keys = rebind(defaultKeys(), 'attack', 'KeyE');
    expect(keys.attack).toBe('KeyE');
    expect(keys.interact).toBe('KeyJ');
  });

  it('as setas andam sempre, a não ser que ganhem outro papel', () => {
    expect(translate(rebind(defaultKeys(), 'up', 'KeyI'), 'ArrowUp')).toBe(undefined);
    expect(translate(rebind(defaultKeys(), 'attack', 'ArrowUp'), 'ArrowUp')).toBe('attack');
  });

  it('Esc e Enter não podem ser remapeadas', () => {
    expect(rebind(defaultKeys(), 'attack', 'Escape')).toEqual(defaultKeys());
  });

  it('salvamento estragado volta ao padrão, e botão nunca sai da tela', () => {
    expect(loadControls('{lixo').keys).toEqual(defaultKeys());
    expect(loadControls(null).layout).toEqual(DEFAULT_LAYOUT);
    expect(clampButton({ x: 2, y: -1, size: 9, opacity: 0 })).toEqual({ x: 0.97, y: 0.03, size: 1.8, opacity: 0.2 });
  });

  it('os avisos falam do botão no celular e da tecla escolhida no computador', () => {
    const keys = rebind(defaultKeys(), 'interact', 'KeyF');
    expect(adaptHint('Aperte E nela.', { keys })).toBe('Aperte F nela.');
    expect(adaptHint('Segure E para andar.', { keys, touch: true })).toBe('Segure Ação para andar.');
    expect(adaptHint('E para tentar de novo', { keys, touch: true })).toBe('Ação para tentar de novo');
    expect(adaptHint('E ou J golpear', { keys, touch: true })).toBe('Golpe para atacar');
    expect(adaptHint('E, se eu deixar aqui, E para onde?', { keys, touch: true })).toBe('E, se eu deixar aqui, E para onde?');
    expect(keyName('Space')).toBe('Espaço');
  });
});
