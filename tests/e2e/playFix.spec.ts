import { expect, test, type Page } from '@playwright/test';
import {
  getState,
  pressKey,
  startGame,
} from './helpers.ts';

/** play-fix r1 新增 E2E: P0 触屏商店卡死、P1 挥剑出手与衔接、P1 Boss 冲撞。
 * 冻结精英 (36 血) 作固定靶; Boss/精英房用 enterTemplate 直进。 */

async function setupFrozenElite(page: Page): Promise<void> {
  await startGame(page, 1001);
  await page.evaluate(() => {
    window.__SIDEVIEW_DEBUG__?.clearEnemies?.();
    window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(220, 478);
    window.__SIDEVIEW_DEBUG__?.placeTestEnemy?.('elite', 270, 500, true);
  });
  expect((await getState(page)).enemyInfos?.[0].hp).toBe(48);
}

test.describe('play-fix r1: 挥剑出手与衔接', () => {
  test('按 J 50ms 内出轻击 (按下即出, 不是松手才出)', async ({ page }) => {
    await setupFrozenElite(page);
    // 修整 S1: 直接断言按下后 50ms 内读数已命中 (页内 rAF 轮询计时,
    // 而非等 50ms 后再读一次)。
    const elapsedPromise = page.evaluate(
      () =>
        new Promise<number>((resolve) => {
          const t0 = performance.now();
          const timeout = setTimeout(() => resolve(-1), 2000);
          const check = (): void => {
            if (window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].hp === 42) {
              clearTimeout(timeout);
              resolve(performance.now() - t0);
            } else {
              requestAnimationFrame(check);
            }
          };
          check();
        }),
    );
    await page.keyboard.down('KeyJ');
    const elapsed = await elapsedPromise;
    await page.keyboard.up('KeyJ');
    expect(elapsed).toBeGreaterThanOrEqual(0);
    expect(elapsed).toBeLessThanOrEqual(50);
    expect((await getState(page)).damageNumbersShown).toBeGreaterThan(0);
  });

  test('按住 450ms+ 松手出重击 12 (轻 6 + 重 12 = 18)', async ({ page }) => {
    await setupFrozenElite(page);
    const before = await getState(page);
    await page.keyboard.down('KeyJ');
    await page.waitForTimeout(600);
    await page.keyboard.up('KeyJ');
    await page.waitForTimeout(300);
    const after = await getState(page);
    expect(after.enemyInfos?.[0].hp).toBe(30);
    expect(after.heavyShakesApplied).toBeGreaterThan(before.heavyShakesApplied);
  });

  test('翻滚中短按跳, 滚完起跳 (输入缓冲)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.clearEnemies?.();
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(220, 478);
    });
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    // 翻滚 0.3s: 滚中短按 K (100ms 按住后松开), 缓冲须顺延到滚完才消费。
    await page.keyboard.down('Shift');
    await page.waitForTimeout(100);
    await pressKey(page, 'KeyK');
    await page.keyboard.up('Shift');
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === false,
      undefined,
      { timeout: 1500 },
    );
    // 修整 S1: 起跳时翻滚已结束 (rolling 须随即为 false, 不是滚中起跳)。
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().rolling === false,
      undefined,
      { timeout: 1000 },
    );
  });

  test('翻滚中短按 J, 滚完出轻击 (修整 B1: 短按保留待发)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.clearEnemies?.();
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(660, 478);
      window.__SIDEVIEW_DEBUG__?.placeTestEnemy?.('elite', 800, 500, true);
    });
    expect((await getState(page)).enemyInfos?.[0].hp).toBe(48);
    // 翻滚 0.3s (约 96px, 停在精英身前): 滚中短按 J (100ms 按住后松开),
    // 松手时轻击未出、须保留待发, 滚完出轻击。
    await page.keyboard.down('Shift');
    await page.waitForTimeout(100);
    await pressKey(page, 'KeyJ');
    await page.keyboard.up('Shift');
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].hp ?? 48) <= 42,
      undefined,
      { timeout: 2000 },
    );
    const after = await getState(page);
    expect(after.enemyInfos?.[0].hp).toBe(42);
    expect(after.damageNumbersShown).toBeGreaterThan(0);
  });

  test('翻滚中按住 J 到滚完, 不自动补刀 (修整 B1: 蓄力松手时结算)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.clearEnemies?.();
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(660, 478);
      window.__SIDEVIEW_DEBUG__?.placeTestEnemy?.('elite', 800, 500, true);
    });
    const before = await getState(page);
    expect(before.enemyInfos?.[0].hp).toBe(48);
    // 翻滚 0.3s: 滚中按下 J 并一直按住到滚完后 300ms——期间不得自动补刀。
    await page.keyboard.down('Shift');
    await page.waitForTimeout(100);
    await page.keyboard.down('KeyJ');
    await page.waitForTimeout(500);
    await page.keyboard.up('Shift');
    expect((await getState(page)).enemyInfos?.[0].hp).toBe(48);
    // 按住总计约 500ms (≥450ms 蓄力): 松手只结算一记重击 12, 不是轻 6 + 重 12。
    await page.keyboard.up('KeyJ');
    await page.waitForTimeout(300);
    const after = await getState(page);
    expect(after.enemyInfos?.[0].hp).toBe(36);
    expect(after.heavyShakesApplied).toBeGreaterThan(before.heavyShakesApplied);
  });

  test('疾攻中短按 J, 疾攻结束出轻击 (修整 B1: 短按保留待发)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.clearEnemies?.();
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(690, 478);
      // 精英放 830: 疾攻是穿刺攻击 (精灵盒判定), 疾攻结束时必擦中 (5 血);
      // 缓冲轻击随后命中 (6 血)。合起来 36→25, 只中疾攻则是 31——
      // 25 才能证明缓冲轻击出了 (疾攻精灵盒比身体盒宽, 轻击单独够不着会漏测)。
      window.__SIDEVIEW_DEBUG__?.placeTestEnemy?.('elite', 830, 500, true);
    });
    const before = await getState(page);
    expect(before.enemyInfos?.[0].hp).toBe(48);
    // 疾攻 0.18s (约 94px, 停在精英身前): 疾攻中短按 J, 结束后出轻击。
    await page.keyboard.down('KeyL');
    // 先确认疾攻确实起步 (x 明显右移), 再按 J——否则 L 边沿丢了会静默测不到缓冲。
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().x ?? 690) > 705,
      undefined,
      { timeout: 2000 },
    );
    await pressKey(page, 'KeyJ');
    await page.keyboard.up('KeyL');
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].hp ?? 48) <= 37,
      undefined,
      { timeout: 2000 },
    );
    const after = await getState(page);
    expect(after.enemyInfos?.[0].hp).toBe(37);
    expect(after.damageNumbersShown).toBe(before.damageNumbersShown + 2);
  });

  test('离地宽限: 走下平台边缘 80ms 内按跳仍起跳', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      const game = window.__SIDEVIEW_DEBUG__!;
      game.enterTemplate?.('elite-1');
      game.clearEnemies?.();
      game.teleportPlayer?.(560, 414);
    });
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    // 传到平台右沿之外 (平台 x 480–640, 顶 436): 空中, 但离地不到 80ms。
    // 传送与按键同一 evaluate 发出: 下一帧同时读到 JustDown 与传送前残留的
    // blocked.down (scene.update 在物理步之前), 必定起跳。分开两步发时负载下
    // 帧间隔可能超过 80ms 宽限, 按键边沿读到的那帧宽限已过期, 会误判不起跳。
    // 注意: Phaser 3.90 按 event.keyCode 认键, 而 KeyboardEvent 构造参数里的
    // keyCode 会被浏览器忽略 (恒为 0), 必须用 defineProperty 补上, 否则按键
    // 根本到不了游戏。
    await page.evaluate(() => {
      const game = window.__SIDEVIEW_DEBUG__!;
      game.teleportPlayer?.(660, 414);
      const down = new KeyboardEvent('keydown', { bubbles: true, key: 'k', code: 'KeyK' });
      Object.defineProperty(down, 'keyCode', { value: 75 });
      window.dispatchEvent(down);
      setTimeout(() => {
        const up = new KeyboardEvent('keyup', { bubbles: true, key: 'k', code: 'KeyK' });
        Object.defineProperty(up, 'keyCode', { value: 75 });
        window.dispatchEvent(up);
      }, 100);
    });
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().y ?? 500) < 399,
      undefined,
      { timeout: 1500 },
    );
  });

  test('离地宽限过期后按跳不起跳 (对照)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      const game = window.__SIDEVIEW_DEBUG__!;
      game.enterTemplate?.('elite-1');
      game.clearEnemies?.();
      game.teleportPlayer?.(560, 414);
    });
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(660, 414));
    // 等游戏内状态下落到 y>=435 再按跳: 从平台顶 (y=414) 落 21px 约需 173ms 游戏内
    // 时间, 远超 80ms 离地宽限 (即使传送后首帧 stale 的 blocked.down 把宽限起
    // 点后移一帧、约 50ms 游戏内, 也已过期), 且离地还剩 43px、约 150ms 游戏内
    // 时间才落地, 按键边沿读到的那帧仍在空中。用游戏内 y 而不用墙钟等 150ms——
    // 负载下帧变慢、游戏内时间 (每帧 dt 钳制 50ms) 走得比墙钟慢, 墙钟等待会在
    // 宽限过期前或落地后两个方向上都误判。
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().y ?? 0) >= 435,
      undefined,
      { timeout: 5000 },
    );
    await pressKey(page, 'KeyK');
    // 等落定或起跳二选一再断言: 未起跳则 y 回到地面 (>=470), 起跳则 y 跌破 440。
    // 不用墙钟等 250ms, 同上, 负载下落地会慢。
    await page.waitForFunction(
      () => {
        const y = window.__SIDEVIEW_DEBUG__?.getState().y ?? 0;
        return y >= 470 || y < 440;
      },
      undefined,
      { timeout: 5000 },
    );
    const s = await getState(page);
    expect(s.y).toBeGreaterThanOrEqual(470);
  });

  test('走下平台边缘后 80ms 内按跳两次只跳一次 (修整 B2)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      const game = window.__SIDEVIEW_DEBUG__!;
      game.enterTemplate?.('elite-1');
      game.clearEnemies?.();
      game.teleportPlayer?.(560, 414);
    });
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    // 传到平台右沿之外 (平台 x 480–640, 顶 436): 空中, 但离地不到 80ms。
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(660, 414));
    // 两次短按 (各约 30ms, 第二次仍在 80ms 宽限内): 第一次宽限起跳、
    // 第二次须被消费掉的宽限挡下、不得在空中重设向上速度。
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(30);
    await page.keyboard.up('KeyK');
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(30);
    await page.keyboard.up('KeyK');
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().y ?? 500) < 399,
      undefined,
      { timeout: 1500 },
    );
    // 单跳轨迹 (探针实测): 起跳后 400ms y 约 330–332, 随后继续向地面下落;
    // 空中二次跳会把同一时刻的 y 压到约 300 (顶点抬高、落地推迟)。阈值 318
    // 两边各留约 14px (探针: 单跳 330/332, 双跳 304)。
    await page.waitForTimeout(400);
    expect((await getState(page)).y).toBeGreaterThan(318);
  });

  test('下穿后立即按跳无效 (修整 B2: 继续下落)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      const game = window.__SIDEVIEW_DEBUG__!;
      game.enterTemplate?.('elite-1');
      game.clearEnemies?.();
      game.teleportPlayer?.(560, 414);
    });
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    expect((await getState(page)).bodyBottom).toBe(436);
    // 下+跳穿平台, 穿下后立即再按跳 (仍在 80ms 宽限内): 须无效、继续下落到地面。
    await page.keyboard.down('KeyS');
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(30);
    await page.keyboard.up('KeyK');
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(30);
    await page.keyboard.up('KeyK');
    await page.keyboard.up('KeyS');
    await page.waitForTimeout(500);
    const s = await getState(page);
    expect(s.y).toBeGreaterThanOrEqual(460);
    expect(s.bodyBottom).toBeGreaterThanOrEqual(499);
  });

  test('下+跳穿单向平台落到地面; 地面上按住下再按跳仍正常起跳', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      const game = window.__SIDEVIEW_DEBUG__!;
      game.enterTemplate?.('elite-1');
      game.clearEnemies?.();
      game.teleportPlayer?.(560, 414);
    });
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    expect((await getState(page)).bodyBottom).toBe(436);

    await page.keyboard.down('KeyS');
    await pressKey(page, 'KeyK');
    await page.keyboard.up('KeyS');
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 3000 },
    );
    // 落到地面 (bodyBottom 500, 允许 1px 沉降误差)。
    expect((await getState(page)).bodyBottom).toBeGreaterThanOrEqual(499);

    // 对照: 站地面上按住下再按跳, 应正常起跳 (不穿地面)。
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    await page.keyboard.down('KeyS');
    await pressKey(page, 'KeyK');
    await page.keyboard.up('KeyS');
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().y ?? 500) < 440,
      undefined,
      { timeout: 1500 },
    );
  });

  test('首房 Q 提示出现, 切形态后消失', async ({ page }) => {
    await startGame(page, 1001);
    const s = await getState(page);
    expect(s.roomTemplateId).toBe('entrance-1');
    expect(s.qHintVisible).toBe(true);
    await pressKey(page, 'KeyQ');
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().form === 'talisman',
      undefined,
      { timeout: 2000 },
    );
    expect((await getState(page)).qHintVisible).toBe(false);
  });
});

