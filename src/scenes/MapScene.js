import { labelOf } from '../controls.js';
import { wantsTouch } from '../touch.js';
import Phaser from 'phaser';
import { INTRO, LESSON } from '../data/dialogues.js';
import { heroLook } from '../logic/appearance.js';
import { companionsOf, partyFollows, placeBehind } from '../logic/followers.js';
import { regionLayers } from '../graphics/regionLayers.js';
import { terrainField, touches } from '../logic/terrain.js';
import { paintTerrain } from '../graphics/wildsArt.js';
import { surface } from '../graphics/sculpt.js';
import { upload } from '../graphics/upload.js';
import { interact, targetOf, tryStep } from '../logic/interaction.js';
import { WALL } from '../logic/map.js';
import { createPlayer, DIRECTIONS } from '../logic/player.js';
import { passThrough } from '../logic/StoryState.js';
import { looted, lootedType, mapFor } from '../logic/world.js';
import { stairsOf } from '../logic/stairs.js';
import { calm, sleepWisps } from './aftermathFx.js';
import { escapeScript } from './escapeScript.js';
import { feet, STEP_MS, TILE } from './grid.js';
import { chapterScript } from './chapterScript.js';
import { homeScript } from './homeScript.js';
import { lifeScript } from './lifeScript.js';
import { wildsScript } from './wildsScript.js';
import { chapter4Script } from './chapter4Script.js';
import { finalScript } from './finalScript.js';
import { sagaScript } from './sagaScript.js';
import { shelterScript } from './shelterScript.js';
import { worldScript } from './worldScript.js';
import { beatScript } from './beatScript.js';
import { storyActors } from './storyActors.js';
import { pendingBeat } from '../logic/beats.js';
import { stoneFx } from './stoneFx.js';
import { residentsFx } from './residentsFx.js';
import { applyMood } from './moodFx.js';
import { scatterGround } from '../graphics/ambientTextures.js';
import { covers } from '../logic/map.js';
import { arcOf, shouldAutosave } from '../logic/arcs.js';
import { snapshot } from '../logic/saveGame.js';
import { saves } from './saveStore.js';
import { PAL, panel, TEXT } from './uiKit.js';
import { skirmishScript } from './skirmishScript.js';
import { FONT } from './UIScene.js';
import { audio } from '../audio/index.js';
import { ambienceFor, interactSound, stepFor } from '../audio/recipes.js';

const FADE_MS = 180;
const CLIMB_MS = 1500; // a subida da escada
const CLIMB_STEPS = 7;
// Enfeites pendurados na parede do fundo.
const ON_WALL = new Set(['window', 'poster', 'notice-board', 'blackboard', 'clock', 'family-photo']);
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

export class MapScene extends Phaser.Scene {
  constructor() {
    super('map');
  }

