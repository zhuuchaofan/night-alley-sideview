import type Phaser from 'phaser';
import { GAME_PIXEL_ART, PixelArtKey } from '../data/pixelart.ts';
import { ARENA_HEIGHT, ARENA_WIDTH } from './balance.ts';
import { addPixelText } from './pixelFont.ts';
import type { RoomTemplate } from './rooms.ts';

/**
 * 16 色主调色板索引表（0–F），严格对应 ART_STYLE.md。
 */
export const PIXEL_PALETTE: readonly string[] = [
  '#17120C', // 0 墨黑
  '#2E2118', // 1 深木
  '#5A3A22', // 2 木棕
  '#8A5A33', // 3 铜棕
  '#C9973F', // 4 黄铜
  '#E8B34B', // 5 灯黄
  '#F2E3C6', // 6 烛光
  '#FBF6E9', // 7 纸白
  '#10182B', // 8 夜黑
  '#1B2A4A', // 9 深蓝
  '#2E4A73', // A 夜蓝
  '#4E739E', // B 雾蓝
  '#8FA8C8', // C 银蓝
  '#B03A2E', // D 朱红
  '#4E7A5A', // E 玉绿
  '#D9A066', // F 旧纸
] as const;

export const PALETTE = {
  inkBlack: '#17120C',
  darkWood: '#2E2118',
  woodBrown: '#5A3A22',
  copperBrown: '#8A5A33',
  brass: '#C9973F',
  lanternYellow: '#E8B34B',
  candleLight: '#F2E3C6',
  paperWhite: '#FBF6E9',
  nightBlack: '#10182B',
  deepBlue: '#1B2A4A',
  nightBlue: '#2E4A73',
  fogBlue: '#4E739E',
  silverBlue: '#8FA8C8',
  vermilion: '#B03A2E',
  jadeGreen: '#4E7A5A',
  oldPaper: '#D9A066',
} as const;

export const MAX_COLORS_PER_SPRITE = 12;
export const SPRITE_SIZE = 32;
export const SPRITE_PIXEL_SCALE = 2;
export const RENDERED_SPRITE_SIZE = SPRITE_SIZE * SPRITE_PIXEL_SCALE;

export interface PixelArtValidationResult {
  valid: boolean;
  errors: string[];
  colorCount: number;
  usedColors: string[];
}

/**
 * Maps a single palette character ('0'-'9', 'A'-'F', case-insensitive) to palette index 0..15,
 * or returns -1 for transparent ('.') and null for invalid characters.
 */
export function parsePaletteChar(ch: string): number | null {
  if (ch === '.') {
    return -1;
  }
  if (ch.length !== 1) {
    return null;
  }
  const code = ch.toUpperCase().charCodeAt(0);
  if (code >= 48 && code <= 57) {
    return code - 48;
  }
  if (code >= 65 && code <= 70) {
    return code - 55;
  }
  return null;
}

/**
 * Pure validator for pixel art rows: checks dimensions, palette bounds, and <=12 color limit.
 * Square sprites pass expectedSize for both dims; rectangular tiles (platform 32x8,
 * door 32x48, ground 32x20, counter 64x32, chest 32x24, ...) pass their own width.
 */
export function validatePixelRows(
  rows: readonly string[],
  expectedSize = SPRITE_SIZE,
  palette: readonly string[] = PIXEL_PALETTE,
  maxColors = MAX_COLORS_PER_SPRITE,
  expectedWidth = expectedSize,
): PixelArtValidationResult {
  const errors: string[] = [];
  const usedIndices = new Set<number>();

  if (rows.length !== expectedSize) {
    errors.push(`Expected ${expectedSize} rows, got ${rows.length}`);
  }

  for (let y = 0; y < rows.length; y += 1) {
    const row = rows[y];
    if (row.length !== expectedWidth) {
      errors.push(`Row ${y} expected length ${expectedWidth}, got ${row.length}`);
    }
    for (let x = 0; x < row.length; x += 1) {
      const idx = parsePaletteChar(row[x]);
      if (idx === null) {
        errors.push(`Invalid char '${row[x]}' at (${x}, ${y})`);
      } else if (idx >= 0) {
        if (idx >= palette.length) {
          errors.push(`Palette index ${idx} out of bounds at (${x}, ${y})`);
        } else {
          usedIndices.add(idx);
        }
      }
    }
  }

  if (usedIndices.size === 0) {
    errors.push('Sprite has no visible pixels');
  }

  if (usedIndices.size > maxColors) {
    errors.push(`Sprite uses ${usedIndices.size} colors, exceeding max ${maxColors}`);
  }

  const usedColors = [...usedIndices].sort((a, b) => a - b).map((i) => palette[i]);

  return {
    valid: errors.length === 0,
    errors,
    colorCount: usedIndices.size,
    usedColors,
  };
}

/**
 * Renders 32x32 palette-indexed rows onto an in-memory canvas (scaled 2x2 nearest-neighbor
 * to 64x64 logical pixels) and registers it as a Phaser texture (idempotent).
 */
