import { describe, expect, it } from 'vitest';
import { ScrollCamera } from '../../src/game/scrollCamera.ts';

describe('scroll camera', () => {
  it('clamps the entrance and tail to the map edges', () => {
    const camera = new ScrollCamera();
    expect(camera.reset(100, 1920)).toBe(0);
    expect(camera.update(1842, 1, 1920, 1000)).toBe(960);
    expect(camera.reset(100, 1440)).toBe(0);
  });

  it('keeps about 80px of lead at running speed and ignores a brief reversal', () => {
    const camera = new ScrollCamera();
    camera.reset(600, 2400);
    let x = 600;
    let scroll = 0;
    for (let frame = 0; frame < 45; frame += 1) {
      x += 160 / 60;
      scroll = camera.update(x, 1, 2400, 1000 / 60);
    }
    expect(scroll + 480 - x).toBeGreaterThan(78);
    expect(scroll + 480 - x).toBeLessThan(88);
    const reversed = camera.update(x - 10, -1, 2400, 65);
    expect(Math.abs(reversed - scroll)).toBeLessThan(15);
  });

  it('accepts a sustained reversal and returns to center after release', () => {
    const camera = new ScrollCamera();
    camera.reset(1000, 2400);
    for (let frame = 0; frame < 30; frame += 1) camera.update(1000, -1, 2400, 16);
    expect(camera.update(1000, -1, 2400, 16)).toBeLessThan(440);
    for (let frame = 0; frame < 50; frame += 1) camera.update(1000, 0, 2400, 16);
    expect(camera.update(1000, 0, 2400, 16)).toBe(520);
  });
});
