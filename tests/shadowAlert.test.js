import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/scenes/aftermathFx.js', () => ({ alert: vi.fn(), burst: vi.fn(), calm: () => false }));
vi.mock('phaser', () => ({ default: { Scene: class {}, Scenes: { Events: {} }, Cameras: { Scene2D: { Events: {} } } } }));
vi.hoisted(() => { globalThis.window = { matchMedia: () => ({ matches: false }) }; globalThis.Phaser = {}; });
vi.mock('../src/audio/index.js', () => ({ audio: { play() {} } }));
const { alert } = await import('../src/scenes/aftermathFx.js');
const { wildsScript } = await import('../src/scenes/wildsScript.js');
const { skirmishScript } = await import('../src/scenes/skirmishScript.js');

const shadow = (id, x) => ({ id, monster: id, enemy: 'sombra-fraca', x, y: 0 });
const scene = (objects) => ({
  ...wildsScript, ...skirmishScript,
  map: { objects }, player: { x: 0, y: 0 }, shown: new Set(), engaged: new Set(), bouts: new Map(),
  monsters: new Map(objects.map((o) => [o.id, { sprite: { setAlpha() {} } }])),
  registry: { get: () => null }, summonShadow: () => 0, unborn: () => 0, sprite: {},
});

describe('aviso de sombra', () => {
  it('toca uma vez: quando ela surge, não de novo quando vem atrás', () => {
    alert.mockClear();
    const s = scene([shadow('a', 5)]);
    s.revealNear();
    s.engage(s.map.objects[0], { name: 'Sombra Errante' });
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it('duas surgindo no mesmo passo dão um aviso só', () => {
    alert.mockClear();
    scene([shadow('a', 5), shadow('b', 6)]).revealNear();
    expect(alert).toHaveBeenCalledTimes(1);
  });
});