export function pixelRowsToTexture(
  scene: Phaser.Scene,
  key: string,
  rows: readonly string[],
  palette: readonly string[] = PIXEL_PALETTE,
  pixelScale = SPRITE_PIXEL_SCALE,
): string {
  if (scene.textures.exists(key)) {
    return key;
  }

  const validation = validatePixelRows(
    rows,
    rows.length,
    palette,
    MAX_COLORS_PER_SPRITE,
    rows[0]?.length ?? rows.length,
  );
  if (!validation.valid) {
    throw new Error(`Invalid pixel art for texture "${key}": ${validation.errors.join('; ')}`);
  }

  const height = rows.length;
  const width = rows[0]?.length ?? 0;

  const canvas = document.createElement('canvas');
  canvas.width = width * pixelScale;
  canvas.height = height * pixelScale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(`Failed to acquire 2D context for pixel art "${key}"`);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < height; y += 1) {
    const row = rows[y];
    for (let x = 0; x < width; x += 1) {
      const idx = parsePaletteChar(row[x]);
      if (idx !== null && idx >= 0) {
        ctx.fillStyle = palette[idx];
        ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
      }
    }
  }

  const texture = scene.textures.addCanvas(key, canvas);
  // Phaser.Textures.FilterMode.NEAREST === 1
  texture?.setFilter(1);
  return key;
}

/**
 * Generates a solid-color silhouette texture from `rows` for Canvas2D hit-flashes
 * (Phaser Canvas renderer ignores WebGL setTintFill).
 */
export function pixelRowsToSilhouetteTexture(
  scene: Phaser.Scene,
  key: string,
  rows: readonly string[],
  fillHex: string,
  pixelScale = SPRITE_PIXEL_SCALE,
): string {
  if (scene.textures.exists(key)) {
    return key;
  }

  const height = rows.length;
  const width = rows[0]?.length ?? 0;
  const canvas = document.createElement('canvas');
  canvas.width = width * pixelScale;
  canvas.height = height * pixelScale;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error(`Failed to acquire 2D context for silhouette "${key}"`);
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fillHex;

  for (let y = 0; y < height; y += 1) {
    const row = rows[y];
    for (let x = 0; x < width; x += 1) {
      if (row[x] !== '.') {
        ctx.fillRect(x * pixelScale, y * pixelScale, pixelScale, pixelScale);
      }
    }
  }

  const texture = scene.textures.addCanvas(key, canvas);
  texture?.setFilter(1);
  return key;
}

function remapPalette(overrides: Partial<Record<number, string>>): string[] {
  return PIXEL_PALETTE.map((hex, idx) => overrides[idx] ?? hex);
}

export const EVOLVED_SLASH_PALETTE = remapPalette({
  4: PALETTE.vermilion, // #B03A2E
  5: PALETTE.vermilion, // #B03A2E
  6: PALETTE.oldPaper, // #D9A066
});

export const EVOLVED_DART_PALETTE = remapPalette({
  3: PALETTE.nightBlue, // #2E4A73
  4: PALETTE.fogBlue, // #4E739E
  5: PALETTE.silverBlue, // #8FA8C8
});

export const EVOLVED_LANTERN_PALETTE = remapPalette({
  5: PALETTE.candleLight, // #F2E3C6
  6: PALETTE.paperWhite, // #FBF6E9
  13: PALETTE.jadeGreen, // #4E7A5A
});

/** 二阶段沿用一阶段姿势，把眼窝余火、近角铜边和胸前纸结换色。 */
export const BOSS_P2_PALETTE = remapPalette({
  3: PALETTE.lanternYellow, // 犄角描边 3 → 灯黄 5
  5: PALETTE.vermilion, // 双眼 5 → 朱红 D
  9: PALETTE.brass, // 袍身暗结 9 → 黄铜 4
});

/** 与 BOSS_P2_PALETTE 同一映射的行字符版 (单测用, 不走 Phaser)。 */
export const BOSS_P2_CHAR_REMAP: Readonly<Record<string, string>> = {
  '3': '5',
  '5': 'D',
  '9': '4',
};

/** 纯函数: 对 P1 Boss 帧行做 P2 换色, 只改 BOSS_P2_CHAR_REMAP 列出的序号, 不改形状。 */
export function remapBossP2Rows(rows: readonly string[]): string[] {
  return rows.map((row) => [...row].map((ch) => BOSS_P2_CHAR_REMAP[ch] ?? ch).join(''));
}

export type PlatformTileKey = 'tile_platform_left' | 'tile_platform_mid' | 'tile_platform_right';

export interface PlatformTileSegment {
  /** 三段瓦片键名。 */
  key: PlatformTileKey;
  /** 相对平台左沿的横向偏移 (px)。 */
  offsetX: number;
  /** 本段显示宽 (px)。 */
  width: number;
}

/** 平台端件宽 (64px = 32 格 × 2px); 中段单块同样 64px 宽。 */
export const PLATFORM_TILE_END_WIDTH = 64;
export const PLATFORM_TILE_MID_WIDTH = 64;

/**
 * 纯函数: 平台三段式布局 (设计文档 §3.4)。
 * 常规平台保留完整的 64px 端盖，余宽由中段补齐。
 * 窄平台各保留一半宽度给端盖，从内侧裁切。
 */
export function computePlatformTileLayout(widthPx: number): PlatformTileSegment[] {
  if (!Number.isSafeInteger(widthPx) || widthPx < 2) {
    throw new RangeError(`Invalid platform width ${widthPx}`);
  }
  const endWidth = Math.min(PLATFORM_TILE_END_WIDTH, Math.floor(widthPx / 2));
  const segments: PlatformTileSegment[] = [
    { key: 'tile_platform_left', offsetX: 0, width: endWidth },
  ];
  let offsetX = endWidth;
  let midRemaining = widthPx - endWidth * 2;
  while (midRemaining > 0) {
    const width = Math.min(PLATFORM_TILE_MID_WIDTH, midRemaining);
    segments.push({ key: 'tile_platform_mid', offsetX, width });
    offsetX += width;
    midRemaining -= width;
  }
  segments.push({
    key: 'tile_platform_right',
    offsetX: widthPx - endWidth,
    width: endWidth,
  });
  return segments;
}

