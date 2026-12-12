import { writeFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { advanceRoom, clearCurrentRoom, clickDoor, getState, pressKey, startGame, waitForRoomIndex } from './helpers.ts';
import { emptyMarket, NIGHT_MARKET_KEY, type MarketSave } from '../../src/game/nightMarket.ts';

const seed = 20261127;

async function collect(page: Page, kind: 'coin' | 'oil'): Promise<void> {
  for (let i = 0; i < 20; i += 1) {
    const state = await getState(page);
    const items = state.pickups?.filter((item) => item.kind === kind) ?? [];
    if (!items.length) return;
    // Collect drops near the auto-enter door last, in case overlap advances the room.
    const { x, y } = items.sort((a, b) => Math.abs(b.x - 785) - Math.abs(a.x - 785))[0];
    await page.evaluate(({ x, y }) => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(x, y), { x, y });
    await expect.poll(async () => (await getState(page)).pickups?.filter((item) => item.kind === kind).length)
      .toBeLessThan(items.length);
  }
  throw new Error('Uncollected drops');
}

for (const [choice, curse, coins] of [
  [1, 1, 19], [1, 2, 19], [1, 3, 25], [0, 1, 20], [0, 2, 20], [0, 3, 26],
]) {
  test(`进店经济 · 分支 ${choice} 霉运 ${curse} 余额 ${coins}`, async ({ page }) => {
    await startGame(page, seed);
    expect((await getState(page)).roomBanner).toContain('轻击试探');
    await clearCurrentRoom(page);
    if ((await getState(page)).boonMenuOpen) {
      await pressKey(page, 'Digit1');
    }
    await collect(page, 'coin');
    expect((await getState(page)).coins).toBe(4);
    await advanceRoom(page);
    const mandatory = await getState(page);
    expect(mandatory.roomBanner).toContain('符纸打远');
    expect(mandatory.enemyInfos?.find((enemy) => enemy.kind === 'shooter')?.bodyBottom).toBe(500);
    await clearCurrentRoom(page);
    let state = await getState(page);
    expect(state.curseMenuOpen).toBe(true);
    expect(state.doors).toHaveLength(2);
    await pressKey(page, `Digit${curse}`);
    if ((await getState(page)).boonMenuOpen) {
      await pressKey(page, 'Digit1');
    }
    await collect(page, 'coin');
    state = await getState(page);
    expect(state.coins).toBe(10);
    expect(state.doors).toHaveLength(2);
    expect(state.doors[choice].label).toBe(choice === 1 ? '金箱' : '后巷');
    await clickDoor(page, choice);
    await waitForRoomIndex(page, 2);
    expect((await getState(page)).hudRoomText).toBe(choice === 1 ? '金箱 3/6' : '后巷 3/6');
    await clearCurrentRoom(page);
    if ((await getState(page)).boonMenuOpen) {
      await pressKey(page, 'Digit1');
    }
    await collect(page, 'coin');
    if ((await getState(page)).roomIndex === 2) await advanceRoom(page);
    state = await getState(page);
    expect(state.hudRoomText).toBe('药铺 4/6');
    expect(state.coins).toBe(coins);
    await page.evaluate(({ hp, maxHp }) => {
      window.__SIDEVIEW_DEBUG__?.setHp((maxHp ?? hp) - 10);
      window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(864, 478);
    }, { hp: state.hp, maxHp: state.maxHp });
    await pressKey(page, 'KeyF');
    const order = coins === 19 ? (curse === 1 ? [1, 2, 3] : [3, 2, 1]) : [1, 2, 3];
    for (const n of order) await pressKey(page, `Digit${n}`);
    const bought = await getState(page);
    expect(bought.shopPurchased).toHaveLength(coins >= 25 ? 3 : 2);
    expect(bought.coins).toBe(coins - (coins >= 25 ? 25 : coins >= 20 && order[0] === 3 ? 20 : 15));
    if (order[0] === 1) expect(bought.shopLastHeal).toBe(6);
  });
}

async function wallet(page: Page): Promise<MarketSave> {
  return page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), NIGHT_MARKET_KEY);
}

async function eliteOil(page: Page): Promise<void> {
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.clearEnemies?.();
    game?.teleportPlayer?.(360, 478);
    game?.placeTestEnemy?.('elite', 400, 500, true);
  });
  await clearCurrentRoom(page);
  if ((await getState(page)).boonMenuOpen) {
    await pressKey(page, 'Digit1');
  }
  await collect(page, 'oil');
  expect((await getState(page)).lampOil).toBe(1);
}