  create({ mapId, x, y, facing, waking = false, said = null }) {
    this.mapId = mapId;
    // cada entrada no mapa sorteia de novo onde as sombras estão
    this.registry.set('story', { ...this.story, roam: Math.floor(Math.random() * 1e9) });
    this.map = mapFor(mapId, this.story, this.registry.get('core')?.affinity);
    this.player = { ...createPlayer(x, y), facing };
    this.ui = this.scene.get('ui');
    this.moving = false;
    this.leaving = false;
    this.blocked = null;
    this.seated = false;
    this.scripted = false;
    this.cardVeil = null;
    this.cardText = null;
    this.party = [];
    this.monsters = new Map();
    this.spared = new Set(); // sombras de que o jogador fugiu nesta visita
    this.stride = 1;
    this.registry.set('mapId', mapId);

    this.terrainQueue = []; // pedaços de chão fora da tela, para os próximos quadros
    if (this.map.theme) this.drawRegion();
    else if (this.map.outdoor) this.drawStreet();
    else this.drawRoom();
    this.drawDoors();
    this.objectImages = new Map(); // objetos com id, para sumirem da tela (worldScript.vanish)
    this.drawObjects();
    if (this.story.riftOpened) sleepWisps(this, this.map.objects, TILE);
    this.npcs = new Map(this.map.npcs.map((npc) => [npc.id, this.drawNpc(npc)]));
    this.shown = null;
    this.sprite = this.add.image(...feet(x, y), this.heroTexture()).setOrigin(0.5, 1);
    this.placeDepth();
    this.warmShadows();
    this.hideShadows(); // toda sombra fica escondida até se montar diante do herói
    this.drawPrompt();
    this.setupSkirmish();
    this.startRespawns();
    this.frameCamera();
    this.followLight = applyMood(this, this.mapId, this.story);
    // Na fuga e depois do reencontro, Zack e Emy seguem o herói (na torre, esperam lá embaixo).
    if (this.partyFollows() && mapId !== 'clocktower') {
      this.gatherParty(placeBehind(this.map, this.player, companionsOf(this.story).length));
    }
    this.startLife();
    this.startResidents();
    this.drawSupplies();
    const reporting = this.tellNight();
    this.tellArrival();
    this.announcePlace();

    this.keys = this.input.keyboard.addKeys({
      up: 'UP', down: 'DOWN', left: 'LEFT', right: 'RIGHT',
      w: 'W', a: 'A', s: 'S', d: 'D',
    });
    const onAction = (event) => {
      if (!event.repeat) this.action();
    };
    this.input.keyboard.on('keydown-E', onAction);
    this.input.keyboard.on('keydown-SPACE', onAction);
    this.input.keyboard.addCapture('SPACE');
    this.input.keyboard.on('keydown-ESC', (event) => !event.repeat && this.openPause());
    this.input.keyboard.on('keydown-I', (event) => !event.repeat && this.openPause('inventory'));
    this.input.keyboard.on('keydown-Q', (event) => !event.repeat && this.openJournal());
    this.input.keyboard.on('keydown-U', (event) => !event.repeat && !this.ui.isOpen && this.ui.toggleDetails());

    audio.ambience(ambienceFor(mapId, this.story));
    this.cameras.main.fadeIn(waking ? 900 : FADE_MS);
    if (waking) this.wakeUp();
    else this.autosave();
    // com um relato na tela, os eventos esperam ele fechar
    if (!reporting && !this.checkEvents() && !said) this.startBeat();
    if (said) this.say(said);
  }

  partyFollows() {
    return partyFollows(this.story, this.mapId);
  }

  // Grava o save agora, na posição atual. Devolve false se o aparelho não deixar.
  saveNow() {
    const { x, y, facing } = this.player;
    const saved = saves.write(
      snapshot({ story: this.story, core: this.registry.get('core'), where: { mapId: this.mapId, x, y, facing } }),
    );
    if (saved) this.registry.set('savedArc', arcOf(this.story, this.registry.get('core')).id);
    return saved;
  }

  // Salva sozinho só quando um arco novo começa (ver logic/arcs.js), e só em momentos calmos.
  // No resto do tempo, o jogador salva pelo menu (Esc).
  autosave() {
    if (this.registry.get('nosave') || this.chased() || this.scripted || this.seated || this.leaving || this.moving || this.ui.isOpen) return;
    const core = this.registry.get('core');
    if (!shouldAutosave(this.registry.get('savedArc'), this.story, core)) return;
    if (this.saveNow()) this.ui.saved();
  }

  // O menu de pausa (Esc). Não abre no meio de conversa, cena ou troca de mapa.
  openPause(tab = null) {
    if (this.ui.isOpen || this.scripted || this.leaving || this.seated || this.cornered()) return;
    audio.play('menuSelect');
    this.ui.hideDetails();
    this.scene.setVisible(false, 'ui');
    this.scene.launch('pause', { from: this, tab });
    this.scene.pause();
  }

  get story() {
    return this.registry.get('story');
  }

  // Muda a história e o mapa que dela depende.
  setStory(story) {
    this.registry.set('story', story);
    this.map = mapFor(this.mapId, story, this.registry.get('core')?.affinity);
    this.liftSpots();
    this.dropLooted();
    if (this.mapId === 'square' && this.residents) this.copyNpcs();
  }