/**
 * Registers all game pixel art textures and Canvas2D hit-flash silhouettes idempotently.
 */
export function ensureGameTextures(scene: Phaser.Scene): void {
  const keys = Object.keys(GAME_PIXEL_ART) as PixelArtKey[];
  for (const key of keys) {
    pixelRowsToTexture(scene, key, GAME_PIXEL_ART[key]);
  }

  pixelRowsToTexture(scene, 'slash_arc_evolved', GAME_PIXEL_ART.slash_arc, EVOLVED_SLASH_PALETTE);
  pixelRowsToTexture(scene, 'coin_dart_evolved', GAME_PIXEL_ART.coin_dart, EVOLVED_DART_PALETTE);
  pixelRowsToTexture(
    scene,
    'lantern_ring_1_evolved',
    GAME_PIXEL_ART.lantern_ring_1,
    EVOLVED_LANTERN_PALETTE,
  );
  pixelRowsToTexture(
    scene,
    'lantern_ring_2_evolved',
    GAME_PIXEL_ART.lantern_ring_2,
    EVOLVED_LANTERN_PALETTE,
  );

  // Boss 阶段 2 复用一阶段各帧的轮廓。
  pixelRowsToTexture(
    scene,
    'enemy_boss_p2_walk_1',
    GAME_PIXEL_ART.enemy_boss_walk_1,
    BOSS_P2_PALETTE,
  );
  pixelRowsToTexture(
    scene,
    'enemy_boss_p2_walk_2',
    GAME_PIXEL_ART.enemy_boss_walk_2,
    BOSS_P2_PALETTE,
  );
  pixelRowsToTexture(
    scene,
    'enemy_boss_p2_windup_1',
    GAME_PIXEL_ART.enemy_boss_windup_1,
    BOSS_P2_PALETTE,
  );
  pixelRowsToTexture(
    scene,
    'enemy_boss_p2_bolt_1',
    GAME_PIXEL_ART.enemy_boss_bolt_1,
    BOSS_P2_PALETTE,
  );
  pixelRowsToTexture(
    scene,
    'enemy_boss_p2_lunge_1',
    GAME_PIXEL_ART.enemy_boss_lunge_1,
    BOSS_P2_PALETTE,
  );

  pixelRowsToTexture(
    scene,
    'enemy_boss_p2_lunge_2',
    GAME_PIXEL_ART.enemy_boss_lunge_2,
    BOSS_P2_PALETTE,
  );

  pixelRowsToSilhouetteTexture(scene, 'player_hit', GAME_PIXEL_ART.player_idle, PALETTE.vermilion);
  pixelRowsToTexture(scene, 'enemy_paper_hit', GAME_PIXEL_ART.enemy_paper, remapPalette({
    15: PALETTE.candleLight,
  }));
  pixelRowsToSilhouetteTexture(scene, 'enemy_lantern_hit', GAME_PIXEL_ART.enemy_lantern, PALETTE.paperWhite);
  pixelRowsToSilhouetteTexture(scene, 'enemy_swift_hit', GAME_PIXEL_ART.enemy_swift, PALETTE.paperWhite);
  pixelRowsToSilhouetteTexture(scene, 'enemy_shooter_hit', GAME_PIXEL_ART.enemy_shooter, PALETTE.paperWhite);
  pixelRowsToSilhouetteTexture(scene, 'enemy_elite_hit', GAME_PIXEL_ART.enemy_elite, PALETTE.paperWhite);
  // P2 与 P1 同剪影 (换色不改形状), 受击闪共用此键, 与阶段无关。
  pixelRowsToSilhouetteTexture(scene, 'enemy_boss_hit', GAME_PIXEL_ART.enemy_boss, PALETTE.paperWhite);

  // 修复五: 刀光/残影分级调色板贴图 (Canvas2D 下不使用 alpha tween)。
  const slashStep2Palette = remapPalette({
    15: PALETTE.oldPaper,
    5: PALETTE.copperBrown,
    7: PALETTE.oldPaper,
    13: PALETTE.copperBrown,
  });
  const slashStep3Palette = remapPalette({
    15: PALETTE.copperBrown,
    5: PALETTE.nightBlue,
    7: PALETTE.nightBlue,
    13: PALETTE.nightBlue,
  });
  pixelRowsToTexture(scene, 'slash_arc_step2', GAME_PIXEL_ART.slash_arc, slashStep2Palette);
  pixelRowsToTexture(scene, 'slash_arc_step3', GAME_PIXEL_ART.slash_arc, slashStep3Palette);
  pixelRowsToTexture(scene, 'slash_arc_evolved_step2', GAME_PIXEL_ART.slash_arc, remapPalette({
    15: PALETTE.lanternYellow,
    5: PALETTE.copperBrown,
    7: PALETTE.oldPaper,
    13: PALETTE.copperBrown,
  }));
  pixelRowsToTexture(scene, 'slash_arc_evolved_step3', GAME_PIXEL_ART.slash_arc, slashStep3Palette);
  pixelRowsToTexture(scene, 'slash_arc_talisman_step1', GAME_PIXEL_ART.slash_arc, remapPalette({
    15: PALETTE.jadeGreen,
    5: PALETTE.jadeGreen,
    7: PALETTE.candleLight,
    13: PALETTE.jadeGreen,
  }));
  pixelRowsToTexture(scene, 'slash_arc_talisman_step2', GAME_PIXEL_ART.slash_arc, remapPalette({
    15: PALETTE.jadeGreen,
    5: PALETTE.nightBlue,
    7: PALETTE.jadeGreen,
    13: PALETTE.nightBlue,
  }));
  pixelRowsToTexture(scene, 'slash_arc_talisman_step3', GAME_PIXEL_ART.slash_arc, remapPalette({
    15: PALETTE.nightBlue,
    5: PALETTE.deepBlue,
    7: PALETTE.nightBlue,
    13: PALETTE.deepBlue,
  }));

  for (const frameKey of [
    'player_idle',
    'player_roll_1',
    'player_roll_2',
    'player_roll_3',
    'player_dash_1',
    'player_dash_2',
  ] as const) {
    pixelRowsToSilhouetteTexture(scene, `${frameKey}_after_1`, GAME_PIXEL_ART[frameKey], PALETTE.silverBlue);
    pixelRowsToSilhouetteTexture(scene, `${frameKey}_after_2`, GAME_PIXEL_ART[frameKey], PALETTE.nightBlue);
  }
}