test('精英油结算、刷新、键盘点灯与同种子防刷', async ({ page }) => {
  await startGame(page, seed);
  await eliteOil(page);
  await page.evaluate(() => {
    window.__SIDEVIEW_DEBUG__?.setCoins?.(20);
    window.__SIDEVIEW_DEBUG__?.setHp(0);
  });
  await expect(page.getByText('带回 灯油 +1／心魔核 +0')).toBeVisible();
  await expect(page.getByText('杀敌 1　剩余铜钱 20　铜钱带回 0')).toBeVisible();
  await page.reload();
  await expect(page.getByText('带回 灯油 +1／心魔核 +0')).toBeVisible();
  expect((await wallet(page)).oil).toBe(1);

  const enterMarket = page.getByRole('button', { name: '进夜市' });
  await enterMarket.focus();
  await pressKey(page, 'Enter');
  const firstLamp = page.getByRole('button', { name: '点灯 · 1 油' });
  await firstLamp.focus();
  await pressKey(page, 'Space');
  await expect(page.getByRole('heading', { name: '长明灯 1/2' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: '长明灯 1/2' })).toBeVisible();
  expect((await wallet(page)).oil).toBe(0);
  await pressKey(page, 'KeyR');
  await expect.poll(() => getState(page), { timeout: 2000 }).toMatchObject({
    scene: 'SideGameScene', hp: 35, maxHp: 35, seed, x: 100, bodyBottom: 500,
  });
  expect((await wallet(page)).last?.page).toBe('closed');

  await eliteOil(page);
  await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
  await expect(page.getByText('同种子精英灯油已领')).toBeVisible();
  expect((await wallet(page)).oil).toBe(0);
});

test('空手结算有存款也无法购买，战斗中刷新返回标题', async ({ page }) => {
  await page.addInitScript(({ key, save }) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(save));
  }, { key: NIGHT_MARKET_KEY, save: { ...emptyMarket(), oil: 15, core: 2 } });
  await startGame(page, seed);
  await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
  await page.getByRole('button', { name: '进夜市' }).click();
  const unavailable = page.getByRole('button', { name: /本局未带回/ });
  await expect(unavailable).toHaveCount(6);
  for (const button of await unavailable.all()) await expect(button).toBeDisabled();
  await pressKey(page, 'KeyR');
  await page.reload();
  await expect.poll(async () => (await getState(page)).scene).toBe('TitleScene');
  expect(await wallet(page)).toMatchObject({ oil: 15, core: 2 });
});

for (const viewport of [{ width: 844, height: 390 }, { width: 390, height: 844 }]) {
  test.describe(`触屏夜市 ${viewport.width}×${viewport.height}`, () => {
    test.use({ viewport, hasTouch: true, isMobile: true });
    test('结算点灯和重开，按钮实际命中区达标', async ({ page }) => {
      await startGame(page, seed);
      await eliteOil(page);
      await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
      const panel = page.locator('.night-market-panel');
      async function checkButtons(): Promise<void> {
        for (const button of await panel.getByRole('button').all()) {
          const box = await button.boundingBox();
          expect(box?.width).toBeGreaterThanOrEqual(44);
          expect(box?.height).toBeGreaterThanOrEqual(44);
        }
      }
      await expect(panel.getByRole('button', { name: '进夜市' })).toBeEnabled();
      await checkButtons();
      await panel.getByRole('button', { name: '进夜市' }).tap();
      await expect(panel.locator('article')).toHaveCount(6);
      await checkButtons();
      await panel.getByRole('button', { name: '点灯 · 1 油' }).tap();
      await expect(panel.getByRole('heading', { name: '长明灯 1/2' })).toBeVisible();
      expect((await wallet(page)).oil).toBe(0);
      await panel.getByRole('button', { name: '同种子重开 [R]' }).tap();
      await expect.poll(async () => (await getState(page)).hp).toBe(35);
    });
  });
}

