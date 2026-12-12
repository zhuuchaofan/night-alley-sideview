export const ARENA_WIDTH = 960;
export const ARENA_HEIGHT = 540;
export const HUD_HEIGHT = 44;
export const ROUND_DURATION_SECONDS = 180;
export const SPAWN_MARGIN = 30;
export const MAX_ENEMIES = 65;

export const PLAYER_MAX_HP = 30;
export const PLAYER_SPEED = 160;
export const PLAYER_RADIUS = 12;
export const PLAYER_COLOR = 0xe8b34b;
export const PLAYER_PICKUP_RADIUS = 60;

export const XP_PER_ORB = 1;
export const ORB_RADIUS = 4;
export const ORB_PULL_SPEED = 420;

export const ENEMY_BASE_HP = 8;
export const ENEMY_HP_STEP_SECONDS = 30;
export const ENEMY_BASE_SPEED = 55;
export const ENEMY_SPEED_MAX_BONUS = 0.4;
export const ENEMY_CONTACT_DAMAGE = 1;
export const ENEMY_ATTACK_COOLDOWN = 0.5;
export const ENEMY_RADIUS = 10;
export const ENEMY_COLOR = 0x9a8fb5;

export type SpawnEnemyKind = 'paper' | 'lantern' | 'swift' | 'shooter' | 'elite';
export type EnemyKind = SpawnEnemyKind | 'boss';

export const SWIFT_HP = 2;
export const SWIFT_SPEED_MULT = 1.5;
export const SWIFT_RADIUS = 8;

export const SHOOTER_SPEED_MULT = 0.8;
export const SHOOTER_RADIUS = ENEMY_RADIUS;
export const SHOOTER_RANGE = 200;
export const SHOOTER_RETREAT_DIST = 120;
export const SHOOTER_FIRE_COOLDOWN = 3.0;
export const SHOOTER_BOLT_SPEED = 110;
export const SHOOTER_BOLT_RADIUS = 5;
export const SHOOTER_BOLT_DAMAGE = 1;

export const ELITE_HP_MULT = 4.5;
export const ELITE_SPEED_MULT = 0.85;
export const ELITE_RADIUS = 14;
export const ELITE_XP_ORBS = 3;

export const SPAWN_WEIGHT_ELITE = 0.008;
export const SPAWN_WEIGHT_SWIFT_MAX = 0.25;
export const SPAWN_WEIGHT_SWIFT_RAMP_END = 120;
export const SPAWN_WEIGHT_SHOOTER_RAMP_START = 30;
export const SPAWN_WEIGHT_SHOOTER_RAMP_END = 120;
export const SPAWN_WEIGHT_SHOOTER_MAX = 0.15;

export const BOSS_SPAWN_ELAPSED_SECONDS = 150;
export const BOSS_MAX_HP = 120;
export const BOSS_SPEED = 85;
export const BOSS_CONTACT_DAMAGE = 4;
export const BOSS_ATTACK_COOLDOWN = 1.75;
export const BOSS_RADIUS = 24;
export const BOSS_XP_ORBS = 20;

export type WeaponId = 'peach_sword' | 'coin_dart' | 'lantern_fire';

export const WEAPON_ORDER: WeaponId[] = ['peach_sword', 'coin_dart', 'lantern_fire'];

export interface WeaponDef {
  id: WeaponId;
  name: string;
  cooldown: number;
  range: number;
  arcDeg: number;
  damage: number;
  count: number;
  projectileSpeed: number;
  duration: number;
  tickInterval: number;
}

export const WEAPON_DEFS: Record<WeaponId, WeaponDef> = {
  peach_sword: {
    id: 'peach_sword',
    name: '桃木剑',
    cooldown: 0.8,
    range: 90,
    arcDeg: 100,
    damage: 6,
    count: 1,
    projectileSpeed: 0,
    duration: 0,
    tickInterval: 0,
  },
  coin_dart: {
    id: 'coin_dart',
    name: '铜钱镖',
    cooldown: 1.2,
    range: 320,
    arcDeg: 0,
    damage: 5,
    count: 1,
    projectileSpeed: 420,
    duration: 0,
    tickInterval: 0,
  },
  lantern_fire: {
    id: 'lantern_fire',
    name: '灯笼火',
    cooldown: 2.0,
    range: 90,
    arcDeg: 0,
    damage: 1.5,
    count: 1,
    projectileSpeed: 0,
    duration: 2.0,
    tickInterval: 0.5,
  },
};

