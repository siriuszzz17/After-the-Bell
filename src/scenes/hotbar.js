// A barra do herói no rodapé: o punho com a espada da afinidade, vida, foco em gemas e as técnicas em casas com
// ícone. O nome aparece ao soltar ou passar o ponteiro. Serve ao mapa e à arena.
import { paintIcon } from '../graphics/skillIcons.js';
import { swordPart } from '../graphics/heroArt.js';
import { upload } from '../graphics/upload.js';
import { swordTexture } from './heroRig.js';
import { chamfer, lifeBar, PAL, TEXT, trail } from './uiKit.js';
import { FONT } from './UIScene.js';

const SLOT = 36;
const GAP = 4;
const CREST = 62; // a largura do medalhão da espada
const PI_UP = Math.PI * 1.22; // a lâmina deitada de baixo para cima

export function iconTexture(scene, id) {
  const key = `skill-${id}`;
  if (!scene.textures.exists(key)) upload(scene, key, paintIcon(id));
  return key;
}

const diamond = (g, x, y, rx, ry, color, alpha = 1) => g.fillStyle(color, alpha).fillPoints([{ x: x - rx, y }, { x, y: y - ry }, { x: x + rx, y }, { x, y: y + ry }], true);

// Moldura de ferro e ouro, com os cantos travados por gemas.
export function frame(g, x, y, w, h, accent = PAL.goldDark) {
  chamfer(g, x - 3, y - 1, w + 6, h + 6, 0x000000, 0.4, 7);
  chamfer(g, x, y, w, h, PAL.void, 0.94, 6);
  g.fillStyle(PAL.deep, 0.85).fillRect(x + 5, y + 4, w - 10, Math.max(4, h * 0.34));
  g.lineStyle(1.5, accent, 1).strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
  g.lineStyle(1, PAL.pale, 0.22).strokeRect(x + 6.5, y + 6.5, w - 13, h - 13);
  for (const cx of [x + 4, x + w - 4]) {
    for (const cy of [y + 4, y + h - 4]) {
      diamond(g, cx, cy, 5, 5, PAL.void);
      diamond(g, cx, cy, 3.5, 3.5, accent);
      diamond(g, cx - 0.5, cy - 0.5, 1.2, 1.2, 0xfff1c0);
    }
  }
}