test('两条路线各六张无 HUD 静帧，七条连线的檐口与地面接缝一致', async ({ page }, info) => {
  test.setTimeout(120000);
  const frames: { entry: string; exit: string }[][] = [];
  for (const route of [0, 1]) {
    await startGame(page, seed);
    const routeFrames: { entry: string; exit: string }[] = [];
    for (let i = 0; i < 6; i += 1) {
      const frame = await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.captureRoom?.());
      expect(frame).toMatch(/^data:image\/png;base64,/);
      const exit = await page.evaluate(() => {
        const game = window.__SIDEVIEW_DEBUG__!;
        const width = game.getState().mapWidth!;
        game.teleportPlayer?.(width - 78, 478);
        return game.captureRoom?.();
      });
      expect(exit).toMatch(/^data:image\/png;base64,/);
      routeFrames.push({ entry: frame!, exit: exit! });
      const path = info.outputPath(`route-${route}-room-${i + 1}.png`);
      await writeFile(path, Buffer.from(frame!.split(',')[1], 'base64'));
      await info.attach(`路线-${route}-房间-${i + 1}`, { path, contentType: 'image/png' });
      if (i === 5) break;
      await clearCurrentRoom(page);
      await advanceRoom(page, i === 1 ? route : 0);
      await page.waitForTimeout(240);
    }
    frames.push(routeFrames);
  }

  const difference = await page.evaluate(async (routes) => {
    async function loadFrame(url: string): Promise<HTMLImageElement> {
      const img = new Image();
      img.src = url;
      await img.decode();
      return img;
    }
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 72;
    const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
    function pixels(img: HTMLImageElement, x: number, y: number, h: number): Uint8ClampedArray {
      ctx.clearRect(0, 0, 64, 72);
      ctx.drawImage(img, x, y, 64, h, 0, 0, 64, h);
      return ctx.getImageData(0, 0, 64, h).data;
    }
    const edges = [[0, 0], [0, 1], [1, 1], [0, 2], [1, 2], [0, 3], [0, 4]];
    return Promise.all(edges.map(async ([r, from]) => {
      const a = await loadFrame(routes[r][from].exit);
      const b = await loadFrame(routes[r][from + 1].entry);
      // The eaves have a transparent row at y=66–67 over the moving background.
      return [[68, 16], [520, 20]].map(([y, h]) => {
        const left = pixels(a, 832, y, h), right = pixels(b, 64, y, h);
        return left.reduce((result, value, i) => result + Number(value !== right[i]), 0);
      });
    }));
  }, frames);
  expect(difference).toEqual(Array.from({ length: 7 }, () => [0, 0]));
});

test('大魔面两次锁向短冲，第二次收招可命中且无第三次', async ({ page }) => {
  await startGame(page, seed);
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.enterTemplate?.('elite-1');
    game?.clearEnemies?.();
    game?.placeTestEnemy?.('elite', 890, 500);
    game?.teleportPlayer?.(760, 478);
  });
  await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().bossWarningVisible);
  const first = await getState(page);
  const dir = first.enemyInfos![0].lungeDir;
  expect(dir).toBe(-1);
  const approach = first.enemyInfos![0].x - 22;
  await page.evaluate((px) => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(px, 478), approach);
  await pressKey(page, 'KeyK');
  await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].lunge);
  const lunge = await getState(page);
  expect(lunge.bossWarningVisible).toBe(false);
  expect(lunge.enemyInfos?.[0].lungeDir).toBe(dir);
  await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].recover);
  await page.waitForFunction(() => !window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].recover);
  const recovered = await getState(page);
  await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().bossWarningVisible);
  expect((await getState(page)).timeNow - recovered.timeNow).toBeGreaterThanOrEqual(1960);
  await page.waitForFunction(() => window.__SIDEVIEW_DEBUG__?.getState().enemyInfos?.[0].recover);
  const second = await getState(page);
  const x = second.enemyInfos![0].x;
  await page.evaluate((px) => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(px, 478), x - 40);
  await pressKey(page, 'KeyD');
  await pressKey(page, 'KeyJ');
  const countered = await getState(page);
  expect(countered.enemyInfos?.[0].recover).toBe(true);
  expect(countered.enemyInfos?.[0].hp).toBe(42);
  const third = await page.evaluate(async () => {
    const end = performance.now() + 3500;
    while (performance.now() < end) {
      if (window.__SIDEVIEW_DEBUG__?.getState().bossWarningVisible) return true;
      await new Promise(requestAnimationFrame);
    }
    return false;
  });
  expect(third).toBe(false);
});

test('灯笼裸剑轻击余 6，重击单独命中击杀', async ({ page }) => {
  await startGame(page, seed);
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.clearEnemies?.();
    game?.teleportPlayer?.(300, 478);
    game?.placeTestEnemy?.('lantern', 336, 500, true);
  });
  await pressKey(page, 'KeyJ');
  expect((await getState(page)).enemyInfos?.[0].hp).toBe(6);
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.clearEnemies?.();
    game?.placeTestEnemy?.('lantern', 820, 500, true);
  });
  await page.waitForTimeout(280);
  await page.keyboard.down('KeyJ');
  try {
    await page.waitForTimeout(480);
    expect((await getState(page)).enemyInfos?.[0].hp).toBe(12);
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(780, 478));
  } finally {
    await page.keyboard.up('KeyJ');
  }
  await expect.poll(async () => (await getState(page)).enemiesAlive).toBe(0);
});

