import { describe, expect, it } from 'vitest';
import { computeCanvasDisplaySize } from '../../src/game/scale.ts';

describe('computeCanvasDisplaySize', () => {
  it('uses 1x integer scaling at 1280x720', () => {
    expect(computeCanvasDisplaySize(1280, 720)).toEqual({
      width: 960,
      height: 540,
      scale: 1,
      mode: 'integer',
    });
  });

  it('uses 2x integer scaling at 1920x1080', () => {
    expect(computeCanvasDisplaySize(1920, 1080)).toEqual({
      width: 1920,
      height: 1080,
      scale: 2,
      mode: 'integer',
    });
  });

  it('uses 1x integer scaling at 1366x768', () => {
    expect(computeCanvasDisplaySize(1366, 768)).toEqual({
      width: 960,
      height: 540,
      scale: 1,
      mode: 'integer',
    });
  });

  it('falls back to proportional FIT on mobile 390x844', () => {
    const res = computeCanvasDisplaySize(390, 844);
    expect(res.mode).toBe('fit');
    expect(res.width).toBe(390);
    expect(res.height).toBe(219);
    expect(res.scale).toBeCloseTo(390 / 960, 5);
  });
});
