import Phaser from 'phaser';
import { START } from '../data/maps.js';
import { devStart } from './devStart.js';
import { generateTextures } from '../graphics/TextureGenerator.js';
import { createStoryState } from '../logic/StoryState.js';
import { FONT } from './UIScene.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create() {
    generateTextures(this);
    this.registry.set('story', createStoryState());
    this.registry.set('mapId', START.mapId);
    this.registry.set('core', null);
    // O canvas só desenha a fonte certa se ela já estiver carregada.
    const start = () => {
      // Em desenvolvimento, ?cena=rua|escola|sala|janela|fenda|fuga|despertar pula direto para o trecho.
      const jump = import.meta.env.DEV && devStart(window.location.search);
      if (jump) {
        this.registry.set('story', jump.story);
        if (jump.core) this.registry.set('core', jump.core);
        this.registry.set('nosave', true); // atalhos de teste não mexem no save de verdade
      }
      this.scene.launch('ui');
      if (jump) this.scene.start(jump.scene, jump.data);
      else this.scene.start('title');
    };
    document.fonts.load(`16px ${FONT}`).then(start, start);
  }
}