test('杂货巷射手弹与翻滚身体盒确实交叠，掉血为零', async ({ page }) => {
  await startGame(page, seed);
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.enterTemplate?.('combat-1', 1);
    game?.clearEnemies?.();
    game?.teleportPlayer?.(500, 478);
    game?.placeTestEnemy?.('shooter', 700, 500);
  });
  await page.waitForFunction(() => {
    const bolt = window.__SIDEVIEW_DEBUG__?.getState().boltBoxes?.[0];
    return bolt && bolt.left >= 546 && bolt.left <= 560;
  });
  const overlap = page.waitForFunction(() => {
    const state = window.__SIDEVIEW_DEBUG__?.getState();
    const body = state?.playerBody;
    return state?.rolling && body && state.boltBoxes?.some((bolt) =>
      bolt.left < body.right && bolt.right > body.left && bolt.top < body.bottom && bolt.bottom > body.top,
    );
  });
  await pressKey(page, 'Shift');
  await overlap;
  expect((await getState(page)).hp).toBe(30);
});

for (const [ranged, withOil] of [[false, true], [true, true], [false, false]]) {
  const oil = withOil ? 3 : 2;
  test(`Boss ${ranged ? '远射' : '贴身'}击杀，终局首屏入账 ${oil} 油 1 核`, async ({ page }) => {
    await startGame(page, seed);
    if (withOil) await eliteOil(page);
    await page.evaluate((ranged) => {
      const game = window.__SIDEVIEW_DEBUG__;
      game?.enterTemplate?.('boss-1', 5);
      game?.clearEnemies?.();
      game?.placeTestEnemy?.('boss', 550, 500, true);
      game?.teleportPlayer?.(ranged ? 340 : 510, 478);
    }, ranged);
    if (ranged) {
      await pressKey(page, 'KeyQ');
      await page.keyboard.down('KeyJ');
      try {
        await expect(page.getByRole('heading', { name: '夜巷通关' })).toBeVisible({ timeout: 30000 });
      } finally {
        await page.keyboard.up('KeyJ');
      }
    } else {
      await clearCurrentRoom(page);
    }
    await expect(page.getByText(`带回 灯油 +${oil}／心魔核 +1`)).toBeVisible();
    const result = await getState(page);
    expect(result).toMatchObject({ lampOil: oil, demonCore: 1, oilDropsAlive: 0, coreDropsAlive: 0 });
    if (ranged) expect(result.x).toBeLessThan(400);
    expect(await wallet(page)).toMatchObject({ oil, core: 1 });
  });
}

test('致死冲撞和敌弹在结算卡显示实际来源', async ({ page }) => {
  await startGame(page, seed);
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.enterTemplate?.('boss-1', 5);
    game?.clearEnemies?.();
    game?.placeTestEnemy?.('boss', 500, 500);
    game?.teleportPlayer?.(460, 478);
    game?.setHp(1);
  });
  await expect(page.getByText(/祠堂 6\/6.*大心魔·冲撞/)).toBeVisible();
  expect((await wallet(page)).last).toMatchObject({
    won: false, stageVersion: 2, slot: 6, branch: null, cause: '大心魔·冲撞', segment: 2,
  });
  await pressKey(page, 'KeyR');
  await page.evaluate(() => {
    const game = window.__SIDEVIEW_DEBUG__;
    game?.enterTemplate?.('combat-1', 1);
    game?.clearEnemies?.();
    game?.placeTestEnemy?.('shooter', 500, 500);
    game?.teleportPlayer?.(315, 478);
    game?.setHp(1);
  });
  await expect(page.getByText(/杂货巷 2\/6.*射手·敌弹/)).toBeVisible();
});

test('写入失败不扣油不升层，重试后只扣一次', async ({ page }) => {
  await startGame(page, seed);
  await eliteOil(page);
  await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
  await page.getByRole('button', { name: '进夜市' }).click();
  const purchase = page.getByRole('button', { name: '点灯 · 1 油' });
  await expect(purchase).toBeEnabled();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    let fail = true;
    Storage.prototype.setItem = function(key, value) {
      if (fail) {
        fail = false;
        throw new DOMException('Test write failure', 'QuotaExceededError');
      }
      original.call(this, key, value);
    };
  });
  await purchase.click();
  await expect(page.getByRole('status')).toHaveText('未保存');
  const before = await wallet(page);
  expect(before.oil).toBe(1);
  expect(before.levels.health).toBe(0);
  await page.getByRole('button', { name: '重试保存' }).click();
  await expect(page.getByRole('heading', { name: '长明灯 1/2' })).toBeVisible();
  const after = await wallet(page);
  expect(after.oil).toBe(0);
  expect(after.levels.health).toBe(1);
});

