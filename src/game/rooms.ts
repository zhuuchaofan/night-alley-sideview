import { ARENA_WIDTH, type EnemyKind, SIDE_WALL_WIDTH } from './balance.ts';
import type { BoonPath } from './boons.ts';

export type RoomType = 'entrance' | 'combat' | 'shop' | 'elite' | 'chest' | 'boss';

export type TrapKind = 'barrel' | 'lantern' | 'spikes';

export interface TrapDef {
  kind: TrapKind;
  x: number;
  y: number;
}

/** 平台: x/y 为中心点 (Phaser add.rectangle 的定位方式)。顶面 y = y - h / 2。 */
export interface PlatformDef {
  x: number;
  y: number;
  w: number;
  h: number;
  solid?: boolean;
}

/** 生成点: 脚底锚点。转换: sprite.x = footX, sprite.y = surfaceY - 22 * scale (身体盒底 = surfaceY)。 */
export interface SpawnDef {
  kind: EnemyKind;
  footX: number;
  surfaceY: number;
}

export interface RoomTemplate {
  id: string;
  type: RoomType;
  /** 地点名，用于 HUD 与结算。 */
  label: string;
  /** 路线门奖励倾向预览。 */
  rewardHint?: BoonPath | 'treasure' | 'shop' | 'boss';
  width: number;
  entry: [number, number];
  ground: [left: number, right: number, top: number][];
  segments: [number, number, number];
  doors: { x: number; surfaceY: number; target: string; label: string }[];
  platforms: PlatformDef[];
  spawns: SpawnDef[];
  /** 地图固定铜钱的拾取锚点。 */
  coins?: { x: number; y: number; n: number }[];
  /** 房间可互动机关。 */
  traps?: TrapDef[];
}

export type StageSlot =
  | { kind: 'fixed'; id: string; type: RoomType }
  | { kind: 'choice'; ids: [string, string]; options: [RoomType, RoomType] };

/**
 * chosen: 固定槽初始化为 0; 分支槽初始化为 null (未选), 合法值为 0 | 1。
 * 重开本局 (同种子重试) 时 generateStage 重新生成, 所有分支槽 chosen 恢复为 null。
 */
export interface SlotInstance {
  slot: StageSlot;
  candidates: RoomTemplate[];
  chosen: number | null;
}

export interface StageChain {
  seed: number;
  slots: SlotInstance[];
}

/** 可站面: 顶面 y + 身体中心可站的 x 区间 (平台 x 区间两端各缩 14px 身体半宽)。 */
interface Surface {
  top: number;
  minX: number;
  maxX: number;
  /** 截挡判定用的完整 x 区间 (不缩)。 */
  fullMinX: number;
  fullMaxX: number;
}

/** 跳跃常量 (与 balance.ts 一致, 校验用)。 */
const JUMP_VELOCITY = 520;
const MOVE_SPEED = 160;
const GRAVITY = 1400;
const MAX_RISE = 88;
const SAFETY = 0.85;
const BODY_HALF_WIDTH = 14;

function platformSurface(p: PlatformDef): Surface {
  return {
    top: p.y - p.h / 2,
    minX: p.x - p.w / 2 + BODY_HALF_WIDTH,
    maxX: p.x + p.w / 2 - BODY_HALF_WIDTH,
    fullMinX: p.x - p.w / 2,
    fullMaxX: p.x + p.w / 2,
  };
}

function roomSurfaces(t: RoomTemplate): Surface[] {
  return [...t.platforms.map(platformSurface), ...t.ground.map(([left, right, top]) =>
    platformSurface({ x: (left + right) / 2, y: top, w: right - left, h: 0 }),
  )];
}

/** 两个可站区间的水平间隔 (重叠时为 0)。 */
function intervalGap(a: Surface, b: Surface): number {
  return Math.max(0, Math.max(a.minX, b.minX) - Math.min(a.maxX, b.maxX));
}

