import './game/nightMarket.css';
import Phaser from 'phaser';
import { ARENA_HEIGHT, ARENA_WIDTH, SIDE_GRAVITY } from './game/balance.ts';
import { bindSoundToggle } from './game/bgm.ts';
import { applyGameContainerSize } from './game/scale.ts';
import { GameOverScene } from './scenes/GameOverScene.ts';
import { SideGameScene } from './scenes/SideGameScene.ts';
import { TitleScene } from './scenes/TitleScene.ts';

bindSoundToggle();

const gameContainer = document.getElementById('game-container');
applyGameContainerSize(gameContainer);

const game = new Phaser.Game({
  type: Phaser.CANVAS,
  parent: 'game-container',
  width: ARENA_WIDTH,
  height: ARENA_HEIGHT,
  backgroundColor: '#10182B',
  pixelArt: true,
  antialias: false,
  roundPixels: true,
  audio: { noAudio: true },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: SIDE_GRAVITY },
      debug: false,
    },
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    expandParent: false,
  },
  scene: [TitleScene, SideGameScene, GameOverScene],
});

window.addEventListener('resize', () => {
  const size = applyGameContainerSize(gameContainer);
  game.scale.setParentSize(size.width, size.height);
  game.scale.refresh();
});