test.describe('play-fix r1: 商店留店', () => {
  test('买药留店: 余额/库存/实际回血原位更新, 部分回血只记实际值', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.('shop-1');
      window.__SIDEVIEW_DEBUG__?.setHp(28);
      window.__SIDEVIEW_DEBUG__?.setCoins?.(5);
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(864, 478);
    });
    await pressKey(page, 'KeyF');
    await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().shopMenuOpen === true);
    // 28 血买药只回 2 (上限 30), 菜单仍开。
    await pressKey(page, 'Digit1');
    await page.waitForTimeout(150);
    let s = await getState(page);
    expect(s.shopMenuOpen).toBe(true);
    expect(s.paused).toBe(true);
    expect(s.coins).toBe(0);
    expect(s.hp).toBe(30);
    expect(s.shopPurchased).toContain('heal');
    expect(s.shopLastHeal).toBe(2);
    // 修整 S1: 卡片上实际渲染的可见文案 (不只内部字段)。
    expect(s.shopHealLabel).toBe('已购 回血+2');

    // 再给 24 钱买强化: 菜单仍开、余额原位更新。
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setCoins?.(24));
    await pressKey(page, 'Digit2');
    await page.waitForTimeout(150);
    s = await getState(page);
    expect(s.shopMenuOpen).toBe(true);
    expect(s.coins).toBe(14);
    expect(s.swordDamage).toBe(8);

    // 点 DOM「离开」按钮退出。
    await expect(page.locator('#shop-leave-btn')).toBeVisible();
    const box = await page.locator('#shop-leave-btn').boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await page.locator('#shop-leave-btn').click();
    await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().shopMenuOpen === false);
    expect((await getState(page)).paused).toBe(false);
  });

  test('开店时死亡进结算屏, 商店「离开」按钮不残留 (修整 B4)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.('shop-1');
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(864, 478);
    });
    await pressKey(page, 'KeyF');
    await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().shopMenuOpen === true);
    await expect(page.locator('#shop-leave-btn')).toBeVisible();
    // 开店时死亡: 场景退出 (SHUTDOWN) 须销毁「离开」按钮, 不能残留在结算屏上。
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().scene === 'GameOverScene',
      undefined,
      { timeout: 5000 },
    );
    await expect(page.locator('#shop-leave-btn')).toHaveCount(0);
  });

  test('结算屏两个按钮可点: 再来一局重开、返回标题回标题', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().scene === 'GameOverScene',
      undefined,
      { timeout: 5000 },
    );
    // 再来一局 (360, 345) → 重开一局。
    await page.getByRole('button', { name: '同种子重开 [R]' }).click();
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().scene === 'SideGameScene',
      undefined,
      { timeout: 5000 },
    );
    expect((await getState(page)).hp).toBe(30);

    // 再死一次, 返回标题 (600, 345) → 标题。
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().scene === 'GameOverScene',
      undefined,
      { timeout: 5000 },
    );
    await expect(page.getByRole('button', { name: '进夜市' })).toBeEnabled();
    await pressKey(page, 'Escape');
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().scene === 'TitleScene',
      undefined,
      { timeout: 5000 },
    );
  });
});

