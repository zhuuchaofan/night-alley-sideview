import Phaser from 'phaser';
import { ARENA_HEIGHT, ARENA_WIDTH } from '../game/balance.ts';
import { buildNightAlleyBackdrop, ensureGameTextures } from '../game/pixelart.ts';
import { newRandomSeed, setPendingSeed } from '../game/seedStore.ts';
import { DEFAULT_STAGE_DEBUG_STATE, registerSideDebugHook } from '../game/sideDebug.ts';
import type { Outcome, Settlement } from '../game/nightMarket.ts';
import { showNightMarket } from '../game/nightMarketPanel.ts';

export class GameOverScene extends Phaser.Scene {
  constructor() {
    super('GameOverScene');
  }

  create({ result, restore = false }: { result: Outcome | Settlement; restore?: boolean }): void {
    ensureGameTextures(this);
    buildNightAlleyBackdrop(this, 0);
    this.input.keyboard?.resetKeys();
    const cleanup = showNightMarket(result, restore, (seed, title) => {
      if (title) this.scene.start('TitleScene');
      else this.scene.start('SideGameScene', { seed: seed ?? newRandomSeed() });
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);

    registerSideDebugHook({
      getState: () => ({
        scene: 'GameOverScene',
        x: ARENA_WIDTH / 2,
        y: ARENA_HEIGHT / 2,
        hp: 0,
        kills: result.kills,
        coins: result.coins,
        enemiesAlive: 0,
        roomCleared: false,
        damageNumbersShown: 0,
        burstsSpawned: 0,
        hitstopsApplied: 0,
        heavyShakesApplied: 0,
        timeNow: 0,
        rolling: false,
        ...DEFAULT_STAGE_DEBUG_STATE,
        stageCleared: result.won,
        seed: result.seed,
      }),
      spawnEnemyNearPlayer: () => {},
      setHp: () => {},
      setSeed: setPendingSeed,
    });
  }
}