  // O que acabou de ser saqueado sai da tela, ou fica vazio.
  dropLooted() {
    for (const [object, image] of this.lootImages ?? []) {
      if (!looted(object, this.story)) continue;
      const type = lootedType(object.type);
      if (!type) image.destroy();
      else if (type !== object.type) image.setTexture(type);
      this.lootImages.delete(object);
    }
  }

  // Mapas menores que a tela ficam centralizados; os maiores seguem o jogador.
  frameCamera() {
    const camera = this.cameras.main;
    const [width, height] = [this.map.width * TILE, this.map.height * TILE];
    const x = Math.min(0, (width - this.scale.width) / 2);
    const y = Math.min(0, (height - this.scale.height) / 2);
    camera.setBounds(x, y, Math.max(width, this.scale.width), Math.max(height, this.scale.height));
    camera.startFollow(this.sprite, true);
  }

  wakeUp() {
    const bed = this.map.objects.find((o) => o.type === 'bed');
    const sleeper = this.add
      .image(bed.x * TILE, (bed.y + bed.h) * TILE, 'sleeper')
      .setOrigin(0, 1)
      .setDepth((bed.y + bed.h) * TILE + 1);
    this.sprite.setVisible(false);
    this.say(INTRO, () => {
      sleeper.destroy();
      this.sprite.setVisible(true);
    });
  }

  say(lines, onClose) {
    const lowOnScreen = this.sprite.y - this.cameras.main.scrollY > 320;
    // O retrato fica do lado oposto ao do personagem, para não escondê-lo.
    const onLeft = this.sprite.x - this.cameras.main.scrollX < 240;
    this.ui.open(lines, onClose, lowOnScreen, onLeft);
  }

  // Pano de fundo atrás da sala e uma sombra suave em volta dela.
  drawBackdrop() {
    this.add.image(0, 0, 'backdrop').setOrigin(0).setScrollFactor(0).setDepth(-20);
    const { map } = this;
    const glow = this.add.graphics().setDepth(-6);
    const [w, h] = [map.width * TILE, map.height * TILE];
    for (let i = 4; i >= 1; i--) glow.fillStyle(0x000000, 0.08).fillRect(-i * 5, -i * 5, w + i * 10, h + i * 12);
  }

  // O chão fica um pouco mais escuro junto às paredes, e a luz das janelas cai em feixes.
  drawRoomLight() {
    const { map } = this;
    const g = this.add.graphics().setDepth(-1.5);
    const top = 2 * TILE;
    for (let i = 0; i < 8; i++) g.fillStyle(0x1e1220, 0.22 - i * 0.026).fillRect(TILE, top + i * 2, (map.width - 2) * TILE, 2);
    for (let i = 0; i < 6; i++) {
      g.fillStyle(0x1e1220, 0.16 - i * 0.026);
      g.fillRect(TILE + i * 2, top, 2, (map.height - 3) * TILE);
      g.fillRect((map.width - 1) * TILE - (i + 1) * 2, top, 2, (map.height - 3) * TILE);
    }
    if (this.story.riftOpened) return;
    for (const win of map.objects.filter((o) => o.type === 'window')) {
      const [x0, x1] = [win.x * TILE + 4, (win.x + (win.w ?? 1)) * TILE - 4];
      for (const [shift, alpha] of [[0, 0.09], [10, 0.06]]) {
        g.fillStyle(0xfff1c9, alpha);
        g.fillPoints([
          { x: x0, y: top }, { x: x1, y: top },
          { x: x1 + TILE * 1.1 + shift, y: top + TILE * 4.5 }, { x: x0 + TILE * 1.1 + shift, y: top + TILE * 4.5 },
        ], true);
      }
    }
  }