test.describe('play-fix r1: Boss 冲撞', () => {
  test('Boss 贴身站 3 秒不掉血 (修整 B5: 持续严格重叠、无冲撞)', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.clearEnemies?.();
      window.__SIDEVIEW_DEBUG__?.setHp(30);
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(300, 478);
      // 冻结 Boss: 永远不冲撞; 玩家身体盒 (286–314) 与 Boss 身体盒 (310–338) 严格重叠。
      window.__SIDEVIEW_DEBUG__?.placeTestEnemy?.('boss', 324, 500, true);
    });
    // 等物理落稳 (着地) 再断言重叠, 避免传送当帧的读数抖动。
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().grounded === true,
      undefined,
      { timeout: 5000 },
    );
    const init = await getState(page);
    const boss = init.enemyInfos?.[0];
    expect(boss?.kind).toBe('boss');
    // 先断言身体盒确实严格重叠, 再等 3 秒。
    expect(init.playerBody!.right).toBeGreaterThan(boss!.bodyLeftRaw);
    expect(init.playerBody!.left).toBeLessThan(boss!.bodyRightRaw);
    expect(init.playerBody!.bottom).toBeGreaterThan(boss!.bodyTopRaw);
    expect(init.playerBody!.top).toBeLessThan(boss!.bodyBottomRaw);
    expect(boss?.lunge).toBeFalsy();
    await page.waitForTimeout(3000);
    const after = await getState(page);
    expect(after.hp).toBe(30);
    // 3 秒内仍保持重叠 (Boss 冻结不动、玩家未动)。
    expect(after.playerBody!.right).toBeGreaterThan(after.enemyInfos![0].bodyLeftRaw);
    expect(after.playerBody!.left).toBeLessThan(after.enemyInfos![0].bodyRightRaw);
  });

  test('冲撞前摇出现地面预警; 冲撞命中扣 4; 收招期可命中', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.('boss-1');
      window.__SIDEVIEW_DEBUG__?.setHp(30);
    });
    const boss = (await getState(page)).enemyInfos?.[0];
    expect(boss?.kind).toBe('boss');
    expect(boss?.hp).toBe(120);
    await page.evaluate(
      (bx) => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(bx - 32, 478),
      boss!.x,
    );
    // 前摇 450ms: 地面预警须出现。
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().bossWarningVisible === true,
      undefined,
      { timeout: 8000 },
    );
    // 冲撞 350ms: 撞到扣 4。
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().hp ?? 30) <= 26,
      undefined,
      { timeout: 5000 },
    );
    expect((await getState(page)).hp).toBe(26);
    // 收招 650ms: 窗口须出现, 且窗口内可命中 Boss。
    await page.waitForFunction(
      () =>
        window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.find((e) => e.kind === 'boss')
          ?.recover === true,
      undefined,
      { timeout: 5000 },
    );
    // 冲撞会穿到玩家另一侧: 先朝 Boss 所在方向转身, 再出轻击。
    const now = await getState(page);
    const bossNow = now.enemyInfos?.find((e) => e.kind === 'boss');
    if (bossNow && bossNow.x < now.x) {
      await page.keyboard.down('KeyA');
      await page.waitForTimeout(40);
      await page.keyboard.up('KeyA');
    } else {
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(40);
      await page.keyboard.up('KeyD');
    }
    await pressKey(page, 'KeyJ');
    await page.waitForTimeout(250);
    // 修整 B5: 命中须发生在收招内——Boss 掉血的那一刻 recover 仍为真
    // (只断言掉血的话, 收招结束后的挥剑也会通过)。
    await page.waitForFunction(
      () => {
        const s = window.__SIDEVIEW_DEBUG__?.getState();
        const b = s?.enemyInfos?.find((e) => e.kind === 'boss');
        return (b?.hp ?? 120) < 120 && b?.recover === true;
      },
      undefined,
      { timeout: 5000 },
    );
  });

  test('二阶段: 三弹与收招窗口仍保留', async ({ page }) => {
    test.setTimeout(120000);
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.('boss-1');
      window.__SIDEVIEW_DEBUG__?.setHp(30);
    });
    // 贴身轻击把 Boss 打进二阶段 (半血以下): 每轮回满血防冲撞致死。
    for (let i = 0; i < 30; i += 1) {
      const s = await getState(page);
      const boss = s.enemyInfos?.find((e) => e.kind === 'boss');
      if (!boss || boss.hp <= 55) {
        break;
      }
      await page.evaluate(
        ({ bx, bb }) => {
          window.__SIDEVIEW_DEBUG__?.setHp(30);
          window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(bx - 32, bb - 22);
        },
        { bx: boss.x, bb: boss.bodyBottom },
      );
      await page.keyboard.down('KeyD');
      await page.waitForTimeout(40);
      await page.keyboard.up('KeyD');
      await pressKey(page, 'KeyJ');
      await page.waitForTimeout(280);
    }
    const p2 = await getState(page);
    expect(p2.enemyInfos?.find((e) => e.kind === 'boss')?.hp).toBeLessThanOrEqual(60);
    await page.waitForFunction(
      () =>
        (window.__SIDEVIEW_DEBUG__?.getState() as unknown as { bossPhase?: number })
          .bossPhase === 2,
      undefined,
      { timeout: 5000 },
    );
    // 拉开距离: 二阶段远处应发三弹 (同一轮新增三弹, 弹数 ≥3), 随后仍有收招窗口。
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(970, 478));
    await page.waitForFunction(
      () => (window.__SIDEVIEW_DEBUG__?.getState().enemyBoltsAlive ?? 0) >= 3,
      undefined,
      { timeout: 10000 },
    );
    await page.waitForFunction(
      () =>
        window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.find((e) => e.kind === 'boss')
          ?.recover === true,
      undefined,
      { timeout: 8000 },
    );
  });

  test('精英预教: 大魔面短冲 + 收招', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.('elite-1');
      window.__SIDEVIEW_DEBUG__?.setHp(30);
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(1180, 478);
    });
    // 精英在 180px 内、aiTimer 到时起短冲: 先蓄势、再冲撞。
    await page.waitForFunction(
      () =>
        window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.find((e) => e.kind === 'elite')
          ?.lunge === true,
      undefined,
      { timeout: 10000 },
    );
    await page.waitForFunction(
      () =>
        window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.find((e) => e.kind === 'elite')
          ?.recover === true,
      undefined,
      { timeout: 5000 },
    );
  });
});

