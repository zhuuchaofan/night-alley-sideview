import { expect, test } from '@playwright/test';
import { getState, waitForCanvasAndDebug } from './helpers.ts';

test.describe('Integer window scaling', () => {
  test('scales to exact integer multiples on desktop and falls back to FIT on mobile', async ({ page }) => {
    const cases = [
      { vw: 1280, vh: 720, expectedW: 960, expectedH: 540 },
      { vw: 1920, vh: 1080, expectedW: 1920, expectedH: 1080 },
      { vw: 1366, vh: 768, expectedW: 960, expectedH: 540 },
      { vw: 390, vh: 844, expectedW: 390, expectedH: 219 },
    ];

    for (const c of cases) {
      await page.setViewportSize({ width: c.vw, height: c.vh });
      await page.goto('/');
      await waitForCanvasAndDebug(page);
      await page.waitForTimeout(100);

      const box = await page.locator('canvas').boundingBox();
      expect(box).not.toBeNull();
      expect(Math.abs(box!.width - c.expectedW)).toBeLessThanOrEqual(1);
      expect(Math.abs(box!.height - c.expectedH)).toBeLessThanOrEqual(1);
    }
  });

  test('updates canvas size on resize and preserves click coordinate mapping', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.goto('/');
    await waitForCanvasAndDebug(page);

    const box2x = await page.locator('canvas').boundingBox();
    expect(Math.round(box2x!.width)).toBe(1920);
    expect(Math.round(box2x!.height)).toBe(1080);

    await page.setViewportSize({ width: 1280, height: 720 });
    await page.waitForTimeout(150);

    const box1x = await page.locator('canvas').boundingBox();
    expect(Math.round(box1x!.width)).toBe(960);
    expect(Math.round(box1x!.height)).toBe(540);

    // Click the start button at logical (480, 300) using boundingBox mapping
    await page.mouse.click(
      box1x!.x + (480 / 960) * box1x!.width,
      box1x!.y + (300 / 540) * box1x!.height,
    );
    await page.waitForFunction(
      () => window.__SIDEVIEW_DEBUG__?.getState().scene === 'SideGameScene',
      undefined,
      { timeout: 5000 },
    );
    const state = await getState(page);
    expect(state.scene).toBe('SideGameScene');
  });
});