  drawRoom() {
    const { map } = this;
    this.drawBackdrop();
    this.add.tileSprite(0, 0, map.width * TILE, map.height * TILE, `floor-${map.floor}`).setOrigin(0).setDepth(-3);

    // Parede do fundo (2 tiles de altura) e bordas escuras nos outros lados.
    const trim = this.add.graphics().setDepth(-1);
    for (let x = 1; x < map.width - 1; x++) {
      this.add.image(x * TILE, 0, map.wall).setOrigin(0).setDepth(-2);
    }
    map.rows.forEach((row, y) => {
      [...row].forEach((tile, x) => {
        const side = x === 0 || x === map.width - 1 || y === map.height - 1;
        if (tile !== WALL || !side) return;
        const [px, py] = [x * TILE, y * TILE];
        const flat = y === map.height - 1;
        // tudo é desenhado "em pé"; a parede de baixo é o mesmo desenho deitado
        const bar = (color, at, size, from = 0, length = TILE) => {
          trim.fillStyle(color);
          if (flat) trim.fillRect(px + from, py + at, length, size);
          else trim.fillRect(px + (x === 0 ? TILE - at - size : at), py + from, size, length);
        };
        bar(0x1e131c, 0, TILE);
        bar(0x4a3240, 2, TILE - 2); // corpo de madeira escura
        bar(0x8a5c46, 0, 5); // moldura junto ao chão
        bar(0xc08a5c, 1, 1);
        bar(0x1e131c, 5, 2);
        for (const from of [2, 18]) {
          bar(0x2e1e2a, 10, 18, from, 13); // almofada
          bar(0x5c4050, 11, 15, from + 1, 11);
          bar(0x70505e, 11, 1, from + 1, 11);
          bar(0x70505e, 11, 15, from + 1, 1);
        }
        bar(0x1e131c, TILE - 2, 2);
      });
    });
    this.drawRoomLight();
  }

  // Regiões dos sinos: cada tile é desenhado, inclusive as paredes de dentro e a água.
  drawRegion() {
    const { map } = this;
    this.drawBackdrop();
    // milhares de peças assadas numa textura só: o chão fica detalhado sem pesar a cada quadro
    const { images, shades, washes, floors } = regionLayers(map);
    const key = `ground-of-${this.mapId}`;
    if (this.textures.exists(key)) this.textures.remove(key);
    const texture = this.textures.createCanvas(key, map.rows[0].length * TILE, map.rows.length * TILE);
    const ctx = texture.getContext();
    const stamp = (list) => list.forEach((i) => ctx.drawImage(this.textures.get(i.key).getSourceImage(), i.x, i.y));
    const box = (x, y, w, h, color, alpha) => {
      ctx.fillStyle = `rgba(${color >> 16}, ${(color >> 8) & 255}, ${color & 255}, ${alpha})`;
      ctx.fillRect(x, y, w, h);
    };
    stamp(images.slice(0, floors));
    for (const w of washes) box(w.x, w.y, w.size, w.size, w.color, w.alpha);
    for (const { x, y, side } of shades) {
      if (side === 'top') [0.42, 0.28, 0.14].forEach((a, i) => box(x, y + i * 4, TILE, 4, 0x0a0414, a));
      if (side === 'left') [0.36, 0.2, 0.09].forEach((a, i) => box(x + i * 3, y, 3, TILE, 0x0a0414, a));
      if (side === 'right') [0.22, 0.1].forEach((a, i) => box(x + TILE - 3 - i * 3, y, 3, TILE, 0x0a0414, a));
      if (side === 'rim-north') { box(x, y, TILE, 2, 0xfff2c8, 0.34); box(x, y + 2, TILE, 2, 0x0a0414, 0.5); }
      if (side === 'rim-south') { box(x, y + TILE - 3, TILE, 2, 0xfff2c8, 0.3); box(x, y + TILE - 1, TILE, 1, 0x0a0414, 0.6); }
      if (side === 'rim-west') { box(x, y, 2, TILE, 0xfff2c8, 0.3); box(x + 2, y, 2, TILE, 0x0a0414, 0.45); }
      if (side === 'rim-east') { box(x + TILE - 2, y, 2, TILE, 0xfff2c8, 0.3); box(x + TILE - 4, y, 2, TILE, 0x0a0414, 0.45); }
    }
    stamp(images.slice(floors));
    texture.refresh();
    this.add.image(0, 0, key).setOrigin(0).setDepth(-3);
  }