test.describe('play-fix r1: 触屏商店卡死', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } });

  test('0 铜钱开店点「离开」退出, 覆盖层恢复、玩家可移动', async ({ page }) => {
    await startGame(page, 1001);
    await page.evaluate(() => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.('shop-1');
      window.__SIDEVIEW_DEBUG__?.setCoins?.(0);
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(864, 478);
    });
    await expect(page.locator('#touch-btn-shop')).toBeVisible();
    await page.locator('#touch-btn-shop').tap();
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().shopMenuOpen === true,
      undefined,
      { timeout: 5000 },
    );
    // 菜单打开时覆盖层隐藏, 但 DOM「离开」按钮须可点且 ≥44 CSS px。
    await expect(page.locator('#touch-overlay')).toBeHidden();
    const btn = page.locator('#shop-leave-btn');
    await expect(btn).toBeVisible();
    const box = await btn.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);

    await btn.tap();
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().shopMenuOpen === false,
      undefined,
      { timeout: 5000 },
    );
    const after = await getState(page);
    expect(after.touchOverlayEnabled).toBe(true);
    await expect(page.locator('#touch-overlay')).toBeVisible();

    // 玩家可移动: 向右走 400ms, x 明显增加。
    const x0 = after.x;
    await page.keyboard.down('KeyD');
    await page.waitForTimeout(400);
    await page.keyboard.up('KeyD');
    expect((await getState(page)).x).toBeGreaterThan(x0 + 30);
  });
});