export const EVOLUTION_MIN_LEVEL = 5;

export interface EvolutionDef {
  name: string;
  damageMultiplier: number;
  arcDegBonus?: number;
  countBonus?: number;
  rangeMultiplier?: number;
}

export const EVOLUTION_DEFS: Record<WeaponId, EvolutionDef> = {
  peach_sword: {
    name: '破魔法剑',
    damageMultiplier: 2,
    arcDegBonus: 40,
  },
  coin_dart: {
    name: '九连钱镖',
    damageMultiplier: 1.5,
    countBonus: 2,
  },
  lantern_fire: {
    name: '照夜魂灯',
    damageMultiplier: 2,
    rangeMultiplier: 1.5,
  },
};

export interface WeaponState {
  id: WeaponId;
  level: number;
  evolved: boolean;
  cooldown: number;
  range: number;
  arcDeg: number;
  damage: number;
  count: number;
  projectileSpeed: number;
  duration: number;
  tickInterval: number;
}

export interface PlayerStats {
  hp: number;
  maxHp: number;
  speed: number;
  pickupRadius: number;
  damageMultiplier: number;
  weapons: Partial<Record<WeaponId, WeaponState>>;
}

export interface EnemyStats {
  maxHp: number;
  speed: number;
  contactDamage: number;
  attackCooldown: number;
  radius: number;
}

export const BOSS_STATS: Readonly<EnemyStats> = {
  maxHp: BOSS_MAX_HP,
  speed: BOSS_SPEED,
  contactDamage: BOSS_CONTACT_DAMAGE,
  attackCooldown: BOSS_ATTACK_COOLDOWN,
  radius: BOSS_RADIUS,
};

/** XP required to advance from `level` to `level + 1`. */
export function xpNeededForLevel(level: number): number {
  return 5 + level * 3;
}

/** Spawn interval (seconds) at `elapsedSeconds`. */
export function spawnIntervalAt(elapsedSeconds: number): number {
  const t = Math.max(0, elapsedSeconds);
  return Math.max(0.35, 1.2 - t * 0.004);
}

/** Enemy attributes at `elapsedSeconds`. */
export function enemyStatsAt(elapsedSeconds: number): EnemyStats {
  const t = Math.max(0, elapsedSeconds);
  return {
    maxHp: ENEMY_BASE_HP + Math.floor(t / ENEMY_HP_STEP_SECONDS),
    speed: ENEMY_BASE_SPEED * (1 + (t / ROUND_DURATION_SECONDS) * ENEMY_SPEED_MAX_BONUS),
    contactDamage: ENEMY_CONTACT_DAMAGE,
    attackCooldown: ENEMY_ATTACK_COOLDOWN,
    radius: ENEMY_RADIUS,
  };
}

/** Enemy attributes for a specific spawn kind at `elapsedSeconds`. */
export function enemyStatsForKind(kind: SpawnEnemyKind, elapsedSeconds: number): EnemyStats {
  const base = enemyStatsAt(elapsedSeconds);
  if (kind === 'swift') {
    return {
      ...base,
      maxHp: SWIFT_HP,
      speed: base.speed * SWIFT_SPEED_MULT,
      radius: SWIFT_RADIUS,
    };
  }
  if (kind === 'shooter') {
    return {
      ...base,
      speed: base.speed * SHOOTER_SPEED_MULT,
      radius: SHOOTER_RADIUS,
    };
  }
  if (kind === 'elite') {
    return {
      ...base,
      maxHp: Math.floor(base.maxHp * ELITE_HP_MULT),
      speed: base.speed * ELITE_SPEED_MULT,
      radius: ELITE_RADIUS,
    };
  }
  return base;
}

/** Spawn weights for each non-boss enemy kind at `elapsedSeconds` (sum = 1). */
export function spawnWeightsAt(elapsedSeconds: number): Record<SpawnEnemyKind, number> {
  const t = Math.max(0, elapsedSeconds);
  const elite = SPAWN_WEIGHT_ELITE;
  const swift = SPAWN_WEIGHT_SWIFT_MAX * Math.min(1, t / SPAWN_WEIGHT_SWIFT_RAMP_END);
  const shooter =
    t <= SPAWN_WEIGHT_SHOOTER_RAMP_START
      ? 0
      : SPAWN_WEIGHT_SHOOTER_MAX *
        Math.min(
          1,
          (t - SPAWN_WEIGHT_SHOOTER_RAMP_START) /
            (SPAWN_WEIGHT_SHOOTER_RAMP_END - SPAWN_WEIGHT_SHOOTER_RAMP_START),
        );
  const remaining = Math.max(0, 1 - elite - swift - shooter);
  const lantern = remaining / 3;
  const paper = remaining - lantern;
  return { paper, lantern, swift, shooter, elite };
}

