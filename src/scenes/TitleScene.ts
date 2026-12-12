import Phaser from 'phaser';
import { LAMPS, LAMP_IDS, loadMarket } from '../game/nightMarket.ts';
import { ARENA_WIDTH, PLAYER_MAX_HP } from '../game/balance.ts';
import { startBgm } from '../game/bgm.ts';
import { loadBestRecord } from '../game/bestRecord.ts';
import { addPixelText } from '../game/pixelFont.ts';
import { buildNightAlleyBackdrop, ensureGameTextures, PALETTE } from '../game/pixelart.ts';
import { consumePendingSeed, newRandomSeed, setPendingSeed } from '../game/seedStore.ts';
import { DEFAULT_STAGE_DEBUG_STATE, registerSideDebugHook } from '../game/sideDebug.ts';
import { unlockSound } from '../game/sound.ts';

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create(): void {
    let invalidWallet = false;
    try {
      const last = loadMarket().last;
      if (last && last.page !== 'closed') {
        this.scene.start('GameOverScene', { result: last, restore: true });
        return;
      }
    } catch {
      invalidWallet = true;
    }
    ensureGameTextures(this);
    buildNightAlleyBackdrop(this, 0);
    if (invalidWallet) {
      addPixelText(this, ARENA_WIDTH / 2, 488, '夜市存档不可用', {
        size: 12, color: PALETTE.silverBlue, origin: 0.5,
      }).setDepth(11);
    }

    this.add.image(190, 300, 'player_idle').setDepth(5);
    this.add.image(770, 300, 'enemy_paper').setFlipX(true).setDepth(5);

    addPixelText(this, ARENA_WIDTH / 2 + 2, 74 + 2, '夜 巷', {
      size: 48,
      color: PALETTE.inkBlack,
      origin: 0.5,
    }).setDepth(10);
    addPixelText(this, ARENA_WIDTH / 2, 74, '夜 巷', {
      size: 48,
      color: PALETTE.paperWhite,
      origin: 0.5,
    }).setDepth(11);

    addPixelText(this, ARENA_WIDTH / 2 + 2, 130 + 2, 'NIGHT ALLEY', {
      size: 48,
      color: PALETTE.inkBlack,
      origin: 0.5,
    }).setDepth(10);
    addPixelText(this, ARENA_WIDTH / 2, 130, 'NIGHT ALLEY', {
      size: 48,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    }).setDepth(11);

    addPixelText(this, ARENA_WIDTH / 2, 182, '1987 · 老城夜巷', {
      size: 24,
      color: PALETTE.oldPaper,
      origin: 0.5,
    }).setDepth(11);

    const startBtn = this.add
      .rectangle(ARENA_WIDTH / 2, 300, 220, 52, 0x2e2118)
      .setStrokeStyle(2, 0xe8b34b)
      .setDepth(10)
      .setInteractive({ useHandCursor: true });

    const startLabel = addPixelText(this, ARENA_WIDTH / 2, 300, '开始守夜', {
      size: 24,
      color: PALETTE.paperWhite,
      origin: 0.5,
    }).setDepth(11);

    const helpBtn = this.add
      .rectangle(ARENA_WIDTH / 2 - 120, 364, 180, 40, 0x2e2118)
      .setStrokeStyle(2, 0xc9973f)
      .setDepth(10)
      .setInteractive({ useHandCursor: true });
    addPixelText(this, ARENA_WIDTH / 2 - 120, 364, '操作说明', {
      size: 24,
      color: PALETTE.candleLight,
      origin: 0.5,
    }).setDepth(11);

    const marketBtn = this.add
      .rectangle(ARENA_WIDTH / 2 + 120, 364, 180, 40, 0x2e2118)
      .setStrokeStyle(2, 0xc9973f)
      .setDepth(10)
      .setInteractive({ useHandCursor: true });
    addPixelText(this, ARENA_WIDTH / 2 + 120, 364, '夜市灯铺', {
      size: 24,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    }).setDepth(11);

    const best = loadBestRecord();
    if (best.totalRuns > 0) {
      const bestStr = best.fastestWinSeconds !== null
        ? `最佳：通关 ${best.fastestWinSeconds}s · 最多杀敌 ${best.bestKills}`
        : `纪录：最高第 ${best.bestRoomIndex + 1}/6 房 · 最多杀敌 ${best.bestKills}`;
      addPixelText(this, ARENA_WIDTH / 2, 218, bestStr, {
        size: 12,
        color: PALETTE.silverBlue,
        origin: 0.5,
      }).setDepth(11);
    }

    this.add
      .rectangle(ARENA_WIDTH / 2, 444, 800, 76, 0x10182b)
      .setStrokeStyle(2, 0x2e4a73)
      .setDepth(10);
    addPixelText(this, ARENA_WIDTH / 2, 426, 'A/D 移动 · K/空格 跳 · J 三段连招 · 空中 S+J 下劈', {
      size: 24,
      color: PALETTE.candleLight,
      origin: 0.5,
    }).setDepth(11);
    addPixelText(this, ARENA_WIDTH / 2, 462, '长按 J 蓄力 · Q 切形 · Shift 翻滚 · L 疾攻 · Tab 构筑', {
      size: 24,
      color: PALETTE.silverBlue,
      origin: 0.5,
    }).setDepth(11);

    let modalObjs: Phaser.GameObjects.GameObject[] = [];
    const closeModal = (): void => {
      for (const o of modalObjs) o.destroy();
      modalObjs = [];
    };
    const openModal = (titleText: string, lines: string[]): void => {
      closeModal();
      const bg = this.add.rectangle(ARENA_WIDTH / 2, 270, 960, 540, 0x10182b).setDepth(20).setInteractive();
      const box = this.add.rectangle(ARENA_WIDTH / 2, 270, 720, 360, 0x1b2a4a).setStrokeStyle(3, 0xe8b34b).setDepth(21);
      const t = addPixelText(this, ARENA_WIDTH / 2, 126, titleText, { size: 24, color: PALETTE.lanternYellow, origin: 0.5 }).setDepth(22);
      modalObjs.push(bg, box, t);
      lines.forEach((line, i) => {
        modalObjs.push(
          addPixelText(this, ARENA_WIDTH / 2, 178 + i * 32, line, { size: 12, color: PALETTE.candleLight, origin: 0.5 }).setDepth(22),
        );
      });
      const closeBtn = this.add.rectangle(ARENA_WIDTH / 2, 404, 160, 38, 0x2e2118).setStrokeStyle(2, 0xe8b34b).setDepth(22).setInteractive({ useHandCursor: true });
      const closeTxt = addPixelText(this, ARENA_WIDTH / 2, 404, '关闭', { size: 24, color: PALETTE.paperWhite, origin: 0.5 }).setDepth(23);
      closeBtn.on('pointerdown', closeModal);
      modalObjs.push(closeBtn, closeTxt);
    };

    helpBtn.on('pointerdown', () => {
      openModal('操作说明', [
        'A/D 或方向键：左右移动   K/空格：跳跃（可获二段跳）',
        'J 连按：地面三段连招   空中按 J：空中挥砍   空中 S+J：下劈震荡',
        '长按 J：蓄力重劈   Q：切换剑/符形态   Shift：翻滚（无敌）',
        'L：疾攻穿敌   Tab：查看构筑面板   Esc/P：暂停菜单',
        '提示：善用油桶、吊灯等房间机关，清房三选一构筑强化！',
      ]);
    });

    marketBtn.on('pointerdown', () => {
      let saveText = '灯油 0 ／ 心魔核 0';
      const lines: string[] = [];
      try {
        const save = loadMarket();
        saveText = `灯油 ${save.oil} ／ 心魔核 ${save.core}`;
        for (const id of LAMP_IDS) {
          const def = LAMPS[id];
          lines.push(`${def.name} Lv${save.levels[id]}/${def.costs.length} · ${def.effect}`);
        }
      } catch {
        lines.push('夜市存档不可用');
      }
      openModal(`夜市灯铺（${saveText}）`, [
        ...lines,
        '（局内带回灯油与心魔核后，可在结算界面进夜市点灯升级）',
      ]);
    });

    let started = false;
    const startGame = (): void => {
      if (started) {
        return;
      }
      started = true;
      unlockSound();
      startBgm();
      // 待用调试种子 (若有) 消费一次, 否则随机新种子; 回标题后开新局换新种子。
      const seed = consumePendingSeed() ?? newRandomSeed();
      this.scene.start('SideGameScene', { seed });
    };

    startBtn.on('pointerover', () => {
      startBtn.setFillStyle(0x5a3a22);
      startLabel.setTint(0xe8b34b);
    });
    startBtn.on('pointerout', () => {
      startBtn.setFillStyle(0x2e2118);
      startLabel.setTint(0xfbf6e9);
    });
    startBtn.on('pointerdown', startGame);

    const kb = this.input.keyboard;
    const onEnter = (event: KeyboardEvent): void => {
      const soundToggle = document.getElementById('sound-toggle');
      if (soundToggle && (event.target === soundToggle || document.activeElement === soundToggle)) {
        return;
      }
      startGame();
    };
    kb?.on('keydown-ENTER', onEnter);

    const cleanup = (): void => {
      this.events.off(Phaser.Scenes.Events.DESTROY, cleanup);
      kb?.off('keydown-ENTER', onEnter);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup);

    registerSideDebugHook({
      getState: () => ({
        scene: 'TitleScene',
        x: ARENA_WIDTH / 2,
        y: 270,
        hp: PLAYER_MAX_HP,
        kills: 0,
        coins: 0,
        enemiesAlive: 0,
        roomCleared: false,
        damageNumbersShown: 0,
        burstsSpawned: 0,
        hitstopsApplied: 0,
        heavyShakesApplied: 0,
        timeNow: 0,
        rolling: false,
        ...DEFAULT_STAGE_DEBUG_STATE,
      }),
      spawnEnemyNearPlayer: () => {},
      setHp: () => {},
      // 只写待用种子, 不改当前局; 下次点「开始守夜」时消费一次。
      setSeed: (seed: number) => {
        setPendingSeed(seed);
      },
    });
  }
}