/**
 * 四层夜巷背景 (depth 总表 §3.5):
 * L0 天空 (depth 0): bg_sky 横向平铺一带 (64px 高, 月亮只出现一次) +
 *   decor_cloud 横向平铺、tilePositionX 以约 1px/s 缓慢漂移;
 * L1 中景 (depth 1): bg_houses 横向平铺一带 (64px 高, 紧贴天空带下方);
 * L2 巷墙 (depth 2–3): alley_wall_tile 两侧墙、灯晕 depth 2、wall_lantern
 *   depth 3 带 ±2px 缓摆、alley_corner depth 3。
 * 整面 alley_tile 平铺已删: 地面改由场景的 tile_ground 承担。
 * 注意: bg_sky/bg_houses 不纵向满铺——纵向铺会在画面里重复出多个月亮,
 * 且 bg_houses 全不透明会把天空整层盖住; 两带下方露出的画布底色 #10182B
 * 与天空素色 (调色板 8) 是同一色, 视觉上连续。
 */
export function buildNightAlleyBackdrop(scene: Phaser.Scene, topY: number, streetLanterns = true): void {
  const areaHeight = ARENA_HEIGHT - topY;
  // L0 远景: 夜空一带 + 云烟漂移 (64px 一循环, 64s 走完 = 1px/s, 循环接缝无痕)。
  scene.add.tileSprite(0, topY, ARENA_WIDTH, 64, 'bg_sky').setOrigin(0, 0).setDepth(0);
  // 月亮 (bg_moon 8×8 格 = 16×16 显示): 天空带内只放一次, depth 0。
  // x=792: 最右 HUD 文字「疾攻 …」在 size 24 下宽 108px、止于 x=768, 月亮左沿 776 留 8px 空;
  // 中心 y=52 (占 y 44–60): 正好卡在 HUD 条 (y 0–44) 与顶檐不透明带 (y 60–84) 之间的缝里, 全程可见。
  scene.add.image(792, topY + 52, 'bg_moon').setDepth(0);
  const cloud = scene.add
    .tileSprite(0, topY + 36, ARENA_WIDTH, 16, 'decor_cloud')
    .setOrigin(0, 0)
    .setDepth(0);
  scene.tweens.add({
    targets: cloud,
    tilePositionX: 64,
    duration: 64000,
    repeat: -1,
  });

  // L1 中景: 中层民居一带。
  scene.add
    .tileSprite(0, topY + 64, ARENA_WIDTH, 64, 'bg_houses')
    .setOrigin(0, 0)
    .setDepth(1);

  // L2 近景: 两侧巷墙。
  scene.add
    .tileSprite(0, topY, 64, areaHeight, 'alley_wall_tile')
    .setOrigin(0, 0)
    .setDepth(2);
  scene.add
    .tileSprite(ARENA_WIDTH - 64, topY, 64, areaHeight, 'alley_wall_tile')
    .setOrigin(0, 0)
    .setFlipX(true)
    .setDepth(2);

  // Wall lanterns with a short, dim arc below the body.
  const lanternYs = topY > 0 ? [185, 415] : [165, 395];
  for (const ly of streetLanterns ? lanternYs : []) {
    scene.add.image(47, ly + 2, 'lantern_glow').setDepth(2);
    const leftLantern = scene.add.image(40, ly, 'wall_lantern').setDepth(3);
    scene.tweens.add({
      targets: leftLantern,
      x: 44,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });

    scene.add.image(ARENA_WIDTH - 47, ly + 2, 'lantern_glow').setFlipX(true).setDepth(2);
    const rightLantern = scene.add
      .image(ARENA_WIDTH - 40, ly, 'wall_lantern')
      .setFlipX(true)
      .setDepth(3);
    scene.tweens.add({
      targets: rightLantern,
      x: ARENA_WIDTH - 44,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.inOut',
    });
  }

  // Hard-edged pixel-dithered corner vignettes
  scene.add.image(0, topY, 'alley_corner').setOrigin(0, 0).setDisplaySize(128, 128).setDepth(3);
  scene.add
    .image(ARENA_WIDTH, topY, 'alley_corner')
    .setOrigin(1, 0)
    .setFlipX(true)
    .setDisplaySize(128, 128)
    .setDepth(3);
  scene.add
    .image(0, ARENA_HEIGHT, 'alley_corner')
    .setOrigin(0, 1)
    .setFlipY(true)
    .setDisplaySize(128, 128)
    .setDepth(3);
  scene.add
    .image(ARENA_WIDTH, ARENA_HEIGHT, 'alley_corner')
    .setOrigin(1, 1)
    .setFlipX(true)
    .setFlipY(true)
    .setDisplaySize(128, 128)
    .setDepth(3);
}

