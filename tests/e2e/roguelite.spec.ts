import { expect, test } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { clearCurrentRoom, getState, pressKey, startGame } from './helpers.ts';

const SHOT_DIR = 'test-results/roguelite-shots';

test.describe('Roguelite Slice 1 Verification', () => {
  test.beforeAll(() => {
    mkdirSync(SHOT_DIR, { recursive: true });
  });

  test('captures all Roguelite UI/gameplay shots and verifies <= 16 colors in first room', async ({ page }) => {
    test.setTimeout(90000);
    await startGame(page, 20261212);

    // 1. First room native frame color count <= 16
    const colorCount = await page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      if (!canvas) throw new Error('Missing canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Missing 2d context');
      const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const colors = new Set<number>();
      for (let i = 0; i < data.length; i += 4) {
        colors.add((data[i] << 16) | (data[i + 1] << 8) | data[i + 2]);
      }
      return colors.size;
    });
    console.log('[roguelite-verify] First room native canvas color count:', colorCount);
    expect(colorCount).toBeLessThanOrEqual(16);
    await page.screenshot({ path: `${SHOT_DIR}/01-first-room.png` });

    // 2. Ground 3-hit combo
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.spawnEnemyNearPlayer('paper'));
    await pressKey(page, 'KeyJ');
    expect((await getState(page)).comboStep).toBe(1);
    await page.waitForTimeout(240);
    await pressKey(page, 'KeyJ');
    expect((await getState(page)).comboStep).toBe(2);
    await page.waitForTimeout(240);
    await pressKey(page, 'KeyJ');
    expect((await getState(page)).comboStep).toBe(3);
    await page.screenshot({ path: `${SHOT_DIR}/02-combo.png` });

    // 3. Clear room -> 3-choice Boon panel
    await clearCurrentRoom(page);
    await expect.poll(async () => (await getState(page)).boonMenuOpen).toBe(true);
    await page.screenshot({ path: `${SHOT_DIR}/03-boon-choice.png` });

    // Pick boon #1
    await pressKey(page, 'Digit1');
    await expect.poll(async () => (await getState(page)).boonCount).toBe(1);

    // 4. Build panel via Tab
    await pressKey(page, 'Tab');
    await expect.poll(async () => (await getState(page)).buildPanelOpen).toBe(true);
    await page.screenshot({ path: `${SHOT_DIR}/04-build-panel.png` });
    await pressKey(page, 'Tab');
    await expect.poll(async () => (await getState(page)).buildPanelOpen).toBe(false);

    // 5. Pause menu via Esc
    await pressKey(page, 'Escape');
    await expect.poll(async () => (await getState(page)).pauseMenuOpen).toBe(true);
    await page.screenshot({ path: `${SHOT_DIR}/05-pause-menu.png` });
    await pressKey(page, 'Escape');
    await expect.poll(async () => (await getState(page)).pauseMenuOpen).toBe(false);

    // 6. Room 2 (combat-1): traps & enemy affixes
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.enterTemplate?.('combat-1', 1));
    await expect.poll(async () => (await getState(page)).roomTemplateId).toBe('combat-1');
    const r2 = await getState(page);
    expect(r2.trapsAlive).toBeGreaterThanOrEqual(3);
    expect(r2.affixedEnemies).toBeGreaterThanOrEqual(1);
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.teleportPlayer?.(600, 478));
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${SHOT_DIR}/06-traps-and-affix.png` });

    // 7. Settlement screen
    await page.evaluate(() => window.__SIDEVIEW_DEBUG__?.setHp(0));
    await expect(page.getByText('最佳纪录')).toBeVisible();
    await expect(page.getByText('本局构筑')).toBeVisible();
    await page.screenshot({ path: `${SHOT_DIR}/07-settlement.png` });
  });
});