/**
 * 边 A→B 是否可一跳到达 (§2 保守边公式)。
 * rise = A 顶面 - B 顶面 (B 比 A 高为正)。
 * 上跳: rise > 88 直接无边; 下落分支时间 t2 = (520 + sqrt(520² - 2800·rise)) / 1400,
 * 水平允许距离 = 0.85 × 160 × t2。
 * 下落: 允许距离 = 0.85 × 160 × sqrt(2·drop/1400)。
 * 截挡: 扫掠范围 = A、B 可站区间的并集 x 区间; 若有另一平台的 x 区间与之重叠、
 * 且其顶面严格介于 A、B 顶面之间, 则该边无效 (下降段会被它先接住)。
 */
export function canJumpBetween(a: Surface, b: Surface, all: Surface[]): boolean {
  const rise = a.top - b.top;
  if (rise > MAX_RISE) {
    return false;
  }
  let allowed: number;
  if (rise >= 0) {
    allowed = SAFETY * MOVE_SPEED * ((JUMP_VELOCITY + Math.sqrt(JUMP_VELOCITY ** 2 - 2 * GRAVITY * rise)) / GRAVITY);
  } else {
    const drop = -rise;
    allowed = SAFETY * MOVE_SPEED * Math.sqrt((2 * drop) / GRAVITY);
  }
  if (intervalGap(a, b) > allowed) {
    return false;
  }
  const lo = Math.min(a.top, b.top);
  const hi = Math.max(a.top, b.top);
  const sweepMin = Math.min(a.minX, b.minX);
  const sweepMax = Math.max(a.maxX, b.maxX);
  for (const s of all) {
    if (s === a || s === b) {
      continue;
    }
    if (s.top > lo && s.top < hi && s.fullMinX < sweepMax && s.fullMaxX > sweepMin) {
      return false;
    }
  }
  return true;
}

/**
 * 从地面 BFS, 全平台可达才算通过。平台可站区间为空 (太窄) 也判否。
 * 数值举例: rise=88 时允许水平 ≈65px; rise=40 时 ≈89px; 同高时 ≈101px。
 */
export function isRoomReachable(t: RoomTemplate): boolean {
  return t.platforms.every((p) => p.w > 28) && jumpPlan(t).length === t.platforms.length;
}

export interface JumpStep {
  platformIndex: number;
  fromIndex: number | null;
  groundIndex?: number;
}

export function jumpPlan(t: RoomTemplate): JumpStep[] {
  const surfaces = roomSurfaces(t);
  const count = t.platforms.length;
  const ground = surfaces.slice(count);
  const steps = new Map<number, JumpStep>();
  const queue = ground.map((_, i) => count + i);
  for (const from of queue) {
    for (let i = 0; i < count; i += 1) {
      if (i === from || steps.has(i)) continue;
      // Only interceptors between the nearest takeoff and landing edges matter.
      const a = surfaces[from];
      const b = surfaces[i];
      const target = t.platforms[i];
      if (from >= count && target.solid && target.y + target.h / 2 >= a.top &&
          intervalGap(a, b) === 0) continue;
      const min = Math.min(a.maxX, b.maxX);
      const max = Math.max(a.minX, b.minX);
      const obstacles = t.ground.length === 1 ? surfaces : surfaces.filter((surface) =>
        surface === a || surface === b || surface.fullMinX < Math.max(max, min + 1) &&
        surface.fullMaxX > min);
      if (!canJumpBetween(a, b, obstacles)) continue;
      steps.set(i, { platformIndex: i, fromIndex: from < count ? from : null, groundIndex: from < count ? undefined : from - count });
      queue.push(i);
    }
  }
  return [...steps.values()];
}