/** Pick a non-boss enemy kind using the time-varying weights at `elapsedSeconds`. */
export function pickSpawnKind(elapsedSeconds: number, rng01: number): SpawnEnemyKind {
  const w = spawnWeightsAt(elapsedSeconds);
  let r = Math.max(0, Math.min(0.999999999999, rng01));
  if (r < w.elite) return 'elite';
  r -= w.elite;
  if (r < w.swift) return 'swift';
  r -= w.swift;
  if (r < w.shooter) return 'shooter';
  r -= w.shooter;
  if (r < w.lantern) return 'lantern';
  return 'paper';
}

/** Create initial runtime state for a weapon. */
export function createInitialWeapon(id: WeaponId): WeaponState {
  const def = WEAPON_DEFS[id];
  return {
    id: def.id,
    level: 1,
    evolved: false,
    cooldown: def.cooldown,
    range: def.range,
    arcDeg: def.arcDeg,
    damage: def.damage,
    count: def.count,
    projectileSpeed: def.projectileSpeed,
    duration: def.duration,
    tickInterval: def.tickInterval,
  };
}

/** Return the weapon's evolved name when evolved, otherwise its base name. */
export function displayWeaponName(state: WeaponState): string {
  return state.evolved ? EVOLUTION_DEFS[state.id].name : WEAPON_DEFS[state.id].name;
}

/** Create starting player stats with the Peach Wood Sword equipped. */
export function createInitialPlayerStats(): PlayerStats {
  return {
    hp: PLAYER_MAX_HP,
    maxHp: PLAYER_MAX_HP,
    speed: PLAYER_SPEED,
    pickupRadius: PLAYER_PICKUP_RADIUS,
    damageMultiplier: 1,
    weapons: {
      peach_sword: createInitialWeapon('peach_sword'),
    },
  };
}