test('双标签同时付款，Web Lock 内只提交一次满层购买', async ({ page, context }) => {
  const save: MarketSave = {
    ...emptyMarket(), oil: 6, levels: { ...emptyMarket().levels, health: 1 }, settledIds: ['shared'],
    last: {
      id: 'shared', seed, won: true, room: '祠堂 6/6', cause: '', kills: 12, coins: 0,
      oil: 3, core: 1, page: 'market', duplicateOil: false,
    },
  };
  await context.addInitScript(({ key, save }) => {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(save));
  }, { key: NIGHT_MARKET_KEY, save });
  await page.goto('/');
  const second = await context.newPage();
  await second.goto('/');
  const firstLamp = (tab: Page) => tab.getByRole('article').filter({ hasText: '长明灯' }).getByRole('button');
  await expect(firstLamp(page)).toBeEnabled();
  await expect(firstLamp(second)).toBeEnabled();
  await Promise.all([firstLamp(page).dispatchEvent('click'), firstLamp(second).dispatchEvent('click')]);
  await expect(page.getByRole('heading', { name: '长明灯 2/2' })).toBeVisible();
  await expect(second.getByRole('heading', { name: '长明灯 2/2' })).toBeVisible();
  const after = await wallet(page);
  expect(after.oil).toBe(3);
  expect(after.levels.health).toBe(2);
});

test('满灯开局属性与血契叠加，切房不重复套用', async ({ page }) => {
  const save = {
    ...emptyMarket(),
    levels: { health: 2, light: 1, talisman: 1, heavy: 1, switch: 1, roll: 1 },
  };
  await page.addInitScript(({ key, save }) => {
    localStorage.setItem(key, JSON.stringify(save));
  }, { key: NIGHT_MARKET_KEY, save });
  await startGame(page, seed);
  expect(await getState(page)).toMatchObject({
    hp: 40, maxHp: 40, coins: 0, swordDamage: 7, heavyDamage: 13, talismanDamage: 5,
  });
  await pressKey(page, 'Shift');
  await page.waitForFunction(
    () => window.__SIDEVIEW_DEBUG__?.getState().rolling === true,
    undefined,
    { timeout: 5000 },
  );
  const rolling = await getState(page);
  expect(rolling.rolling).toBe(true);
  expect(rolling.rollCooldown).toBeGreaterThan(1.5);
  expect(rolling.rollCooldown).toBeLessThanOrEqual(1.75);
  // 等游戏内状态翻滚结束再断言, 不用墙钟等 240ms: 负载下帧变慢、游戏内时间
  // (每帧 dt 钳制 50ms) 走得比墙钟慢, 240ms 墙钟未必走完 300ms 翻滚。
  await page.waitForFunction(
    () => window.__SIDEVIEW_DEBUG__?.getState().rolling === false,
    undefined,
    { timeout: 5000 },
  );
  await pressKey(page, 'KeyQ');
  expect((await getState(page)).switchCooldown).toBeLessThanOrEqual(0.9);
  await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.enterTemplate?.('combat-1', 1));
  expect((await getState(page)).maxHp).toBe(40);
  await clearCurrentRoom(page);
  await pressKey(page, 'Digit1');
  expect((await getState(page)).maxHp).toBe(35);
  await advanceRoom(page, 1);
  expect((await getState(page)).maxHp).toBe(35);
});

test('三条教学横幅可操作并保持约四秒', async ({ page }) => {
  await startGame(page, seed);
  const lessons = [
    ['entrance-1', 0, '轻击试探 · 蓄力或切形收尾'],
    ['combat-1', 1, '符纸打远 · 翻滚穿弹'],
    ['elite-1', 4, '跳开冲撞 · 落地反击'],
  ] as const;
  for (const [template, slot, lesson] of lessons) {
    await page.evaluate(({ template, slot }) => {
      window.__SIDEVIEW_DEBUG__?.enterTemplate?.(template, slot);
    }, { template, slot });
    const before = await getState(page);
    expect(before.roomBanner).toContain(lesson);
    await pressKey(page, 'KeyD');
    const moving = await getState(page);
    expect(moving.x).toBeGreaterThan(before.x);
    expect(moving.roomBanner).toContain(lesson);
    await page.waitForTimeout(3200);
    expect((await getState(page)).roomBanner).toContain(lesson);
    await expect.poll(async () => (await getState(page)).roomBanner, { timeout: 2400 }).toBe('');
  }
});
