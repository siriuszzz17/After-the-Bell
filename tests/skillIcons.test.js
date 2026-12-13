import { describe, expect, it } from 'vitest';
import { SKILLS } from '../src/data/skills.js';
import { ICONS, paintIcon } from '../src/graphics/skillIcons.js';

describe('ícones das técnicas', () => {
  it('cada técnica de cada afinidade tem o seu, e nenhum repete', () => {
    const seen = new Map();
    for (const skill of SKILLS) {
      expect(ICONS[skill.id], skill.id).toBeDefined();
      const px = paintIcon(skill.id).px;
      expect(px.filter((c) => c >= 0).length, skill.id).toBeGreaterThan(120);
      const key = px.join();
      expect(seen.get(key), `${skill.id} igual a ${seen.get(key)}`).toBeUndefined();
      seen.set(key, skill.id);
    }
  });
});