/** Format seconds as MM:SS. */
export function formatTime(seconds: number): string {
  const clamped = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const SIDE_GROUND_Y = 500;
export const SIDE_WALL_WIDTH = 64;
export const SIDE_GRAVITY = 1400;
export const SIDE_JUMP_VELOCITY = -520;
export const SIDE_SWING_WIDTH = 70;
export const SIDE_SWING_HEIGHT = 50;
export const SIDE_SWING_DAMAGE = 6;
export const SIDE_SWING_COOLDOWN = 0.25;
export const SIDE_SWING_KNOCKBACK = 60;
/** 蓄力转入阈值 ms (play-fix r1: Codex 评审建议 450ms 前摇; 原 SIDE_CHARGE_THRESHOLD 0.5s)。 */
export const SIDE_CHARGE_MS = 450;
/** 跳跃/轻击输入缓冲窗口 ms (play-fix r1: Codex 评审建议 100–120ms)。 */
export const SIDE_INPUT_BUFFER_MS = 110;
/** 离地宽限 ms: 走下平台边缘后仍可起跳 (play-fix r1: Codex 评审建议 80ms)。 */
export const SIDE_COYOTE_MS = 80;
/** 下+跳穿单向平台后, 玩家-平台碰撞体禁用的时长 ms (play-fix r1)。
 * 350ms 内自由落体约 86px, 盖过身体 48px + 平台 16px 的重叠, 恢复碰撞时
 * 玩家已完全落到平台之下 (250ms 只落 44px、仍重叠会被顶回平台上)。 */
export const SIDE_DROP_THROUGH_MS = 350;
/** Boss 冲撞三段 ms (play-fix r1: Codex 评审建议 450ms 前摇 / 350ms 冲撞 / 650ms 收招)。 */
export const SIDE_BOSS_WINDUP_MS = 450;
export const SIDE_BOSS_LUNGE_MS = 350;
export const SIDE_BOSS_RECOVER_MS = 650;
/** Boss 收招后追击间隔 ms: 一阶段 / 二阶段 (play-fix r1: 二阶段缩短出招间隔)。 */
export const SIDE_BOSS_CHASE_MS = 2000;
export const SIDE_BOSS_CHASE_MS_P2 = 1200;
/** Boss 冲撞命中伤害 (play-fix r1: 静态接触扣血移除后, 伤害集中到冲撞)。 */
export const SIDE_BOSS_LUNGE_DAMAGE = 4;
/** 精英预教短冲三段时长，单位 ms。 */
export const SIDE_ELITE_LUNGE_WINDUP_MS = 450;
export const SIDE_ELITE_LUNGE_MS = 280;
export const SIDE_ELITE_RECOVER_MS = 650;
export const SIDE_HEAVY_WIDTH = 140;
export const SIDE_HEAVY_HEIGHT = 64;
export const SIDE_HEAVY_DAMAGE = 12;
export const SIDE_HEAVY_KNOCKBACK = 200;
export const SIDE_HEAVY_HITSTOP_MS = 90;
export const SIDE_ROLL_DURATION = 0.3;
export const SIDE_ROLL_SPEED = 320;
export const SIDE_ROLL_COOLDOWN = 2.0;
export const SIDE_DASH_DURATION = 0.18;
export const SIDE_DASH_SPEED = 520;
export const SIDE_DASH_DAMAGE = 5;
export const SIDE_DASH_COOLDOWN = 0.5;
export const SIDE_INITIAL_ENEMIES = 5;
export const SIDE_ENEMY_CONTACT_COOLDOWN = 1.75;
export const SIDE_COIN_PICKUP_RADIUS = 40;
export const SIDE_ENEMY_BODY_WIDTH = 28;
export const SIDE_ENEMY_BODY_HEIGHT = 46;
export const SIDE_ENEMY_BODY_OFFSET_X = 18;
export const SIDE_ENEMY_BODY_OFFSET_Y = 8;

/**
 * 敌人精灵可见宽度 (display px): 32 格贴图可见列 × 2 (SPRITE_PIXEL_SCALE) × visualScale。
 * 由 src/data/pixelart.ts 实测: paper/lantern 列 5–26 (22 格), swift 列 2–27 (26 格),
 * shooter 列 3–29 (27 格), elite (40×40) 列 2–38 (37 格), boss (64×64) 列 8–57 (50 格)。
 * elite 和 boss 原先分别用 1.25 / 1.6 非整数缩放，已重画到 40×40 与 64×64 网格，visualScale = 1，
 * 与主角同为 2 逻辑像素网格。
 * 怪分离按身体盒 28px 分时, 可见画 (44–54px) 仍重叠 16px 以上、画面糊成一团,
 * 所以分离改按可见宽度 (见 applyEnemySeparation); 身体盒仍是 28×46, 接触判定不动。
 */
export const SIDE_ENEMY_VISUAL_WIDTH: Record<EnemyKind, number> = {
  paper: 44,
  lantern: 44,
  swift: 52,
  shooter: 54,
  elite: 74,
  boss: 100,
};
/** 视觉分离空隙: 同层两怪可见边缘之间留的空隙 (白底贴图贴边仍会糊成一团)。 */
export const SIDE_ENEMY_VISUAL_GAP = 8;
/**
 * 分离余量: 分离把怪推到阈值 + 该余量的位置, 而不是恰好贴在阈值上。
 * 分离在 updateEnemies 里跑在物理步之前, 疾纸人冲锋一帧能逼近约 3px;
 * 没有余量时, 采样会在帧间抓到 1–3px 的瞬时越线 (live 回归初版: 6.7% 采样违例、
 * 全部是单采样孤立越线)。余量 6px 盖住单帧最大逼近, 静息间距恒在阈值之上。
 */
export const SIDE_ENEMY_SEPARATION_MARGIN = 6;

/**
 * 近战追敌的停手距离 (中心距 px): 玩家身体半宽 14 + 敌人身体半宽 14
 * − 4px 接触咬合。旧死区 |dx| < 6 会让怪把中心走到玩家正中心、画在
 * 玩家下面 (depth 7 < 8), 两幅人形 (玩家 42px / 心魔 44px) 几乎完全
 * 重合而看不见, 却仍在掉血 (live 回归, 见 tests/e2e/enemies.spec.ts)。
 * 24px 时身体盒仍重叠 4px、接触伤害照常触发; 怪的人形约 20px 露在
 * 玩家身侧, 可读可打。冲锋/疾攻的瞬时越线 (windup/冲刺中) 不受此限:
 * 停手只管 updateEnemyAi 的追击步, 越线后追击步会把它退回 24px。
 */
export const SIDE_ENEMY_CHASE_STANDOFF = 24;

export interface SideEnemyConfig {
  kind: EnemyKind;
  maxHp: number;
  speed: number;
  contactDamage: number;
  attackCooldown: number;
  coinDrops: number;
  visualScale: number;
  visualWidth: number;
  stunScale: number;
}

/** 横板 6 种敌人数值配置 (以俯视角 balance 为起点, 接触间隔统一 1.75s)。 */
export function sideEnemyStatsForKind(kind: EnemyKind): SideEnemyConfig {
  if (kind === 'boss') {
    return {
      kind,
      maxHp: BOSS_MAX_HP,
      speed: BOSS_SPEED,
      // play-fix r1: Boss 静态接触不再扣血, contactDamage 只在冲撞命中时结算 (= BOSS_CONTACT_DAMAGE)。
      contactDamage: SIDE_BOSS_LUNGE_DAMAGE,
      attackCooldown: BOSS_ATTACK_COOLDOWN,
      coinDrops: 0,
      visualScale: 1,
      visualWidth: SIDE_ENEMY_VISUAL_WIDTH.boss,
      stunScale: 0.25,
    };
  }
  const base = enemyStatsForKind(kind, 0);
  if (kind === 'elite') {
    return {
      kind,
      maxHp: 48,
      speed: base.speed, // 55 * 0.85 = 46.75
      contactDamage: ENEMY_CONTACT_DAMAGE,
      attackCooldown: SIDE_ENEMY_CONTACT_COOLDOWN,
      coinDrops: ELITE_XP_ORBS, // 3
      visualScale: 1,
      visualWidth: SIDE_ENEMY_VISUAL_WIDTH.elite,
      stunScale: 0.5,
    };
  }
  return {
    kind,
    maxHp: kind === 'lantern' ? 12 : base.maxHp,
    speed: base.speed,
    contactDamage: ENEMY_CONTACT_DAMAGE,
    attackCooldown: SIDE_ENEMY_CONTACT_COOLDOWN,
    coinDrops: 1,
    visualScale: 1,
    visualWidth: SIDE_ENEMY_VISUAL_WIDTH[kind],
    stunScale: 1,
  };
}

// ---------------------------------------------------------------------------
// S2 切片 (c): 双形态 + 轻量霉运 + 商店 + 灯油/心魔核拾取
// ---------------------------------------------------------------------------

export type PlayerForm = 'sword' | 'talisman';

export const SIDE_TALISMAN_DAMAGE = 4;
export const SIDE_TALISMAN_COOLDOWN = 0.6;
export const SIDE_TALISMAN_SPEED = 420;
export const SIDE_TALISMAN_RANGE = 320;
export const SIDE_TALISMAN_FRAME_SECONDS = 0.12;
export const SIDE_TALISMAN_VISUAL_DURATION = SIDE_TALISMAN_FRAME_SECONDS * 2;

export const SIDE_SWITCH_COOLDOWN = 1.0;
export const SIDE_SWITCH_ATTACK_DAMAGE = 3;
export const SIDE_SWITCH_ATTACK_RANGE = 70;
export const SIDE_SWITCH_ATTACK_HEIGHT = 56;
export const SIDE_SWITCH_FRAME_SECONDS = 0.12;
export const SIDE_SWITCH_VISUAL_DURATION = SIDE_SWITCH_FRAME_SECONDS * 2;

export type CurseId = 'blood_pact' | 'talisman_erode' | 'treasure_gather';

export interface CurseDef {
  id: CurseId;
  name: string;
  desc: string;
  badge: string;
  color: string;
  borderHex: number;
}

export const CURSE_ORDER: readonly CurseId[] = ['blood_pact', 'talisman_erode', 'treasure_gather'];

export const CURSE_DEFS: Record<CurseId, CurseDef> = {
  blood_pact: {
    id: 'blood_pact',
    name: '红 · 血契',
    desc: '全局伤害 +30%\n血上限 -5（当前血同步扣 5，最低留 1）',
    badge: '血契：伤+30% 血-5',
    color: '#B03A2E',
    borderHex: 0xb03a2e,
  },
  talisman_erode: {
    id: 'talisman_erode',
    name: '绿 · 符蚀',
    desc: '符纸伤害 +50%，符纸冷却 -20%\n挥剑伤害 -20%',
    badge: '符蚀：符+50% 剑-20%',
    color: '#4E7A5A',
    borderHex: 0x4e7a5a,
  },
  treasure_gather: {
    id: 'treasure_gather',
    name: '蓝 · 聚宝',
    desc: '铜钱 +1/只 · 箱钱＋3\n敌人接触伤害 +1（1→2）',
    badge: '聚宝：钱+1 敌伤+1',
    color: '#4E739E',
    borderHex: 0x4e739e,
  },
};

export type ShopItemId = 'heal' | 'sword_up' | 'talisman_up';

export interface ShopItemDef {
  id: ShopItemId;
  name: string;
  cost: number;
  desc: string;
}

export const SHOP_ITEMS: readonly ShopItemDef[] = [
  { id: 'heal', name: '买药', cost: 5, desc: '5 铜钱 · 回复 6 血（不超上限）' },
  { id: 'sword_up', name: '强化', cost: 10, desc: '10 铜钱 · 挥剑伤害 +2' },
  { id: 'talisman_up', name: '符纸', cost: 10, desc: '10 铜钱 · 符纸伤害 +2' },
];

export const SHOP_COUNTER_X = 200;
export const SHOP_COUNTER_INTERACT_RADIUS = 84;

export const ELITE_LAMP_OIL_DROP = 1;
export const BOSS_LAMP_OIL_DROP = 2;
export const BOSS_DEMON_CORE_DROP = 1;

// ---------------------------------------------------------------------------
// Roguelite Slice 1: 三段连招 + 空中攻击/下劈 + 强化 + 词缀 + 机关 + 最佳纪录
// ---------------------------------------------------------------------------

/** 地面三段连招接续窗口 ms */
export const SIDE_COMBO_WINDOW_MS = 650;
/** 连招各段伤害倍率（相对基础轻击伤害 6） */
export const SIDE_COMBO_DAMAGE_MULTS = [1, 1.17, 1.67] as const; // 6 -> 7 -> 10
/** 连招各段命中停顿 ms */
export const SIDE_COMBO_HITSTOP_MS = [40, 42, 65] as const;
/** 连招第三段物理微击退 px/s (瞬时速度或位移) */
export const SIDE_COMBO3_KNOCKBACK = 140;

/** 空中挥砍数值 */
export const SIDE_AIR_SLASH_WIDTH = 74;
export const SIDE_AIR_SLASH_HEIGHT = 60;
export const SIDE_AIR_SLASH_DAMAGE = 6;
/** 空中下劈（S+J / Down+J）数值 */
export const SIDE_AIR_PLUNGE_SPEED = 720;
export const SIDE_AIR_PLUNGE_WIDTH = 124;
export const SIDE_AIR_PLUNGE_HEIGHT = 48;
export const SIDE_AIR_PLUNGE_DAMAGE = 9;
export const SIDE_AIR_PLUNGE_HITSTOP_MS = 65;

/** 机关数值 */
export const TRAP_BARREL_HP = 1;
export const TRAP_BARREL_DAMAGE = 18;
export const TRAP_BARREL_RADIUS = 110;
export const TRAP_LANTERN_DAMAGE = 16;
export const TRAP_LANTERN_FALL_SPEED = 560;
export const TRAP_LANTERN_WIDTH = 64;
export const TRAP_SPIKE_DAMAGE = 2;
export const TRAP_SPIKE_CYCLE_MS = 2800;
export const TRAP_SPIKE_ACTIVE_MS = 900;
export const TRAP_SPIKE_WARN_MS = 600;

/** 敌人词缀数值 */
export const AFFIX_SWIFT_SPEED_MULT = 1.45;
export const AFFIX_ARMORED_HP_MULT = 1.8;
export const AFFIX_ARMORED_SPEED_MULT = 0.75;
export const AFFIX_EXPLOSIVE_DAMAGE = 4;
export const AFFIX_EXPLOSIVE_ENEMY_DAMAGE = 12;
export const AFFIX_EXPLOSIVE_RADIUS = 88;
export const AFFIX_VAMPIRIC_HEAL = 2;

/** 剑气外放进化波数值 */
export const EVO_SWORD_WAVE_SPEED = 440;
export const EVO_SWORD_WAVE_RANGE = 340;
export const EVO_SWORD_WAVE_DAMAGE = 7;

/** 最佳纪录存储键 */
export const BEST_RECORD_KEY = 'night-alley.sideview.best-record';