export function createHotbar(scene, { skills, onSkill, hint = '', depth }) {
  const affinity = skills[0]?.affinity ?? null;
  const accent = skills[0]?.color ?? 0x9a5cc4;
  const slots = skills.length;
  const inner = Math.max(236, slots * (SLOT + GAP) - GAP);
  const w = CREST + inner + 18;
  const h = slots ? 69 : 42;
  const x = Math.round((640 - w) / 2);
  const y = 479 - h;
  const left = x + CREST + 6;
  const slotX = (i) => left + i * (SLOT + GAP);
  const slotY = y + h - SLOT - 5;
  const text = (tx, ty, value, size, color) =>
    scene.add.text(tx, ty, value, { fontFamily: FONT, fontSize: size, color, stroke: '#0b0612', strokeThickness: 3 });

  const g = scene.add.graphics();
  const over = scene.add.graphics(); // por cima dos ícones: a recarga e as teclas
  const sword = scene.add.image(x + CREST / 2 + 1, y + h / 2 + 1, swordTexture(scene, affinity, swordPart(affinity)))
    .setOrigin(0.5).setRotation(PI_UP).setScale(Math.min(0.55, (h - 6) / 112));
  const value = text(left + inner - 3, y + 10, '', '16px', TEXT.cream).setOrigin(1, 0.5);
  const icons = skills.map((skill, i) => scene.add.image(slotX(i) + SLOT / 2, slotY + SLOT / 2, iconTexture(scene, skill.id)));
  const keys = skills.map((skill, i) => text(slotX(i) + 7, slotY + 7, skill.kind === 'ult' ? 'R' : String(i + 1), '15px', TEXT.gold).setOrigin(0.5));
  const name = text(320, y - 12, '', '20px', TEXT.cream).setOrigin(0.5).setAlpha(0);
  let naming = 0;
  const announce = (i, seconds = 1.4) => {
    name.setText(skills[i].name).setColor(`#${skills[i].light.toString(16).padStart(6, '0')}`);
    naming = seconds;
  };
  const zones = skills.map((_, i) => {
    const zone = scene.add.zone(slotX(i), slotY, SLOT, SLOT).setOrigin(0).setInteractive();
    zone.on('pointerdown', () => onSkill(i));
    zone.on('pointerover', () => announce(i, 3));
    return zone;
  });
  const tip = text(320, y - 30, hint, '16px', TEXT.dim).setOrigin(0.5);
  const parts = [g, sword, ...icons, over, value, ...keys, ...zones, name, tip];
  const root = scene.add.container(0, 0, parts).setDepth(depth);
  for (const part of [root, ...parts]) part.setScrollFactor(0);
  let ghost = null;
  let clock = 0;
  const was = skills.map(() => 0);
  const ready = skills.map(() => true);
  const flash = skills.map(() => 0);

  return {
    root,
    top: y,
    update(hero, dt) {
      clock += dt;
      ghost = trail(ghost, hero.hp / hero.maxHp, dt);
      g.clear();
      over.clear();
      frame(g, x, y, w, h);
      // o medalhão: um olho de Ícor atrás da espada, que bate mais forte com a vida no fim
      const low = hero.hp / hero.maxHp < 0.3;
      const beat = 0.5 + 0.5 * Math.sin(clock * (low ? 9 : 2.4));
      const [cx, cy] = [x + CREST / 2 + 1, y + h / 2 + 1];
      const r = Math.min(27, h / 2 - 4);
      diamond(g, cx, cy, r + 3, r + 3, PAL.goldDark);
      diamond(g, cx, cy, r + 1, r + 1, PAL.void);
      diamond(g, cx, cy, r - 3, r - 3, low ? 0xb5334f : accent, 0.22 + beat * 0.2);
      diamond(g, cx, cy, r * 0.5, r * 0.5, low ? 0xf07a8c : accent, 0.16 + beat * 0.18);

      lifeBar(g, left + 2, y + 7, inner - 4, 7, hero.hp / hero.maxHp, { ghost, notches: 10 });
      value.setText(`${Math.max(0, Math.ceil(hero.hp))}`);
      // foco: uma gema por ponto, que enche aos poucos e acende inteira
      for (let i = 0; i < hero.maxFocus; i++) {
        const [gx, gy] = [left + 7 + i * 15, y + 21];
        const fill = Math.max(0, Math.min(1, hero.focus - i));
        diamond(g, gx, gy, 7, 5, 0x4fb4d0, 0.5);
        diamond(g, gx, gy, 5.5, 4, PAL.void);
        if (fill >= 1) {
          diamond(g, gx, gy, 5, 4, 0x4fb4d0);
          diamond(g, gx - 1, gy - 1, 2, 1.5, 0xe8fbff);
        } else if (fill > 0) g.fillStyle(0x2a6a86).fillRect(gx - 3, gy + 3 - fill * 6, 6, fill * 6);
      }

      skills.forEach((skill, i) => {
        const cool = Math.max(0, hero.cool[i]);
        // acabou de ser solta: diz o nome
        if (cool > was[i] + 0.3) announce(i);
        was[i] = cool;
        const can = cool <= 0 && hero.focus >= skill.cost;
        if (can && !ready[i]) flash[i] = 0.35;
        ready[i] = can;
        flash[i] = Math.max(0, flash[i] - dt);
        const sx = slotX(i);
        chamfer(g, sx, slotY, SLOT, SLOT, can ? skill.color : PAL.edge, 1, 4);
        chamfer(g, sx + 2, slotY + 2, SLOT - 4, SLOT - 4, PAL.void, 1, 3);
        g.fillStyle(skill.color, can ? 0.26 : 0.08).fillRect(sx + 3, slotY + SLOT / 2, SLOT - 6, SLOT / 2 - 3);
        g.fillStyle(skill.color, can ? 0.12 : 0.04).fillRect(sx + 3, slotY + 3, SLOT - 6, SLOT / 2 - 3);
        icons[i].setAlpha(can ? 1 : 0.4).setScale(flash[i] > 0 ? 1 + flash[i] * 0.5 : 1);
        // a recarga gira como um relógio
        if (cool > 0) {
          const left01 = Math.min(1, cool / skill.cool);
          over.fillStyle(0x05030a, 0.72).slice(sx + SLOT / 2, slotY + SLOT / 2, SLOT * 0.46, -Math.PI / 2 + (1 - left01) * Math.PI * 2, Math.PI * 1.5).fillPath();
        }
        if (flash[i] > 0) over.lineStyle(2, skill.light, flash[i] * 2.8).strokeRect(sx - 1, slotY - 1, SLOT + 2, SLOT + 2);
        // custo em foco, em pontos sob o ícone
        for (let c = 0; c < skill.cost; c++) diamond(over, sx + SLOT / 2 - (skill.cost - 1) * 3 + c * 6, slotY + SLOT - 2, 2.6, 2.6, hero.focus >= skill.cost ? 0xbff2ff : 0x56425e);
        diamond(over, sx + 7, slotY + 7, 8, 8, PAL.void, 0.92);
        keys[i].setAlpha(can ? 1 : 0.55);
      });
      naming = Math.max(0, naming - dt);
      name.setAlpha(Math.min(1, naming * 3));
    },
  };
}
