import { ARENA_HEIGHT, ARENA_WIDTH } from './balance.ts';

export interface CanvasDisplaySize {
  width: number;
  height: number;
  scale: number;
  mode: 'integer' | 'fit';
}

/**
 * Computes the CSS display size for the 960x540 game canvas:
 * - When viewport >= 960x540, uses integer scaling floor(min(vw/960, vh/540)) so
 *   every game pixel maps to an exact k x k CSS pixel block.
 * - When viewport < 960x540 (e.g. mobile), falls back to proportional FIT
 *   without cropping the play area.
 */
export function computeCanvasDisplaySize(
  viewportWidth: number,
  viewportHeight: number,
  baseWidth = ARENA_WIDTH,
  baseHeight = ARENA_HEIGHT,
): CanvasDisplaySize {
  const safeW = Math.max(1, viewportWidth);
  const safeH = Math.max(1, viewportHeight);
  const rawScale = Math.min(safeW / baseWidth, safeH / baseHeight);
  const intScale = Math.floor(rawScale);
  if (intScale >= 1) {
    return {
      width: baseWidth * intScale,
      height: baseHeight * intScale,
      scale: intScale,
      mode: 'integer',
    };
  }
  return {
    width: Math.max(1, Math.floor(baseWidth * rawScale)),
    height: Math.max(1, Math.floor(baseHeight * rawScale)),
    scale: rawScale,
    mode: 'fit',
  };
}

export function applyGameContainerSize(
  container: HTMLElement | null,
  viewportWidth = window.innerWidth,
  viewportHeight = window.innerHeight,
): CanvasDisplaySize {
  const size = computeCanvasDisplaySize(viewportWidth, viewportHeight);
  if (container) {
    container.style.width = `${size.width}px`;
    container.style.height = `${size.height}px`;
  }
  return size;
}