/** 生成点校验: footX 落在某支撑面可站区间内, surfaceY 等于该面顶面 (误差 ≤2px)。 */
export function isSpawnValid(spawn: SpawnDef, t: RoomTemplate): boolean {
  const surfaces = roomSurfaces(t);
  return surfaces.some(
    (s) =>
      spawn.footX >= s.minX &&
      spawn.footX <= s.maxX &&
      Math.abs(spawn.surfaceY - s.top) <= 2,
  );
}

/** 模板的全部生成点都通过校验。 */
export function isRoomSpawnsValid(t: RoomTemplate): boolean {
  return t.spawns.every((s) => isSpawnValid(s, t));
}

export const STAGE_VERSION = 2;

const platform = (left: number, right: number, top: number): PlatformDef =>
  ({ x: (left + right) / 2, y: top + 8, w: right - left, h: 16 });
const spawn = (kind: EnemyKind, footX: number, surfaceY = 500): SpawnDef =>
  ({ kind, footX, surfaceY });

function street(
  id: string, type: RoomType, label: string, width: number,
  segments: RoomTemplate['segments'], heights: RoomTemplate['ground'],
  platforms: PlatformDef[], spawns: SpawnDef[],
  exits: [target: string, label: string, surfaceY?: number][],
  coins?: RoomTemplate['coins'],
  rewardHint?: RoomTemplate['rewardHint'],
  traps?: TrapDef[],
): RoomTemplate {
  const ground: RoomTemplate['ground'] = [];
  let x = SIDE_WALL_WIDTH;
  for (const [left, right, top] of heights) {
    if (x < left) ground.push([x, left, 500]);
    ground.push([left, right, top]);
    x = right;
  }
  ground.push([x, width - SIDE_WALL_WIDTH, 500]);
  return {
    id, type, label, rewardHint, width, entry: [100, 500], segments, ground, platforms, spawns, coins, traps,
    doors: exits.map(([target, label, surfaceY = 500]) => ({ x: width - 128, surfaceY, target, label })),
  };
}

export const ROOM_TEMPLATES: RoomTemplate[] = [
  street('entrance-1', 'entrance', '巷口', 1920, [384, 960, 1344],
    [[160, 256, 484], [1344, 1472, 516]],
    [platform(384, 480, 468), { x: 544, y: 468, w: 128, h: 64, solid: true }, platform(608, 768, 404), platform(816, 960, 436)],
    [spawn('paper', 224, 484), spawn('lantern', 560, 436)], [['combat-1', '继续前进']],
    undefined, 'sword'),
  street('combat-1', 'combat', '杂货巷', 2400, [448, 1504, 1760], [[352, 416, 516]],
    [platform(704, 864, 436), platform(896, 1088, 372), platform(1120, 1472, 436), platform(1920, 2320, 436)],
    [spawn('paper', 256), spawn('swift', 672), spawn('shooter', 1312)],
    [['back-alley', '后巷', 436], ['chest-1', '金箱']],
    undefined, 'talisman',
    [{ kind: 'barrel', x: 640, y: 484 }, { kind: 'barrel', x: 696, y: 484 }, { kind: 'lantern', x: 1280, y: 340 }, { kind: 'spikes', x: 1600, y: 496 }]),
  street('back-alley', 'combat', '后巷', 2400, [448, 1536, 1856], [[160, 224, 484], [224, 352, 516]],
    [platform(640, 800, 436), platform(832, 1024, 372), platform(1088, 1280, 436)],
    [spawn('lantern', 300, 516), spawn('paper', 912, 372), spawn('shooter', 1216, 436)],
    [['shop-1', '继续前进']], [{ x: 1680, y: 470, n: 4 }], 'agility',
    [{ kind: 'barrel', x: 580, y: 484 }, { kind: 'lantern', x: 912, y: 290 }, { kind: 'spikes', x: 1420, y: 496 }]),
  street('chest-1', 'chest', '金箱', 1920, [384, 960, 1344], [[224, 1216, 516]],
    [platform(448, 576, 436), platform(608, 800, 372)], [], [['shop-1', '继续前进']],
    [{ x: 720, y: 354, n: 6 }, { x: 1424, y: 470, n: 3 }], 'treasure'),
  street('shop-1', 'shop', '药铺', 1440, [288, 736, 1120], [[160, 224, 484], [1120, 1184, 516]],
    [platform(384, 512, 436), platform(544, 704, 404)], [], [['elite-1', '继续前进']],
    undefined, 'shop'),
  street('elite-1', 'elite', '魔面坛', 1920, [448, 800, 960], [[160, 224, 484], [1600, 1664, 484]],
    [platform(480, 640, 436), platform(1088, 1216, 436), platform(1376, 1504, 436)],
    [spawn('lantern', 320), spawn('elite', 1296)], [['boss-1', '继续前进']],
    undefined, 'survival',
    [{ kind: 'barrel', x: 1140, y: 420 }, { kind: 'lantern', x: 1300, y: 340 }]),
  street('boss-1', 'boss', '祠堂', 1920, [384, 832, 960], [[160, 224, 484]],
    [platform(1088, 1216, 436), platform(1472, 1600, 436)], [spawn('boss', 1496)], [],
    undefined, 'boss',
    [{ kind: 'barrel', x: 1220, y: 484 }, { kind: 'lantern', x: 1480, y: 340 }]),
];