  // Do menu de pausa: apaga a tela e vai para o lugar de fora.
  leaveTo(spot) {
    this.leaving = true;
    this.cameras.main.fadeOut(400);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart(spot));
  }

  drawStreet() {
    const isRoad = (t) => t === 'a' || t === 'z' || t === 'r' || t === 'y';
    const { map } = this;
    const lines = this.add.graphics().setDepth(-2);
    map.rows.forEach((row, y) => {
      [...row].forEach((tile, x) => {
        // metade dos tiles espelhada, para o chão não repetir em grade
        // trilha e corrupção vão por cima da grama, com contorno suave (drawTerrain)
        const under = 'dcwi'.includes(tile) ? 'g' : tile;
        this.add.image(x * TILE, y * TILE, `ground-${under}`).setOrigin(0).setDepth(-3).setFlipX((under === 'g' || under === 'p') && (x * 7 + y * 13) % 5 < 2);
        if (!isRoad(tile)) return;
        // fora do mapa conta como estrada: ela continua no vizinho
        const at = (dx, dy) => isRoad(map.rows[y + dy]?.[x + dx] ?? 'r');
        const [px, py] = [x * TILE, y * TILE];
        const curb = (cx, cy, w, h) => {
          lines.fillStyle(0x2a2636).fillRect(cx - (w < h ? 1 : 0), cy - (h < w ? 1 : 0), w + (w < h ? 2 : 0), h + (h < w ? 2 : 0));
          lines.fillStyle(0xd8d2c4).fillRect(cx, cy, w, h);
          lines.fillStyle(0x8e887e);
          for (let i = 6; i < TILE; i += 11) lines.fillRect(w < h ? cx : cx + i, w < h ? cy + i : cy, w < h ? w : 1, w < h ? 1 : h);
        };
        if (!at(-1, 0)) curb(px, py, 5, TILE);
        if (!at(1, 0)) curb(px + TILE - 5, py, 5, TILE);
        if (!at(0, -1)) curb(px, py, TILE, 5);
        if (!at(0, 1)) curb(px, py + TILE - 5, TILE, 5);
        if (tile !== 'r' && tile !== 'a') return;
        // tracejado no meio: estrada de quatro (em pé) ou de três (deitada) tiles
        lines.fillStyle(0xf2c14e);
        if (at(-1, 0) && at(-2, 0) && at(1, 0) && !at(-3, 0) && !at(2, 0) && at(0, -1) && at(0, 1)) lines.fillRect(px - 2, py + 6, 4, 18);
        if (at(0, -1) && at(0, 1) && !at(0, -2) && !at(0, 2) && at(-1, 0) && at(1, 0)) lines.fillRect(px + 6, py + TILE / 2 - 2, 18, 4);
      });
    });
    this.drawTerrain(map, 'c', -2.7);
    this.drawTerrain(map, 'w', -2.65);
    this.drawTerrain(map, 'i', -2.64);
    this.drawTerrain(map, 'd', -2.6);
    // tufos, trevos e pedrinhas pelo chão, fora de onde há objetos
    const under = (x, y) => map.objects.some((o) => covers(o, x, y));
    const dry = this.mapId === 'wilds';
    for (const bit of scatterGround(map, TILE, under, { density: dry ? 0.1 : 0.14, dry })) {
      this.add.image(bit.x, bit.y, bit.key).setOrigin(0, 1).setDepth(-2.5);
    }
    const school = map.objects.find((o) => o.type === 'school');
    if (school) this.label((school.x + school.w / 2) * TILE, 50, 'ESCOLA', (school.y + school.h) * TILE + 1);
    for (const { text, x, y } of map.labels ?? []) this.label(x * TILE, y * TILE, text, (y + 1) * TILE + 1);
  }

  // Pintado em blocos de 8x8 tiles, uma vez por mapa; as visitas seguintes reaproveitam as texturas.
  // Na entrada só o que aparece na tela; o resto é pintado um bloco por quadro (paintPending).
  drawTerrain(map, tile, depth) {
    if (!map.rows.some((row) => row.includes(tile))) return;
    const side = 8;
    const field = terrainField(map.rows, tile, TILE);
    for (let y = 0; y < map.height; y += side) {
      for (let x = 0; x < map.width; x += side) {
        if (!touches(map.rows, tile, x, y, side)) continue;
        // o gelo muda o mapa: cada abertura pede textura nova
        const version = this.story.seen.filter((id) => id.startsWith('spell-')).length;
        const key = `terrain-${this.mapId}-${tile}-${x}-${y}-${version}`;
        const paint = () => {
          if (!this.textures.exists(key)) {
            const s = surface(Math.min(side, map.width - x) * TILE, Math.min(side, map.height - y) * TILE);
            paintTerrain(s, tile, field, x * TILE, y * TILE);
            upload(this, key, s);
          }
          this.add.image(x * TILE, y * TILE, key).setOrigin(0).setDepth(depth);
        };
        // a câmera segue o herói e para nas bordas do mapa: a tela nunca passa disto
        const near = (from, hero, view, size) => (from + side) * TILE > Math.min(hero - view / 2, size - view) && from * TILE < Math.max(hero + view / 2, view);
        const onScreen = near(x, (this.player.x + 0.5) * TILE, this.scale.width, map.width * TILE)
          && near(y, (this.player.y + 0.5) * TILE, this.scale.height, map.height * TILE);
        if (onScreen || this.textures.exists(key)) paint();
        else this.terrainQueue.push(paint);
      }
    }
  }

  paintPending() {
    this.terrainQueue?.shift()?.();
  }

  label(x, y, text, depth) {
    this.add
      .text(x, y, text, { fontFamily: FONT, fontSize: '22px', color: '#fff6e0' })
      .setOrigin(0.5)
      .setDepth(depth);
  }

  drawDoors() {
    if (this.map.outdoor) return; // as portas da rua fazem parte das fachadas
    for (const door of this.map.doors) {
      const bottom = door.y === this.map.height - 1;
      this.add
        .image(door.x * TILE, (bottom ? door.y : door.y - 1) * TILE, bottom ? 'door-bottom' : 'door-top')
        .setOrigin(0)
        .setDepth(0);
      if (door.targetMap === 'classroom') {
        this.add.rectangle((door.x + 0.5) * TILE, 6, 60, 18, 0x2a1c24).setDepth(0);
        this.label((door.x + 0.5) * TILE, 6, 'SALA 3', 1);
      }
    }
  }

  drawObjects() {
    this.lootImages = new Map();
    for (const object of this.map.objects) {
      const { type, x, y, w = 1, h = 1 } = object;
      const bottom = (y + h) * TILE;
      if (object.monster) {
        this.addMonster(object);
        continue;
      }
      if (type.startsWith('mate-')) {
        this.add.image(...feet(x, y), `${type}-up-0`).setOrigin(0.5, 1).setDepth(bottom + 1);
        continue;
      }
      if (type === 'school-desk') {
        // O aluno senta entre o tampo e o encosto da cadeira.
        this.add.image(x * TILE, (y + 1) * TILE, type).setOrigin(0, 1).setDepth((y + 1) * TILE);
        this.add.image(x * TILE, bottom, 'school-chair').setOrigin(0, 1).setDepth(bottom + 2);
        continue;
      }
      const key = type === 'counter' && w === 2 ? 'counter-wide' : type;
      const image = this.add.image(x * TILE, ON_WALL.has(type) ? bottom - 12 : bottom, key).setOrigin(0, 1);
      // Decoração plana fica sempre sob os personagens.
      image.setDepth(object.solid === false ? 1 : bottom);
      if (object.id === 'bell-stone') this.lightStone(object, image);
      if (object.id) this.objectImages.set(object.id, image);
      if (object.interact) this.lootImages.set(object, image);
    }
  }

  drawNpc(npc) {
    const sprite = this.add.image(...feet(npc.x, npc.y), `${npc.id}-${npc.facing}-0`).setOrigin(0.5, 1);
    sprite.setScale(npc.scale ?? 1);
    return sprite.setDepth((npc.y + 1) * TILE);
  }

  // O aviso de interação: uma tecla E num quadro dourado, com uma setinha para o alvo.
  drawPrompt() {
    const cap = this.add.graphics();
    panel(cap, -15, -37, 30, 28, { studs: false, tone: PAL.mid });
    cap.fillStyle(PAL.void).fillTriangle(-6, -9, 6, -9, 0, -2);
    cap.fillStyle(PAL.gold).fillTriangle(-4, -9, 4, -9, 0, -4);
    const label = this.add
      .text(0, -23, wantsTouch() ? '!' : labelOf('interact'), { fontFamily: FONT, fontSize: '24px', color: TEXT.cream })
      .setOrigin(0.5);
    this.tweens.add({ targets: [cap, label], y: '+=3', duration: 480, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.prompt = this.add.container(0, 0, [cap, label]).setDepth(10000).setVisible(false);
  }

  heroTexture(step = 0) {
    if (step === 0 && this.time.now < (this.blinkUntil ?? 0)) step = 3;
    return `${heroLook(this.story, this.registry.get('core'))}-${this.player.facing}-${step}`;
  }

  placeDepth() {
    this.sprite.setDepth(this.sprite.y + 3);
  }

  get busy() {
    return this.moving || this.leaving || this.seated || this.scripted || this.ui.isOpen;
  }

  action() {
    if (this.leaving) return;
    if (this.ui.isOpen) return this.ui.next();
    // com uma sombra atrás, a tecla de ação é golpe
    if (this.chased()) return this.queueStrike();
    if (this.moving || this.seated || this.scripted) return;

    const result = interact(this.map, this.player, this.story);
    if (!result) return;
    // uma cena da história toma o lugar da fala de sempre
    if (pendingBeat(this.story, this.registry.get('core'), this.mapId, result.target.interact)) {
      this.faceNpc(result.target);
      return this.startBeat(result.target.interact);
    }
    const eats = !this.story.hasAteBreakfast && result.story.hasAteBreakfast;
    audio.play(eats ? 'eat' : interactSound(result.target.interact));
    this.faceNpc(result.target);
    if (result.effect === 'sit') {
      this.seated = true;
      this.say(result.lines, () => this.sitDown(result));
      return;
    }
    // O estado só muda quando a conversa termina.
    this.say(result.lines, () => {
      this.setStory(result.story);
      this.sprite.setTexture(this.heroTexture());
      if (!result.effect) this.autosave();
      else this[result.effect](result.target);
    });
  }

  sitDown({ target, story }) {
    audio.play('sit');
    this.registry.set('story', story);
    this.player = { x: target.x, y: target.y + 1, facing: 'up' };
    this.sprite.setTexture(this.heroTexture());
    const [x, y] = feet(this.player.x, this.player.y);
    this.tweens.add({ targets: this.sprite, x, y, duration: 450, onUpdate: () => this.placeDepth() });
    // Alguns segundos de aula antes de o olhar escapar para a janela.
    this.time.delayedCall(1600, () => {
      this.say(LESSON, () => this.time.delayedCall(700, () => this.lookOutside()));
    });
  }

  lookOutside() {
    this.leaving = true;
    this.sprite.setTexture('hero-uniform-right-0');
    this.time.delayedCall(900, () => {
      this.cameras.main.fadeOut(1100, 214, 236, 250);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.start('cutscene'));
    });
  }

  faceNpc(target) {
    this.npcs.get(target.id)?.setTexture(`${target.id}-${OPPOSITE[this.player.facing]}-0`);
  }

  heldDirection() {
    const { up, down, left, right, w, a, s, d } = this.keys;
    if (up.isDown || w.isDown) return 'up';
    if (down.isDown || s.isDown) return 'down';
    if (left.isDown || a.isDown) return 'left';
    if (right.isDown || d.isDown) return 'right';
    return null;
  }

  update(_, delta) {
    this.paintPending();
    if (!this.busy) this.step();
    this.tickSkirmish(delta);
    this.updatePrompt();
    this.followLight();
  }

  step() {
    const direction = this.heldDirection();
    // Depois de uma porta trancada, é preciso soltar a tecla antes de insistir.
    if (direction !== this.blocked) this.blocked = null;
    if (!direction || this.blocked) {
      this.sprite.setTexture(this.heroTexture());
      return;
    }

    const result = tryStep(this.map, this.player, direction, this.story);
    const before = this.player;
    this.player = result.player;
    if (result.lines) {
      audio.play('locked');
      this.blocked = direction;
      this.sprite.setTexture(this.heroTexture());
      this.say(result.lines);
      return;
    }
    if (!result.moved) {
      this.sprite.setTexture(this.heroTexture());
      return;
    }
    if (result.door && this.cornered()) {
      this.player = before;
      this.blocked = direction;
      this.ui.toast('A sombra está em cima de você.');
      return;
    }
    this.moveParty(before);
    this.walkTo(result);
  }

  walkTo({ player, door }) {
    this.moving = true;
    this.stride = this.stride === 1 ? 2 : 1;
    audio.play(stepFor(this.mapId), { pitch: this.stride === 1 ? 0.96 : 1.04 });
    this.sprite.setTexture(this.heroTexture(this.stride));
    const [x, y] = feet(player.x, player.y);
    this.tweens.add({
      targets: this.sprite,
      x,
      y,
      duration: STEP_MS,
      onUpdate: (tween) => {
        this.placeDepth();
        if (tween.progress > 0.6) this.sprite.setTexture(this.heroTexture());
      },
      onComplete: () => {
        this.moving = false;
        if (door) this.enter(door);
        else {
          this.revealNear();
          if (!this.checkEvents() && !this.startBeat() && !this.checkEncounter() && !this.busy) this.step();
        }
      },
    });
  }

  enter(door) {
    const stairs = stairsOf(this.mapId, door);
    audio.play('door');
    this.leaving = true;
    this.registry.set('story', passThrough(this.story, this.mapId, door));
    if (stairs) this.climb(stairs);
    this.cameras.main.fadeOut(stairs ? CLIMB_MS : FADE_MS);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.restart({
        mapId: door.targetMap,
        x: door.targetX,
        y: door.targetY,
        facing: door.facingDirection,
      });
    });
  }

  // Escada: a porta leva por degraus, não por um corte seco. O herói sobe (ou desce) com passos
  // que ficam mais agudos (ou graves), a câmera acompanha devagar e a tela escurece no fim.
  climb(dir) {
    const up = dir === 'up';
    this.ui?.toast(up ? 'Subindo a escada...' : 'Descendo a escada...');
    for (let i = 0; i < CLIMB_STEPS; i += 1) {
      this.time.delayedCall(i * (CLIMB_MS / CLIMB_STEPS), () => audio.play('stepTile', { pitch: 0.85 + (up ? i : CLIMB_STEPS - i) * 0.05 }));
    }
    if (!calm()) {
      this.tweens.add({ targets: this.sprite, y: this.sprite.y + (up ? -TILE : TILE) * 0.6, duration: CLIMB_MS, ease: 'Sine.easeIn' });
    }
  }

  updatePrompt() {
    const target = !this.busy && !this.chased() && targetOf(this.map, this.player);
    this.prompt.setVisible(Boolean(target));
    if (!target) return;
    const { dx, dy } = DIRECTIONS[this.player.facing];
    const [x, y] = [this.player.x + dx, this.player.y + dy];
    // Olhando para baixo, o balão desce para não cobrir o personagem.
    const lift = this.map.npcs.includes(target) ? 20 : 4;
    const top = this.player.facing === 'down' ? (y + 1) * TILE : y * TILE - lift;
    this.prompt.setPosition(x * TILE + TILE / 2, top);
  }
}

Object.assign(MapScene.prototype, escapeScript, homeScript, wildsScript, chapterScript, chapter4Script, finalScript, lifeScript, shelterScript, sagaScript, skirmishScript, stoneFx, residentsFx, worldScript, beatScript, storyActors);