/** 房间布景只使用色板色和 2px 对齐的色块。由房间负责销毁。 */
export function drawAlleyRoom(
  scene: Phaser.Scene,
  { type, platforms, width }: RoomTemplate,
  slot: number,
): Phaser.GameObjects.GameObject[] {
  const objects: Phaser.GameObjects.GameObject[] = [];
  const sceneryX = type === 'boss' ? width - ARENA_WIDTH : 0;
  let wall = scene.add.graphics().setPosition(sceneryX, 0).setDepth(2.5);
  const floor = scene.add.graphics().setDepth(4.5);
  objects.push(wall, floor);

  const rect = (color: number, x: number, y: number, w: number, h: number): void => {
    wall.fillStyle(color, 1).fillRect(x, y, w, h);
  };
  const shape = (color: number, vertices: [number, number][]): void => {
    if (vertices.length < 3) return;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [, y] of vertices) {
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    const yStart = Math.floor(minY / 2) * 2;
    const yEnd = Math.ceil(maxY / 2) * 2;
    wall.fillStyle(color, 1);
    for (let y = yStart; y < yEnd; y += 2) {
      const sy = y + 1;
      const xs: number[] = [];
      for (let i = 0; i < vertices.length; i += 1) {
        const [x1, y1] = vertices[i];
        const [x2, y2] = vertices[(i + 1) % vertices.length];
        if ((y1 <= sy && y2 > sy) || (y2 <= sy && y1 > sy)) {
          xs.push(x1 + ((sy - y1) * (x2 - x1)) / (y2 - y1));
        }
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        const x0 = Math.round(xs[i] / 2) * 2;
        const x1 = Math.round(xs[i + 1] / 2) * 2;
        if (x1 > x0) wall.fillRect(x0, y, x1 - x0, 2);
      }
    }
  };
  const prop = (key: PixelArtKey, x: number, y: number, depth = 3, scale = 1): void => {
    objects.push(scene.add.image(x + sceneryX, y, key).setDepth(depth).setScale(scale));
  };

  const brick = (x: number, y: number, width: number, bottom: number): void => {
    rect(0x10182b, x, y, width, bottom - y);
    for (let row = y + 16; row < bottom; row += 22) {
      rect(0x1b2a4a, x, row, width, 2);
      for (let col = x + ((row - y) % 4 === 0 ? 28 : 52); col < x + width; col += 76) {
        rect(0x1b2a4a, col, row, 2, Math.min(22, bottom - row));
      }
    }
  };

  const window = (x: number, y: number, w: number, h: number): void => {
    rect(0x10182b, x, y, w, h);
    rect(0x17120c, x + 4, y + 4, w - 8, h - 10);
    rect(0x1b2a4a, x + 6, y + h - 10, w - 12, 4);
    rect(0x10182b, x + w / 2, y + 4, 4, h - 6);
  };

  const roof = (x: number, y: number, w: number): void => {
    rect(0x10182b, x, y, w, 12);
    rect(0x1b2a4a, x + 6, y, w - 12, 2);
    for (let tile = x + 8; tile < x + w - 6; tile += 14) {
      rect(0x1b2a4a, tile, y + 4, 8, 6);
    }
  };

  const lantern = (x: number, y: number, hangerY: number): void => {
    rect(0x2e2118, x, hangerY, 4, y - hangerY);
    prop('lantern_glow', x, y + 2, 2.9);
    prop('wall_lantern', x, y);
  };

  const paper = (x: number, y: number): void => {
    shape(0xd9a066, [[x, y], [x + 12, y], [x + 12, y + 4],
      [x + 16, y + 4], [x + 16, y + 20], [x, y + 20]]);
    rect(0x5a3a22, x + 4, y + 8, 8, 2);
    rect(0x5a3a22, x + 4, y + 14, 6, 2);
  };
  const crate = (x: number, y: number): void => {
    prop('decor_crate', x, y);
    const patch = scene.add.graphics().setDepth(3.1);
    patch.fillStyle(0x17120c, 1);
    patch.fillRect(x - 10, y + 2, 2, 2);
    patch.fillRect(x - 10, y + 4, 4, 2);
    patch.fillRect(x - 10, y + 6, 6, 2);
    patch.fillRect(x - 10, y + 8, 8, 2);
    objects.push(patch);
  };
  const bracket = (x: number, y: number): void => {
    rect(0x2e2118, x - 8, y, 16, 4);
    rect(0x5a3a22, x - 6, y + 4, 4, 6);
    rect(0x5a3a22, x + 2, y + 4, 4, 6);
  };
  const vents = (x: number, y: number): void => {
    for (const offset of [0, 24]) {
      rect(0x2e4a73, x + offset, y, 16, 16);
      rect(0x10182b, x + offset + 4, y + 4, 8, 8);
    }
  };
  const seam = (x: number, section: number): void => {
    const eave = [288, 256, 224, 224, 192, 176, 176][section];
    rect(0x10182b, x, eave - 16, 64, 516 - eave);
    rect(0x1b2a4a, x, eave + 16, 64, 468 - eave);
    for (let y = eave + 32; y < 468; y += 32) {
      rect(0x10182b, x, y, 64, 2);
      rect(0x10182b, x + (y % 64 === 0 ? 16 : 48), y, 2, 32);
    }
    roof(x, eave, 64);
    if (section === 1) rect(0x10182b, x + 24, eave + 4, 12, 8);
    if (section === 4) rect(0x2e4a73, x, eave + 12, 64, 4);
    rect(0x1b2a4a, x, 484, 64, 16);
    rect(0x2e4a73, x, 484, 64, 2);
    if (section >= 5) vents(x + 12, 436);
    if (section === 6) {
      rect(0x5a3a22, x + 28, eave + 16, 8, 260);
      rect(0x2e4a73, x + 22, 452, 20, 32);
    }
    floor.fillStyle(0x1b2a4a).fillRect(x, 500, 64, 40);
    floor.fillStyle(0x2e4a73).fillRect(x, 516, 64, 2);
    floor.fillStyle(0x10182b).fillRect(x + 32, 518, 2, 22);
    if (section >= 2 && section <= 4) floor.fillStyle(0x4e739e).fillRect(x + 16, 506, 8, 2);
  };

  if (type === 'boss') {
    // 祠堂的背墙压住远墙窗光，檐、石柱与门槛构成同一进深。
    rect(0x10182b, 0, 86, 960, 414);
    brick(108, 168, 744, 500);
    shape(0x17120c, [[82, 170], [146, 148], [814, 148], [880, 170], [880, 190], [82, 190]]);
    roof(84, 174, 794);
    for (const x of [86, 314, 616, 814]) {
      rect(0x17120c, x, 186, 32, 314);
      rect(0x2e2118, x + 4, 188, 4, 280);
      rect(0x1b2a4a, x - 6, 472, 44, 28);
      rect(0x2e4a73, x - 6, 472, 44, 2);
    }
    rect(0x17120c, 366, 222, 228, 274);
    rect(0x2e2118, 380, 236, 200, 254);
    for (const x of [390, 484]) {
      rect(0xb03a2e, x, 254, 86, 228);
      rect(0x17120c, x + 8, 266, 68, 98);
      rect(0x17120c, x + 8, 388, 68, 82);
      rect(0xb03a2e, x + 10, 266, 64, 2);
      rect(0x5a3a22, x + 10, 388, 64, 2);
    }
    rect(0x5a3a22, 362, 228, 236, 14);
    rect(0x8a5a33, 362, 228, 236, 2);
    rect(0x17120c, 465, 407, 30, 8);
    rect(0x8a5a33, 468, 408, 6, 4);
    rect(0x8a5a33, 486, 408, 6, 4);
    rect(0x10182b, 360, 482, 240, 18);
    rect(0x2e4a73, 360, 484, 240, 2);
    rect(0x1b2a4a, 350, 494, 260, 6);
    for (const x of [338, 622]) {
      rect(0x2e2118, x, 196, 2, 70);
      prop('decor_mourning_lantern', x, 282, 3, 2);
    }

    // 香脚、炉沿与烟线对在同一格，暗墙一直延伸到檐下。
    rect(0x17120c, 118, 454, 44, 8);
    rect(0x8a5a33, 118, 454, 44, 2);
    rect(0x2e2118, 122, 462, 36, 10);
    rect(0x2e2118, 122, 470, 6, 30);
    rect(0x2e2118, 152, 470, 6, 30);
    shape(0x5a3a22, [[126, 440], [154, 440], [150, 452], [130, 452]]);
    rect(0x8a5a33, 126, 440, 28, 2);
    rect(0x2e2118, 122, 442, 6, 4);
    rect(0x2e2118, 152, 442, 6, 4);
    rect(0x8a5a33, 140, 426, 2, 14);
    rect(0xb03a2e, 140, 426, 2, 2);
    const smoke = scene.add.image(sceneryX + 140, 388, 'decor_smoke')
      .setDepth(3).setDisplaySize(24, 76);
    objects.push(smoke);
    paper(151, 432);
    paper(155, 434);
    vents(720, 416);
  } else if (type === 'entrance') {
    // 远瓦脊藏在两段相接铺檐和不等高的砖山墙后。
    shape(0x1b2a4a, [[344, 240], [402, 198], [492, 198], [580, 240]]);
    rect(0x2e4a73, 402, 198, 90, 2);
    shape(0x1b2a4a, [[580, 268], [644, 222], [724, 222], [776, 268]]);
    brick(64, 264, 322, 500);
    brick(384, 244, 270, 500);
    shape(0x1b2a4a, [[64, 264], [64, 228], [160, 188], [208, 188], [208, 264]]);
    shape(0x1b2a4a, [[506, 244], [568, 190], [606, 190], [654, 244]]);
    roof(64, 262, 322);
    roof(380, 242, 278);
    window(284, 292, 44, 62);
    window(466, 276, 72, 40);
    rect(0x17120c, 100, 310, 166, 190);
    rect(0x1b2a4a, 106, 328, 154, 172);
    rect(0x5a3a22, 100, 310, 166, 4);
    for (let y = 334; y < 500; y += 8) {
      rect(0x10182b, 106, y, 154, 2);
    }
    rect(0x5a3a22, 106, 492, 154, 6);
    rect(0x5a3a22, 170, 474, 22, 8);
    rect(0x8a5a33, 174, 474, 12, 2);
    rect(0x17120c, 178, 478, 4, 4);

    rect(0x1b2a4a, 266, 306, 26, 194);
    rect(0x5a3a22, 266, 330, 26, 22);
    rect(0x2e2118, 255, 336, 48, 14);
    rect(0x5a3a22, 255, 336, 48, 2);
    objects.push(addPixelText(scene, 279, 343, '87-12', {
      size: 12, color: PALETTE.oldPaper, origin: 0.5,
    }).setDepth(3));
    prop('sign_alley', 162, 291);

    for (const x of [184, 370]) {
      rect(0x17120c, x, 442, 12, 58);
      rect(0x2e2118, x, 442, 4, 58);
    }
    rect(0x17120c, 408, 320, 228, 64);
    window(434, 324, 146, 36);
    for (const x of [430, 606]) {
      rect(0x2e2118, x - 8, 378, 24, 18);
      shape(0x5a3a22, [[x - 2, 378], [x + 14, 378], [x + 4, 392], [x - 2, 392]]);
    }

    // 影壁端面和石墩之间露出转向右后的石板路。
    brick(648, 324, 114, 488);
    shape(0x10182b, [[762, 324], [794, 344], [794, 464], [762, 488]]);
    roof(638, 318, 128);
    shape(0x1b2a4a, [[658, 500], [764, 476], [816, 426], [852, 426], [828, 484], [880, 500]]);
    shape(0x2e4a73, [[704, 498], [772, 479], [818, 440], [808, 455], [775, 484], [728, 498]]);
    shape(0x10182b, [[766, 490], [816, 493], [826, 497], [784, 495]]);
    shape(0x10182b, [[794, 466], [838, 465], [836, 468], [792, 470]]);
    shape(0x10182b, [[809, 447], [850, 445], [849, 448], [805, 450]]);
    rect(0x10182b, 858, 294, 40, 206);
    rect(0x1b2a4a, 862, 304, 32, 184);
    rect(0x2e4a73, 862, 310, 6, 158);
    rect(0x5a3a22, 862, 354, 30, 78);
    rect(0x2e4a73, 850, 474, 52, 12);
    rect(0x1b2a4a, 844, 486, 60, 14);
    roof(852, 294, 50);
    for (const x of [117, 206]) {
      bracket(x, 262);
      lantern(x, 288, 270);
    }
    paper(206, 361);
    floor.fillStyle(0x5a3a22).fillRect(70, 504, 56, 2).fillRect(836, 504, 48, 2);
  } else {
    // 远处只露两段低对比屋脊，近墙在檐底连续。
    shape(0x1b2a4a, [[64, 222], [126, 174], [264, 174], [340, 222]]);
    shape(0x1b2a4a, [[482, 222], [574, 192], [756, 192], [836, 222]]);
    rect(0x2e4a73, 126, 174, 138, 2);
    rect(0x2e4a73, 574, 192, 182, 2);
    brick(64, 226, 832, 500);
    roof(64, 222, 832);
    for (const { x, y, w } of platforms) {
      for (const end of [x - w / 2 + 14, x + w / 2 - 22]) {
        rect(0x17120c, end - 4, y - 6, 20, 22);
        shape(0x2e2118, [[end, y + 8], [end + 12, y + 8], [end + 2, y + 18], [end, y + 18]]);
      }
    }
    window(376, 262, 96, 42);
    window(706, 266, 42, 56);

    if (type === 'combat' && slot === 1) {
      // 晾衣搭在收起的摊棚后，摊脚以木箱和竹筐压住。
      prop('decor_clothesline', 225, 320, 3, 2);
      rect(0x2e2118, 102, 318, 6, 178);
      rect(0x2e2118, 252, 346, 6, 146);
      shape(0x10182b, [[96, 338], [224, 338], [264, 360], [116, 358]]);
      shape(0x4e7a5a, [[100, 342], [224, 342], [258, 358], [116, 354]]);
      shape(0x1b2a4a, [[138, 344], [156, 344], [171, 355], [148, 355]]);
      shape(0x1b2a4a, [[188, 344], [206, 344], [228, 357], [208, 357]]);
      prop('decor_stall', 256, 352, 3, 1);
      crate(244, 486);
      prop('decor_basket', 278, 487, 4, 0.85);
      prop('decor_basket', 274, 492, 4);
      prop('decor_clutter', 336, 496, 4);
      shape(0x4e7a5a, [[306, 494], [318, 492], [314, 498], [308, 498]]);
      shape(0x4e739e, [[348, 494], [356, 494], [360, 498], [350, 498]]);
      rect(0x8a5a33, 312, 408, 24, 2);
      rect(0x5a3a22, 322, 410, 4, 10);
      paper(348, 375);
      bracket(666, 232);
      lantern(666, 262, 240);
      // 夜市街主题: 暖色灯串与木牌摊招
      for (let lx = 380; lx <= 620; lx += 60) {
        rect(0x2e2118, lx, 232, 2, 18);
        rect(0xe8b34b, lx - 4, 250, 10, 12);
        rect(0xf2e3c6, lx - 2, 252, 6, 8);
      }
      rect(0xb03a2e, 460, 268, 28, 44);
      rect(0xe8b34b, 464, 272, 20, 4);
    } else if (type === 'combat') {
      // 后巷主题: 暗青石墙、排水管与冷月窗
      bracket(102, 238);
      roof(64, 224, 180);
      prop('decor_stall', 448, 352, 3, 2);
      crate(520, 476);
      paper(542, 426);
      roof(794, 192, 102);
      rect(0x4e739e, 310, 230, 8, 270);
      rect(0x8fa8c8, 312, 230, 2, 270);
      rect(0x8fa8c8, 712, 272, 30, 44);
      rect(0x4e739e, 716, 276, 22, 36);
      vents(610, 440);
    } else if (type === 'chest') {
      // 烛台贴着箱右角，光只擦过近旁石面。
      rect(0x10182b, 402, 364, 154, 136);
      rect(0x2e2118, 410, 378, 8, 122);
      rect(0x5a3a22, 492, 454, 36, 44);
      prop('decor_candle', 519, 482, 4);
      shape(0x5a3a22, [[64, 272], [84, 244], [138, 244], [164, 272], [164, 286],
        [146, 286], [130, 264], [94, 264], [80, 286], [64, 286]]);
      shape(0x5a3a22, [[428, 390], [496, 394], [510, 448], [416, 445]]);
      rect(0xb03a2e, 426, 398, 70, 4);
      paper(503, 416);
      crate(386, 468);
      floor.fillStyle(0x5a3a22).fillRect(494, 502, 42, 2);
    } else if (type === 'shop') {
      rect(0x17120c, 110, 318, 158, 132);
      rect(0x2e2118, 116, 326, 146, 116);
      for (let row = 0; row < 4; row += 1) {
        for (let col = 0; col < 5; col += 1) {
          const x = 122 + col * 27;
          const y = 332 + row * 26;
          rect(0x17120c, x, y, 24, 22);
          rect(0x5a3a22, x + 2, y + 2, 20, 16);
          rect(0x8a5a33, x + 10, y + 9, 4, 2);
        }
      }
      rect(0x5a3a22, 174, 312, 60, 18);
      prop('sign_medicine', 189, 306);
      prop('decor_candle', 222, 322, 3, 0.75);
      shape(0x4e7a5a, [[230, 302], [240, 298], [238, 308], [242, 312], [232, 316]]);
      rect(0x8a5a33, 233, 304, 6, 2);
      shape(0x4e7a5a, [[143, 302], [151, 296], [157, 310], [144, 316]]);
      paper(228, 416);
      paper(249, 412);
      crate(273, 475);
      vents(806, 436);
      for (const [x, y] of [[161, 416], [204, 420], [216, 414]]) {
        shape(0x5a3a22, [[x - 4, y], [x + 4, y], [x + 4, y + 4],
          [x + 8, y + 8], [x + 6, 436], [x - 6, 436], [x - 8, y + 8], [x - 4, y + 4]]);
        rect(0x8a5a33, x - 4, y, 8, 2);
      }
    } else if (type === 'elite') {
      // 黑坛、面具和符绳一起嵌在墙龛。
      shape(0x10182b, [[106, 500], [106, 327], [142, 292], [268, 292], [306, 328], [306, 500]]);
      shape(0x17120c, [[118, 500], [118, 332], [148, 304], [262, 304], [294, 334], [294, 500]]);
      rect(0x2e4a73, 104, 332, 4, 134);
      rect(0x2e2118, 206, 304, 2, 34);
      prop('decor_mask', 207, 369, 3, 2);
      bracket(206, 294);
      vents(340, 436);
      rect(0x5a3a22, 154, 410, 106, 2);
      for (const [x, y] of [[169, 420], [205, 425], [241, 421]]) {
        rect(0x8a5a33, x, 410, 2, y - 410);
        prop('decor_talisman', x, y + 8, 3, 0.75);
      }
      rect(0x10182b, 148, 458, 118, 42);
      rect(0x2e2118, 142, 456, 130, 8);
      rect(0x5a3a22, 146, 456, 122, 2);
      rect(0x2e2118, 164, 468, 86, 18);
      paper(232, 424);
      for (const x of [147, 267]) {
        rect(0x2e4a73, x - 8, 476, 16, 18);
        rect(0x8fa8c8, x - 2, 478, 4, 6);
        rect(0x4e739e, x - 4, 484, 8, 10);
      }
    }
  }
  const edges: Record<RoomTemplate['type'], [number, number]> = {
    entrance: [0, 1], combat: slot === 1 ? [1, 2] : [2, 4],
    chest: [2, 4], shop: [4, 5], elite: [5, 6], boss: [6, 6],
  };
  const courtyard = type === 'elite' || type === 'boss';
  const stoneWidth = courtyard ? 96 : 64;
  floor.fillStyle(0x1b2a4a).fillRect(64, 504, 832, 36);
  floor.fillStyle(0x2e4a73).fillRect(64, 504, 832, 2);
  const stoneEdge = type === 'entrance' || (type === 'combat' && slot === 1) ? 0x5a3a22 : 0x2e4a73;
  floor.fillStyle(stoneEdge).fillRect(64, 516, 832, 2);
  for (let x = 64; x < 896; x += stoneWidth) {
    floor.fillStyle(0x10182b).fillRect(x, 518, 2, 22);
    if (type === 'chest' || type === 'shop' || (type === 'combat' && slot === 2)) {
      floor.fillStyle(0x2e4a73).fillRect(x + 12, 510, 12, 2);
    }
  }

  // The shared edge covers the old mirrored corner vignette at depth 3.
  wall = scene.add.graphics().setDepth(3.75);
  objects.push(wall);
  const [left, right] = edges[type];
  seam(0, left);
  seam(width - 64, right);
  return objects;
}