export function validateTemplate(template: RoomTemplate): RoomTemplate {
  const { id, width, entry, ground, platforms, doors } = template;
  const surfaces = roomSurfaces(template);
  if (width < ARENA_WIDTH || ground[0]?.[0] !== SIDE_WALL_WIDTH ||
      ground.at(-1)?.[1] !== width - SIDE_WALL_WIDTH ||
      ground.some(([left, right, top], index) => right <= left || top < 484 || top > 516 ||
        index > 0 && ground[index - 1][1] !== left) ||
      platforms.some(({ x, w, h }) => x - w / 2 < SIDE_WALL_WIDTH || x + w / 2 > width - SIDE_WALL_WIDTH || h <= 0) ||
      !isRoomReachable(template) || !isRoomSpawnsValid(template) ||
      !isSpawnValid(spawn('paper', ...entry), template) ||
      doors.some(({ x, surfaceY, target }) => !getTemplateById(target) ||
        !surfaces.some((s) => s.top === surfaceY && s.fullMinX <= x - 128 && s.maxX >= x + 28))) {
    throw new Error(`Invalid fixed template: ${id}`);
  }
  return template;
}

export function getTemplateById(id: string): RoomTemplate | undefined {
  return ROOM_TEMPLATES.find((t) => t.id === id);
}

export function resolveTemplate(slot: SlotInstance): RoomTemplate {
  return slot.candidates[slot.chosen ?? 0];
}

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const STAGE_SKELETON: StageSlot[] = [
  { kind: 'fixed', id: 'entrance-1', type: 'entrance' },
  { kind: 'fixed', id: 'combat-1', type: 'combat' },
  { kind: 'choice', ids: ['back-alley', 'chest-1'], options: ['combat', 'chest'] },
  { kind: 'fixed', id: 'shop-1', type: 'shop' },
  { kind: 'fixed', id: 'elite-1', type: 'elite' },
  { kind: 'fixed', id: 'boss-1', type: 'boss' },
];

export function generateStage(seed: number): StageChain {
  const slots = STAGE_SKELETON.map((slot) => {
    const ids = slot.kind === 'choice' ? slot.ids : [slot.id];
    return {
      slot,
      candidates: ids.map((id) => validateTemplate(getTemplateById(id)!)),
      chosen: slot.kind === 'choice' ? null : 0,
    };
  });
  return { seed: seed >>> 0, slots };
}

export function chainSignature(chain: StageChain): string {
  return chain.slots.map((slot) => `${slot.candidates.map(({ id }) => id).join('/')}:${slot.chosen}`).join('|');
}

export function roomName(template: RoomTemplate): string {
  return template.label;
}
