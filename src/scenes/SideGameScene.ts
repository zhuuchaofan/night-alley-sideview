import { ScrollCamera } from '../game/scrollCamera.ts';
import Phaser from 'phaser';
import {
  AFFIX_EXPLOSIVE_DAMAGE,
  AFFIX_EXPLOSIVE_ENEMY_DAMAGE,
  AFFIX_EXPLOSIVE_RADIUS,
  AFFIX_VAMPIRIC_HEAL,
  ARENA_HEIGHT,
  ARENA_WIDTH,
  BOSS_DEMON_CORE_DROP,
  BOSS_LAMP_OIL_DROP,
  CURSE_DEFS,
  CURSE_ORDER,
  type CurseId,
  ELITE_LAMP_OIL_DROP,
  type EnemyKind,
  EVO_SWORD_WAVE_DAMAGE,
  EVO_SWORD_WAVE_RANGE,
  EVO_SWORD_WAVE_SPEED,
  HUD_HEIGHT,
  PLAYER_MAX_HP,
  PLAYER_SPEED,
  type PlayerForm,
  SHOP_COUNTER_INTERACT_RADIUS,
  SHOP_ITEMS,
  type ShopItemId,
  SHOOTER_BOLT_DAMAGE,
  SHOOTER_BOLT_SPEED,
  SHOOTER_FIRE_COOLDOWN,
  SHOOTER_RANGE,
  SHOOTER_RETREAT_DIST,
  SIDE_AIR_PLUNGE_SPEED,
  SIDE_BOSS_CHASE_MS,
  SIDE_BOSS_CHASE_MS_P2,
  SIDE_BOSS_LUNGE_MS,
  SIDE_BOSS_RECOVER_MS,
  SIDE_BOSS_WINDUP_MS,
  SIDE_CHARGE_MS,
  SIDE_COYOTE_MS,
  SIDE_DROP_THROUGH_MS,
  SIDE_ELITE_LUNGE_MS,
  SIDE_ELITE_LUNGE_WINDUP_MS,
  SIDE_ELITE_RECOVER_MS,
  SIDE_INPUT_BUFFER_MS,
  SIDE_COIN_PICKUP_RADIUS,
  SIDE_DASH_COOLDOWN,
  SIDE_DASH_DAMAGE,
  SIDE_DASH_DURATION,
  SIDE_DASH_SPEED,
  SIDE_ENEMY_VISUAL_GAP,
  SIDE_ENEMY_CHASE_STANDOFF,
  SIDE_ENEMY_SEPARATION_MARGIN,
  SIDE_GROUND_Y,
  SIDE_HEAVY_DAMAGE,
  SIDE_HEAVY_HEIGHT,
  SIDE_HEAVY_HITSTOP_MS,
  SIDE_HEAVY_WIDTH,
  SIDE_JUMP_VELOCITY,
  SIDE_ROLL_COOLDOWN,
  SIDE_ROLL_DURATION,
  SIDE_ROLL_SPEED,
  SIDE_SWING_COOLDOWN,
  SIDE_SWING_DAMAGE,
  SIDE_SWITCH_ATTACK_DAMAGE,
  SIDE_SWITCH_ATTACK_HEIGHT,
  SIDE_SWITCH_ATTACK_RANGE,
  SIDE_SWITCH_COOLDOWN,
  SIDE_SWITCH_FRAME_SECONDS,
  SIDE_SWITCH_VISUAL_DURATION,
  SIDE_TALISMAN_COOLDOWN,
  SIDE_TALISMAN_DAMAGE,
  SIDE_TALISMAN_FRAME_SECONDS,
  SIDE_TALISMAN_RANGE,
  SIDE_TALISMAN_SPEED,
  SIDE_TALISMAN_VISUAL_DURATION,
  SIDE_WALL_WIDTH,
  TRAP_BARREL_DAMAGE,
  TRAP_BARREL_RADIUS,
  TRAP_LANTERN_DAMAGE,
  TRAP_LANTERN_FALL_SPEED,
  TRAP_LANTERN_WIDTH,
  TRAP_SPIKE_ACTIVE_MS,
  TRAP_SPIKE_CYCLE_MS,
  TRAP_SPIKE_DAMAGE,
  TRAP_SPIKE_WARN_MS,
  sideEnemyStatsForKind,
} from '../game/balance.ts';
import {
  addBoon,
  BOON_DEFS,
  BOON_PATH_LABELS,
  computeBoonModifiers,
  createBoonState,
  EVOLUTION_DEFS,
  getBoonLevel,
  getUnlockedEvolutions,
  MAX_BOON_LEVEL,
  rollBoonChoices,
  vitalityBonusForLevel,
  type BoonId,
  type BoonLevels,
  type BoonModifiers,
  type BoonPath,
} from '../game/boons.ts';
import {
  advanceCombo,
  AIR_PLUNGE_SPEC,
  AIR_SLASH_SPEC,
  createComboState,
  getComboStrikeSpec,
  resetCombo,
  type ComboState,
} from '../game/combo.ts';
import {
  AFFIX_DEFS,
  applyAffixToConfig,
  pickEnemyAffix,
  type EnemyAffixId,
} from '../game/affixes.ts';
import { updateBestRecord } from '../game/bestRecord.ts';
import { addPixelText, parseHexColor, renderPixelTextToElement } from '../game/pixelFont.ts';
import { computePlatformTileLayout, drawAlleyRoom, ensureGameTextures, PALETTE } from '../game/pixelart.ts';
import {
  applySideKnockbackImpulse,
  canMergeSideDamageNumber,
  compensateEnemyBodyScale,
  compensatePlayerBodyScale,
  computeSideCoinScatterOffset,
  computeSideCoinScatterVelocity,
  decaySideKnockbackOffset,
  formatSideDamageNumber,
  rectsStrictlyOverlap,
  SIDE_AFTERIMAGE_INTERVAL_SECONDS,
  SIDE_AFTERIMAGE_LIFETIME_MS,
  SIDE_DAMAGE_NUMBER_DURATION_MS,
  SIDE_DAMAGE_NUMBER_MAX_MERGED_LIFE,
  SIDE_DAMAGE_NUMBER_RISE_PX,
  SIDE_HIT_FLASH_SECONDS,
  SIDE_HURT_SHAKE_INTENSITY,
  SIDE_HURT_SHAKE_MS,
  SIDE_KILL_SHAKE_INTENSITY,
  SIDE_KILL_SHAKE_MS,
  SIDE_LIGHT_HITSTOP_MS,
  SIDE_MAX_DAMAGE_NUMBERS,
  SIDE_PLAYER_BODY_HEIGHT,
  SIDE_PLAYER_BODY_OFFSET_X,
  SIDE_PLAYER_BODY_OFFSET_Y,
  SIDE_PLAYER_BODY_WIDTH,
  SIDE_SQUASH_CROUCH,
  SIDE_SQUASH_CROUCH_SECONDS,
  SIDE_SQUASH_LAND,
  SIDE_SQUASH_LAND_SECONDS,
  SIDE_SQUASH_STRETCH,
  SIDE_SQUASH_STRETCH_SECONDS,
} from '../game/sideFeel.ts';
import { registerSideDebugHook } from '../game/sideDebug.ts';
import { createTouchOverlay, type TouchOverlay } from '../game/touchOverlay.ts';
import type { DoorDebugInfo } from '../game/sideDebug.ts';
import {
  chainSignature,
  generateStage,
  getTemplateById,
  resolveTemplate,
  roomName,
  STAGE_VERSION,
  type RoomTemplate,
  type RoomType,
  type StageChain,
  type TrapKind,
} from '../game/rooms.ts';
import { consumePendingSeed, newRandomSeed, setPendingSeed } from '../game/seedStore.ts';
import { emptyMarket, loadMarket, type Outcome } from "../game/nightMarket.ts";
import { showNightMarket } from '../game/nightMarketPanel.ts';
import { playSound } from '../game/sound.ts';

interface EnemyUnit {
  id: number;
  kind: EnemyKind;
  sprite: Phaser.Physics.Arcade.Sprite;
  maxHp: number;
  hp: number;
  speed: number;
  contactDamage: number;
  attackCooldown: number;
  coinDrops: number;
  baseScale: number;
  /** 精灵可见宽度 (display px, 供视觉分离用; 身体盒仍是 28×46)。 */
  visualWidth: number;
  stunScale: number;
  contactCooldown: number;
  stunTimer: number;
  flashTimer: number;
  attackFlashTimer: number;
  aiTimer: number;
  lungeTimer: number;
  windupTimer: number;
  /** Boss 冲撞 / 精英短冲后的收招窗口 (play-fix r1): 计时内怪站定不动、可打。 */
  recoverTimer: number;
  /** 本次冲撞是否已命中玩家 (play-fix r1: 冲撞每段只扣一次)。 */
  lungeHitDone: boolean;
  eliteLunges: number;
  /** Boss 本次蓄势的攻击模式 (play-fix r1: 蓄势开始即定, 预警与实际一致)。 */
  bossAttackMode: 'lunge' | 'bolt';
  /** Boss 发弹帧计时 (纯视觉, updateEnemies 里递减; 仅 Boss 置位)。 */
  boltTimer: number;
  lungeDir: 1 | -1;
  phase: 1 | 2;
  frozen: boolean;
  /** Render-only knockback offset (px); the body never moves with a hit. */
  knockX: number;
  knockY: number;
  /**
   * Offset actually shifted onto the sprite at the last POST_UPDATE.
   * Restore subtracts exactly this (not the live knockX/Y, which the dash
   * POST_UPDATE check can change after the shift was applied).
   */
  appliedKnockX: number;
  appliedKnockY: number;
  /** 敌人自己的碰撞体 (地面 + 平台); 敌人销毁时显式 destroy, 不留残留。 */
  colliders: Phaser.Physics.Arcade.Collider[];
  shadow?: Phaser.GameObjects.Graphics;
  affix: EnemyAffixId | null;
  affixTag?: Phaser.GameObjects.BitmapText;
}

interface EnemyBolt {
  sprite: Phaser.Physics.Arcade.Sprite;
  vx: number;
  vy: number;
  damage: number;
  source: EnemyKind;
  life: number;
}

interface TalismanProjectile {
  sprite: Phaser.GameObjects.Image;
  dir: 1 | -1;
  vx: number;
  vy: number;
  rangeLeft: number;
  damage: number;
  pierceLeft: number;
  hitIds: Set<number>;
}

interface SwordWaveProjectile {
  sprite: Phaser.GameObjects.Image;
  dir: 1 | -1;
  vx: number;
  rangeLeft: number;
  damage: number;
  hitIds: Set<number>;
}

interface TrapUnit {
  id: number;
  kind: TrapKind;
  sprite: Phaser.GameObjects.Image;
  x: number;
  y: number;
  active: boolean;
  falling: boolean;
  vy: number;
  triggered: boolean;
  timerMs: number;
  spikeState: 'idle' | 'warn' | 'active';
  warnRect?: Phaser.GameObjects.Rectangle;
}

interface RollEcho {
  x: number;
  y: number;
  timer: number;
  sprite: Phaser.GameObjects.Image;
  hitIds: Set<number>;
  damage: number;
}

type PickupKind = 'coin' | 'oil' | 'heal';

function roomEnemyBaseCoins(base: number, type: RoomType): number {
  return (type === 'entrance' || type === 'combat') && base === 1 ? 2 : base;
}

const ENEMY_NAMES: Record<EnemyKind, string> = {
  paper: '纸人', lantern: '灯笼', swift: '疾纸人', shooter: '射手', elite: '大魔面', boss: '大心魔',
};

function enemyTextureKey(kind: EnemyKind): string {
  return `enemy_${kind}`;
}

function enemyHitTextureKey(kind: EnemyKind): string {
  return `enemy_${kind}_hit`;
}

interface CoinDrop {
  /** Non-physics image; the logical position never moves during the scatter. */
  sprite: Phaser.GameObjects.Image;
  kind: PickupKind;
  value: number;
  logicalX: number;
  logicalY: number;
  scatterVx: number;
  scatterVy: number;
  scatterHopPeak: number;
  scatterTimer: number;
  scatterMax: number;
}

interface DamageNumberEntry {
  enemyId: number;
  label: Phaser.GameObjects.BitmapText;
  amount: number;
  sinceLastHit: number;
  totalLife: number;
}

interface Door {
  choice: number;
  label: string;
  surfaceY: number;
  locked: boolean;
  seal: Phaser.GameObjects.Rectangle;
  bg: Phaser.GameObjects.Rectangle;
  /** 门板像素图 (64×96, 居中盖在门区上; hideDoors 里销毁)。 */
  img: Phaser.GameObjects.Image;
  labelText: Phaser.GameObjects.BitmapText;
  bounds: Phaser.Geom.Rectangle;

}

export class SideGameScene extends Phaser.Scene {
  private player!: Phaser.Physics.Arcade.Sprite;
  /** 常驻地面组 (不随换房重建)。 */
  private groundGroup!: Phaser.Physics.Arcade.StaticGroup;
  /** 可变平台组: 每间房按模板重建 (clear 时销毁成员, 含静态体)。 */
  private platforms!: Phaser.Physics.Arcade.StaticGroup;
  private enemies: EnemyUnit[] = [];
  private enemyBolts: EnemyBolt[] = [];
  private contactSignals: { enemyId: number; timeMs: number }[] = [];
  private coinDrops: CoinDrop[] = [];
  private damageNumbers: DamageNumberEntry[] = [];
  /** 玩家受击飘字 (spawnFloatingNumber 另起的 label + tween, 不走 damageNumbers)。 */
  private floatingNumbers: Phaser.GameObjects.BitmapText[] = [];
  private nextEnemyId = 1;

  private runId = '';
  private marketCleanup?: () => void;
  private levels = emptyMarket().levels;
  private hp = PLAYER_MAX_HP;
  private maxHp = PLAYER_MAX_HP;
  private kills = 0;
  private coins = 0;
  private lampOil = 0;
  private demonCore = 0;
  private form: PlayerForm = 'sword';
  private switchCooldown = 0;
  private switchVisualTimer = 0;
  private talismanCooldown = 0;
  private talismanVisualTimer = 0;
  private talismanProjectiles: TalismanProjectile[] = [];
  private curse: CurseId | null = null;
  private shopPurchased = new Set<ShopItemId>();
  private swordDamageBonus = 0;
  private talismanDamageBonus = 0;
  private activeOverlay: 'curse' | 'shop' | 'boon' | 'pause' | 'build' | null = null;
  private pauseControlsOpen = false;
  private boons: BoonLevels = createBoonState();
  private boonOrder: BoonId[] = [];
  private boonMods: BoonModifiers = computeBoonModifiers({});
  private boonChoicesPending: BoonId[] = [];
  private boonChosenThisRoom = false;
  private comboState: ComboState = createComboState();
  private isAirPlunging = false;
  private airJumpsUsed = 0;
  private dashCritReady = false;
  private talismanHitCounter = 0;
  private playerHurtIframeTimer = 0;
  private runElapsedSeconds = 0;
  private traps: TrapUnit[] = [];
  private nextTrapId = 1;
  private swordWaves: SwordWaveProjectile[] = [];
  private rollEchoes: RollEcho[] = [];
  private overlayObjects: Phaser.GameObjects.GameObject[] = [];
  private shopHintText!: Phaser.GameObjects.BitmapText;
  private roomCleared = false;
  private gameOverTriggered = false;

  /** S2 房间链状态 (§4)。 */
  private chain!: StageChain;
  private roomIndex = 0;
  private readonly scrollCamera = new ScrollCamera();
  private middleLayer: Phaser.GameObjects.TileSprite[] = [];
  private transitionMask!: Phaser.GameObjects.Rectangle;
  private lastDoorTransitionMs = 0;
  private lastDoorBuildMs = 0;
  private doorFade: { next: number; startedAt: number; buildMs: number | null } | null = null;

  private get transitioning(): boolean {
    return this.doorFade !== null;
  }
  private previousEncounterX = 100;
  // Arcade bounds use body edges, 14px either side of the player center.
  private readonly bossBounds = new Phaser.Geom.Rectangle(
    960 - SIDE_PLAYER_BODY_WIDTH / 2, HUD_HEIGHT,
    1728 - 960 + SIDE_PLAYER_BODY_WIDTH, ARENA_HEIGHT - HUD_HEIGHT,
  );
  private furthestX = 100;
  private encounters = new Map<EnemyUnit, { trigger: number; range: number; left: number; right: number; active: boolean }>();
  private runSeed = 0;
  private currentTemplate!: RoomTemplate;
  /** 整关打通 (与 roomCleared 分离): 只有它才弹结算横幅并解锁 R/Esc。 */
  private stageCleared = false;
  private doorUsed = false;
  private pendingTransition: { next: number; confirmedAt: number } | null = null;
  private doors: Door[] = [];
  /** 诊断: submitDoor 被调用的总次数 (含被 doorUsed 挡下的重复提交)。 */
  private doorSubmitAttempts = 0;
  /** 双门时站在门区内显示的「按 E 进入」提示（单门走路即进，不用提示）。 */
  private doorHintText!: Phaser.GameObjects.BitmapText;
  /** 诊断: 场景级 pointerdown 事件计数 (门点击失效排查用)。 */
  private debugPointerDownCount = 0;
  /** 房间代次: 换房时 +1, 让上一间房挂起的 POST_UPDATE 一次性回调失效。 */
  private roomGeneration = 0;
  private roomBannerText!: Phaser.GameObjects.BitmapText;
  private roomBannerTimer?: Phaser.Time.TimerEvent;
  private roomDecor: Phaser.GameObjects.GameObject[] = [];

  /** Game-feel counters exposed on the debug hook for E2E assertions. */
  private damageNumbersShown = 0;
  private burstsSpawned = 0;
  private hitstopsApplied = 0;
  private heavyShakesApplied = 0;

  /** Active hitstop resume timer; replaced (not stacked) when extended. */
  private hitstopEvent?: Phaser.Time.TimerEvent;
  /** Afterimage / speed-line spawn timers during roll and dash. */
  private afterimageTimer = 0;
  private speedLineTimer = 0;
  /** Landing detection: airborne state on the previous frame. */
  private wasAirborne = false;
  /** Squash & stretch phase machine (null = no squash, scale 1). */
  private squashPhase: 'crouch' | 'stretch' | 'land' | null = null;
  private squashTimer = 0;

  private facing: 1 | -1 = 1;
  private walkTimer = 0;
  private walkFrameIndex = 0;

  private swingCooldown = 0;
  private swingVisualTimer = 0;
  /** 本次挥剑是否重击 + 挥剑视觉总时长 (performSwordStrike 记, updatePlayerTexture 按已流逝时间分三段)。 */
  private swingHeavy = false;
  private swingVisualTotal = 0;
  private jHeld = false;
  private jHoldStartMs = 0;
  /** play-fix r1: 本次按住是否已在按下瞬间出过轻击 (按下即出轻击后, 松手只按蓄力判重击)。 */
  private lightFiredThisHold = false;
  /** play-fix r1: 轻击输入缓冲截止 (performance.now, 按下时若在冷却/翻滚/疾攻中则挂起, update 里消费)。 */
  private attackBufferUntilMs = 0;
  /** play-fix r1: 跳跃输入缓冲截止 (场景时钟 ms, update 顶部读边沿后记, 普通移动分支消费)。 */
  private jumpBufferUntilMs = 0;
  /** play-fix r1: 上一次着地的场景时钟 ms (离地宽限 80ms 的起点)。 */
  private lastGroundedMs = 0;
  /** play-fix r1: 下+跳穿平台后, 玩家-平台碰撞体恢复的场景时钟 ms。 */
  private dropThroughUntilMs = 0;
  /** play-fix r1: 玩家-平台碰撞体 (下+跳时短暂禁用, 穿下平台后恢复)。 */
  private playerPlatformCollider!: Phaser.Physics.Arcade.Collider;
  /** play-fix r1: 当前房间的单向平台矩形 (下+跳只在脚下确为平台时穿, 地面不穿)。 */
  private platformRects: { x: number; y: number; w: number; h: number }[] = [];
  /** play-fix r1: 首房 Q 提示 (entrance-1 一次, 切形态后消失)。 */
  private qHintText?: Phaser.GameObjects.BitmapText;
  private qHintShown = false;
  /** play-fix r1: 商店 DOM「离开」按钮 (≥44 CSS px, 菜单关闭/场景重建时销毁)。 */
  private shopLeaveButton: HTMLButtonElement | null = null;
  /** play-fix r1: 上次买药实际回的血量 (不超过上限的部分, 供菜单原位显示)。 */
  private shopLastHeal: number | null = null;
  /** 修整 S1: 买药卡片实际渲染的状态文案 (如「已购 回血+5」), 供 E2E 核对可见文案。 */
  private shopHealLabel: string | null = null;
  /** play-fix r1: Boss 冲撞地面预警对象 (蓄势开始画、蓄势结束/换房/死亡时清)。 */
  private bossWarningObjs: Phaser.GameObjects.GameObject[] = [];
  private bossWarningTween: Phaser.Tweens.Tween | null = null;
  private screenFlashTween: Phaser.Tweens.Tween | null = null;

  /** 触屏虚拟输入 (S2 (d)): 摇杆模拟值 [-1, 1]、按住攻击标志、边缘触发标志。
   * 边缘标志由 update() 读后每帧清掉, 不滞留。 */
  private touchOverlay: TouchOverlay | null = null;
  private touchOverlayEnabled = false;
  private touchMoveX = 0;
  private touchJDown = false;
  /** 键盘 J 是否按住 (与 touchJDown 分别追踪: 两路输入共用 jHeld,
   * 松开时须等两路都松开才结算蓄力, 见 releaseAttack)。 */
  private keyJDown = false;
  private touchJumpPressed = false;
  private touchRollPressed = false;
  private touchDashPressed = false;

  private rollTimer = 0;
  private rollCooldown = 0;
  private rollDir: 1 | -1 = 1;
  private rollActiveThisFrame = false;
  private rollJustEnded = false;

  private dashTimer = 0;
  private dashCooldown = 0;
  private dashDir: 1 | -1 = 1;
  private dashHitIds = new Set<number>();
  private dashCleanupPending = false;

  private playerFlashTimer = 0;
  private screenFlash!: Phaser.GameObjects.Rectangle;

  private chargeBg!: Phaser.GameObjects.Rectangle;
  private chargeFill!: Phaser.GameObjects.Rectangle;
  private chargeLabel!: Phaser.GameObjects.BitmapText;

  private hpText!: Phaser.GameObjects.BitmapText;
  private hpBarFill!: Phaser.GameObjects.Rectangle;
  private enemiesText!: Phaser.GameObjects.BitmapText;
  private routeDots!: Phaser.GameObjects.Graphics;
  private roomText!: Phaser.GameObjects.BitmapText;
  private coinsText!: Phaser.GameObjects.BitmapText;
  private pickupsHudText!: Phaser.GameObjects.BitmapText;
  private rollHudText!: Phaser.GameObjects.BitmapText;
  private dashHudText!: Phaser.GameObjects.BitmapText;
  private formHudText!: Phaser.GameObjects.BitmapText;
  private formBadgeBg!: Phaser.GameObjects.Rectangle;
  private curseHudText!: Phaser.GameObjects.BitmapText;
  private boonHudItems: Phaser.GameObjects.GameObject[] = [];
  private boonHudBar!: Phaser.GameObjects.Rectangle;
  private bossBarBg!: Phaser.GameObjects.Rectangle;
  private bossBarFill!: Phaser.GameObjects.Rectangle;
  private bossBarLabel!: Phaser.GameObjects.BitmapText;

  /** 修整 S2: 胜利面板两按钮的点击区 (纯视觉按钮, 判定见 bindInputs 的 pointerdown)。 */

  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyS!: Phaser.Input.Keyboard.Key;
  private keyArrowDown!: Phaser.Input.Keyboard.Key;
  private keyLeft!: Phaser.Input.Keyboard.Key;
  private keyRight!: Phaser.Input.Keyboard.Key;
  private keyK!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyJ!: Phaser.Input.Keyboard.Key;
  private keyShift!: Phaser.Input.Keyboard.Key;
  private keyL!: Phaser.Input.Keyboard.Key;
  /** 双门进门确认键 (E)：站在门区内按 E 进该门（见 updateBranchDoorPrompt）。 */
  private keyE!: Phaser.Input.Keyboard.Key;

  constructor() {
    super('SideGameScene');
  }

  create(data?: { seed?: number }): void {
    this.runId = crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16).padStart(8, '0')).join('');
    try { this.levels = loadMarket().levels; } catch { this.levels = emptyMarket().levels; }
    this.resetState();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.closeResult());
    ensureGameTextures(this);
    this.cameras.main.setRoundPixels(true);
    this.createArenaBase();
    this.createPlayer();
    const hudStart = this.children.length;
    this.createHud();
    for (const object of this.children.list.slice(hudStart)) {
      (object as Phaser.GameObjects.Rectangle).setScrollFactor(0);
    }
    this.transitionMask = this.add.rectangle(480, 270, 960, 540, 0)
      .setScrollFactor(0).setDepth(100).setAlpha(0);
    this.doorFade = null;
    this.lastDoorTransitionMs = 0;
    this.lastDoorBuildMs = 0;
    this.createRoomBanner();
    this.bindInputs();
    this.createTouchOverlay();

    // 定种子 → 生成整条链 → 进第 1 间房。data.seed 优先 (Title/GameOver/R 重试传入);
    // 无则消费一次待用调试种子, 再无则随机新种子。
    this.runSeed = data?.seed ?? consumePendingSeed() ?? newRandomSeed();
    this.chain = generateStage(this.runSeed);
    this.enterRoom(0);
    this.updateHud();

    registerSideDebugHook({
      getState: () => {
        // Boss 调试字段 (只读新增): bossBarLabel 文本与 Boss phase, 供 E2E 用。
        // 不改 sideDebug.ts 的接口: 用展开拼进返回对象 (展开不触发多余属性检查)。
        const boss = this.enemies.find((e) => e.kind === 'boss');
        const bossDebug = {
          bossBarLabel: boss ? this.bossBarLabel.text : '',
          bossPhase: boss ? boss.phase : 0,
        };
        return {
          scene: 'SideGameScene',
          ...bossDebug,
        x: Math.round(this.player.x),
        y: Math.round(this.player.y),
        hp: this.hp,
        kills: this.kills,
        coins: this.coins,
        enemiesAlive: this.enemies.length,
        roomCleared: this.roomCleared,
        damageNumbersShown: this.damageNumbersShown,
        burstsSpawned: this.burstsSpawned,
        hitstopsApplied: this.hitstopsApplied,
        heavyShakesApplied: this.heavyShakesApplied,
        timeNow: Math.round(this.time.now),
        seed: this.runSeed,
        roomIndex: this.roomIndex,
        roomType: this.currentTemplate.type,
        roomCount: this.chain.slots.length,
        roomTemplateId: this.currentTemplate.id,
        hudRoomText: this.roomText.text,
        stageCleared: this.stageCleared,
        chainSignature: chainSignature(this.chain),
        doors: this.doors.map(
          (d): DoorDebugInfo => ({ choice: d.choice, label: d.label, x: d.bounds.centerX, y: d.bounds.centerY, surfaceY: d.surfaceY, locked: d.locked }),
        ),
        cameraX: this.cameras.main.scrollX,
        cameraY: this.cameras.main.scrollY,
        parallaxX: this.middleLayer[0].tilePositionX,
        mapWidth: this.currentTemplate.width,
        transitioning: this.transitioning,
        lastDoorTransitionMs: this.lastDoorTransitionMs,
        lastDoorBuildMs: this.lastDoorBuildMs,
        bossArenaLocked: (this.player.body as Phaser.Physics.Arcade.Body).customBoundsRectangle === this.bossBounds,
        doorUsed: this.doorUsed,
        pendingNext: this.pendingTransition ? this.pendingTransition.next : null,
        doorSubmitAttempts: this.doorSubmitAttempts,
        activeColliders: this.physics.world.colliders.getActive().length,
        doorInput: this.doors.map((d) => ({
          choice: d.choice,
          hasInput: Boolean(d.bg.input),
          enabled: d.bg.input ? d.bg.input.enabled : false,
        })),
        inputListSize: (this.input as unknown as { _list: unknown[] })._list.length,
        pendingInsertionSize: (this.input as unknown as { _pendingInsertion: unknown[] })
          ._pendingInsertion.length,
        pointerDowns: this.debugPointerDownCount,
        bodyBottom: Math.round(
          (this.player.body as Phaser.Physics.Arcade.Body).bottom,
        ),
        grounded: (this.player.body as Phaser.Physics.Arcade.Body).blocked.down,
        rolling: this.rollActiveThisFrame,
        playerBody: (() => {
          const pb = this.player.body as Phaser.Physics.Arcade.Body;
          return {
            left: Math.round(pb.left),
            right: Math.round(pb.right),
            top: Math.round(pb.top),
            bottom: Math.round(pb.bottom),
          };
        })(),
        enemyBodyBottoms: this.enemies.map((e) =>
          Math.round((e.sprite.body as Phaser.Physics.Arcade.Body).bottom),
        ),
        enemyInfos: this.enemies.map((e) => {
          const eb = e.sprite.body as Phaser.Physics.Arcade.Body;
          return {
            id: e.id,
            kind: e.kind,
            x: Math.round(e.sprite.x),
            y: Math.round(e.sprite.y),
            bodyLeft: Math.round(eb.left),
            bodyRight: Math.round(eb.right),
            bodyTop: Math.round(eb.top),
            bodyBottom: Math.round(eb.bottom),
            bodyLeftRaw: eb.left,
            bodyRightRaw: eb.right,
            bodyTopRaw: eb.top,
            bodyBottomRaw: eb.bottom,
            hp: e.hp,
            hitFlash: e.flashTimer > 0,
            attackFlash: e.attackFlashTimer > 0,
            lungeDir: e.lungeDir,
            windup: e.windupTimer > 0,
            lunge: e.lungeTimer > 0,
            recover: e.recoverTimer > 0,
            knockX: Math.round(e.knockX),
          };
        }),
        contactSignals: this.contactSignals.slice(),
        enemyBoltsAlive: this.enemyBolts.length,
        boltBoxes: this.enemyBolts.map(({ sprite }) => {
          const body = sprite.body as Phaser.Physics.Arcade.Body;
          return { left: body.left, right: body.right, top: body.top, bottom: body.bottom };
        }),
        coinDropsAlive: this.coinDrops.filter((d) => d.kind === 'coin').length,
        form: this.form,
        maxHp: this.maxHp,
        qHintVisible: Boolean(this.qHintText?.active && this.qHintText.visible),
        shopLastHeal: this.shopLastHeal,
        shopHealLabel: this.shopHealLabel,
        rollCooldown: this.rollCooldown,
        heavyDamage: this.getSwordDamage(true),
        bossWarningVisible: this.bossWarningObjs.length > 0,
        velocityX: Math.round((this.player.body as Phaser.Physics.Arcade.Body).velocity.x),
        switchCooldown: Number(this.switchCooldown.toFixed(3)),
        talismanCooldown: Number(this.talismanCooldown.toFixed(3)),
        talismanProjectilesAlive: this.talismanProjectiles.length,
        curse: this.curse,
        curseMenuOpen: this.activeOverlay === 'curse',
        shopMenuOpen: this.activeOverlay === 'shop',
        shopPurchased: [...this.shopPurchased],
        lampOil: this.lampOil,
        demonCore: this.demonCore,
        roomBanner: this.roomBannerText.visible ? this.roomBannerText.text : '',
        pickups: this.coinDrops.map(({ logicalX: x, logicalY: y, kind, value }) => ({ x, y, kind, value })),
        oilDropsAlive: this.coinDrops.filter((d) => d.kind === 'oil').length,
        coreDropsAlive: 0,
        paused: this.physics.world.isPaused,
        swordDamage: this.getSwordDamage(false),
        talismanDamage: this.getTalismanDamage(),
        touchOverlayEnabled: this.touchOverlayEnabled,
        hudFormText: this.formHudText.text,
        hudCurseText: this.curseHudText.visible ? this.curseHudText.text : '',
        hudPickupsText: this.pickupsHudText.text,
        boonMenuOpen: this.activeOverlay === 'boon',
        pauseMenuOpen: this.activeOverlay === 'pause',
        buildPanelOpen: this.activeOverlay === 'build',
        boonCount: this.boonOrder.length,
        boonLevels: { ...this.boons },
        evolutions: getUnlockedEvolutions(this.boons),
        comboStep: this.comboState.step,
        airPlunging: this.isAirPlunging,
        trapsAlive: this.traps.filter((t) => t.active).length,
        affixedEnemies: this.enemies.filter((e) => e.affix !== null).length,
        };
      },
      spawnEnemyNearPlayer: (kind: EnemyKind = 'paper') => {
        if (this.gameOverTriggered) {
          return;
        }
        const preferredX = this.player.x + this.facing * 38;
        const minX = SIDE_WALL_WIDTH + 24;
        const maxX = this.currentTemplate.width - SIDE_WALL_WIDTH - 24;
        const spawnX =
          preferredX >= minX && preferredX <= maxX
            ? preferredX
            : Phaser.Math.Clamp(this.player.x - this.facing * 38, minX, maxX);
        // 脚底锚点: 用玩家身体盒底 (body.bottom = sprite.y + 22) 作 surfaceY。
        const footY = (this.player.body as Phaser.Physics.Arcade.Body).bottom;
        this.spawnEnemyFromFoot(spawnX, footY, kind);
        if (this.roomCleared) {
          // 调试重生敌人 = 房间不再清空: 收门、撤结算横幅 (S1 语义)。
          this.roomCleared = false;
          if (this.stageCleared) {
            this.stageCleared = false;
            this.closeResult();
          }
          this.hideDoors();
        }
        this.updateHud();
      },
      clearEnemies: () => {
        for (const enemy of this.enemies) {
          this.destroyEnemyUnit(enemy);
        }
        this.enemies = [];
        for (const bolt of this.enemyBolts) {
          bolt.sprite.destroy();
        }
        this.enemyBolts = [];
        this.updateHud();
      },
      placeTestEnemy: (kind: EnemyKind, footX: number, surfaceY: number, frozen = false) => {
        if (this.gameOverTriggered) {
          return;
        }
        this.spawnEnemyFromFoot(footX, surfaceY, kind, frozen);
        if (this.roomCleared) {
          this.roomCleared = false;
          if (this.stageCleared) {
            this.stageCleared = false;
            this.closeResult();
          }
          this.hideDoors();
        }
        this.updateHud();
      },
      setHp: (nextHp: number) => {
        if (this.gameOverTriggered) {
          return;
        }
        this.hp = Math.max(0, Math.min(this.maxHp, nextHp));
        this.updateHud();
        if (this.hp <= 0) {
          this.triggerGameOver();
        }
      },
      setCoins: (nextCoins: number) => {
        if (this.gameOverTriggered) {
          return;
        }
        this.coins = Math.max(0, nextCoins);
        this.updateHud();
      },
      // 只写待用种子, 不改当前局; 下次开局 (经标题) 时消费一次。
      setSeed: (seed: number) => {
        setPendingSeed(seed);
      },
      // 测试专用: 直接进指定模板的房间 (Arcade 走跳验收用), 不走选门流程。
      enterTemplate: (templateId: string, slotIndex?: number) => {
        const template = getTemplateById(templateId);
        if (!template || this.gameOverTriggered) {
          return;
        }
        this.clearRoomState();
        if (slotIndex !== undefined && this.chain.slots[slotIndex]) {
          this.roomIndex = slotIndex;
          this.enterRoomWithTemplate(template);
        } else {
          this.enterRoomWithTemplate(template);
        }
        this.updateHud();
      },
      // 测试专用: 把玩家传送到指定位置 (走跳验收用)。
      teleportPlayer: (x: number, y: number) => {
        if (this.gameOverTriggered) {
          return;
        }
        this.player.setAngle(0);
        this.player.setAlpha(1);
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        body.reset(x, y);
        this.previousEncounterX = x;
        this.setCameraScroll(this.scrollCamera.reset(x, this.currentTemplate.width));
        this.wasAirborne = false;
      },
      captureRoom: () => new Promise<string>((resolve) => {
        const hidden: Phaser.GameObjects.Components.Visible[] = [];
        this.events.once(Phaser.Scenes.Events.PRE_RENDER, () => {
          for (const obj of this.children.list) {
            const renderable = obj as Phaser.GameObjects.GameObject &
              Phaser.GameObjects.Components.Visible & Phaser.GameObjects.Components.Depth;
            if (renderable.visible && !this.roomDecor.includes(obj) && (renderable.depth >= 5 || obj === this.player)) {
              hidden.push(renderable);
              renderable.setVisible(false);
            }
          }
        });
        this.game.events.once(Phaser.Core.Events.POST_RENDER, () => {
          const shot = this.game.canvas.toDataURL();
          for (const obj of hidden) obj.setVisible(true);
          resolve(shot);
        });
      }),
      // 测试专用: 对当前活动指针做一次 hitTest (诊断点门失效)。
      probeHit: () => {
        const pointer = this.input.activePointer;
        const over = this.input.hitTestPointer(pointer);
        return {
          px: Math.round(pointer.x),
          py: Math.round(pointer.y),
          over: over.map((o) => {
            const pos = o as unknown as { x: number; y: number };
            return `${o.type}@${Math.round(pos.x)},${Math.round(pos.y)}`;
          }),
          listSize: (this.input as unknown as { _list: unknown[] })._list.length,
        };
      },
    });
  }

  private resetState(): void {
    this.enemies = [];
    this.enemyBolts = [];
    this.contactSignals = [];
    this.coinDrops = [];
    this.damageNumbers = [];
    this.nextEnemyId = 1;
    this.maxHp = PLAYER_MAX_HP + this.levels.health * 5;
    this.hp = this.maxHp;
    this.kills = 0;
    this.coins = 0;
    this.lampOil = 0;
    this.demonCore = 0;
    this.form = 'sword';
    this.switchCooldown = 0;
    this.switchVisualTimer = 0;
    this.talismanCooldown = 0;
    this.talismanVisualTimer = 0;
    this.talismanProjectiles = [];
    this.curse = null;
    this.shopPurchased.clear();
    this.swordDamageBonus = 0;
    this.talismanDamageBonus = 0;
    this.activeOverlay = null;
    this.pauseControlsOpen = false;
    this.boons = createBoonState();
    this.boonOrder = [];
    this.boonMods = computeBoonModifiers(this.boons);
    this.boonChoicesPending = [];
    this.boonChosenThisRoom = false;
    this.lastBoonHudSig = '__reset__';
    this.comboState = createComboState();
    this.isAirPlunging = false;
    this.airJumpsUsed = 0;
    this.dashCritReady = false;
    this.talismanHitCounter = 0;
    this.playerHurtIframeTimer = 0;
    this.runElapsedSeconds = 0;
    this.traps = [];
    this.nextTrapId = 1;
    this.swordWaves = [];
    this.rollEchoes = [];
    this.overlayObjects = [];
    this.roomCleared = false;
    this.gameOverTriggered = false;
    this.roomIndex = 0;
    this.runSeed = 0;
    this.stageCleared = false;
    this.doorUsed = false;
    this.pendingTransition = null;
    this.doors = [];
    this.roomGeneration = 0;
    this.roomBannerTimer = undefined;
    this.roomDecor = [];
    this.damageNumbersShown = 0;
    this.burstsSpawned = 0;
    this.hitstopsApplied = 0;
    this.heavyShakesApplied = 0;
    this.hitstopEvent = undefined;
    this.afterimageTimer = 0;
    this.speedLineTimer = 0;
    this.wasAirborne = false;
    this.squashPhase = null;
    this.squashTimer = 0;
    this.facing = 1;
    this.walkTimer = 0;
    this.walkFrameIndex = 0;
    this.swingCooldown = 0;
    this.swingVisualTimer = 0;
    this.swingHeavy = false;
    this.swingVisualTotal = 0;
    this.jHeld = false;
    this.jHoldStartMs = 0;
    this.lightFiredThisHold = false;
    this.attackBufferUntilMs = 0;
    this.jumpBufferUntilMs = 0;
    this.lastGroundedMs = 0;
    this.dropThroughUntilMs = 0;
    this.platformRects = [];
    this.destroyShopLeaveButton();
    this.shopLastHeal = null;
    this.shopHealLabel = null;
    this.destroyBossWarning();
    this.qHintText = undefined;
    this.qHintShown = false;
    this.touchMoveX = 0;
    this.touchJDown = false;
    this.keyJDown = false;
    this.touchJumpPressed = false;
    this.touchRollPressed = false;
    this.touchDashPressed = false;
    this.rollTimer = 0;
    this.rollCooldown = 0;
    this.rollActiveThisFrame = false;
    this.rollJustEnded = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashCleanupPending = false;
    this.dashHitIds.clear();
    this.playerFlashTimer = 0;
  }

  /** 竞技场底座: 常驻地面 + 空的可变平台组 (每间房按模板重建)。 */
  private createArenaBase(): void {
    this.groundGroup = this.physics.add.staticGroup();

    this.platforms = this.physics.add.staticGroup();
  }

  private buildStreet(template: RoomTemplate): void {
    const { width, ground } = template;
    this.physics.world.setBounds(64, HUD_HEIGHT, width - 128, ARENA_HEIGHT - HUD_HEIGHT);
    this.cameras.main.setBounds(0, 0, width, ARENA_HEIGHT);
    this.roomDecor.push(this.add.tileSprite(0, 0, width, 64, 'bg_sky').setOrigin(0).setDepth(0));
    this.middleLayer = [
      this.add.tileSprite(0, 64, ARENA_WIDTH, 64, 'bg_houses'),
      this.add.tileSprite(0, 128, ARENA_WIDTH, ARENA_HEIGHT - 128, 'bg_wall_tile'),
    ];
    for (const tile of this.middleLayer) {
      this.roomDecor.push(tile.setOrigin(0).setScrollFactor(0).setDepth(1));
    }
    this.roomDecor.push(this.add.tileSprite(0, 60, width, 32, 'decor_eaves').setOrigin(0).setDepth(11));
    for (const x of [0, width - 64]) {
      this.roomDecor.push(this.add.tileSprite(x, 0, 64, ARENA_HEIGHT, 'alley_wall_tile')
        .setOrigin(0).setDepth(2));
    }
    for (const [left, right, top] of ground) {
      const h = ARENA_HEIGHT - top;
      const w = right - left;
      const slab = this.add.rectangle(left + w / 2, top + h / 2, w, h, 0).setVisible(false);
      this.groundGroup.add(slab);
      const body = slab.body as Phaser.Physics.Arcade.StaticBody;
      body.checkCollision.down = false;
      this.roomDecor.push(this.add.tileSprite(left, top, w, h, 'tile_ground').setOrigin(0).setDepth(5));
    }
  }

  private setCameraScroll(x: number): void {
    this.cameras.main.setScroll(x, 0);
    for (const tile of this.middleLayer) tile.tilePositionX = Math.round(x * 0.5);
  }

  private stepGround(body: Phaser.Physics.Arcade.Body): void {
    if (!body.blocked.down || !body.velocity.x || body.velocity.y < 0) return;
    const edge = body.velocity.x > 0 ? body.right + 1 : body.left - 1;
    const step = this.currentTemplate.ground.find(([left, right, top]) =>
      edge >= left && edge <= right && Math.abs(body.bottom - top - 16) < 1);
    if (step) {
      body.position.y -= 16;
      body.updateCenter();
    }
  }

  private addPlatform(x: number, y: number, w: number, h: number, solid = false): void {
    // 物理体: 与原平台同 x/y/w/h 的不可见静态体 (单向平台标志照旧)。
    const bodyRect = this.add.rectangle(x, y, w, h, 0x000000, 0).setVisible(false);
    this.platforms.add(bodyRect);
    // play-fix r1: 记一份矩形, 下+跳只在脚下确为平台时穿 (地面不穿)。
    if (!solid) this.platformRects.push({ x, y, w, h });
    const body = bodyRect.body as Phaser.Physics.Arcade.StaticBody;
    if (!solid) {
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;
    }
    // 实台延用街底纹理，端盖铺在顶面。
    if (solid && h > 16) {
      this.roomDecor.push(this.add.tileSprite(x - w / 2, y - h / 2, w, h, 'tile_ground')
        .setOrigin(0).setDepth(4));
    }
    const leftX = x - w / 2;
    const topY = y - h / 2;
    for (const seg of computePlatformTileLayout(w)) {
      const tile = seg.key === 'tile_platform_mid'
        ? this.add.tileSprite(leftX + seg.offsetX, topY, seg.width, Math.min(h, 16), seg.key)
        : this.add.image(leftX + seg.offsetX, topY, seg.key);
      if (tile instanceof Phaser.GameObjects.Image && seg.width < tile.width) {
        const cropX = seg.key === 'tile_platform_right' ? tile.width - seg.width : 0;
        tile.setCrop(cropX, 0, seg.width, tile.height);
        tile.x -= cropX;
      }
      this.roomDecor.push(tile.setOrigin(0, 0).setDepth(4));
    }
  }

  private createPlayer(): void {
    this.player = this.physics.add.sprite(180, SIDE_GROUND_Y - 32, 'player_idle').setDepth(8);
    this.player.setCollideWorldBounds(true);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body
      .setSize(SIDE_PLAYER_BODY_WIDTH, SIDE_PLAYER_BODY_HEIGHT)
      .setOffset(SIDE_PLAYER_BODY_OFFSET_X, SIDE_PLAYER_BODY_OFFSET_Y);

    this.physics.add.collider(this.player, this.groundGroup);
    // play-fix r1: 存下玩家-平台碰撞体, 下+跳穿平台时短暂禁用。
    this.playerPlatformCollider = this.physics.add.collider(this.player, this.platforms);

    this.chargeBg = this.add.rectangle(0, 0, 44, 6, 0x17120c).setDepth(15).setVisible(false);
    this.chargeFill = this.add
      .rectangle(0, 0, 40, 4, 0xc9973f)
      .setOrigin(0, 0.5)
      .setDepth(16)
      .setVisible(false);
    this.chargeLabel = addPixelText(this, 0, 0, '蓄力', {
      size: 12,
      color: PALETTE.candleLight,
      origin: 0.5,
    })
      .setDepth(16)
      .setVisible(false);

    this.screenFlash = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, ARENA_WIDTH, ARENA_HEIGHT)
      .setFillStyle(0, 0)
      .setStrokeStyle(6, 0xb03a2e)
      .setDepth(30)
      .setScrollFactor(0)
      .setVisible(false);
  }

  private createHud(): void {
    this.add.rectangle(ARENA_WIDTH / 2, HUD_HEIGHT / 2, ARENA_WIDTH, HUD_HEIGHT, 0x10182b).setDepth(20);
    this.add.rectangle(ARENA_WIDTH / 2, HUD_HEIGHT, ARENA_WIDTH, 2, 0xc9973f).setDepth(20);

    for (const x of [174, 272, 424, 622, 804]) {
      this.add.rectangle(x, 22, 2, 24, 0x2e4a73).setDepth(21);
    }
    // 图形化血条 + 数值
    this.add.rectangle(14, 14, 96, 12, 0xc9973f).setOrigin(0, 0.5).setDepth(21);
    this.add.rectangle(16, 14, 92, 8, 0x17120c).setOrigin(0, 0.5).setDepth(21);
    this.hpBarFill = this.add.rectangle(16, 14, 92, 8, 0xb03a2e).setOrigin(0, 0.5).setDepth(22);
    this.hpText = addPixelText(this, 116, 14, '', { size: 12, color: PALETTE.paperWhite, origin: [0, 0.5] }).setDepth(21);
    // 强化构筑栏 (可点击或按 Tab 打开构筑面板)
    this.add.rectangle(14, 32, 150, 14, 0x2e4a73).setOrigin(0, 0.5).setDepth(21);
    this.boonHudBar = this.add.rectangle(16, 32, 146, 10, 0x1b2a4a)
      .setOrigin(0, 0.5).setDepth(21).setInteractive({ useHandCursor: true });
    this.boonHudBar.on('pointerdown', () => {
      if (this.activeOverlay === null && !this.physics.world.isPaused && !this.gameOverTriggered && !this.stageCleared) {
        this.openBuildPanel();
      } else if (this.activeOverlay === 'build') {
        this.closeOverlay();
      }
    });
    this.boonHudItems = [];

    this.enemiesText = addPixelText(this, 184, 22, '', { size: 24, color: PALETTE.oldPaper, origin: [0, 0.5] }).setDepth(21);
    this.routeDots = this.add.graphics().setDepth(21);
    this.roomText = addPixelText(this, 290, 14, '', { size: 24, color: PALETTE.candleLight, origin: [0, 0.5] }).setDepth(21);
    this.coinsText = addPixelText(this, 434, 14, '', { size: 12, color: PALETTE.lanternYellow, origin: [0, 0.5] }).setDepth(21);
    this.pickupsHudText = addPixelText(this, 434, 30, '', { size: 12, color: PALETTE.oldPaper, origin: [0, 0.5] }).setDepth(21);
    this.rollHudText = addPixelText(this, 632, 14, '', { size: 12, color: PALETTE.silverBlue, origin: [0, 0.5] }).setDepth(21);
    this.dashHudText = addPixelText(this, 632, 30, '', { size: 12, color: PALETTE.oldPaper, origin: [0, 0.5] }).setDepth(21);
    this.formBadgeBg = this.add.rectangle(812, 14, 108, 16, 0xc9973f).setOrigin(0, 0.5).setDepth(21);
    this.add.rectangle(814, 14, 104, 12, 0x2e2118).setOrigin(0, 0.5).setDepth(21);
    this.formHudText = addPixelText(this, 818, 14, '', { size: 12, color: PALETTE.paperWhite, origin: [0, 0.5] }).setDepth(22);
    this.curseHudText = addPixelText(this, 814, 32, '', { size: 12, color: PALETTE.vermilion, origin: [0, 0.5] })
      .setDepth(21)
      .setVisible(false);

    this.bossBarBg = this.add
      .rectangle(ARENA_WIDTH / 2, HUD_HEIGHT + 18, 468, 24, 0x10182b)
      .setStrokeStyle(2, 0xc9973f)
      .setDepth(21)
      .setVisible(false);
    this.bossBarFill = this.add
      .rectangle(ARENA_WIDTH / 2 - 88, HUD_HEIGHT + 18, 312, 8, 0xb03a2e)
      .setOrigin(0, 0.5)
      .setDepth(22)
      .setVisible(false);
    this.bossBarLabel = addPixelText(this, ARENA_WIDTH / 2 - 218, HUD_HEIGHT + 18, '大心魔', {
      size: 12,
      color: PALETTE.paperWhite,
      origin: [0, 0.5],
    })
      .setDepth(22)
      .setVisible(false);
  }

  /** 房间横幅 (enterRoom 时显示约 1.2s): 「夜巷 2/5 · 战斗 · 铜钱」。 */
  private createRoomBanner(): void {
    this.roomBannerText = addPixelText(this, ARENA_WIDTH / 2, 120, '', {
      size: 24,
      color: PALETTE.paperWhite,
      origin: 0.5,
    })
      .setScrollFactor(0)
      .setDepth(26)
      .setVisible(false);
    // 双门确认提示：平时隐藏，updateBranchDoorPrompt 在玩家站进某扇门区时
    // 移到该门上方显示。字全部在字库内（按/E/进/入）。
    this.doorHintText = addPixelText(this, ARENA_WIDTH / 2, 372, '按 E 进入', {
      size: 12,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    })
      .setDepth(11)
      .setVisible(false);
    this.shopHintText = addPixelText(this, 864, 392, '按 F 开店', {
      size: 12,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    })
      .setDepth(11)
      .setVisible(false);
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    // 诊断: 场景级 pointerdown 计数 (门点击失效排查用)。
    this.input.on('pointerdown', () => {
      this.debugPointerDownCount++;
    });
    // 门点击统一入口: 按实时门区判定, 不依赖 bg 的 setInteractive 注册时序
    // (见 showDoors)。submitDoor 自带 doorUsed 锁定, 重复点击无效果。
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      const point = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      const rect = this.game.canvas.getBoundingClientRect();
      const halfW = Math.max(32, 22 * ARENA_WIDTH / rect.width);
      const halfH = Math.max(32, 22 * ARENA_HEIGHT / rect.height);
      const door = this.doors
        .filter(({ bounds }) => Math.abs(point.x - bounds.centerX) <= halfW &&
          Math.abs(point.y - bounds.centerY) <= halfH)
        .sort((a, b) => Math.abs(point.y - a.bounds.centerY) - Math.abs(point.y - b.bounds.centerY))[0];
      if (door) this.submitDoor(door.choice);
    });
    if (!kb) {
      return;
    }

    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    // 下方向键 (play-fix r1: 下+跳穿单向平台; S 与 Down 均可)。
    this.keyS = kb.addKey(Phaser.Input.Keyboard.KeyCodes.S);
    this.keyArrowDown = kb.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN);
    this.keyLeft = kb.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT);
    this.keyRight = kb.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT);
    this.keyK = kb.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyJ = kb.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.keyShift = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT);
    this.keyL = kb.addKey(Phaser.Input.Keyboard.KeyCodes.L);
    this.keyE = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E);

    // 攻击 (J / 触屏攻击按钮共用): 按下开始蓄力 (符纸形态直接发一发),
    // 松开按蓄力时长结算轻/重击。nowMs 为事件时间戳 (键盘) 或 performance.now() (触屏)。
    const onKeyDownJ = (event: KeyboardEvent): void => {
      if (event.repeat || this.doorUsed || this.transitioning) return;
      this.keyJDown = true;
      this.pressAttack(event.timeStamp);
    };

    const onKeyUpJ = (event: KeyboardEvent): void => {
      this.keyJDown = false;
      this.releaseAttack(event.timeStamp);
    };

    const onKeyDownQ = (event: KeyboardEvent): void => {
      if (event.repeat || this.doorUsed || this.transitioning) {
        return;
      }
      if (this.activeOverlay !== null || this.physics.world.isPaused || this.gameOverTriggered || this.stageCleared) {
        return;
      }
      this.trySwitchForm();
    };

    const onKeyDownF = (event: KeyboardEvent): void => {
      if (event.repeat || this.doorUsed || this.transitioning) {
        return;
      }
      if (this.gameOverTriggered || this.stageCleared) {
        return;
      }
      if (this.activeOverlay === 'shop') {
        this.closeOverlay();
        return;
      }
      if (this.activeOverlay === null && !this.physics.world.isPaused && this.isNearShopCounter()) {
        this.openShopMenu();
      }
    };

    const onDigitChoice = (idx: 0 | 1 | 2): void => {
      if (this.activeOverlay === 'curse') {
        this.selectCurse(CURSE_ORDER[idx]);
      } else if (this.activeOverlay === 'shop') {
        this.buyShopItem(SHOP_ITEMS[idx].id);
      } else if (this.activeOverlay === 'boon') {
        const boonId = this.boonChoicesPending[idx];
        if (boonId) this.selectBoon(boonId);
      }
    };
    const onKey1 = (): void => onDigitChoice(0);
    const onKey2 = (): void => onDigitChoice(1);
    const onKey3 = (): void => onDigitChoice(2);

    const onEscape = (): void => {
      if (this.gameOverTriggered || this.stageCleared) return;
      if (this.activeOverlay === 'shop' || this.activeOverlay === 'build') {
        this.closeOverlay();
        return;
      }
      if (this.activeOverlay === 'pause') {
        if (this.pauseControlsOpen) {
          this.pauseControlsOpen = false;
          this.buildPauseMenu();
        } else {
          this.closeOverlay();
        }
        return;
      }
      if (this.activeOverlay === null && !this.doorUsed && !this.transitioning) {
        this.openPauseMenu();
      }
    };

    const onKeyDownP = (event: KeyboardEvent): void => {
      if (event.repeat) return;
      onEscape();
    };

    const onKeyDownTab = (event: KeyboardEvent): void => {
      event.preventDefault();
      if (event.repeat || this.gameOverTriggered || this.stageCleared) return;
      if (this.activeOverlay === 'build') {
        this.closeOverlay();
      } else if (this.activeOverlay === null && !this.physics.world.isPaused) {
        this.openBuildPanel();
      }
    };

    kb.on('keydown-J', onKeyDownJ);
    kb.on('keyup-J', onKeyUpJ);
    kb.on('keydown-Q', onKeyDownQ);
    kb.on('keydown-F', onKeyDownF);
    kb.on('keydown-ONE', onKey1);
    kb.on('keydown-TWO', onKey2);
    kb.on('keydown-THREE', onKey3);
    kb.on('keydown-ESC', onEscape);
    kb.on('keydown-P', onKeyDownP);
    kb.on('keydown-TAB', onKeyDownTab);

    const cleanup = (): void => {
      this.events.off(Phaser.Scenes.Events.DESTROY, cleanup);
      // 修整 B4: 场景退出 (SHUTDOWN/DESTROY) 时销毁商店「离开」按钮,
      // 开店时死亡进结算屏也不残留 DOM 按钮。
      this.destroyShopLeaveButton();
      this.events.off(Phaser.Scenes.Events.PRE_RENDER, this.applyRenderOffsets, this);
      this.events.off(Phaser.Scenes.Events.RENDER, this.restoreRenderOffsets, this);
      this.events.off(Phaser.Scenes.Events.POST_UPDATE, this.processPendingTransition, this);
      kb.off('keydown-J', onKeyDownJ);
      kb.off('keyup-J', onKeyUpJ);
      kb.off('keydown-Q', onKeyDownQ);
      kb.off('keydown-F', onKeyDownF);
      kb.off('keydown-ONE', onKey1);
      kb.off('keydown-TWO', onKey2);
      kb.off('keydown-THREE', onKey3);
      kb.off('keydown-ESC', onEscape);
      kb.off('keydown-P', onKeyDownP);
      kb.off('keydown-TAB', onKeyDownTab);
    };
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanup);
    this.events.once(Phaser.Scenes.Events.DESTROY, cleanup);

    // Render-only enemy knockback offsets are shifted onto sprites just
    // before the scene is drawn (PRE_RENDER) and restored right after
    // (RENDER), so the shift exists only for the render itself: no gameplay
    // read and no Body.preUpdate ever sees a shifted sprite, and the
    // physics body never moves with a hit. Pairing the hooks around the
    // render also keeps the final dash POST_UPDATE check unshifted.
    this.events.on(Phaser.Scenes.Events.PRE_RENDER, this.applyRenderOffsets, this);
    this.events.on(Phaser.Scenes.Events.RENDER, this.restoreRenderOffsets, this);

    // 换房唯一执行点: 物理回调只提交 pendingTransition, 销毁/重建全部推迟到这里
    // (POST_UPDATE 在物理步之后、渲染之前, 与 PRE_RENDER/RENDER 钩子不冲突:
    //  换房时敌人已从数组移除, PRE_RENDER 不会再碰它们的击退偏移)。
    this.events.on(Phaser.Scenes.Events.POST_UPDATE, this.processPendingTransition, this);
  }

  /** 攻击按下: 键盘 J 与触屏攻击按钮共用。
   * play-fix r1: 剑形态按下即出轻击 (50ms 内有效判定); 同一键按住 450ms
   * 转入蓄力、松手出重击; 按下时若在冷却/翻滚/疾攻中, 轻击挂缓冲 110ms,
   * 动作结束时 update 消费。
   * 修整 B1: 缓冲有效期按下时一次记死, 不再逐帧续期 (动作期间冻结不走表);
   * 短按 (松手时轻击未出) 保留待发, 动作结束后出轻击; 仍按住到动作结束时
   * 不自动补刀 (蓄力在进行中, 松手时按蓄力时长结算); 系统取消清缓冲。
   * 冷却按整段结算: 轻击出完即进冷却, 蓄力段不另起冷却 (重击在松手时再起一次)。 */
  private pressAttack(nowMs: number): void {
    if (
      this.doorUsed || this.transitioning ||
      this.activeOverlay !== null ||
      this.physics.world.isPaused ||
      this.gameOverTriggered ||
      this.stageCleared
    ) {
      return;
    }
    if (this.form === 'talisman') {
      if (this.talismanCooldown <= 0) {
        this.performTalismanAttack();
      }
      return;
    }
    if (this.jHeld) {
      return;
    }
    this.jHeld = true;
    // Charge is judged on the DOM event timestamps, not the scene clock:
    // this.time.now only advances once per frame, so a hold just past the
    // threshold could otherwise be under-read by up to a frame (more under
    // hitching). event.timeStamp shares performance.now()'s time origin.
    this.jHoldStartMs = nowMs;
    this.lightFiredThisHold = false;
    if (this.rollTimer > 0 || this.dashTimer > 0 || this.swingCooldown > 0) {
      this.attackBufferUntilMs = nowMs + SIDE_INPUT_BUFFER_MS;
      return;
    }
    this.performSwordStrike(false);
    this.lightFiredThisHold = true;
  }

  /** 攻击松开: 键盘 J 与触屏攻击按钮共用, 按蓄力时长结算轻/重击。 */
  private releaseAttack(nowMs: number): void {
    if (this.form === 'talisman') {
      this.jHeld = false;
      return;
    }
    if (!this.jHeld || this.gameOverTriggered || this.doorUsed || this.transitioning) {
      this.jHeld = false;
      return;
    }
    // 两路输入共用 jHeld: 任意一路松开时, 另一路仍按住则蓄力继续,
    // 只有两路都松开才结算 (Codex r1 B1: 原先触屏轻点会提前结束键盘 J 的蓄力, 反之亦然)。
    if (this.keyJDown || this.touchJDown) {
      return;
    }
    // 松手取消未触发的缓冲轻击: 键已松开, 不应在动作结束后再补一刀。
    // 修整 B1: 短按保留待发——轻击未出、缓冲待执行时不清, 动作结束时
    // update 消费; 轻击已出时缓冲恒为 0, 清除只是 no-op。
    if (this.lightFiredThisHold) {
      this.attackBufferUntilMs = 0;
    }
    this.releaseSwordAttack(nowMs - this.jHoldStartMs);
  }

  /** 触屏覆盖层: 只在 coarse pointer 设备上创建; 场景 shutdown 时销毁。 */
  private createTouchOverlay(): void {
    const container = document.getElementById('game-container');
    if (!container) {
      return;
    }
    this.touchOverlay = createTouchOverlay(container, {
      onMove: (x) => {
        this.touchMoveX = x;
      },
      onJump: () => {
        this.touchJumpPressed = true;
      },
      onAttackDown: () => {
        this.touchJDown = true;
        this.pressAttack(performance.now());
      },
      onAttackUp: () => {
        this.touchJDown = false;
        this.releaseAttack(performance.now());
      },
      onAttackCancel: () => {
        this.touchJDown = false;
        // 修整 B1: 系统取消清缓冲, 不补刀; 键盘 J 仍按住时蓄力继续 (jHeld 不动)。
        this.attackBufferUntilMs = 0;
        if (!this.keyJDown) {
          this.jHeld = false;
          this.hideChargeBar();
        }
      },
      onRoll: () => {
        this.touchRollPressed = true;
      },
      onDash: () => {
        this.touchDashPressed = true;
      },
      onSwitchForm: () => {
        if (
          !this.doorUsed && !this.transitioning &&
          this.activeOverlay === null &&
          !this.physics.world.isPaused &&
          !this.gameOverTriggered &&
          !this.stageCleared
        ) {
          this.trySwitchForm();
        }
      },
      onUseDoor: (choice) => this.submitDoor(choice),
      onOpenShop: () => {
        if (
          !this.doorUsed && !this.transitioning &&
          this.activeOverlay === null &&
          !this.physics.world.isPaused &&
          !this.gameOverTriggered &&
          !this.stageCleared &&
          this.isNearShopCounter()
        ) {
          this.openShopMenu();
        }
      },
    });
    this.touchOverlayEnabled = this.touchOverlay !== null;
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.touchOverlay?.destroy();
      this.touchOverlay = null;
      this.touchOverlayEnabled = false;
    });
  }

  /** 覆盖层显隐: 菜单打开/通关/死亡时隐藏 (否则吃掉菜单卡片与门的 canvas 点击)。
   * 桌面无覆盖层时标志恒为 false。 */
  private setTouchOverlayEnabled(enabled: boolean): void {
    this.touchOverlayEnabled = enabled && this.touchOverlay !== null;
    if (!enabled) {
      // 菜单打开/通关/死亡时丢弃未消费的触屏动作边沿, 否则菜单关闭后旧动作仍会触发
      // (Codex r1 S1: 同帧先点「疾」再点「开店」, 旧疾攻会在菜单关闭后打出)。
      this.touchJumpPressed = false;
      this.touchRollPressed = false;
      this.touchDashPressed = false;
    }
    this.touchOverlay?.setEnabled(enabled);
  }

  /**
   * 按脚底锚点生成敌人: sprite.x = footX, sprite.y = surfaceY - 22
   * (经 setEnemyVisualScale 补偿后, 无论缩放多少, 物理盒恒为 28x46、盒底 = sprite.y + 22 = surfaceY)。
   */
  private spawnEnemyFromFoot(
    footX: number,
    surfaceY: number,
    kind: EnemyKind = 'paper',
    frozen = false,
  ): void {
    const baseCfg = sideEnemyStatsForKind(kind);
    const enemyId = this.nextEnemyId++;
    const affix = frozen
      ? null
      : pickEnemyAffix(kind, this.roomIndex, () => {
          const h = Math.imul((this.runSeed ^ (enemyId * 2654435761)) >>> 0, 1597334677) >>> 0;
          return (h % 10000) / 10000;
        });
    const cfg = applyAffixToConfig(baseCfg, affix);
    const sprite = this.physics.add
      .sprite(footX, surfaceY - 22, enemyTextureKey(kind))
      .setDepth(7);
    sprite.setCollideWorldBounds(true);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    this.setEnemyVisualScale(sprite, cfg.visualScale);
    if (frozen) {
      body.setImmovable(true);
      // 冻结怪是定点测试靶: 不参与重力, 否则 immovable 身体无法被地面碰撞
      // 推回、会穿地掉到世界下边界。
      body.setAllowGravity(false);
    }
    // setOffset 只改偏移量、不立即同步身体位置: 这里显式同步, 让 body.bottom
    // 在生成当刻就对齐 surfaceY, 不依赖下一物理步的纠正。
    body.updateFromGameObject();
    const colliders = [
      this.physics.add.collider(sprite, this.groundGroup),
      this.physics.add.collider(sprite, this.platforms),
    ];

    let affixTag: Phaser.GameObjects.BitmapText | undefined;
    if (affix) {
      const def = AFFIX_DEFS[affix];
      affixTag = addPixelText(this, footX, surfaceY - 56, def.badge, {
        size: 12,
        color: def.color,
        origin: 0.5,
      }).setDepth(14);
    }

    this.enemies.push({
      id: enemyId,
      kind,
      sprite,
      maxHp: cfg.maxHp,
      hp: cfg.maxHp,
      speed: cfg.speed,
      contactDamage: cfg.contactDamage,
      attackCooldown: cfg.attackCooldown,
      coinDrops: roomEnemyBaseCoins(cfg.coinDrops, this.currentTemplate.type),
      baseScale: cfg.visualScale,
      visualWidth: cfg.visualWidth,
      stunScale: cfg.stunScale,
      contactCooldown: 0,
      stunTimer: 0,
      flashTimer: 0,
      attackFlashTimer: 0,
      aiTimer: kind === 'shooter' ? SHOOTER_FIRE_COOLDOWN * 0.6 : kind === 'boss' ? 2.0 : 1.2,
      lungeTimer: 0,
      windupTimer: 0,
      recoverTimer: 0,
      lungeHitDone: false,
      eliteLunges: 0,
      bossAttackMode: 'lunge',
      boltTimer: 0,
      lungeDir: -1,
      phase: 1,
      frozen,
      knockX: 0,
      knockY: 0,
      appliedKnockX: 0,
      appliedKnockY: 0,
      colliders,
      affix,
      affixTag,
      shadow: kind === 'elite'
        ? this.add.graphics()
            .setPosition(footX, surfaceY)
            .setDepth(6)
            .fillStyle(0x17120c, 1)
            .fillRect(-28, -2, 56, 4)
            .fillRect(-20, -4, 40, 2)
            .fillRect(-20, 2, 40, 2)
        : undefined,
    });
  }

  /** 销毁一只敌人: 先显式销毁它的 collider, 再销毁 sprite, 不留残留碰撞体。 */
  private destroyEnemyUnit(enemy: EnemyUnit): void {
    // play-fix r1: Boss 死在蓄势里时, 地面预警不能留在场上。
    if (enemy.kind === 'boss' || enemy.kind === 'elite') {
      this.destroyBossWarning();
    }
    for (const collider of enemy.colliders) {
      collider.destroy();
    }
    enemy.colliders = [];
    enemy.affixTag?.destroy();
    enemy.shadow?.destroy();
    enemy.sprite.destroy();
  }

  // ---------------------------------------------------------------------------
  // S2 房间链 (§4 场景接入)
  // ---------------------------------------------------------------------------

  /** 进第 i 间房: 清理旧房 → 按槽位模板重建。 */
  private enterRoom(index: number): void {
    this.clearRoomState();
    this.roomIndex = index;
    this.enterRoomWithTemplate(resolveTemplate(this.chain.slots[index]));
  }

  /** 按模板重建一间房 (几何、敌人、横幅); 调用方先做 clearRoomState。 */
  private enterRoomWithTemplate(template: RoomTemplate): void {
    this.currentTemplate = template;
    this.roomCleared = false;
    this.doorUsed = false;
    this.pendingTransition = null;
    // 结算状态也在这里清: 调试直进模板 (enterTemplate) 同样走这里,
    // 精英房打通后直进有敌人的模板, 若不清 stageCleared/结算横幅,
    // R/Esc 仍解锁且横幅还挂着, 与 roomCleared/stageCleared 分离冲突。
    // 正常换房流程里进房时 stageCleared 恒为 false, 这里是 no-op。
    this.stageCleared = false;
    if (!this.gameOverTriggered) {
      this.setTouchOverlayEnabled(true);
    }
    this.closeResult();
    this.roomGeneration += 1;

    this.buildStreet(template);
    for (const p of template.platforms) {
      this.addPlatform(p.x, p.y, p.w, p.h, p.solid);
    }

    if (template.type === 'shop') {
      this.buildShopCounter();
    }

    if (template.type === 'chest') {
      // 宝箱本体 (64×48, 中心 (480,476) 落地): 铜钱锚点不动, 铜钱 depth 7 仍在箱前。
      const chest = this.add.image(720, 348, 'tile_chest').setDepth(4);
      this.roomDecor.push(chest);
    }

    this.roomDecor.push(...drawAlleyRoom(this, template, this.roomIndex));
    this.spawnTraps(template);

    this.resetPlayerForRoom();
    this.showDoors();
    for (const spawn of template.spawns) {
      this.spawnEnemyFromFoot(spawn.footX, spawn.surfaceY, spawn.kind);
      const enemy = this.enemies.at(-1)!;
      const support = template.platforms.find((p) => p.y - p.h / 2 === spawn.surfaceY &&
        Math.abs(p.x - spawn.footX) < p.w / 2);
      const ground = template.ground.find(([left, right]) => left <= spawn.footX && right > spawn.footX)!;
      const arena = spawn.kind === 'elite' ? [960, 1600] : spawn.kind === 'boss' ? [1096, 1600] : null;
      this.encounters.set(enemy, {
        trigger: arena ? 960 : spawn.footX,
        range: arena ? 0 : spawn.kind === 'shooter' ? 220 : 144,
        left: arena?.[0] ?? Math.max(spawn.footX - 160, (support ? support.x - support.w / 2 : ground[0]) + 14),
        right: arena?.[1] ?? Math.min(spawn.footX + 160, template.width - 256,
          (support ? support.x + support.w / 2 : ground[1]) - 14),
        active: false,
      });
    }

    // 模板带的铜钱 (宝箱房) 按现有掉落生命周期生成: 走近即拾取, 换房时未拾取的销毁。
    if (template.coins) {
      for (const c of template.coins) {
        this.spawnCoinDrop(c.x, c.y, 'coin', this.chestCoinValue(c.n));
      }
    }

    const lesson = { entrance: '轻击试探 · 蓄力或切形收尾', combat: '符纸打远 · 翻滚穿弹',
      elite: '跳开冲撞 · 落地反击' };
    const tip = template.type === 'entrance' || template.type === 'elite' ? lesson[template.type]
      : this.roomIndex === 1 ? lesson.combat : '';
    this.routeDots.clear().fillStyle(0x2e4a73).fillRect(294, 30, 100, 2);
    for (let i = 0; i < 6; i += 1) {
      const x = 290 + i * 20;
      this.routeDots.lineStyle(2, i === this.roomIndex ? 0xe8b34b : 0x8fa8c8)
        .strokeRect(x, 27, 8, 8);
      if (i <= this.roomIndex) this.routeDots.fillStyle(i === 2 && this.chain.slots[2].chosen === 0 ? 0x8fa8c8 : 0xe8b34b).fillRect(x + 2, 29, 4, 4);
    }
    this.showRoomBanner(`${this.locationName()} ${this.roomIndex + 1}/6${tip ? ' · ' + tip : ''}`, tip ? 4000 : 1200);

    // play-fix r1: 首房一次近身 Q 提示 (只出现一次, 切形态后消失; 不改房间几何)。
    if (template.id === 'entrance-1' && !this.qHintShown) {
      this.qHintShown = true;
      this.qHintText = addPixelText(this, this.player.x, this.player.y - 64, '按 Q 切换形态', {
        size: 12,
        color: PALETTE.lanternYellow,
        origin: 0.5,
      }).setDepth(18);
    }

    // 初始化后统一检查: 零敌人房 (商店、空宝箱) 进房即清房。
    if (this.enemies.length === 0) {
      this.markRoomCleared();
    }
    this.updateHud();
  }

  /**
   * 清理上一间房的全部房间资源 (§4 资源所有权):
   * 可变平台成员、敌人 (含每只的 collider)、掉落、伤害数字、门 (overlap + 点击监听)、
   * 房间横幅计时器、商店柜台。
   * 地面、静态组本身、玩家与平台组的 collider 常驻不重建。
   * 同时取消跨房瞬时状态 (§4 取消表); 保留 HP/铜钱/击杀数/runSeed/调试计数器。
   */
  private clearRoomState(): void {
    for (const enemy of this.enemies) {
      this.destroyEnemyUnit(enemy);
    }
    this.enemies = [];
    this.encounters.clear();

    this.clearEnemyBolts();
    this.contactSignals = [];

    for (const drop of this.coinDrops) {
      drop.sprite.destroy();
    }
    this.coinDrops = [];

    for (const proj of this.talismanProjectiles) {
      proj.sprite.destroy();
    }
    this.talismanProjectiles = [];
    for (const wave of this.swordWaves) {
      wave.sprite.destroy();
    }
    this.swordWaves = [];
    for (const echo of this.rollEchoes) {
      echo.sprite.destroy();
    }
    this.rollEchoes = [];
    for (const trap of this.traps) {
      trap.sprite.destroy();
      trap.warnRect?.destroy();
    }
    this.traps = [];
    this.boonChosenThisRoom = false;
    this.isAirPlunging = false;
    this.airJumpsUsed = 0;
    resetCombo(this.comboState);
    this.closeOverlay();
    this.shopHintText.setVisible(false);

    for (const entry of [...this.damageNumbers]) {
      this.removeDamageNumber(entry);
    }

    // 玩家受击飘字不走 damageNumbers: 换房时同样销毁, 不留在旧坐标上。
    for (const label of [...this.floatingNumbers]) {
      this.tweens.killTweensOf(label);
      if (label.active) {
        label.destroy();
      }
    }
    this.floatingNumbers = [];

    this.hideDoors();

    // 可变平台成员全部销毁 (静态体随 GameObject 销毁进 pendingDestroy, 下一步清理)。
    this.platforms.clear(false, true);
    this.groundGroup.clear(false, true);

    for (const decor of this.roomDecor) {
      // Boss 房青烟带循环 tween: 先停 tween 再销毁, 不留挂起的补间指向死对象。
      this.tweens.killTweensOf(decor);
      decor.destroy();
    }
    this.roomDecor = [];

    if (this.roomBannerTimer) {
      this.roomBannerTimer.remove(false);
      this.roomBannerTimer = undefined;
    }
    this.roomBannerText.setVisible(false);

    // 取消跨房瞬时状态。
    if (this.hitstopEvent) {
      this.hitstopEvent.remove(false);
      this.hitstopEvent = undefined;
      this.physics.world.resume();
    }
    this.cameras.main.shakeEffect.reset();
    this.touchJumpPressed = this.touchRollPressed = this.touchDashPressed = false;
    this.keyJDown = this.touchJDown = false;
    this.jHeld = false;
    this.jHoldStartMs = 0;
    this.hideChargeBar();
    this.lightFiredThisHold = false;
    this.attackBufferUntilMs = 0;
    this.jumpBufferUntilMs = 0;
    this.lastGroundedMs = 0;
    this.dropThroughUntilMs = 0;
    this.platformRects = [];
    this.destroyBossWarning();
    this.destroyQHint();
    if (this.playerPlatformCollider) {
      this.playerPlatformCollider.active = true;
    }
    this.swingVisualTimer = 0;
    this.switchVisualTimer = 0;
    this.talismanVisualTimer = 0;
    this.rollTimer = 0;
    this.rollCooldown = 0;
    this.rollActiveThisFrame = false;
    this.rollJustEnded = false;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.dashCleanupPending = false;
    this.dashHitIds.clear();
    this.squashPhase = null;
    this.squashTimer = 0;
    this.setPlayerVisualScale(1, 1);
    this.playerFlashTimer = 0;
    this.screenFlashTween?.stop();
    this.screenFlashTween = null;
    this.screenFlash.setVisible(false);
    this.wasAirborne = false;
    this.afterimageTimer = 0;
    this.speedLineTimer = 0;
  }

  /** 玩家回到入口点 (x=100, 地面): 身体盒底正好落在地面顶面。 */
  private resetPlayerForRoom(): void {
    this.player.setAngle(0);
    this.player.setAlpha(1);
    this.player.setFlipX(false);
    this.player.setTexture('player_idle');
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    // 换房可能发生在冲刺中: 冲刺起手关了重力, 冲刺结束的清理
    // (dashCleanupPending) 在 clearRoomState 里被取消, 而 body.reset() 不恢复
    // allowGravity; 这里显式恢复, 否则新房里玩家跳起后不再下落。
    body.setAllowGravity(true);
    body.setBoundsRectangle();
    const [x, y] = this.currentTemplate.entry;
    body.reset(x, y - 22);
    this.previousEncounterX = this.furthestX = x;
    this.setCameraScroll(this.scrollCamera.reset(x, this.currentTemplate.width));
    this.facing = 1;
    this.walkTimer = 0;
    this.walkFrameIndex = 0;
  }

  /** play-fix r1: 销毁首房 Q 提示 (切形态或换房时调用; qHintShown 不复位, 每局只出现一次)。 */
  private destroyQHint(): void {
    if (this.qHintText) {
      this.qHintText.destroy();
      this.qHintText = undefined;
    }
  }

  /** play-fix r1: 玩家是否正站在某块单向平台上 (脚底与平台顶面贴合且水平重叠)。 */
  private isStandingOnPlatform(): boolean {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    for (const p of this.platformRects) {
      const top = p.y - p.h / 2;
      if (
        Math.abs(body.bottom - top) <= 6 &&
        body.right > p.x - p.w / 2 &&
        body.left < p.x + p.w / 2
      ) {
        return true;
      }
    }
    return false;
  }

  /** play-fix r1: Boss 冲撞地面预警——沿冲撞方向画地面警示线 + 箭头 (蓄势期可见)。 */
  private showBossWarning(enemy: EnemyUnit): void {
    this.destroyBossWarning();
    const dir = enemy.lungeDir;
    const y = SIDE_GROUND_Y - 6;
    let len = enemy.kind === 'elite' ? Math.round(enemy.speed * 1.8 * SIDE_ELITE_LUNGE_MS / 1000) : 260;
    const encounter = this.encounters.get(enemy);
    if (encounter) len = Math.min(len, Math.max(0, dir > 0 ?
      encounter.right - enemy.sprite.x : enemy.sprite.x - encounter.left));
    const x0 = enemy.sprite.x + (enemy.kind === 'elite' ? 0 : dir * 30);
    const line = this.add
      .rectangle(x0 + (dir * len) / 2, y, len, 8, 0xb03a2e)
      .setDepth(5);
    const arrow = this.add
      .triangle(x0 + dir * len, y, 0, -12, 0, 12, dir * 22, 0, 0xb03a2e)
      .setDepth(5);
    let blinkState = false;
    this.bossWarningTween?.stop();
    this.bossWarningTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 120,
      repeat: -1,
      onRepeat: () => {
        blinkState = !blinkState;
        const col = blinkState ? 0x5a3a22 : 0xb03a2e;
        line.setFillStyle(col);
        arrow.setFillStyle(col);
      },
    });
    this.bossWarningObjs.push(line, arrow);
  }

  private destroyBossWarning(): void {
    this.bossWarningTween?.stop();
    this.bossWarningTween = null;
    for (const obj of this.bossWarningObjs) {
      this.tweens.killTweensOf(obj);
      obj.destroy();
    }
    this.bossWarningObjs = [];
  }

  private showRoomBanner(text: string, duration: number): void {
    if (this.roomBannerTimer) {
      this.roomBannerTimer.remove(false);
    }
    const size = duration === 4000 && this.scale.displaySize.width < 500 ? 36 : 24;
    this.roomBannerText.setFontSize(size).setText(text).setVisible(true);
    this.roomBannerTimer = this.time.delayedCall(duration, () => {
      this.roomBannerTimer = undefined;
      this.roomBannerText.setVisible(false);
    });
  }

  /** 商店房只摆柜台, 不卖货 (购买是切片 (c))。柜台无碰撞体, 不挡移动。 */
  private buildShopCounter(): void {
    const counter = this.add.image(864, 468, 'tile_counter').setDepth(4);
    const label = addPixelText(this, 864, 412, '柜台', {
      size: 12,
      color: PALETTE.candleLight,
      origin: 0.5,
    }).setDepth(5);
    this.roomDecor.push(counter, label);
  }

  /**
   * 清房入口统一且幂等: killEnemy 的「敌人死光」与零敌人房共用。
   * 非末槽 → 出门; 末槽 (roomIndex === slots.length - 1) → 整关结算。
   * (b) 追加 Boss 格后, 精英房自动恢复为普通推进, 无需改分流逻辑。
   */
  private markRoomCleared(): void {
    if (this.roomCleared) {
      return;
    }
    this.roomCleared = true;
    playSound('levelUp');
    if (this.roomIndex === this.chain.slots.length - 1) {
      this.stageCleared = true;
      this.player.setVelocity(0, 0);
      this.setTouchOverlayEnabled(false);
      this.clearEnemyBolts();
      this.input.keyboard?.resetKeys();
      this.jHeld = this.keyJDown = this.touchJDown = false;
      this.attackBufferUntilMs = this.jumpBufferUntilMs = 0;
      this.updateCoinDrops(0);
      for (const drop of this.coinDrops) drop.sprite.destroy();
      this.coinDrops = [];
      updateBestRecord({
        won: true,
        kills: this.kills,
        roomIndex: this.roomIndex,
        elapsedSeconds: Math.round(this.runElapsedSeconds),
      });
      this.marketCleanup = showNightMarket(this.outcome(true, ''), false, (seed, title) => {
        if (title) this.scene.start('TitleScene');
        else this.scene.restart({ seed: seed ?? newRandomSeed() });
      });
    } else if (this.roomIndex === 1 && this.curse === null) {
      this.openCurseMenu();
    } else if (
      !this.boonChosenThisRoom &&
      (this.currentTemplate.type === 'entrance' ||
        this.currentTemplate.type === 'combat' ||
        this.currentTemplate.type === 'elite' ||
        this.currentTemplate.type === 'chest')
    ) {
      this.openBoonMenu();
    }
    this.updateHud();
  }

  private isNearShopCounter(): boolean {
    return (
      this.currentTemplate.type === 'shop' &&
      Math.abs(this.player.x - 864) <= SHOP_COUNTER_INTERACT_RADIUS
    );
  }

  private updateShopPrompt(): void {
    const visible =
      this.activeOverlay === null &&
      !this.stageCleared &&
      !this.gameOverTriggered &&
      this.isNearShopCounter();
    this.shopHintText.setVisible(visible);
    this.touchOverlay?.setShopAvailable(visible);
  }

  private pauseForOverlay(kind: 'curse' | 'shop' | 'boon' | 'pause' | 'build'): void {
    this.activeOverlay = kind;
    this.jHeld = false;
    this.jHoldStartMs = 0;
    this.lightFiredThisHold = false;
    this.attackBufferUntilMs = 0;
    this.touchJDown = false;
    this.hideChargeBar();
    this.physics.world.pause();
    this.setTouchOverlayEnabled(false);
  }

  private closeOverlay(): void {
    for (const obj of this.overlayObjects) {
      obj.destroy();
    }
    this.overlayObjects = [];
    // play-fix r1: 商店 DOM「离开」按钮随菜单一起销毁。
    this.destroyShopLeaveButton();
    if (this.activeOverlay !== null) {
      this.activeOverlay = null;
      if (this.scene.isActive() && !this.hitstopEvent) {
        this.physics.world.resume();
      }
      if (!this.gameOverTriggered && !this.stageCleared) {
        this.setTouchOverlayEnabled(true);
      }
    }
  }


  private openCurseMenu(): void {
    if (this.activeOverlay !== null) {
      return;
    }
    this.pauseForOverlay('curse');

    const backdrop = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, ARENA_WIDTH, ARENA_HEIGHT, 0x10182b, 0.72)
      .setDepth(27).setScrollFactor(0);
    const panel = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 740, 320, 0x1b2a4a, 0.96)
      .setStrokeStyle(3, 0xc9973f)
      .setDepth(27).setScrollFactor(0);
    const title = addPixelText(this, ARENA_WIDTH / 2, 145, '霉运抉择（三选一）', {
      size: 24,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    const hint = addPixelText(this, ARENA_WIDTH / 2, 395, '按 1/2/3 或点击选择（整局生效，选完开门）', {
      size: 12,
      color: PALETTE.silverBlue,
      origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    this.overlayObjects.push(backdrop, panel, title, hint);

    CURSE_ORDER.forEach((curseId, idx) => {
      const def = CURSE_DEFS[curseId];
      const cx = ARENA_WIDTH / 2 + (idx - 1) * 228;
      const cy = 270;
      const card = this.add
        .rectangle(cx, cy, 210, 175, 0x2e2118, 0.95)
        .setStrokeStyle(2, def.borderHex)
        .setDepth(28).setScrollFactor(0)
        .setInteractive({ useHandCursor: true });
      const keyTag = addPixelText(this, cx, cy - 66, `[${idx + 1}] ${def.name}`, {
        size: 12,
        color: def.color,
        origin: 0.5,
      }).setDepth(29).setScrollFactor(0);
      const desc = addPixelText(this, cx, cy + 8, def.desc, {
        size: 12,
        color: PALETTE.candleLight,
        origin: 0.5,
        align: 1,
      }).setDepth(29).setScrollFactor(0);
      card.on('pointerdown', () => this.selectCurse(curseId));
      this.overlayObjects.push(card, keyTag, desc);
    });
  }

  private selectCurse(curseId: CurseId): void {
    if (this.activeOverlay !== 'curse' || this.curse !== null) {
      return;
    }
    this.curse = curseId;
    if (curseId === 'blood_pact') {
      this.maxHp = Math.max(1, this.maxHp - 5);
      this.hp = Math.max(1, Math.min(this.maxHp, this.hp - 5));
    }
    this.closeOverlay();
    playSound('levelUp');
    this.updateHud();
    if (!this.boonChosenThisRoom) {
      this.openBoonMenu();
    }
  }

  private boonRollRng(): () => number {
    let s = (this.runSeed ^ ((this.roomIndex + 1) * 0x9e3779b9) ^ (this.boonOrder.length * 0x85ebca6b)) >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  private openBoonMenu(): void {
    if (this.activeOverlay !== null || this.boonChosenThisRoom) {
      return;
    }
    const hint = this.currentTemplate.rewardHint;
    const preferredPath: BoonPath | undefined =
      hint === 'sword' || hint === 'talisman' || hint === 'agility' || hint === 'survival' ? hint : undefined;
    const choices = rollBoonChoices(this.boons, this.boonRollRng(), 3, preferredPath);
    if (choices.length === 0) {
      this.boonChosenThisRoom = true;
      return;
    }
    this.boonChoicesPending = choices;
    this.pauseForOverlay('boon');

    const backdrop = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, ARENA_WIDTH, ARENA_HEIGHT, 0x10182b)
      .setDepth(27).setScrollFactor(0);
    const panel = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 780, 340, 0x1b2a4a)
      .setStrokeStyle(3, 0xe8b34b)
      .setDepth(27).setScrollFactor(0);
    const title = addPixelText(this, ARENA_WIDTH / 2, 132, '强化选择（三选一）', {
      size: 24,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    const hintText = addPixelText(this, ARENA_WIDTH / 2, 412, '按 1/2/3 或点击选择强化（可叠加升级，选完开门）', {
      size: 12,
      color: PALETTE.silverBlue,
      origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    this.overlayObjects.push(backdrop, panel, title, hintText);

    choices.forEach((boonId, idx) => {
      const def = BOON_DEFS[boonId];
      const curLv = getBoonLevel(this.boons, boonId);
      const nextLv = Math.min(MAX_BOON_LEVEL, curLv + 1);
      const pathInfo = BOON_PATH_LABELS[def.path];
      const cx = ARENA_WIDTH / 2 + (idx - 1) * 240;
      const cy = 272;
      const card = this.add
        .rectangle(cx, cy, 222, 200, 0x2e2118)
        .setStrokeStyle(2, def.borderHex)
        .setDepth(28).setScrollFactor(0)
        .setInteractive({ useHandCursor: true });
      const pathTag = addPixelText(this, cx - 96, cy - 82, `[${pathInfo.tag}] ${pathInfo.name}`, {
        size: 12, color: pathInfo.color, origin: [0, 0.5],
      }).setDepth(29).setScrollFactor(0);
      const lvTag = addPixelText(this, cx + 96, cy - 82, curLv === 0 ? '新' : `Lv${curLv}→${nextLv}`, {
        size: 12, color: PALETTE.lanternYellow, origin: [1, 0.5],
      }).setDepth(29).setScrollFactor(0);
      const nameTxt = addPixelText(this, cx, cy - 42, `[${idx + 1}] ${def.name}`, {
        size: 24, color: PALETTE.paperWhite, origin: 0.5,
      }).setDepth(29).setScrollFactor(0);
      const descTxt = addPixelText(this, cx, cy + 16, def.descByLevel[nextLv - 1], {
        size: 12, color: PALETTE.candleLight, origin: 0.5, align: 1,
      }).setDepth(29).setScrollFactor(0);
      // 检查是否能触发进化
      const previewEvos = Object.values(EVOLUTION_DEFS).filter(
        (ev) => ev.requires.includes(boonId) && ev.requires.some((req) => req !== boonId && getBoonLevel(this.boons, req) > 0),
      );
      if (previewEvos.length > 0) {
        const evoHint = addPixelText(this, cx, cy + 72, `进化：${previewEvos[0].name}`, {
          size: 12, color: PALETTE.lanternYellow, origin: 0.5,
        }).setDepth(29).setScrollFactor(0);
        this.overlayObjects.push(evoHint);
      }
      card.on('pointerdown', () => this.selectBoon(boonId));
      this.overlayObjects.push(card, pathTag, lvTag, nameTxt, descTxt);
    });
  }

  private selectBoon(boonId: BoonId): void {
    if (this.activeOverlay !== 'boon') {
      return;
    }
    const { nextLevel, newlyUnlockedEvos } = addBoon(this.boons, boonId);
    if (!this.boonOrder.includes(boonId)) {
      this.boonOrder.push(boonId);
    }
    this.boonMods = computeBoonModifiers(this.boons);
    this.boonChosenThisRoom = true;
    this.boonChoicesPending = [];

    if (boonId === 'surv_vitality') {
      const bonus = vitalityBonusForLevel(nextLevel);
      this.maxHp += bonus;
      this.hp = this.maxHp;
    }

    this.closeOverlay();
    playSound('levelUp');
    if (newlyUnlockedEvos.length > 0) {
      const evoName = EVOLUTION_DEFS[newlyUnlockedEvos[0]].name;
      this.showRoomBanner(`进化觉醒：${evoName}！`, 2400);
    }
    this.updateHud();
  }

  private openBuildPanel(): void {
    if (this.activeOverlay !== null) return;
    this.pauseForOverlay('build');

    const backdrop = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, ARENA_WIDTH, ARENA_HEIGHT, 0x10182b)
      .setDepth(27).setScrollFactor(0);
    const panel = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 820, 420, 0x1b2a4a)
      .setStrokeStyle(3, 0xc9973f)
      .setDepth(27).setScrollFactor(0);
    const title = addPixelText(this, ARENA_WIDTH / 2, 88, '本局构筑面板', {
      size: 24, color: PALETTE.lanternYellow, origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    const closeHint = addPixelText(this, ARENA_WIDTH / 2, 456, '按 Tab / Esc 或点此处关闭', {
      size: 12, color: PALETTE.silverBlue, origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    const closeBtn = this.add
      .rectangle(ARENA_WIDTH / 2, 456, 240, 26, 0x2e2118)
      .setStrokeStyle(1, 0xc9973f).setDepth(27).setScrollFactor(0)
      .setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => this.closeOverlay());
    this.overlayObjects.push(backdrop, panel, title, closeBtn, closeHint);

    if (this.boonOrder.length === 0) {
      const empty = addPixelText(this, ARENA_WIDTH / 2, 240, '暂未获得强化，清房后可三选一', {
        size: 24, color: PALETTE.candleLight, origin: 0.5,
      }).setDepth(28).setScrollFactor(0);
      this.overlayObjects.push(empty);
    } else {
      const cols = 2;
      this.boonOrder.slice(0, 8).forEach((id, idx) => {
        const def = BOON_DEFS[id];
        const lv = getBoonLevel(this.boons, id);
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = 110 + col * 380;
        const y = 136 + row * 56;
        const card = this.add.rectangle(x + 175, y, 360, 48, 0x2e2118)
          .setStrokeStyle(2, def.borderHex).setDepth(28).setScrollFactor(0);
        const nameTxt = addPixelText(this, x + 8, y - 10, `[${BOON_PATH_LABELS[def.path].tag}] ${def.name} Lv${lv}/${MAX_BOON_LEVEL}`, {
          size: 12, color: def.color, origin: [0, 0.5],
        }).setDepth(29).setScrollFactor(0);
        const descTxt = addPixelText(this, x + 8, y + 10, def.descByLevel[lv - 1], {
          size: 12, color: PALETTE.candleLight, origin: [0, 0.5],
        }).setDepth(29).setScrollFactor(0);
        this.overlayObjects.push(card, nameTxt, descTxt);
      });
    }

    const evos = getUnlockedEvolutions(this.boons);
    const evoText = evos.length > 0
      ? `已激活进化：${evos.map((e) => EVOLUTION_DEFS[e].name).join(' · ')}`
      : '进化组合：长虹+三段=剑气外放 · 分光+破障=千符齐发 · 残影+缩地=双影疾行';
    const evoLabel = addPixelText(this, ARENA_WIDTH / 2, 416, evoText, {
      size: 12, color: evos.length > 0 ? PALETTE.lanternYellow : PALETTE.silverBlue, origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    this.overlayObjects.push(evoLabel);
  }

  private openPauseMenu(): void {
    if (this.activeOverlay !== null) return;
    this.pauseControlsOpen = false;
    this.pauseForOverlay('pause');
    this.buildPauseMenu();
  }

  private buildPauseMenu(): void {
    for (const obj of this.overlayObjects) {
      obj.destroy();
    }
    this.overlayObjects = [];

    const backdrop = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, ARENA_WIDTH, ARENA_HEIGHT, 0x10182b)
      .setDepth(27).setScrollFactor(0);
    const panel = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 520, 340, 0x1b2a4a)
      .setStrokeStyle(3, 0xe8b34b)
      .setDepth(27).setScrollFactor(0);
    this.overlayObjects.push(backdrop, panel);

    if (this.pauseControlsOpen) {
      const title = addPixelText(this, ARENA_WIDTH / 2, 134, '操作说明', {
        size: 24, color: PALETTE.lanternYellow, origin: 0.5,
      }).setDepth(28).setScrollFactor(0);
      const lines = [
        'A/D 或方向键：左右移动   K/空格：跳跃（支持二段跳强化）',
        'J 连按：地面三段连招   空中按 J：空中挥砍   空中 S+J：下劈',
        '按住 J：蓄力重劈   Q：切换剑/符形态   Shift：翻滚（无敌）',
        'L：疾攻穿敌   Tab：构筑面板   Esc/P：暂停菜单',
      ];
      this.overlayObjects.push(title);
      lines.forEach((line, i) => {
        const t = addPixelText(this, ARENA_WIDTH / 2, 190 + i * 32, line, {
          size: 12, color: PALETTE.candleLight, origin: 0.5,
        }).setDepth(28).setScrollFactor(0);
        this.overlayObjects.push(t);
      });
      const backBtn = this.add.rectangle(ARENA_WIDTH / 2, 360, 180, 42, 0x2e2118)
        .setStrokeStyle(2, 0xe8b34b).setDepth(28).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const backTxt = addPixelText(this, ARENA_WIDTH / 2, 360, '返回暂停', {
        size: 24, color: PALETTE.paperWhite, origin: 0.5,
      }).setDepth(29).setScrollFactor(0);
      backBtn.on('pointerdown', () => {
        this.pauseControlsOpen = false;
        this.buildPauseMenu();
      });
      this.overlayObjects.push(backBtn, backTxt);
      return;
    }

    const title = addPixelText(this, ARENA_WIDTH / 2, 136, '游戏暂停', {
      size: 24, color: PALETTE.lanternYellow, origin: 0.5,
    }).setDepth(28).setScrollFactor(0);
    this.overlayObjects.push(title);

    const buttons: { label: string; action: () => void }[] = [
      { label: '继续游戏', action: () => this.closeOverlay() },
      { label: '操作说明', action: () => { this.pauseControlsOpen = true; this.buildPauseMenu(); } },
      { label: '重新开始', action: () => { this.closeOverlay(); this.scene.restart({ seed: newRandomSeed() }); } },
      { label: '返回标题', action: () => { this.closeOverlay(); this.scene.start('TitleScene'); } },
    ];
    buttons.forEach((b, idx) => {
      const y = 198 + idx * 48;
      const rect = this.add.rectangle(ARENA_WIDTH / 2, y, 220, 38, 0x2e2118)
        .setStrokeStyle(2, 0xc9973f).setDepth(28).setScrollFactor(0).setInteractive({ useHandCursor: true });
      const txt = addPixelText(this, ARENA_WIDTH / 2, y, b.label, {
        size: 24, color: PALETTE.paperWhite, origin: 0.5,
      }).setDepth(29).setScrollFactor(0);
      rect.on('pointerdown', b.action);
      this.overlayObjects.push(rect, txt);
    });
  }

  private openShopMenu(): void {
    if (this.activeOverlay !== null) {
      return;
    }
    this.pauseForOverlay('shop');
    this.buildShopMenu();
    this.createShopLeaveButton();
  }

  /** play-fix r1: 商店 DOM「离开」按钮 (120×48 CSS px, 触屏/鼠标均可点)。
   * Phaser 画布内的按钮尺寸随画布缩放、窄视口下不足 44 CSS px, 故用 DOM 按钮
   * 保证尺寸; 按钮只在菜单打开期间存在, 关闭/重建时销毁。 */
  private createShopLeaveButton(): void {
    const container = document.getElementById('game-container');
    if (!container || this.shopLeaveButton) {
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'shop-leave-btn';
    btn.textContent = '离开';
    btn.setAttribute('aria-label', '离开商店');
    btn.style.position = 'absolute';
    btn.style.left = '50%';
    btn.style.bottom = '18px';
    btn.style.transform = 'translateX(-50%)';
    btn.style.minWidth = '120px';
    btn.style.height = '48px';
    btn.style.display = 'flex';
    btn.style.alignItems = 'center';
    btn.style.justifyContent = 'center';
    renderPixelTextToElement(btn, '离开', { scale: 2, color: '#fbf6e9', srClassName: 'pixel-sr' });
    btn.style.zIndex = '30';
    btn.style.background = '#2e2118';
    btn.style.color = '#fbf6e9';
    btn.style.border = '2px solid #e8b34b';
    btn.style.borderRadius = '6px';
    btn.style.cursor = 'pointer';
    btn.addEventListener('click', () => this.closeOverlay());
    container.appendChild(btn);
    this.shopLeaveButton = btn;
  }

  private destroyShopLeaveButton(): void {
    if (this.shopLeaveButton) {
      this.shopLeaveButton.remove();
      this.shopLeaveButton = null;
    }
  }

  /** play-fix r1: 重建商店菜单内容 (余额/库存/实际回血量原位更新)。
   * openShopMenu 与 buyShopItem 共用: 购买后只重建、不关菜单, 世界保持暂停。 */
  private buildShopMenu(): void {
    for (const obj of this.overlayObjects) {
      obj.destroy();
    }
    this.overlayObjects = [];

    const backdrop = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, ARENA_WIDTH, ARENA_HEIGHT, 0x10182b, 0.72)
      .setDepth(27);
    const panel = this.add
      .rectangle(ARENA_WIDTH / 2, ARENA_HEIGHT / 2, 740, 320, 0x1b2a4a, 0.96)
      .setStrokeStyle(3, 0xe8b34b)
      .setDepth(27);
    const title = addPixelText(this, ARENA_WIDTH / 2, 145, `夜巷当铺（铜钱：${this.coins}）`, {
      size: 24,
      color: PALETTE.lanternYellow,
      origin: 0.5,
    }).setDepth(28);
    const hint = addPixelText(this, ARENA_WIDTH / 2, 395, '按 1/2/3 或点击购买 · F/Esc 关闭', {
      size: 12,
      color: PALETTE.silverBlue,
      origin: 0.5,
    }).setDepth(28);
    this.overlayObjects.push(backdrop, panel, title, hint);

    SHOP_ITEMS.forEach((item, idx) => {
      const bought = this.shopPurchased.has(item.id);
      const affordable = !bought && this.coins >= item.cost;
      const cx = ARENA_WIDTH / 2 + (idx - 1) * 228;
      const cy = 270;
      const card = this.add
        .rectangle(cx, cy, 210, 175, 0x2e2118, affordable ? 0.95 : 0.45)
        .setStrokeStyle(2, affordable ? 0xe8b34b : 0x4e739e)
        .setDepth(28);
      if (affordable) {
        card.setInteractive({ useHandCursor: true });
        card.on('pointerdown', () => this.buyShopItem(item.id));
      }
      const nameText = addPixelText(this, cx, cy - 60, `[${idx + 1}] ${item.name}`, {
        size: 24,
        color: affordable ? PALETTE.paperWhite : PALETTE.silverBlue,
        origin: 0.5,
      })
        .setAlpha(affordable ? 1 : 0.5)
        .setDepth(29);
      const descText = addPixelText(this, cx, cy + 4, item.desc, {
        size: 12,
        color: affordable ? PALETTE.candleLight : PALETTE.silverBlue,
        origin: 0.5,
        align: 1,
      })
        .setAlpha(affordable ? 1 : 0.5)
        .setDepth(29);
      const statusLabel = bought
        ? item.id === 'heal' && this.shopLastHeal !== null
          ? `已购 回血+${this.shopLastHeal}`
          : '已购'
        : affordable
          ? `${item.cost} 铜钱`
          : '铜钱不足';
      // 修整 S1: 记下买药卡片实际渲染的文案, 供 E2E 核对可见回血文案 (不只内部字段)。
      if (item.id === 'heal') {
        this.shopHealLabel = statusLabel;
      }
      const statusText = addPixelText(
        this,
        cx,
        cy + 58,
        statusLabel,
        {
          size: 12,
          color: bought ? PALETTE.jadeGreen : affordable ? PALETTE.lanternYellow : PALETTE.vermilion,
          origin: 0.5,
        },
      ).setDepth(29);
      this.overlayObjects.push(card, nameText, descText, statusText);
    });
    for (const object of this.overlayObjects) (object as Phaser.GameObjects.Rectangle).setScrollFactor(0);
  }

  private buyShopItem(itemId: ShopItemId): void {
    if (this.activeOverlay !== 'shop' || this.shopPurchased.has(itemId)) {
      return;
    }
    const item = SHOP_ITEMS.find((it) => it.id === itemId);
    if (!item || this.coins < item.cost) {
      return;
    }
    this.coins -= item.cost;
    this.shopPurchased.add(item.id);
    if (item.id === 'heal') {
      // play-fix r1: 记本次实际回血 (不超过上限的部分), 菜单原位显示。
      this.shopLastHeal = Math.min(6, this.maxHp - this.hp);
      this.hp = Math.min(this.maxHp, this.hp + 6);
    } else if (item.id === 'sword_up') {
      this.swordDamageBonus += 2;
    } else if (item.id === 'talisman_up') {
      this.talismanDamageBonus += 2;
    }
    playSound('levelUp');
    // play-fix r1: 买完留在店里, 只重建菜单 (余额/库存/实际回血量原位更新),
    // 世界保持暂停; 离开只走「离开」按钮或 F/Esc。
    this.buildShopMenu();
    this.updateHud();
  }

  private chestCoinValue(base: number): number {
    return Math.round((base + (this.curse === 'treasure_gather' ? 3 : 0)) * this.boonMods.coinMult);
  }

  private enemyCoinValue(base: number): number {
    return Math.round((base + (this.curse === 'treasure_gather' ? 1 : 0)) * this.boonMods.coinMult);
  }

  private showDoors(): void {
    this.doors = this.currentTemplate.doors.map((def, choice) => {
      const y = def.surfaceY - 48;
      const locked = this.currentTemplate.type === 'elite';
      const bg = this.add.rectangle(def.x, y, 64, 96, 0, 0)
        .setStrokeStyle(2, 0xe8b34b).setDepth(9).setInteractive({ useHandCursor: true });
      const img = this.add.image(def.x, y, 'tile_door').setDisplaySize(64, 96).setDepth(6);
      if (def.surfaceY === 436) img.setTint(0xc99c71);
      const seal = this.add.rectangle(def.x, y, 12, 36, 0xd9a066).setDepth(10).setVisible(locked);
      const labelX = this.currentTemplate.doors.length === 2 && def.surfaceY === 500 ? def.x + 48 : def.x;
      const labelText = addPixelText(this, labelX, y - 58, def.label, {
        size: 12, color: PALETTE.paperWhite, origin: 0.5,
      }).setDepth(10);
      const targetTpl = getTemplateById(def.target);
      const hintMap: Record<string, { text: string; color: string }> = {
        sword: { text: '[剑] 剑道', color: PALETTE.vermilion },
        talisman: { text: '[符] 符道', color: PALETTE.jadeGreen },
        agility: { text: '[身] 身法', color: PALETTE.silverBlue },
        survival: { text: '[命] 生财', color: PALETTE.lanternYellow },
        treasure: { text: '[宝] 铜钱', color: PALETTE.lanternYellow },
        shop: { text: '[商] 药铺', color: PALETTE.oldPaper },
        boss: { text: '[坛] 首领', color: PALETTE.vermilion },
      };
      const preview = targetTpl?.rewardHint ? hintMap[targetTpl.rewardHint] : undefined;
      if (preview) {
        const badgeBg = this.add.rectangle(labelX, y - 74, 72, 16, 0x10182b)
          .setStrokeStyle(2, 0xc9973f).setDepth(10);
        const badgeTxt = addPixelText(this, labelX, y - 74, preview.text, {
          size: 12, color: preview.color, origin: 0.5,
        }).setDepth(11);
        this.roomDecor.push(badgeBg, badgeTxt);
      }
      this.roomDecor.push(this.add.image(def.x - 40, y - 28, 'wall_lantern').setDepth(8));
      return { choice, label: def.label, surfaceY: def.surfaceY, locked, seal, bg, img, labelText,
        bounds: new Phaser.Geom.Rectangle(def.x - 32, y - 48, 64, 96) };
    });
  }

  private hideDoors(): void {
    for (const door of this.doors) {
      door.bg.destroy();
      door.img.destroy();
      door.seal.destroy();
      door.labelText.destroy();
    }
    this.doors = [];
    this.touchOverlay?.setDoorTarget(null);
    this.doorHintText.setVisible(false);
  }

  private canUseDoor(door: Door): boolean {
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    return body.blocked.down && Math.abs(body.center.x - door.bounds.centerX) <= 28 &&
      Math.abs(body.bottom - door.surfaceY) <= 12;
  }

  private updateDoorPrompt(): void {
    const confirm = Phaser.Input.Keyboard.JustDown(this.keyE);
    const active = this.doors.find((door) => this.canUseDoor(door));
    for (const door of this.doors) door.bg.setStrokeStyle(door === active ? 3 : 2, 0xe8b34b);
    this.doorHintText.setVisible(Boolean(active));
    this.touchOverlay?.setDoorTarget(active && !active.locked ? {
      x: (active.bounds.centerX - this.cameras.main.scrollX) / ARENA_WIDTH,
      y: active.bounds.centerY / ARENA_HEIGHT,
      label: active.label,
      choice: active.choice,
    } : null);
    if (!active) return;
    this.doorHintText.setText(active.locked ? '封' : '按 E 进入')
      .setPosition(active.bounds.centerX, active.bounds.top - 28);
    if (confirm) this.submitDoor(active.choice);
  }

  private submitDoor(choice: number): void {
    this.doorSubmitAttempts += 1;
    if (this.activeOverlay || this.doorUsed || this.transitioning || this.stageCleared || this.gameOverTriggered) return;
    const door = this.doors[choice];
    const next = this.roomIndex + 1;
    const slot = this.chain.slots[next];
    const target = this.currentTemplate.doors[choice]?.target;
    if (!door || door.locked || !this.canUseDoor(door) || slot?.candidates[choice]?.id !== target) return;
    slot.chosen = choice;
    this.doorUsed = true;
    this.touchOverlay?.setDoorTarget(null);
    this.pendingTransition = { next, confirmedAt: performance.now() };
  }

  private processPendingTransition(): void {
    if (this.gameOverTriggered) return;
    const now = performance.now();
    if (this.pendingTransition) {
      this.doorFade = { next: this.pendingTransition.next, startedAt: this.pendingTransition.confirmedAt, buildMs: null };
      this.pendingTransition = null;
      this.physics.world.pause();
    }
    const fade = this.doorFade;
    if (!fade) return;

    const elapsed = now - fade.startedAt;
    if (fade.buildMs === null) {
      this.transitionMask.setAlpha(Math.min(1, elapsed / 80));
      if (elapsed < 80) return;
      this.enterRoom(fade.next);
      this.physics.world.pause();
      fade.buildMs = performance.now() - now;
      return;
    }

    // Keep both fades on the same clock so frame rounding at black
    // does not accumulate across phases.
    const fadeInElapsed = elapsed - 80 - fade.buildMs;
    this.transitionMask.setAlpha(Math.max(0, 1 - fadeInElapsed / 120));
    if (fadeInElapsed < 120) return;
    // JustDown clears the recorded edge while leaving the held state intact.
    // Direction keys can continue immediately. Actions require a fresh press.
    for (const key of [this.keyE, this.keyK, this.keySpace, this.keyShift, this.keyL]) {
      Phaser.Input.Keyboard.JustDown(key);
    }
    this.touchJumpPressed = this.touchRollPressed = this.touchDashPressed = false;
    this.touchJDown = false;
    this.lastDoorTransitionMs = elapsed;
    this.lastDoorBuildMs = fade.buildMs;
    this.doorFade = null;
    this.physics.world.resume();
  }

  private releaseSwordAttack(heldMs?: number): void {
    // Charge is judged on real elapsed time between the key events, not on
    // accumulated frame deltas, so a hold just past the threshold cannot be
    // under-read by up to two frames (or more under hitching, where dt is
    // clamped to 50ms per frame). Callers pass the event-timestamp delta
    // when one exists; the update-loop fallback uses performance.now().
    const held = heldMs ?? performance.now() - this.jHoldStartMs;
    this.jHeld = false;
    this.jHoldStartMs = 0;
    this.hideChargeBar();

    if (this.rollTimer > 0 || this.dashTimer > 0) {
      return;
    }

    const chargeMs = SIDE_CHARGE_MS * this.boonMods.chargeTimeMult;
    // play-fix r1: 按下已出过轻击时, 松手只按蓄力判重击 (轻击不重复出);
    // 未出过轻击时走旧路 (缓冲期内松手、或冷却中按下后松手)。
    if (this.lightFiredThisHold) {
      this.lightFiredThisHold = false;
      if (held >= chargeMs) {
        this.performSwordStrike(true);
      }
      return;
    }
    if (held >= chargeMs) {
      this.performSwordStrike(true);
    } else if (this.swingCooldown <= 0) {
      this.performSwordStrike(false);
    }
  }

  private performSwordStrike(isHeavy: boolean): void {
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const airborne = !pBody.blocked.down;

    // 空中按 S+J 或 下+J：下劈
    if (!isHeavy && airborne && (this.keyS.isDown || this.keyArrowDown.isDown)) {
      this.isAirPlunging = true;
      this.swingCooldown = 0.25;
      this.swingVisualTimer = 0.22;
      this.swingHeavy = false;
      this.swingVisualTotal = 0.22;
      pBody.setVelocity(0, SIDE_AIR_PLUNGE_SPEED);
      playSound('swing');
      return;
    }

    let width: number;
    let height: number;
    let damage: number;
    let stunDuration: number;
    let hitstopMs: number;
    let flipY = false;
    let knockbackPx = 0;
    let isCombo3 = false;
    let sweepMs = 120;

    if (isHeavy) {
      this.swingCooldown = SIDE_SWING_COOLDOWN;
      this.swingVisualTimer = 0.22;
      this.swingHeavy = true;
      this.swingVisualTotal = 0.22;
      width = SIDE_HEAVY_WIDTH;
      height = SIDE_HEAVY_HEIGHT;
      damage = this.roundDmg(this.getSwordDamage(true) * this.boonMods.heavyDamageMult);
      stunDuration = 0.35;
      hitstopMs = SIDE_HEAVY_HITSTOP_MS;
      sweepMs = 180;
    } else if (airborne) {
      this.swingCooldown = AIR_SLASH_SPEC.cooldown;
      this.swingVisualTimer = 0.16;
      this.swingHeavy = false;
      this.swingVisualTotal = 0.16;
      width = AIR_SLASH_SPEC.width;
      height = AIR_SLASH_SPEC.height;
      const baseLight = this.getSwordDamage(false);
      damage = this.roundDmg(baseLight * this.boonMods.airAttackMult);
      stunDuration = AIR_SLASH_SPEC.stunDuration;
      hitstopMs = AIR_SLASH_SPEC.hitstopMs;
      flipY = true;
      if (this.boonMods.airHoverEnabled) {
        pBody.setVelocityY(Math.min(pBody.velocity.y, -45));
      }
    } else {
      const step = advanceCombo(this.comboState, performance.now());
      const spec = getComboStrikeSpec(step, this.getSwordDamage(false));
      this.swingCooldown = spec.cooldown;
      this.swingVisualTimer = spec.visualDuration;
      this.swingHeavy = step === 3;
      this.swingVisualTotal = spec.visualDuration;
      width = spec.width;
      height = spec.height;
      damage = step === 3 ? this.roundDmg(spec.damage * this.boonMods.combo3Mult) : spec.damage;
      stunDuration = spec.stunDuration;
      hitstopMs = spec.hitstopMs;
      flipY = spec.flipVertical;
      knockbackPx = spec.knockbackPx;
      isCombo3 = step === 3;
      sweepMs = spec.sweepMs;
    }

    width = Math.round(width * this.boonMods.slashRangeMult);
    height = Math.round(height * (1 + (this.boonMods.slashRangeMult - 1) * 0.5));

    let isCrit = false;
    if (this.dashCritReady && this.boonMods.dashCritMult > 1) {
      this.dashCritReady = false;
      damage = this.roundDmg(damage * this.boonMods.dashCritMult);
      isCrit = true;
    }

    playSound('swing');

    const hitCenterX = this.player.x + this.facing * (width * 0.52);
    const hitCenterY = this.player.y;
    const hitbox = new Phaser.Geom.Rectangle(
      hitCenterX - width / 2,
      hitCenterY - height / 2,
      width,
      height,
    );

    const useEvolvedTex = isHeavy || isCombo3 || isCrit;
    const slashTex = useEvolvedTex ? 'slash_arc_evolved' : 'slash_arc';
    const slashStep2 = useEvolvedTex ? 'slash_arc_evolved_step2' : 'slash_arc_step2';
    const slashStep3 = useEvolvedTex ? 'slash_arc_evolved_step3' : 'slash_arc_step3';
    const slash = this.add
      .image(hitCenterX, hitCenterY, slashTex)
      .setFlipX(this.facing < 0)
      .setFlipY(flipY)
      .setDisplaySize(width, height)
      .setDepth(12);
    this.animateSteppedSlash(slash, slashStep2, slashStep3, width, height, sweepMs);

    if (this.boonMods.hasSwordWave && (isHeavy || isCombo3)) {
      this.spawnSwordWave();
    }

    let hitCount = 0;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (Phaser.Geom.Intersects.RectangleToRectangle(hitbox, this.bodyBounds(enemy.sprite))) {
        hitCount += 1;
        const eBody = enemy.sprite.body as Phaser.Physics.Arcade.Body;
        const dir = eBody.center.x >= this.player.x ? 1 : -1;
        this.damageEnemy(enemy, i, damage, dir, isHeavy || isCombo3 || isCrit, stunDuration, isCrit || isCombo3);
        if (knockbackPx > 0 && !enemy.frozen && enemy.kind !== 'boss') {
          eBody.setVelocityX(dir * knockbackPx);
        }
      }
    }

    this.hitTrapsInBox(hitbox);

    if (hitCount > 0) {
      playSound('hit');
      // Every sword hit stops the world briefly; heavy keeps its 90ms stop
      // and its shake. A new hit extends the stop instead of stacking one.
      this.applyHitstop(hitstopMs);
      if (isHeavy) {
        // Force: a lethal heavy hit already started the smaller kill shake
        // inside killEnemy, and Phaser drops a shake request while one is
        // running unless force is true.
        this.cameras.main.shake(110, 0.008, true);
        this.heavyShakesApplied += 1;
      }
    }
  }


  private spawnSwordWave(): void {
    const dir = this.facing;
    const sprite = this.add
      .image(this.player.x + dir * 24, this.player.y, 'slash_arc_evolved')
      .setFlipX(dir < 0)
      .setDisplaySize(44, 52)
      .setDepth(12);
    this.swordWaves.push({
      sprite,
      dir,
      vx: dir * EVO_SWORD_WAVE_SPEED,
      rangeLeft: EVO_SWORD_WAVE_RANGE,
      damage: this.roundDmg(EVO_SWORD_WAVE_DAMAGE * this.getGlobalDamageMult()),
      hitIds: new Set<number>(),
    });
  }

  private roundDmg(n: number): number {
    return Math.round(n * 10) / 10;
  }

  private getGlobalDamageMult(): number {
    return this.curse === 'blood_pact' ? 1.3 : 1;
  }

  private getSwordDamage(isHeavy: boolean): number {
    const base = (isHeavy ? SIDE_HEAVY_DAMAGE : SIDE_SWING_DAMAGE) + this.levels[isHeavy ? 'heavy' : 'light'] + this.swordDamageBonus;
    const curseMult = this.curse === 'talisman_erode' ? 0.8 : 1;
    return this.roundDmg(base * curseMult * this.getGlobalDamageMult());
  }

  private getTalismanDamage(): number {
    const base = SIDE_TALISMAN_DAMAGE + this.levels.talisman + this.talismanDamageBonus;
    const curseMult = this.curse === 'talisman_erode' ? 1.5 : 1;
    return this.roundDmg(base * curseMult * this.getGlobalDamageMult());
  }

  private getTalismanCooldown(): number {
    return SIDE_TALISMAN_COOLDOWN * (this.curse === 'talisman_erode' ? 0.8 : 1);
  }

  private getSwitchAttackDamage(): number {
    return this.roundDmg((SIDE_SWITCH_ATTACK_DAMAGE + this.boonMods.switchBonusDamage) * this.getGlobalDamageMult());
  }

  private getDashDamage(): number {
    return this.roundDmg(SIDE_DASH_DAMAGE * this.getGlobalDamageMult());
  }

  private getEnemyContactDamage(base: number): number {
    return base + (this.curse === 'treasure_gather' ? 1 : 0);
  }

  private trySwitchForm(): void {
    if (this.switchCooldown > 0) {
      return;
    }
    this.form = this.form === 'sword' ? 'talisman' : 'sword';
    this.switchCooldown = (SIDE_SWITCH_COOLDOWN - this.levels.switch * 0.1) * this.boonMods.switchCooldownMult;
    this.switchVisualTimer = SIDE_SWITCH_VISUAL_DURATION;
    // play-fix r1: 切过形态, 首房 Q 提示即完成使命。
    this.destroyQHint();

    // 切换取消当前动作：挥剑 / 符纸 / 蓄力 / 翻滚 / 疾攻全部取消
    this.swingVisualTimer = 0;
    this.talismanVisualTimer = 0;
    this.jHeld = false;
    this.jHoldStartMs = 0;
    this.lightFiredThisHold = false;
    this.attackBufferUntilMs = 0;
    this.hideChargeBar();
    if (this.rollTimer > 0) {
      this.rollTimer = 0;
      this.rollActiveThisFrame = false;
      this.player.setAlpha(1);
      this.player.setAngle(0);
    }
    // 翻滚刚结束的宽限帧（rollJustEnded）也要随切换取消，否则残留一帧无敌。
    this.rollJustEnded = false;
    if (this.dashTimer > 0 || this.dashCleanupPending) {
      this.dashTimer = 0;
      this.dashCleanupPending = false;
      this.dashHitIds.clear();
      const body = this.player.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(true);
      // 必须立即清水平速度：物理先于场景 update 更新，按 Q 后旧的 520 px/s
      // 疾攻速度否则还会被再用一步；同时撤回已挂起的末段命中结算。
      body.setVelocityX(0);
      this.player.setAngle(0);
    }
    this.cancelSquash();
    playSound('swing');

    // 换形攻击：短程冲击（伤害 3、范围约 70、前方扇形、只命中一次）
    const width = SIDE_SWITCH_ATTACK_RANGE;
    const height = SIDE_SWITCH_ATTACK_HEIGHT;
    const hitCenterX = this.player.x + this.facing * (width * 0.5);
    const hitCenterY = this.player.y;
    const hitbox = new Phaser.Geom.Rectangle(
      hitCenterX - width / 2,
      hitCenterY - height / 2,
      width,
      height,
    );

    const isTalisman = this.form === 'talisman';
    const fan = this.add
      .image(hitCenterX, hitCenterY, isTalisman ? 'slash_arc_talisman_step1' : 'slash_arc')
      .setFlipX(this.facing < 0)
      .setDisplaySize(width, height)
      .setDepth(12);
    this.animateSteppedSlash(
      fan,
      isTalisman ? 'slash_arc_talisman_step2' : 'slash_arc_step2',
      isTalisman ? 'slash_arc_talisman_step3' : 'slash_arc_step3',
      width,
      height,
      160,
    );

    const dmg = this.getSwitchAttackDamage();
    let hitCount = 0;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (Phaser.Geom.Intersects.RectangleToRectangle(hitbox, this.bodyBounds(enemy.sprite))) {
        hitCount += 1;
        const eBody = enemy.sprite.body as Phaser.Physics.Arcade.Body;
        const dir = eBody.center.x >= this.player.x ? 1 : -1;
        this.damageEnemy(enemy, i, dmg, dir, false, 0.16);
      }
    }

    if (hitCount > 0) {
      playSound('hit');
      this.applyHitstop(SIDE_LIGHT_HITSTOP_MS);
    }
    this.updateHud();
  }

  private performTalismanAttack(): void {
    this.talismanCooldown = this.getTalismanCooldown();
    this.talismanVisualTimer = SIDE_TALISMAN_VISUAL_DURATION;
    playSound('swing');

    const dir = this.facing;
    const startX = this.player.x + dir * 20;
    const startY = this.player.y - 2;
    const count = this.boonMods.talismanSplitCount;
    const pierce = this.boonMods.talismanPierceCount;
    const dmg = this.getTalismanDamage();

    for (let idx = 0; idx < count; idx += 1) {
      const spread = count === 1 ? 0 : (idx - (count - 1) / 2) * 58;
      const sprite = this.add
        .image(startX, startY, 'talisman_paper')
        .setFlipX(dir < 0)
        .setDisplaySize(32, 32)
        .setDepth(12);

      this.talismanProjectiles.push({
        sprite,
        dir,
        vx: dir * SIDE_TALISMAN_SPEED,
        vy: spread,
        rangeLeft: SIDE_TALISMAN_RANGE,
        damage: dmg,
        pierceLeft: pierce,
        hitIds: new Set<number>(),
      });
    }
  }

  private updateTalismanProjectiles(dt: number): void {
    for (let i = this.talismanProjectiles.length - 1; i >= 0; i -= 1) {
      const proj = this.talismanProjectiles[i];
      const step = proj.vx * dt;
      proj.sprite.x += step;
      proj.sprite.y += proj.vy * dt;
      proj.rangeLeft -= Math.abs(step);

      if (
        proj.rangeLeft <= 0 ||
        proj.sprite.x < SIDE_WALL_WIDTH ||
        proj.sprite.x > this.currentTemplate.width - SIDE_WALL_WIDTH ||
        proj.sprite.y < HUD_HEIGHT ||
        proj.sprite.y > ARENA_HEIGHT
      ) {
        proj.sprite.destroy();
        this.talismanProjectiles.splice(i, 1);
        continue;
      }

      const projBounds = new Phaser.Geom.Rectangle(
        proj.sprite.x - 10,
        proj.sprite.y - 8,
        20,
        16,
      );
      if (this.hitTrapsInBox(projBounds)) {
        if (proj.pierceLeft <= 0) {
          proj.sprite.destroy();
          this.talismanProjectiles.splice(i, 1);
          continue;
        }
        proj.pierceLeft -= 1;
      }
      let destroyed = false;
      for (let j = this.enemies.length - 1; j >= 0; j -= 1) {
        const enemy = this.enemies[j];
        if (proj.hitIds.has(enemy.id)) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(projBounds, this.bodyBounds(enemy.sprite))) {
          proj.hitIds.add(enemy.id);
          this.spawnDashSparks(proj.sprite.x, proj.sprite.y);
          this.damageEnemy(enemy, j, proj.damage, proj.dir, false, 0.14);
          playSound('hit');
          this.applyHitstop(SIDE_LIGHT_HITSTOP_MS);
          if (this.boonMods.talismanLeechEvery > 0) {
            this.talismanHitCounter += 1;
            if (this.talismanHitCounter >= this.boonMods.talismanLeechEvery) {
              this.talismanHitCounter = 0;
              if (this.hp < this.maxHp) {
                this.hp = Math.min(this.maxHp, this.hp + 1);
                this.spawnFloatingNumber(this.player.x, this.player.y - 32, '+1', PALETTE.jadeGreen);
              }
            }
          }
          if (proj.pierceLeft <= 0) {
            destroyed = true;
            break;
          }
          proj.pierceLeft -= 1;
        }
      }

      if (destroyed) {
        proj.sprite.destroy();
        this.talismanProjectiles.splice(i, 1);
      }
    }

    for (let i = this.swordWaves.length - 1; i >= 0; i -= 1) {
      const wave = this.swordWaves[i];
      const step = wave.vx * dt;
      wave.sprite.x += step;
      wave.rangeLeft -= Math.abs(step);
      if (
        wave.rangeLeft <= 0 ||
        wave.sprite.x < SIDE_WALL_WIDTH ||
        wave.sprite.x > this.currentTemplate.width - SIDE_WALL_WIDTH
      ) {
        wave.sprite.destroy();
        this.swordWaves.splice(i, 1);
        continue;
      }
      const wBounds = new Phaser.Geom.Rectangle(wave.sprite.x - 20, wave.sprite.y - 24, 40, 48);
      this.hitTrapsInBox(wBounds);
      for (let j = this.enemies.length - 1; j >= 0; j -= 1) {
        const enemy = this.enemies[j];
        if (wave.hitIds.has(enemy.id)) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(wBounds, this.bodyBounds(enemy.sprite))) {
          wave.hitIds.add(enemy.id);
          this.damageEnemy(enemy, j, wave.damage, wave.dir, false, 0.12, true);
        }
      }
    }
  }

  private spawnTraps(template: RoomTemplate): void {
    if (!template.traps) return;
    for (const def of template.traps) {
      const texKey =
        def.kind === 'barrel' ? 'trap_barrel' : def.kind === 'lantern' ? 'trap_lantern' : 'trap_spikes';
      const sprite = this.add.image(def.x, def.y, texKey).setDepth(6);
      if (def.kind === 'spikes') {
        sprite.setTint(0x2e4a73);
      }
      this.traps.push({
        id: this.nextTrapId++,
        kind: def.kind,
        sprite,
        x: def.x,
        y: def.y,
        active: true,
        falling: false,
        vy: 0,
        triggered: false,
        timerMs: 0,
        spikeState: 'idle',
      });
    }
  }

  private hitTrapsInBox(box: Phaser.Geom.Rectangle): boolean {
    let hitAny = false;
    for (const trap of this.traps) {
      if (!trap.active || trap.triggered || trap.kind === 'spikes') continue;
      const tBox = new Phaser.Geom.Rectangle(trap.x - 20, trap.y - 20, 40, 40);
      if (Phaser.Geom.Intersects.RectangleToRectangle(box, tBox)) {
        hitAny = true;
        this.triggerTrap(trap);
      }
    }
    return hitAny;
  }

  private triggerTrap(trap: TrapUnit): void {
    if (!trap.active || trap.triggered) return;
    trap.triggered = true;
    if (trap.kind === 'barrel') {
      trap.active = false;
      trap.sprite.destroy();
      this.detonateBarrel(trap.x, trap.y);
    } else if (trap.kind === 'lantern') {
      trap.falling = true;
      trap.vy = 0;
    }
  }

  private detonateBarrel(x: number, y: number): void {
    playSound('kill');
    this.cameras.main.shake(120, 0.008, true);
    this.spawnDeathBurst(x, y);
    const blast = this.add.rectangle(x, y, TRAP_BARREL_RADIUS * 1.8, TRAP_BARREL_RADIUS * 1.8, 0xb03a2e).setDepth(13);
    this.time.delayedCall(90, () => {
      if (blast.active) blast.setFillStyle(0xe8b34b).setSize(TRAP_BARREL_RADIUS, TRAP_BARREL_RADIUS);
    });
    this.time.delayedCall(180, () => {
      if (blast.active) blast.destroy();
    });
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (Math.hypot(enemy.sprite.x - x, enemy.sprite.y - y) <= TRAP_BARREL_RADIUS) {
        const dir = enemy.sprite.x >= x ? 1 : -1;
        this.damageEnemy(enemy, i, TRAP_BARREL_DAMAGE, dir, true, 0.3, true);
      }
    }
    // 连锁引爆附近油桶
    for (const other of this.traps) {
      if (other.active && !other.triggered && other.kind === 'barrel') {
        if (Math.hypot(other.x - x, other.y - y) <= TRAP_BARREL_RADIUS) {
          this.time.delayedCall(90, () => this.triggerTrap(other));
        }
      }
    }
  }

  private updateTraps(dt: number): void {
    const dtMs = dt * 1000;
    for (const trap of this.traps) {
      if (!trap.active) continue;
      if (trap.kind === 'lantern' && trap.falling) {
        trap.vy = Math.min(TRAP_LANTERN_FALL_SPEED, trap.vy + 1400 * dt);
        trap.y += trap.vy * dt;
        trap.sprite.setPosition(trap.x, trap.y);
        const lBox = new Phaser.Geom.Rectangle(
          trap.x - TRAP_LANTERN_WIDTH / 2,
          trap.y - 20,
          TRAP_LANTERN_WIDTH,
          40,
        );
        for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
          const enemy = this.enemies[i];
          if (Phaser.Geom.Intersects.RectangleToRectangle(lBox, this.bodyBounds(enemy.sprite))) {
            const dir = enemy.sprite.x >= trap.x ? 1 : -1;
            this.damageEnemy(enemy, i, TRAP_LANTERN_DAMAGE, dir, true, 0.35, true);
          }
        }
        if (trap.y >= SIDE_GROUND_Y - 16) {
          trap.active = false;
          trap.sprite.destroy();
          this.spawnDeathBurst(trap.x, SIDE_GROUND_Y - 16);
          playSound('hit');
        }
      } else if (trap.kind === 'spikes') {
        trap.timerMs = (trap.timerMs + dtMs) % TRAP_SPIKE_CYCLE_MS;
        const idleEnd = TRAP_SPIKE_CYCLE_MS - TRAP_SPIKE_WARN_MS - TRAP_SPIKE_ACTIVE_MS;
        if (trap.timerMs < idleEnd) {
          if (trap.spikeState !== 'idle') {
            trap.spikeState = 'idle';
            trap.sprite.setTint(0x2e4a73);
          }
        } else if (trap.timerMs < idleEnd + TRAP_SPIKE_WARN_MS) {
          if (trap.spikeState !== 'warn') {
            trap.spikeState = 'warn';
            trap.sprite.setTint(0xe8b34b);
          }
        } else {
          if (trap.spikeState !== 'active') {
            trap.spikeState = 'active';
            trap.sprite.setTint(0xb03a2e);
          }
          const sBox = new Phaser.Geom.Rectangle(trap.x - 24, trap.y - 16, 48, 24);
          for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
            const enemy = this.enemies[i];
            if (enemy.stunTimer <= 0 && Phaser.Geom.Intersects.RectangleToRectangle(sBox, this.bodyBounds(enemy.sprite))) {
              this.damageEnemy(enemy, i, TRAP_SPIKE_DAMAGE, 1, false, 0.25);
            }
          }
          if (
            !this.rollActiveThisFrame &&
            this.playerHurtIframeTimer <= 0 &&
            this.playerFlashTimer <= 0 &&
            Phaser.Geom.Intersects.RectangleToRectangle(sBox, this.bodyBounds(this.player))
          ) {
            this.applyPlayerDamage(1, '踩中地刺');
          }
        }
      }
    }
  }

  private spawnRollEcho(x: number, y: number, damage: number): void {
    if (damage <= 0) return;
    const sprite = this.add.image(x, y, 'player_roll_1')
      .setFlipX(this.facing < 0).setTint(0x8fa8c8).setDepth(7);
    this.rollEchoes.push({ x, y, timer: 0.35, sprite, hitIds: new Set<number>(), damage });
  }

  private updateRollEchoes(dt: number): void {
    for (let i = this.rollEchoes.length - 1; i >= 0; i -= 1) {
      const echo = this.rollEchoes[i];
      echo.timer -= dt;
      if (echo.timer <= 0) {
        echo.sprite.destroy();
        this.rollEchoes.splice(i, 1);
        continue;
      }
      if (echo.timer <= 0.18) {
        echo.sprite.setTint(0xe8b34b);
      }
      const box = new Phaser.Geom.Rectangle(echo.x - 26, echo.y - 26, 52, 52);
      for (let j = this.enemies.length - 1; j >= 0; j -= 1) {
        const enemy = this.enemies[j];
        if (echo.hitIds.has(enemy.id)) continue;
        if (Phaser.Geom.Intersects.RectangleToRectangle(box, this.bodyBounds(enemy.sprite))) {
          echo.hitIds.add(enemy.id);
          const dir = enemy.sprite.x >= echo.x ? 1 : -1;
          this.damageEnemy(enemy, j, echo.damage, dir, false, 0.14);
        }
      }
    }
  }

  /** Freezes the physics world for `ms`; a new hitstop extends the running one. */
  private applyHitstop(ms: number): void {
    if (this.hitstopEvent) {
      this.hitstopEvent.remove(false);
    }
    this.hitstopsApplied += 1;
    this.physics.world.pause();
    this.hitstopEvent = this.time.delayedCall(ms, () => {
      this.hitstopEvent = undefined;
      if (this.scene.isActive() && this.activeOverlay === null && !this.transitioning) {
        this.physics.world.resume();
      }
    });
  }

  /** Logical (physics-body) bounds of a sprite — never the shifted visual. */
  private bodyBounds(sprite: Phaser.Physics.Arcade.Sprite): Phaser.Geom.Rectangle {
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    return new Phaser.Geom.Rectangle(body.position.x, body.position.y, body.width, body.height);
  }

  private damageEnemy(
    enemy: EnemyUnit,
    index: number,
    damage: number,
    dirX: number,
    isHeavy: boolean,
    stunDuration: number,
    isCrit = false,
  ): void {
    enemy.hp -= damage;
    enemy.stunTimer = stunDuration * enemy.stunScale;
    enemy.flashTimer = SIDE_HIT_FLASH_SECONDS;
    enemy.sprite.setTexture(enemyHitTextureKey(enemy.kind));

    // Knockback is render-only: the body freezes in place for the stun
    // (velocity zeroed) and only the visual offset moves, decaying back.
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    body.setVelocity(0, 0);
    const kb = applySideKnockbackImpulse(enemy.knockX, enemy.knockY, dirX, isHeavy);
    enemy.knockX = kb.x;
    enemy.knockY = kb.y;

    this.spawnDamageNumber(enemy, damage, isCrit);

    if (enemy.hp <= 0) {
      this.killEnemy(enemy, index);
    }
  }

  private killEnemy(enemy: EnemyUnit, index: number): void {
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    const ex = body.center.x;
    const ey = Math.min(body.center.y, SIDE_GROUND_Y - 18);
    const affix = enemy.affix;
    const dropCount = this.enemyCoinValue(enemy.coinDrops);
    if (enemy.kind === 'boss') {
      (this.player.body as Phaser.Physics.Arcade.Body).setBoundsRectangle();
      this.lampOil += BOSS_LAMP_OIL_DROP;
      this.demonCore += BOSS_DEMON_CORE_DROP;
    }
    this.destroyEnemyUnit(enemy);
    this.enemies.splice(index, 1);
    this.encounters.delete(enemy);
    if (enemy.kind === 'elite' && !this.enemies.some((unit) => unit.kind === 'elite')) {
      for (const door of this.doors) {
        door.locked = false;
        door.seal.setVisible(false);
      }
    }

    this.kills += 1;
    playSound('kill');
    this.cameras.main.shake(SIDE_KILL_SHAKE_MS, SIDE_KILL_SHAKE_INTENSITY);
    this.spawnDeathBurst(ex, ey);
    if (affix === 'explosive') {
      this.triggerExplosiveAffix(ex, ey);
    }
    for (let i = 0; i < dropCount; i += 1) {
      const offsetX = dropCount > 1 ? (i - (dropCount - 1) / 2) * 14 : 0;
      this.spawnCoinDrop(ex + offsetX, ey, 'coin');
    }
    if (enemy.kind === 'elite') {
      this.spawnCoinDrop(ex - 10, ey, 'oil', ELITE_LAMP_OIL_DROP);
    }
    if (this.boonMods.killHealChance > 0 && Math.random() < this.boonMods.killHealChance) {
      this.spawnCoinDrop(ex + 12, ey, 'heal', this.boonMods.killHealAmount);
    }

    if (this.enemies.length === 0 && !this.roomCleared) {
      this.markRoomCleared();
    }
    this.updateHud();
  }

  private triggerExplosiveAffix(x: number, y: number): void {
    this.spawnDeathBurst(x, y);
    const ring = this.add.rectangle(x, y, AFFIX_EXPLOSIVE_RADIUS * 2, AFFIX_EXPLOSIVE_RADIUS * 2, 0xb03a2e)
      .setDepth(13);
    this.time.delayedCall(90, () => {
      if (ring.active) ring.setFillStyle(0xe8b34b).setSize(AFFIX_EXPLOSIVE_RADIUS, AFFIX_EXPLOSIVE_RADIUS);
    });
    this.time.delayedCall(180, () => {
      if (ring.active) ring.destroy();
    });
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const other = this.enemies[i];
      if (Math.hypot(other.sprite.x - x, other.sprite.y - y) <= AFFIX_EXPLOSIVE_RADIUS) {
        const dir = other.sprite.x >= x ? 1 : -1;
        this.damageEnemy(other, i, AFFIX_EXPLOSIVE_ENEMY_DAMAGE, dir, true, 0.2, true);
      }
    }
    if (
      !this.rollActiveThisFrame &&
      this.playerHurtIframeTimer <= 0 &&
      Math.hypot(this.player.x - x, this.player.y - y) <= AFFIX_EXPLOSIVE_RADIUS
    ) {
      this.applyPlayerDamage(AFFIX_EXPLOSIVE_DAMAGE, '被爆裂心魔炸伤');
    }
  }

  private spawnDeathBurst(x: number, y: number): void {
    this.burstsSpawned += 1;
    for (let i = 0; i < 7; i += 1) {
      const angle = (Math.PI * 2 * i) / 7;
      const dist = 18 + (i % 3) * 8;
      const p = this.add
        .rectangle(x, y, i % 3 === 0 ? 6 : 4, i % 3 === 0 ? 6 : 4, i % 2 === 0 ? 0xfbf6e9 : 0xe8b34b)
        .setDepth(13);
      let step = 0;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        duration: 240,
        onUpdate: (tw) => {
          const next = tw.progress >= 0.7 ? 2 : tw.progress >= 0.35 ? 1 : 0;
          if (next !== step) {
            step = next;
            if (step === 1) {
              p.setFillStyle(0xd9a066).setSize(4, 4);
            } else {
              p.setFillStyle(0x8a5a33).setSize(2, 2);
            }
          }
        },
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnCoinDrop(x: number, y: number, kind: PickupKind = 'coin', value = 1): Phaser.GameObjects.Image {
    // Render-only scatter: the logical position stays at the drop point
    // (enemy feet) and only the visual arc moves, decaying back to zero.
    const scatter = computeSideCoinScatterVelocity();
    const texKey = kind === 'coin' ? 'coin_dart' : 'xp_orb';
    const coin = this.add
      .image(x, y + 10, texKey)
      .setDisplaySize(kind === 'coin' ? 24 : 20, kind === 'coin' ? 24 : 20)
      .setDepth(7);
    if (kind === 'oil') {
      coin.setTint(0xe8b34b);
    } else if (kind === 'heal') {
      coin.setTint(0x4e7a5a);
    }
    this.coinDrops.push({
      sprite: coin,
      kind,
      value,
      logicalX: x,
      logicalY: y + 10,
      scatterVx: scatter.vx,
      scatterVy: scatter.vy,
      scatterHopPeak: scatter.hopPeak,
      scatterTimer: scatter.duration,
      scatterMax: scatter.duration,
    });
    return coin;
  }

  /** Floating number for the player (simple path; enemy hits merge instead). */
  private spawnFloatingNumber(x: number, y: number, text: string, color: string): void {
    const label = addPixelText(this, x, y, text, { size: 12, color, origin: 0.5 }).setDepth(18);
    this.floatingNumbers.push(label);
    let step = 0;
    this.tweens.add({
      targets: label,
      y: y - 24,
      duration: 420,
      onUpdate: (tw) => {
        const next = tw.progress >= 0.72 ? 2 : tw.progress >= 0.4 ? 1 : 0;
        if (next !== step) {
          step = next;
          label.setTint(parseHexColor(step === 1 ? PALETTE.oldPaper : PALETTE.copperBrown));
        }
      },
      onComplete: () => {
        const idx = this.floatingNumbers.indexOf(label);
        if (idx !== -1) {
          this.floatingNumbers.splice(idx, 1);
        }
        label.destroy();
      },
    });
  }

  /**
   * Enemy damage number with merging: hits on the same enemy inside the
   * merge window add into the existing number instead of stacking labels.
   * At most SIDE_MAX_DAMAGE_NUMBERS are on screen; the oldest is dropped.
   */
  private spawnDamageNumber(enemy: EnemyUnit, damage: number, isCrit = false): void {
    this.damageNumbersShown += 1;
    const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
    const x = body.center.x;
    const y = body.center.y - 24;

    for (const entry of this.damageNumbers) {
      if (canMergeSideDamageNumber(entry, enemy.id)) {
        entry.amount += damage;
        entry.sinceLastHit = 0;
        entry.label.setText(`-${formatSideDamageNumber(entry.amount)}`);
        // A late merge must restore the bright palette tier before stepping down again.
        entry.label.setTint(parseHexColor(PALETTE.lanternYellow));
        // Refresh the rise from the current spot; the merged number lives
        // at most SIDE_DAMAGE_NUMBER_MAX_MERGED_LIFE from creation.
        this.tweens.killTweensOf(entry.label);
        const remainingMs = Math.max(
          150,
          (SIDE_DAMAGE_NUMBER_MAX_MERGED_LIFE - entry.totalLife) * 1000,
        );
        let mergeStep = 0;
        this.tweens.add({
          targets: entry.label,
          y: entry.label.y - SIDE_DAMAGE_NUMBER_RISE_PX,
          duration: remainingMs,
          onUpdate: (tw) => {
            const next = tw.progress >= 0.72 ? 2 : tw.progress >= 0.4 ? 1 : 0;
            if (next !== mergeStep) {
              mergeStep = next;
              entry.label.setTint(
                parseHexColor(mergeStep === 1 ? PALETTE.oldPaper : PALETTE.copperBrown),
              );
            }
          },
          onComplete: () => this.removeDamageNumber(entry),
        });
        return;
      }
    }

    if (this.damageNumbers.length >= SIDE_MAX_DAMAGE_NUMBERS) {
      const oldest = this.damageNumbers[0];
      if (oldest) {
        this.removeDamageNumber(oldest);
      }
    }

    const startColor = isCrit ? PALETTE.vermilion : damage >= 10 ? PALETTE.lanternYellow : PALETTE.paperWhite;
    const label = addPixelText(this, x, y, `${isCrit ? '暴' : ''}-${formatSideDamageNumber(damage)}`, {
      size: 12,
      color: startColor,
      origin: 0.5,
    }).setDepth(18);
    const entry: DamageNumberEntry = {
      enemyId: enemy.id,
      label,
      amount: damage,
      sinceLastHit: 0,
      totalLife: 0,
    };
    this.damageNumbers.push(entry);
    let step = 0;
    this.tweens.add({
      targets: label,
      y: y - SIDE_DAMAGE_NUMBER_RISE_PX,
      duration: SIDE_DAMAGE_NUMBER_DURATION_MS,
      onUpdate: (tw) => {
        const next = tw.progress >= 0.72 ? 2 : tw.progress >= 0.4 ? 1 : 0;
        if (next !== step) {
          step = next;
          label.setTint(parseHexColor(step === 1 ? PALETTE.oldPaper : PALETTE.copperBrown));
        }
      },
      onComplete: () => this.removeDamageNumber(entry),
    });
  }

  private removeDamageNumber(entry: DamageNumberEntry): void {
    const idx = this.damageNumbers.indexOf(entry);
    if (idx === -1) {
      return;
    }
    this.damageNumbers.splice(idx, 1);
    this.tweens.killTweensOf(entry.label);
    if (entry.label.active) {
      entry.label.destroy();
    }
  }

  /**
   * Shifts the render-only knockback offsets onto enemy sprites. Runs on
   * PRE_RENDER, after World.postUpdate has synced every sprite back to its
   * body and after the final dash POST_UPDATE check (so the sprite is
   * exactly at its logical position here, and no gameplay read sees the
   * shift).
   *
   * The shift must NOT survive into the next frame's PRE_UPDATE: Body
   * preUpdate re-derives the body position from the sprite every frame
   * (updateFromGameObject), so a shifted sprite would drag its physics body
   * along. Restore runs on RENDER — after the scene is drawn, before the
   * next preUpdate — and subtracts exactly the offset recorded here
   * (appliedKnockX/Y), because the dash check can change the live knockX/Y
   * after this shift was applied.
   */
  private applyRenderOffsets(): void {
    for (const enemy of this.enemies) {
      if (enemy.shadow) {
        const body = enemy.sprite.body as Phaser.Physics.Arcade.Body;
        enemy.shadow.setPosition(enemy.sprite.x, body.bottom).setVisible(body.blocked.down || body.touching.down);
      }
      if (enemy.affixTag) {
        enemy.affixTag.setPosition(enemy.sprite.x, enemy.sprite.y - 34);
      }
      if (enemy.knockX !== 0 || enemy.knockY !== 0) {
        enemy.sprite.x += enemy.knockX;
        enemy.sprite.y += enemy.knockY;
      }
      enemy.appliedKnockX = enemy.knockX;
      enemy.appliedKnockY = enemy.knockY;
    }
  }

  /** Restores enemy sprites to their logical (body) positions. Runs on RENDER. */
  private restoreRenderOffsets(): void {
    for (const enemy of this.enemies) {
      if (enemy.appliedKnockX !== 0 || enemy.appliedKnockY !== 0) {
        enemy.sprite.x -= enemy.appliedKnockX;
        enemy.sprite.y -= enemy.appliedKnockY;
      }
      enemy.appliedKnockX = 0;
      enemy.appliedKnockY = 0;
    }
  }

  private hideChargeBar(): void {
    this.chargeBg.setVisible(false);
    this.chargeFill.setVisible(false);
    this.chargeLabel.setVisible(false);
  }

  private locationName(): string {
    return this.roomIndex === 1 ? '杂货巷' : roomName(this.currentTemplate);
  }

  private lastBoonHudSig = '';

  private refreshBoonHudBar(): void {
    const sig = this.boonOrder.map((id) => `${id}:${getBoonLevel(this.boons, id)}`).join(',');
    if (sig === this.lastBoonHudSig) return;
    this.lastBoonHudSig = sig;
    for (const item of this.boonHudItems) {
      item.destroy();
    }
    this.boonHudItems = [];
    if (this.boonOrder.length === 0) {
      const emptyTxt = addPixelText(this, 18, 32, '构筑 [Tab]', {
        size: 12, color: PALETTE.silverBlue, origin: [0, 0.5],
      }).setDepth(22).setScrollFactor(0);
      this.boonHudItems.push(emptyTxt);
      return;
    }
    const visible = this.boonOrder.slice(0, 6);
    visible.forEach((id, idx) => {
      const def = BOON_DEFS[id];
      const lv = getBoonLevel(this.boons, id);
      const bx = 18 + idx * 24;
      const box = this.add.rectangle(bx, 32, 20, 12, 0x10182b)
        .setOrigin(0, 0.5).setStrokeStyle(2, def.borderHex).setDepth(22).setScrollFactor(0);
      const tag = addPixelText(this, bx + 2, 32, `${def.shortTag}${lv}`, {
        size: 12, color: def.color, origin: [0, 0.5],
      }).setDepth(23).setScrollFactor(0);
      this.boonHudItems.push(box, tag);
    });
  }

  private updateHud(): void {
    const hpRatio = this.maxHp > 0 ? Math.max(0, Math.min(1, this.hp / this.maxHp)) : 0;
    this.hpBarFill.setSize(Math.max(0, Math.round(92 * hpRatio)), 8);
    this.hpBarFill.setFillStyle(hpRatio <= 0.3 ? 0xb03a2e : hpRatio <= 0.6 ? 0xe8b34b : 0x4e7a5a);
    this.hpText.setText(`${this.hp}/${this.maxHp}`);
    this.refreshBoonHudBar();
    this.enemiesText.setText(`心魔：${this.enemies.length}`);
    if (this.chain) {
      this.roomText.setText(`${this.locationName()} ${this.roomIndex + 1}/6`);
    }
    this.coinsText.setText(`铜钱：${this.coins}`);
    this.pickupsHudText.setText(`油：${this.lampOil} 核：${this.demonCore}`);
    this.rollHudText.setText(
      this.rollCooldown <= 0 ? '翻身 可用' : `翻身 ${this.rollCooldown.toFixed(1)}s`,
    );
    this.dashHudText.setText(
      this.dashCooldown <= 0 ? '疾攻 可用' : `疾攻 ${this.dashCooldown.toFixed(1)}s`,
    );
    this.formBadgeBg.setFillStyle(this.form === 'sword' ? 0xc9973f : 0x4e7a5a);
    this.formHudText
      .setText(`形态：${this.form === 'sword' ? '剑' : '符'} [Q]`)
      .setTint(this.form === 'sword' ? 0xfbf6e9 : 0x4e7a5a);
    if (this.curse !== null) {
      const def = CURSE_DEFS[this.curse];
      this.curseHudText
        .setText(def.badge)
        .setTint(def.borderHex)
        .setVisible(true);
    } else {
      this.curseHudText.setVisible(false);
    }
    const boss = this.enemies.find((e) => e.kind === 'boss');
    if (boss) {
      const ratio = Math.max(0, Math.min(1, boss.hp / boss.maxHp));
      this.bossBarBg.setVisible(true);
      this.bossBarFill.setSize(Math.max(0, Math.round(312 * ratio)), 8).setVisible(true);
      this.bossBarLabel
        .setText(boss.phase === 2 ? '大心魔 · 狂暴' : '大心魔')
        .setVisible(true);
    } else {
      this.bossBarBg.setVisible(false);
      this.bossBarFill.setVisible(false);
      this.bossBarLabel.setVisible(false);
    }
  }

  private closeResult(): void {
    this.marketCleanup?.();
    this.marketCleanup = undefined;
  }

  private outcome(won: boolean, cause: string): Outcome {
    return {
      id: this.runId, seed: this.runSeed >>> 0, won, cause,
      room: `${this.locationName()} ${this.roomIndex + 1}/6`,
      stageVersion: STAGE_VERSION, slot: this.roomIndex + 1,
      branch: this.chain.slots[2].chosen,
      segment: 1 + this.currentTemplate.segments.filter((x) => this.furthestX >= x).length,
      kills: this.kills, coins: this.coins, oil: this.lampOil, core: this.demonCore,
      elapsedSeconds: Math.round(this.runElapsedSeconds),
      roomIndex: this.roomIndex,
      boons: this.boonOrder.map((id) => ({ name: BOON_DEFS[id].name, level: getBoonLevel(this.boons, id) })),
      evolutions: getUnlockedEvolutions(this.boons).map((id) => EVOLUTION_DEFS[id].name),
    };
  }

  private triggerGameOver(cause = '未知'): void {
    if (this.gameOverTriggered || this.stageCleared) return;
    this.gameOverTriggered = true;
    this.setTouchOverlayEnabled(false);
    updateBestRecord({
      won: false,
      kills: this.kills,
      roomIndex: this.roomIndex,
      elapsedSeconds: Math.round(this.runElapsedSeconds),
    });
    this.scene.start('GameOverScene', { result: this.outcome(false, cause) });
  }

  override update(_time: number, deltaMs: number): void {
    if (this.stageCleared || this.gameOverTriggered || this.physics.world.isPaused) {
      return;
    }

    if (this.doorUsed || this.transitioning) return;
    this.updateDoorPrompt();
    if (this.doorUsed) return; // POST_UPDATE starts the fade before the next physics step.

    const dt = Math.min(deltaMs / 1000, 0.05);
    this.runElapsedSeconds += dt;
    this.playerHurtIframeTimer = Math.max(0, this.playerHurtIframeTimer - dt);
    this.swingCooldown = Math.max(0, this.swingCooldown - dt);
    this.swingVisualTimer = Math.max(0, this.swingVisualTimer - dt);
    this.switchCooldown = Math.max(0, this.switchCooldown - dt);
    this.switchVisualTimer = Math.max(0, this.switchVisualTimer - dt);
    this.talismanCooldown = Math.max(0, this.talismanCooldown - dt);
    this.talismanVisualTimer = Math.max(0, this.talismanVisualTimer - dt);
    this.rollCooldown = Math.max(0, this.rollCooldown - dt);
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);

    if (this.playerFlashTimer > 0) {
      this.playerFlashTimer = Math.max(0, this.playerFlashTimer - dt);
    }

    // 数字方向键与触屏摇杆模拟值合并后钳制到 [-1, 1], 再乘 PLAYER_SPEED。
    const digitalMove =
      (this.keyD.isDown || this.keyRight.isDown ? 1 : 0) -
      (this.keyA.isDown || this.keyLeft.isDown ? 1 : 0);
    const moveInput = Phaser.Math.Clamp(digitalMove + this.touchMoveX, -1, 1);
    this.setCameraScroll(this.scrollCamera.update(this.player.x, Math.sign(moveInput), this.currentTemplate.width, deltaMs));
    this.furthestX = Math.max(this.furthestX, this.player.x);

    // 触屏边缘标志 (翻滚/疾攻): 与 JustDown 一并读, 读后每帧清掉 (无论是否触发, 不滞留)。
    // 注意 JustDown 是破坏性读取 (读一次即清, 松键时也清): 跳跃的 JustDown
    // 在此统一读一次、记进 110ms 输入缓冲 (play-fix r1), 不再只在普通移动
    // 分支里读——否则翻滚/疾攻期间短按的跳在动作结束前就过期丢失。
    // 翻滚/疾攻期间缓冲顺延 (每帧续到动作结束 +110ms), 保住 B3 的滚中按跳行为:
    // 旧版边沿在动作期间不被读、自然保留到动作结束, 新缓冲须等效。
    const rollQueued =
      Phaser.Input.Keyboard.JustDown(this.keyShift) || this.touchRollPressed;
    const dashQueued = Phaser.Input.Keyboard.JustDown(this.keyL) || this.touchDashPressed;
    this.touchRollPressed = false;
    this.touchDashPressed = false;

    const jumpEdge =
      Phaser.Input.Keyboard.JustDown(this.keyK) ||
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      this.touchJumpPressed;
    this.touchJumpPressed = false;
    if (jumpEdge) {
      this.jumpBufferUntilMs = this.time.now + SIDE_INPUT_BUFFER_MS;
    }
    if (this.jumpBufferUntilMs > 0 && this.time.now > this.jumpBufferUntilMs) {
      this.jumpBufferUntilMs = 0;
    }
    // 修整 B1: 轻击缓冲有效期按下时一次记死, 动作期间冻结不走表
    // (翻滚/疾攻结束的同一帧消费处先于下一帧的过期检查, 短按不丢);
    // 只续跳跃缓冲 (已锁定的 B3 滚中按跳行为不动), 轻击缓冲不再逐帧续期。
    if (
      this.attackBufferUntilMs > 0 &&
      this.rollTimer <= 0 &&
      this.dashTimer <= 0 &&
      performance.now() > this.attackBufferUntilMs
    ) {
      this.attackBufferUntilMs = 0;
    }
    if (this.rollTimer > 0 || this.dashTimer > 0) {
      // 动作期间跳跃缓冲不走表: 顺延到动作结束, 结束时仍有 110ms 可执行。
      if (this.jumpBufferUntilMs > 0) {
        this.jumpBufferUntilMs = this.time.now + SIDE_INPUT_BUFFER_MS;
      }
    }
    // 下+跳穿平台计时到: 恢复玩家-平台碰撞 (玩家此时已落到平台之下)。
    if (
      this.dropThroughUntilMs > 0 &&
      this.time.now >= this.dropThroughUntilMs
    ) {
      this.dropThroughUntilMs = 0;
      this.playerPlatformCollider.active = true;
    }

    const body = this.player.body as Phaser.Physics.Arcade.Body;

    // Finish the previous frame's dash: its last step has now been consumed
    // by physics, so restore gravity and angle before normal movement sets
    // the velocity. The final hit check runs on POST_UPDATE, after the
    // physics world syncs sprite positions: bounds read in update() still
    // show the pre-final-step positions, so enemies overlapped only at the
    // dash endpoint would otherwise be missed.
    if (this.dashCleanupPending) {
      this.dashCleanupPending = false;
      body.setAllowGravity(true);
      this.player.setAngle(0);
      // 换房会让挂起的回调失效 (代次对不上就跳过, 不对新房的敌人做判定)。
      const generation = this.roomGeneration;
      this.events.once(Phaser.Scenes.Events.POST_UPDATE, () => {
        if (!this.gameOverTriggered && !this.transitioning && generation === this.roomGeneration) {
          this.checkDashHits();
        }
      });
    }

    // Roll (Shift): defensive dodge with i-frames
    if (
      rollQueued &&
      this.rollCooldown <= 0 &&
      this.rollTimer <= 0 &&
      this.dashTimer <= 0
    ) {
      this.jHeld = false;
      this.lightFiredThisHold = false;
      this.attackBufferUntilMs = 0;
      this.hideChargeBar();
      if (moveInput !== 0) {
        this.facing = moveInput > 0 ? 1 : -1;
      }
      this.rollDir = this.facing;
      this.rollTimer = SIDE_ROLL_DURATION;
      this.rollCooldown = (SIDE_ROLL_COOLDOWN - this.levels.roll * 0.25) * this.boonMods.rollCooldownMult;
      if (this.boonMods.rollEchoDamage > 0) {
        this.spawnRollEcho(this.player.x, this.player.y, this.boonMods.rollEchoDamage);
      }
      this.cancelSquash();
    }

    // Dash Attack (L): offensive lunge piercing enemies
    if (
      dashQueued &&
      this.dashCooldown <= 0 &&
      this.dashTimer <= 0 &&
      this.rollTimer <= 0
    ) {
      this.jHeld = false;
      this.lightFiredThisHold = false;
      this.attackBufferUntilMs = 0;
      this.hideChargeBar();
      if (moveInput !== 0) {
        this.facing = moveInput > 0 ? 1 : -1;
      }
      this.dashDir = this.facing;
      this.dashTimer = SIDE_DASH_DURATION;
      this.dashCooldown = SIDE_DASH_COOLDOWN * this.boonMods.dashCooldownMult;
      this.dashHitIds.clear();
      if (this.boonMods.dashCritMult > 1) {
        this.dashCritReady = true;
      }
      if (this.boonMods.hasShadowStep && this.boonMods.rollEchoDamage > 0) {
        this.spawnRollEcho(this.player.x, this.player.y, this.boonMods.rollEchoDamage);
      }
      body.setAllowGravity(false);
      this.cancelSquash();
      playSound('swing');
    }

    // One roll interval drives both speed and i-frames. The contact check in
    // this update sees positions from the previous physics step (sprites
    // sync in POST_UPDATE), so i-frames must still hold on the first update
    // after the roll timer hits zero: that update's check covers the last
    // roll-speed step. The grace flag is consumed after one update.
    this.rollActiveThisFrame = this.rollTimer > 0 || this.rollJustEnded;
    this.rollJustEnded = false;
    if (this.rollTimer > 0) {
      this.rollTimer = Math.max(0, this.rollTimer - dt);
      if (this.rollTimer === 0) {
        this.rollJustEnded = true;
        this.player.setAlpha(1);
        this.player.setAngle(0);
      }
    }

    if (this.rollTimer > 0) {
      body.setVelocityX(this.rollDir * SIDE_ROLL_SPEED);
      this.player.setAlpha(0.55);
      this.player.setAngle(this.rollDir * 14);
    } else if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
      body.setVelocity(this.dashDir * SIDE_DASH_SPEED, 0);
      this.player.setAngle(this.dashDir * 8);
      this.checkDashHits();
      if (this.dashTimer === 0) {
        this.dashCleanupPending = true;
      }
    } else {
      if (moveInput !== 0) {
        this.facing = moveInput > 0 ? 1 : -1;
      }
      body.setVelocityX(moveInput * PLAYER_SPEED);

      // play-fix r1: 跳跃消费输入缓冲 (update 顶部已统一读边沿并记缓冲)。
      // 着地时刷新离地宽限起点; 缓冲内且着地或在 80ms 宽限内则起跳。
      // 下+跳: 脚下确为单向平台时穿下 (地面上按跳仍正常起跳)。
      if (body.blocked.down) {
        this.lastGroundedMs = this.time.now;
        this.airJumpsUsed = 0;
      }
      if (this.jumpBufferUntilMs > 0) {
        const grounded = body.blocked.down;
        const coyote = this.time.now - this.lastGroundedMs <= SIDE_COYOTE_MS;
        if (grounded || coyote) {
          this.jumpBufferUntilMs = 0;
          // 修整 B2: 每次着地只提供一次起跳机会——起跳/下穿即消费离地宽限
          // (置为过期值), 空中二次跳与下穿后立即跳均无效。
          this.lastGroundedMs = this.time.now - SIDE_COYOTE_MS - 1;
          const downHeld = this.keyS.isDown || this.keyArrowDown.isDown;
          if (downHeld && grounded && this.isStandingOnPlatform()) {
            this.dropThroughUntilMs = this.time.now + SIDE_DROP_THROUGH_MS;
            this.playerPlatformCollider.active = false;
          } else {
            body.setVelocityY(SIDE_JUMP_VELOCITY);
            this.spawnDust(this.player.x, this.player.y + 20, 3);
            this.startSquash('crouch');
          }
        } else if (this.airJumpsUsed < this.boonMods.extraAirJumps) {
          this.jumpBufferUntilMs = 0;
          this.airJumpsUsed += 1;
          body.setVelocityY(SIDE_JUMP_VELOCITY * 0.92);
          this.spawnDust(this.player.x, this.player.y + 20, 4);
          this.startSquash('crouch');
          if (this.boonMods.airJumpShockDamage > 0) {
            const jBox = new Phaser.Geom.Rectangle(this.player.x - 42, this.player.y - 24, 84, 56);
            for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
              const enemy = this.enemies[i];
              if (Phaser.Geom.Intersects.RectangleToRectangle(jBox, this.bodyBounds(enemy.sprite))) {
                this.damageEnemy(enemy, i, this.boonMods.airJumpShockDamage, this.facing, false, 0.14);
              }
            }
          }
        }
      }
    }

    this.player.setFlipX(this.facing < 0);

    // Landing: dust at the feet, plus a squash when landing clean
    // (not mid-roll / mid-dash, where angle and alpha already carry it).
    const groundedNow = body.blocked.down;
    if (this.wasAirborne && groundedNow) {
      this.spawnDust(this.player.x, this.player.y + 20, 4);
      if (this.isAirPlunging) {
        this.isAirPlunging = false;
        this.triggerAirPlungeImpact();
      }
      if (this.rollTimer <= 0 && this.dashTimer <= 0) {
        this.startSquash('land');
      }
    }
    this.wasAirborne = !groundedNow;

    // Afterimages: roll leaves faint ghosts, dash leaves stretched ghosts
    // plus speed lines — the two verbs read differently at the same speed.
    if (this.rollTimer > 0) {
      this.afterimageTimer += dt;
      if (this.afterimageTimer >= SIDE_AFTERIMAGE_INTERVAL_SECONDS) {
        this.afterimageTimer = 0;
        this.spawnAfterimage();
      }
    } else if (this.dashTimer > 0) {
      this.afterimageTimer += dt;
      if (this.afterimageTimer >= SIDE_AFTERIMAGE_INTERVAL_SECONDS) {
        this.afterimageTimer = 0;
        this.spawnAfterimage();
      }
      this.speedLineTimer += dt;
      if (this.speedLineTimer >= 0.05) {
        this.speedLineTimer = 0;
        this.spawnSpeedLine();
      }
    } else {
      this.afterimageTimer = 0;
      this.speedLineTimer = 0;
    }

    // play-fix r1: 缓冲的轻击在冷却/翻滚/疾攻结束后补出 (按下即出的同款判定)。
    // 修整 B1: 仍按住到动作结束时不自动补刀 (蓄力在进行中, 松手时按蓄力时长结算)。
    if (
      this.attackBufferUntilMs > 0 &&
      this.form === 'sword' &&
      !this.lightFiredThisHold &&
      !this.jHeld &&
      this.swingCooldown <= 0 &&
      this.rollTimer <= 0 &&
      this.dashTimer <= 0 &&
      this.activeOverlay === null &&
      !this.gameOverTriggered &&
      !this.stageCleared
    ) {
      this.attackBufferUntilMs = 0;
      this.performSwordStrike(false);
      this.lightFiredThisHold = true;
    }

    // play-fix r1: 首房 Q 提示跟随玩家 (切形态或换房时销毁)。
    if (this.qHintText?.active) {
      this.qHintText.setPosition(this.player.x, this.player.y - 64);
    }

    // Hold-J: sword form charges; talisman form auto-fires on cooldown without charging
    if (this.form === 'talisman') {
      if (this.jHeld) {
        this.jHeld = false;
        this.jHoldStartMs = 0;
        this.hideChargeBar();
      }
      if (
        ((this.keyJDown && this.keyJ.isDown) || this.touchJDown) &&
        this.talismanCooldown <= 0 &&
        this.rollTimer <= 0 &&
        this.dashTimer <= 0 &&
        !this.stageCleared
      ) {
        this.performTalismanAttack();
      }
    } else if (this.jHeld) {
      if (!this.keyJ.isDown && !this.touchJDown) {
        this.releaseSwordAttack();
      } else {
        const heldMs = performance.now() - this.jHoldStartMs;
        const ratio = Math.min(1, heldMs / (SIDE_CHARGE_MS * this.boonMods.chargeTimeMult));
        const barY = this.player.y - 38;
        this.chargeBg.setPosition(this.player.x, barY).setVisible(true);
        this.chargeFill
          .setPosition(this.player.x - 20, barY)
          .setSize(Math.max(2, Math.round(40 * ratio)), 4)
          .setFillStyle(ratio >= 1 ? 0xe8b34b : 0xf2e3c6)
          .setVisible(true);
        this.chargeLabel
          .setPosition(this.player.x, barY - 11)
          .setText(ratio >= 1 ? '蓄满' : '蓄力')
          .setTint(ratio >= 1 ? 0xe8b34b : 0xf2e3c6)
          .setVisible(true);
      }
    }

    this.updateSquash(dt);
    this.updateDamageNumbers(dt);
    this.updatePlayerTexture(moveInput !== 0 && body.blocked.down, dt);
    this.updateTalismanProjectiles(dt);
    this.updateTraps(dt);
    this.updateRollEchoes(dt);
    if (this.stageCleared) return;
    this.stepGround(body);
    this.updateEnemies(dt);
    this.previousEncounterX = body.center.x;
    this.updateEnemyBolts(dt);
    if (this.gameOverTriggered) return;
    this.updateCoinDrops(dt);
    this.updateShopPrompt();
    this.updateHud();
  }

  private checkDashHits(): void {
    // Dash is an attack, not contact damage: its reach is the visual sweep
    // (S1 behaviour). The player's sprite bounds are the 8-degree dash
    // angle AABB (~68px wide) and the enemy's are its unshifted 64px sprite
    // bounds — a body-bounds check here would cut the reach to 28px and let
    // the dash pass visibly through an enemy without hitting. Contact damage
    // (updateEnemies) keeps body bounds; the render shift is applied on
    // PRE_RENDER, after this check, so getBounds() here is always unshifted.
    const pBounds = this.player.getBounds();
    this.hitTrapsInBox(pBounds);
    let hitAny = false;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (this.dashHitIds.has(enemy.id)) {
        continue;
      }
      if (Phaser.Geom.Intersects.RectangleToRectangle(pBounds, enemy.sprite.getBounds())) {
        this.dashHitIds.add(enemy.id);
        hitAny = true;
        const eBody = enemy.sprite.body as Phaser.Physics.Arcade.Body;
        this.spawnDashSparks(eBody.center.x, eBody.center.y);
        this.damageEnemy(enemy, i, this.getDashDamage(), this.dashDir, false, 0.15);
      }
    }
    if (hitAny) {
      playSound('hit');
    }
  }

  private triggerAirPlungeImpact(): void {
    const width = Math.round(AIR_PLUNGE_SPEC.width * this.boonMods.slashRangeMult);
    const height = AIR_PLUNGE_SPEC.height;
    const damage = this.roundDmg(
      (AIR_PLUNGE_SPEC.damage + this.levels.light + this.swordDamageBonus) *
        this.boonMods.airAttackMult *
        this.getGlobalDamageMult(),
    );
    const box = new Phaser.Geom.Rectangle(
      this.player.x - width / 2,
      this.player.y - height / 2 + 12,
      width,
      height,
    );
    this.cameras.main.shake(90, 0.007, true);
    this.spawnDust(this.player.x - 24, this.player.y + 20, 4);
    this.spawnDust(this.player.x + 24, this.player.y + 20, 4);
    const shock = this.add.rectangle(this.player.x, this.player.y + 18, width, 10, 0xe8b34b).setDepth(12);
    this.time.delayedCall(70, () => {
      if (shock.active) shock.setFillStyle(0xd9a066).setSize(width, 6);
    });
    this.time.delayedCall(140, () => {
      if (shock.active) shock.destroy();
    });
    let hitCount = 0;
    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];
      if (Phaser.Geom.Intersects.RectangleToRectangle(box, this.bodyBounds(enemy.sprite))) {
        hitCount += 1;
        const dir = enemy.sprite.x >= this.player.x ? 1 : -1;
        this.damageEnemy(enemy, i, damage, dir, true, AIR_PLUNGE_SPEC.stunDuration, true);
      }
    }
    this.hitTrapsInBox(box);
    if (hitCount > 0) {
      playSound('hit');
      this.applyHitstop(AIR_PLUNGE_SPEC.hitstopMs);
    }
  }

  /** Small gold spark burst where a dash-attack connects (no hitstop: dash stays fast). */
  private spawnDashSparks(x: number, y: number): void {
    for (let i = 0; i < 5; i += 1) {
      const angle = (Math.PI * 2 * i) / 5 - Math.PI / 2;
      const dist = 14 + (i % 2) * 6;
      const p = this.add.rectangle(x, y, 4, 4, 0xf2e3c6).setDepth(13);
      let step = 0;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        duration: 150,
        onUpdate: (tw) => {
          const next = tw.progress >= 0.6 ? 1 : 0;
          if (next !== step) {
            step = next;
            p.setFillStyle(0xe8b34b).setSize(2, 2);
          }
        },
        onComplete: () => p.destroy(),
      });
    }
  }

  private updatePlayerTexture(walkingOnGround: boolean, dt: number): void {
    // 优先级: 受击 > 翻滚 > 疾攻 > 挥剑 > 蓄力 > 空中 > 行走 > 待机。
    if (this.playerFlashTimer > 0) {
      this.player.setTexture('player_hurt_1');
      return;
    }
    if (this.rollTimer > 0) {
      // 翻滚 0.3s, 按剩余时间分三段。
      this.player.setTexture(
        this.rollTimer > 0.2 ? 'player_roll_1' : this.rollTimer > 0.1 ? 'player_roll_2' : 'player_roll_3',
      );
      return;
    }
    if (this.dashTimer > 0) {
      // 疾攻 0.18s, 每帧 0.09s。
      this.player.setTexture(this.dashTimer > 0.09 ? 'player_dash_1' : 'player_dash_2');
      return;
    }
    if (this.switchVisualTimer > 0) {
      // 换形 0.24s, 每帧 0.12s。
      const elapsed = Math.max(0, SIDE_SWITCH_VISUAL_DURATION - this.switchVisualTimer);
      this.player.setTexture(
        elapsed < SIDE_SWITCH_FRAME_SECONDS ? 'player_switch_1' : 'player_switch_2',
      );
      return;
    }
    if (this.talismanVisualTimer > 0) {
      // 符纸攻击 0.24s, 每帧 0.12s。
      const elapsed = Math.max(0, SIDE_TALISMAN_VISUAL_DURATION - this.talismanVisualTimer);
      this.player.setTexture(
        elapsed < SIDE_TALISMAN_FRAME_SECONDS ? 'player_talisman_1' : 'player_talisman_2',
      );
      return;
    }
    if (this.swingVisualTimer > 0) {
      // 按已流逝时间分三段 (轻击总 0.16s / 重击总 0.22s)。
      const elapsed = Math.max(0, this.swingVisualTotal - this.swingVisualTimer);
      const third = this.swingVisualTotal / 3;
      if (this.swingHeavy) {
        this.player.setTexture(
          elapsed < third ? 'player_heavy_1' : elapsed < third * 2 ? 'player_heavy_2' : 'player_heavy_3',
        );
      } else {
        this.player.setTexture(
          elapsed < third ? 'player_swing_1' : elapsed < third * 2 ? 'player_swing_2' : 'player_swing_3',
        );
      }
      return;
    }
    if (this.jHeld) {
      // 蓄力时长与蓄力条同一来源: performance.now() - jHoldStartMs
      // (jHoldStartMs 记的是 DOM keydown 的 event.timeStamp, 与 performance.now() 同源;
      // 绝不混用场景时钟 this.time.now)。
      const heldMs = performance.now() - this.jHoldStartMs;
      this.player.setTexture(heldMs < 250 ? 'player_charge_1' : 'player_charge_2');
      return;
    }
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    if (!body.blocked.down) {
      // 空中 (非挥剑/翻滚/疾攻): 起跳蹲 / 落地蹲按 squashPhase, 其余按 vy 方向。
      if (this.squashPhase === 'crouch') {
        this.player.setTexture('player_jump_1');
      } else if (this.squashPhase === 'land') {
        this.player.setTexture('player_jump_4');
      } else {
        this.player.setTexture(body.velocity.y < 0 ? 'player_jump_2' : 'player_jump_3');
      }
      return;
    }
    if (walkingOnGround) {
      this.walkTimer += dt;
      if (this.walkTimer >= 0.08) {
        this.walkTimer = 0;
        this.walkFrameIndex = (this.walkFrameIndex + 1) % 6;
      }
      this.player.setTexture(`player_walk_${this.walkFrameIndex + 1}`);
      return;
    }
    // 待机: 按场景时钟每 0.6s 交替 idle / idle_2。
    this.player.setTexture(Math.floor(this.time.now / 600) % 2 === 0 ? 'player_idle' : 'player_idle_2');
  }

  private updateEnemies(dt: number): void {
    const invulnerable = this.rollActiveThisFrame;
    const pBounds = this.bodyBounds(this.player);

    for (const enemy of this.enemies) {
      const encounter = this.encounters.get(enemy);
      if (encounter && !encounter.active) {
        const playerX = pBounds.centerX;
        const min = Math.min(this.previousEncounterX, playerX);
        const max = Math.max(this.previousEncounterX, playerX);
        if (max < encounter.trigger - encounter.range ||
            encounter.range > 0 && min > encounter.trigger + encounter.range) continue;
        encounter.active = true;
        if (enemy.kind === 'boss') {
          (this.player.body as Phaser.Physics.Arcade.Body).setBoundsRectangle(this.bossBounds);
        }
      }
      enemy.contactCooldown = Math.max(0, enemy.contactCooldown - dt);

      // Render-only knockback offset decays back to zero.
      const decayed = decaySideKnockbackOffset(enemy.knockX, enemy.knockY, dt);
      enemy.knockX = decayed.x;
      enemy.knockY = decayed.y;

      if (enemy.flashTimer > 0) {
        enemy.flashTimer = Math.max(0, enemy.flashTimer - dt);
      }
      if (enemy.attackFlashTimer > 0) {
        enemy.attackFlashTimer = Math.max(0, enemy.attackFlashTimer - dt);
      }
      if (enemy.boltTimer > 0) {
        enemy.boltTimer = Math.max(0, enemy.boltTimer - dt);
      }

      const eBody = enemy.sprite.body as Phaser.Physics.Arcade.Body;
      const dx = this.player.x - enemy.sprite.x;
      const dy = this.player.y - enemy.sprite.y;
      // 近战追敌在身体盒边停手 (SIDE_ENEMY_CHASE_STANDOFF = 24): 走到
      // 24px 即停; 被冲锋/分离/玩家穿身顶进 24px 以内时, 退回 24px 而不是
      // 赖在玩家正中心 (旧死区 |dx| < 6 的隐形怪回归)。
      // dx === 0 时按 id 定边, 与分离的平局处理一致。
      let dir: number;
      if (Math.abs(dx) > SIDE_ENEMY_CHASE_STANDOFF) {
        dir = dx > 0 ? 1 : -1;
      } else if (Math.abs(dx) < SIDE_ENEMY_CHASE_STANDOFF) {
        dir = dx === 0 ? (enemy.id % 2 === 0 ? 1 : -1) : dx > 0 ? -1 : 1;
      } else {
        dir = 0;
      }

      if (enemy.frozen) {
        eBody.setVelocityX(0);
      } else if (enemy.stunTimer > 0) {
        enemy.stunTimer = Math.max(0, enemy.stunTimer - dt);
        if (enemy.stunTimer === 0) {
          eBody.setVelocityX(0);
        }
      } else {
        this.updateEnemyAi(enemy, eBody, dx, dy, dir, dt);
        if (encounter) {
          const x = eBody.center.x;
          eBody.setVelocityX(Phaser.Math.Clamp(eBody.velocity.x,
            Math.min(0, encounter.left - x) / dt, Math.max(0, encounter.right - x) / dt));
        }
      }

      // 纹理优先级: 受击剪影 > Boss 发弹 > 冲锋 > 蓄势 > 攻击帧 > 行走帧。
      // 1.18 倍受击缩放只在行走帧恢复 (攻击闪光期间保持放大, 闪完回落)。
      const p2 = enemy.kind === 'boss' && enemy.phase === 2;
      if (enemy.flashTimer > 0) {
        enemy.sprite.setTexture(enemyHitTextureKey(enemy.kind));
      } else if (enemy.boltTimer > 0 && enemy.kind === 'boss') {
        enemy.sprite.setTexture(p2 ? 'enemy_boss_p2_bolt_1' : 'enemy_boss_bolt_1');
      } else if (enemy.lungeTimer > 0 && (enemy.kind === 'swift' || enemy.kind === 'boss' || enemy.kind === 'elite')) {
        if (enemy.kind === 'swift') {
          enemy.sprite.setTexture('enemy_swift_lunge_1');
        } else if (enemy.kind === 'elite') {
          // play-fix r1: 精英短冲用攻击帧, 预教看得见。
          enemy.sprite.setTexture('enemy_elite_attack_1');
        } else {
          // 前段头肩先出，后段背纸追上。沿用冲锋计时，只切纹理。
          const frame = enemy.lungeTimer > 0.26 ? 1 : 2;
          enemy.sprite.setTexture(p2 ? `enemy_boss_p2_lunge_${frame}` : `enemy_boss_lunge_${frame}`);
        }
      } else if (enemy.windupTimer > 0 && (enemy.kind === 'swift' || enemy.kind === 'boss' || enemy.kind === 'elite')) {
        enemy.sprite.setTexture(
          enemy.kind === 'swift'
            ? 'enemy_swift_windup_1'
            : enemy.kind === 'elite'
              ? 'enemy_elite_attack_1'
              : p2
                ? 'enemy_boss_p2_windup_1'
                : 'enemy_boss_windup_1',
        );
      } else if (enemy.attackFlashTimer > 0) {
        // 有专属攻击帧的种用攻击帧; swift/boss 保持剪影。
        if (
          enemy.kind === 'paper' ||
          enemy.kind === 'lantern' ||
          enemy.kind === 'shooter' ||
          enemy.kind === 'elite'
        ) {
          enemy.sprite.setTexture(`enemy_${enemy.kind}_attack_1`);
        } else {
          enemy.sprite.setTexture(enemyHitTextureKey(enemy.kind));
        }
      } else {
        // 行走帧: 按种类的帧时交替 walk_1/walk_2, 用场景时钟 + id 错相, 不新增逐敌计时器。
        const walkIntervalMs =
          enemy.kind === 'paper'
            ? 200
            : enemy.kind === 'lantern'
              ? 250
              : enemy.kind === 'swift'
                ? 120
                : enemy.kind === 'shooter'
                  ? 250
                  : enemy.kind === 'elite'
                    ? 300
                    : 450;
        const walkFrame =
          Math.floor((this.time.now + enemy.id * walkIntervalMs * 0.5) / walkIntervalMs) % 2 === 0
            ? 1
            : 2;
        enemy.sprite.setTexture(
          enemy.kind === 'boss'
            ? p2
              ? `enemy_boss_p2_walk_${walkFrame}`
              : `enemy_boss_walk_${walkFrame}`
            : `enemy_${enemy.kind}_walk_${walkFrame}`,
        );
        if (Math.abs(enemy.sprite.scaleX - enemy.baseScale) > 0.001) {
          this.setEnemyVisualScale(enemy.sprite, enemy.baseScale);
        }
      }

      if (
        !invulnerable &&
        enemy.contactCooldown <= 0 &&
        rectsStrictlyOverlap(pBounds, this.bodyBounds(enemy.sprite))
      ) {
        // play-fix r1: Boss 静态接触不再扣血, 伤害只集中到冲撞 (每段冲撞只扣一次 4)。
        // 普通怪接触 1/1.75s 不动。
        if (enemy.kind === 'boss' && enemy.lungeTimer <= 0) {
          continue;
        }
        if (enemy.kind === 'boss' && enemy.lungeHitDone) {
          continue;
        }
        enemy.contactCooldown = enemy.attackCooldown;
        enemy.attackFlashTimer = 0.18;
        // 接触攻击即刻换攻击帧 (与下一帧纹理块的 attackFlash 分支一致):
        // 有专属攻击帧的种用攻击帧, swift/boss 用剪影; 保持整数像素网格不放大。
        if (
          enemy.kind === 'paper' ||
          enemy.kind === 'lantern' ||
          enemy.kind === 'shooter' ||
          enemy.kind === 'elite'
        ) {
          enemy.sprite.setTexture(`enemy_${enemy.kind}_attack_1`);
        } else {
          enemy.sprite.setTexture(enemyHitTextureKey(enemy.kind));
        }
        this.setEnemyVisualScale(enemy.sprite, enemy.baseScale);
        this.spawnContactAttackSpark(
          (this.player.x + eBody.center.x) / 2,
          (this.player.y + eBody.center.y) / 2,
        );
        this.contactSignals.push({ enemyId: enemy.id, timeMs: Math.round(this.time.now) });
        if (this.contactSignals.length > 32) {
          this.contactSignals.shift();
        }
        if (enemy.kind === 'boss') {
          enemy.lungeHitDone = true;
        }
        this.applyPlayerDamage(this.getEnemyContactDamage(enemy.contactDamage),
          `${ENEMY_NAMES[enemy.kind]}·${enemy.lungeTimer > 0 ? '冲撞' : '接触'}`);
        if (enemy.affix === 'vampiric' && enemy.hp > 0 && enemy.hp < enemy.maxHp) {
          enemy.hp = Math.min(enemy.maxHp, enemy.hp + AFFIX_VAMPIRIC_HEAL);
          this.spawnFloatingNumber(enemy.sprite.x, enemy.sprite.y - 28, `+${AFFIX_VAMPIRIC_HEAL}`, PALETTE.jadeGreen);
        }
        if (this.gameOverTriggered) {
          return;
        }
      }
    }

    this.applyEnemySeparation();
  }

  /**
   * 怪与怪水平分离: 同高度层敌人不许叠团遮挡, 硬直/冻结怪保持定身不参与分离。
   * 按可见宽度分 (不是身体盒 28px): 身体盒分开时精灵仍重叠 16px 以上,
   * 白底贴图糊成一团、画面只见 1 只 (live 回归, 见 tests/e2e/clump.spec.ts)。
   * 接触判定仍用身体盒, 伤害数值不动。
   */
  private applyEnemySeparation(): void {
    const minWallX = SIDE_WALL_WIDTH + 16;
    const maxWallX = this.currentTemplate.width - SIDE_WALL_WIDTH - 16;
    for (let pass = 0; pass < 4; pass += 1) {
      let moved = false;
      for (let i = 0; i < this.enemies.length; i += 1) {
        const a = this.enemies[i];
        const aPinned = a.frozen || a.stunTimer > 0;
        const ba = a.sprite.body as Phaser.Physics.Arcade.Body;
        for (let j = i + 1; j < this.enemies.length; j += 1) {
          const b = this.enemies[j];
          const bPinned = b.frozen || b.stunTimer > 0;
          if (aPinned && bPinned) {
            continue;
          }
          const bb = b.sprite.body as Phaser.Physics.Arcade.Body;
          // 垂直方向用实际盒边判断是否真正相交 (不固定 40): 两个 46 高的盒子
          // 中心高差 40–46px 时仍重叠, 旧阈值会漏掉。
          if (ba.bottom <= bb.top || bb.bottom <= ba.top) {
            continue;
          }
          // 视觉分离: 可见宽度之和的一半 + 空隙 + 余量。身体盒 (28px) 只管接触判定,
          // 怪与怪之间按这个距离站, 画面上才是分开的个体。余量让静息间距恒在
          // 验收阈值之上, 不被帧间逼近 (疾纸人冲锋约 3px/帧) 瞬时越线。
          const minSep =
            (a.visualWidth + b.visualWidth) * 0.5 +
            SIDE_ENEMY_VISUAL_GAP +
            SIDE_ENEMY_SEPARATION_MARGIN;
          const dx = ba.center.x - bb.center.x;
          const absDx = Math.abs(dx);
          if (absDx >= minSep) {
            continue;
          }
          const overlap = minSep - absDx;
          const pushDir = dx === 0 ? (a.id < b.id ? -1 : 1) : dx > 0 ? 1 : -1;
          const prevAx = a.sprite.x;
          const prevBx = b.sprite.x;

          if (aPinned) {
            b.sprite.x = Phaser.Math.Clamp(b.sprite.x - pushDir * overlap, minWallX, maxWallX);
            bb.updateFromGameObject();
            // 墙夹角: 单侧位移被墙截断、仍重叠时, 试另一侧 (硬直怪保持原位)。
            if (Math.abs(ba.center.x - bb.center.x) < minSep) {
              const otherSideX = Phaser.Math.Clamp(
                ba.center.x + pushDir * minSep,
                minWallX,
                maxWallX,
              );
              if (Math.abs(otherSideX - ba.center.x) >= minSep) {
                b.sprite.x = otherSideX;
                bb.updateFromGameObject();
              }
            }
          } else if (bPinned) {
            a.sprite.x = Phaser.Math.Clamp(a.sprite.x + pushDir * overlap, minWallX, maxWallX);
            ba.updateFromGameObject();
            if (Math.abs(ba.center.x - bb.center.x) < minSep) {
              const otherSideX = Phaser.Math.Clamp(
                bb.center.x - pushDir * minSep,
                minWallX,
                maxWallX,
              );
              if (Math.abs(otherSideX - bb.center.x) >= minSep) {
                a.sprite.x = otherSideX;
                ba.updateFromGameObject();
              }
            }
          } else {
            const half = overlap * 0.5;
            a.sprite.x = Phaser.Math.Clamp(prevAx + pushDir * half, minWallX, maxWallX);
            b.sprite.x = Phaser.Math.Clamp(prevBx - pushDir * half, minWallX, maxWallX);
            // 靠墙截断时把未推开的余量让位给另一侧, 防止贴墙长期重叠。
            const movedA = Math.abs(a.sprite.x - prevAx);
            const movedB = Math.abs(b.sprite.x - prevBx);
            const rem = overlap - movedA - movedB;
            if (rem > 0.01) {
              if (movedA < half - 0.01) {
                b.sprite.x = Phaser.Math.Clamp(b.sprite.x - pushDir * rem, minWallX, maxWallX);
              } else if (movedB < half - 0.01) {
                a.sprite.x = Phaser.Math.Clamp(a.sprite.x + pushDir * rem, minWallX, maxWallX);
              }
            }
          }

          ba.updateFromGameObject();
          bb.updateFromGameObject();
          if (pass === 0) {
            // 按实际位移方向加分离加速度: 越过硬直怪到另一侧时, 速度方向跟着走。
            if (!aPinned) {
              const dirA = Math.sign(a.sprite.x - prevAx) || pushDir;
              ba.setVelocityX(ba.velocity.x + dirA * 65);
            }
            if (!bPinned) {
              const dirB = Math.sign(b.sprite.x - prevBx) || -pushDir;
              bb.setVelocityX(bb.velocity.x + dirB * 65);
            }
          }
          moved = true;
        }
      }
      if (!moved) {
        break;
      }
    }
  }


  private updateEnemyAi(
    enemy: EnemyUnit,
    eBody: Phaser.Physics.Arcade.Body,
    dx: number,
    dy: number,
    dir: number,
    dt: number,
  ): void {
    const faceDir = dx >= 0 ? 1 : -1;
    if (enemy.kind === 'swift') {
      enemy.aiTimer = Math.max(0, enemy.aiTimer - dt);
      if (enemy.lungeTimer > 0) {
        enemy.lungeTimer = Math.max(0, enemy.lungeTimer - dt);
        eBody.setVelocityX(enemy.lungeDir * enemy.speed * 2.2);
        enemy.sprite.setFlipX(enemy.lungeDir < 0);
        return;
      }
      if (enemy.windupTimer > 0) {
        enemy.windupTimer = Math.max(0, enemy.windupTimer - dt);
        eBody.setVelocityX(0);
        enemy.sprite.setFlipX(faceDir < 0);
        if (enemy.windupTimer === 0) {
          enemy.lungeTimer = 0.28;
          enemy.aiTimer = 2.2;
          enemy.lungeDir = faceDir;
        }
        return;
      }
      if (Math.abs(dx) < 180 && Math.abs(dy) < 48 && enemy.aiTimer <= 0) {
        enemy.windupTimer = 0.25;
        eBody.setVelocityX(0);
        return;
      }
      eBody.setVelocityX(dir * enemy.speed);
      if (dir !== 0) {
        // 退回停手距离时仍面向玩家 (dir 此时背向玩家)。
        enemy.sprite.setFlipX(faceDir < 0);
      }
      return;
    }

    if (enemy.kind === 'shooter') {
      enemy.aiTimer = Math.max(0, enemy.aiTimer - dt);
      const dist = Math.abs(dx);
      if (dist > SHOOTER_RANGE) {
        eBody.setVelocityX(faceDir * enemy.speed);
      } else if (dist < SHOOTER_RETREAT_DIST) {
        eBody.setVelocityX(-faceDir * enemy.speed);
      } else {
        eBody.setVelocityX(0);
      }
      enemy.sprite.setFlipX(faceDir < 0);

      const cameraLeft = this.cameras.main.scrollX;
      const canFire = this.encounters.has(enemy)
        ? dist <= 220 && eBody.center.x >= cameraLeft && eBody.center.x <= cameraLeft + ARENA_WIDTH
        : dist <= SHOOTER_RANGE + 80;
      if (enemy.aiTimer <= 0 && canFire) {
        enemy.aiTimer = SHOOTER_FIRE_COOLDOWN;
        enemy.attackFlashTimer = 0.14;
        const angle = Math.atan2(this.player.y - eBody.center.y, this.player.x - eBody.center.x);
        this.spawnEnemyBolt(
          eBody.center.x,
          eBody.center.y,
          Math.cos(angle) * SHOOTER_BOLT_SPEED,
          Math.sin(angle) * SHOOTER_BOLT_SPEED,
          SHOOTER_BOLT_DAMAGE,
          enemy.kind,
        );
      }
      return;
    }

    if (enemy.kind === 'boss') {
      if (enemy.phase === 1 && enemy.hp <= enemy.maxHp * 0.5) {
        enemy.phase = 2;
        this.spawnFloatingNumber(eBody.center.x, eBody.center.y - 38, '狂暴', PALETTE.vermilion);
        this.cameras.main.shake(100, 0.006, true);
      }
      const moveSpeed = enemy.phase === 2 ? enemy.speed * 1.15 : enemy.speed;

      // play-fix r1: 冲撞三段——450ms 前摇 (地面预警) → 350ms 冲撞 (撞到扣 4)
      // → 650ms 收招 (站定可打)。二阶段: 三弹 + 缩短出招间隔, 仍保留收招窗口。
      // 静态接触扣血已移除 (见 updateEnemies): 平时贴住 Boss 不再掉血。
      if (enemy.recoverTimer > 0) {
        enemy.recoverTimer = Math.max(0, enemy.recoverTimer - dt);
        eBody.setVelocityX(0);
        enemy.sprite.setFlipX(faceDir < 0);
        return;
      }
      if (enemy.lungeTimer > 0) {
        enemy.lungeTimer = Math.max(0, enemy.lungeTimer - dt);
        if (enemy.lungeTimer === 0) {
          // 冲撞结束才进收招 (收招计时不在蓄势结束时起, 否则收招会先于冲撞跑完)。
          enemy.recoverTimer = SIDE_BOSS_RECOVER_MS / 1000;
          eBody.setVelocityX(0);
          enemy.sprite.setFlipX(faceDir < 0);
          return;
        }
        eBody.setVelocityX(enemy.lungeDir * moveSpeed * 1.85);
        enemy.sprite.setFlipX(enemy.lungeDir < 0);
        return;
      }
      if (enemy.windupTimer > 0) {
        enemy.windupTimer = Math.max(0, enemy.windupTimer - dt);
        eBody.setVelocityX(0);
        enemy.sprite.setFlipX(faceDir < 0);
        if (enemy.windupTimer === 0) {
          this.destroyBossWarning();
          if (enemy.bossAttackMode === 'bolt') {
            const baseAngle = Math.atan2(
              this.player.y - eBody.center.y,
              this.player.x - eBody.center.x,
            );
            const offsets = enemy.phase === 2 ? [-0.22, 0, 0.22] : [0];
            for (const off of offsets) {
              const a = baseAngle + off;
              this.spawnEnemyBolt(
                eBody.center.x,
                eBody.center.y,
                Math.cos(a) * (SHOOTER_BOLT_SPEED * 1.2),
                Math.sin(a) * (SHOOTER_BOLT_SPEED * 1.2),
                1,
                enemy.kind,
              );
            }
            // 发弹帧 (纯视觉计时器, updateEnemies 里递减)。
            enemy.boltTimer = 0.2;
            // 发弹无冲撞段, 蓄势结束即进收招。
            enemy.recoverTimer = SIDE_BOSS_RECOVER_MS / 1000;
          } else {
            enemy.lungeTimer = SIDE_BOSS_LUNGE_MS / 1000;
            enemy.lungeHitDone = false;
          }
          enemy.aiTimer =
            enemy.phase === 2 ? SIDE_BOSS_CHASE_MS_P2 / 1000 : SIDE_BOSS_CHASE_MS / 1000;
        }
        return;
      }
      if (enemy.aiTimer <= 0) {
        // 蓄势开始即定攻击模式: 远则发弹、近则冲撞; 冲撞方向当场锁定、
        // 地面预警按此方向画, 预警与实际冲撞一致。
        const far = Math.abs(dx) > (enemy.phase === 2 ? 100 : 140);
        enemy.bossAttackMode = far ? 'bolt' : 'lunge';
        enemy.windupTimer = SIDE_BOSS_WINDUP_MS / 1000;
        if (!far) {
          enemy.lungeDir = faceDir;
          this.showBossWarning(enemy);
        }
        eBody.setVelocityX(0);
        return;
      }
      enemy.aiTimer = Math.max(0, enemy.aiTimer - dt);
      eBody.setVelocityX(dir * moveSpeed);
      if (dir !== 0) {
        // 退回停手距离时仍面向玩家 (dir 此时背向玩家)。
        enemy.sprite.setFlipX(faceDir < 0);
      }
      return;
    }

    if (enemy.kind === 'elite') {
      if (enemy.recoverTimer > 0) {
        enemy.recoverTimer = Math.max(0, enemy.recoverTimer - dt);
        if (enemy.recoverTimer === 0) enemy.aiTimer = 2;
        eBody.setVelocityX(0);
        enemy.sprite.setFlipX(faceDir < 0);
        return;
      }
      if (enemy.lungeTimer > 0) {
        enemy.lungeTimer = Math.max(0, enemy.lungeTimer - dt);
        if (enemy.lungeTimer === 0) {
          // 冲撞结束才进收招 (与 Boss 同款时序)。
          enemy.recoverTimer = SIDE_ELITE_RECOVER_MS / 1000;
          eBody.setVelocityX(0);
          enemy.sprite.setFlipX(faceDir < 0);
          return;
        }
        eBody.setVelocityX(enemy.lungeDir * enemy.speed * 1.8);
        enemy.sprite.setFlipX(enemy.lungeDir < 0);
        return;
      }
      if (enemy.windupTimer > 0) {
        enemy.windupTimer = Math.max(0, enemy.windupTimer - dt);
        eBody.setVelocityX(0);
        enemy.sprite.setFlipX(faceDir < 0);
        if (enemy.windupTimer === 0) {
          enemy.lungeTimer = SIDE_ELITE_LUNGE_MS / 1000;
          this.destroyBossWarning();
        }
        return;
      }
      enemy.aiTimer = Math.max(0, enemy.aiTimer - dt);
      if (enemy.eliteLunges < 2 && enemy.aiTimer <= 0 && Math.abs(dx) < 180 && Math.abs(dy) < 48) {
        enemy.eliteLunges += 1;
        enemy.lungeDir = faceDir;
        this.showBossWarning(enemy);
        enemy.windupTimer = SIDE_ELITE_LUNGE_WINDUP_MS / 1000;
        eBody.setVelocityX(0);
        return;
      }
      // 未触发短冲时走通用追击 (函数末尾)。
    }

    // paper, lantern, elite: 稳定追击玩家
    eBody.setVelocityX(dir * enemy.speed);
    if (dir !== 0) {
      // 退回停手距离时仍面向玩家 (dir 此时背向玩家)。
      enemy.sprite.setFlipX(faceDir < 0);
    }
  }

  private spawnEnemyBolt(x: number, y: number, vx: number, vy: number, damage: number, source: EnemyKind): void {
    const sprite = this.physics.add.sprite(x, y, 'enemy_bolt').setDepth(9);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setSize(12, 12).setOffset(26, 26);
    body.setVelocity(vx, vy);
    this.enemyBolts.push({ sprite, vx, vy, damage, source, life: 4.5 });
  }

  private updateEnemyBolts(dt: number): void {
    if (this.stageCleared || this.gameOverTriggered) {
      return;
    }
    const pBounds = this.bodyBounds(this.player);
    for (let i = this.enemyBolts.length - 1; i >= 0; i -= 1) {
      const bolt = this.enemyBolts[i];
      bolt.life -= dt;
      const sx = bolt.sprite.x;
      const sy = bolt.sprite.y;
      if (
        bolt.life <= 0 ||
        sx < SIDE_WALL_WIDTH ||
        sx > this.currentTemplate.width - SIDE_WALL_WIDTH ||
        sy < HUD_HEIGHT ||
        sy > SIDE_GROUND_Y
      ) {
        bolt.sprite.destroy();
        this.enemyBolts.splice(i, 1);
        continue;
      }
      if (
        !this.rollActiveThisFrame &&
        Phaser.Geom.Intersects.RectangleToRectangle(pBounds, this.bodyBounds(bolt.sprite))
      ) {
        const dmg = bolt.damage;
        bolt.sprite.destroy();
        this.enemyBolts.splice(i, 1);
        this.applyPlayerDamage(dmg, `${ENEMY_NAMES[bolt.source]}·敌弹`);
        if (this.gameOverTriggered) {
          return;
        }
      }
    }
  }


  private spawnContactAttackSpark(x: number, y: number): void {
    for (let i = 0; i < 4; i += 1) {
      const angle = (Math.PI * 2 * i) / 4 + Math.PI / 4;
      const p = this.add.rectangle(x, y, 4, 4, 0xb03a2e).setDepth(14);
      let step = 0;
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * 14,
        y: y + Math.sin(angle) * 14,
        duration: 160,
        onUpdate: (tw) => {
          const next = tw.progress >= 0.6 ? 1 : 0;
          if (next !== step) {
            step = next;
            p.setFillStyle(0x5a3a22).setSize(2, 2);
          }
        },
        onComplete: () => p.destroy(),
      });
    }
  }

  private applyPlayerDamage(amount: number, cause: string): void {
    if (this.stageCleared || this.gameOverTriggered || this.playerHurtIframeTimer > 0) return;
    this.hp = Math.max(0, this.hp - amount);
    this.playerFlashTimer = 0.14;
    if (this.boonMods.hurtIframeBonus > 0) {
      this.playerHurtIframeTimer = this.boonMods.hurtIframeBonus;
    }
    this.screenFlashTween?.stop();
    this.screenFlash.setStrokeStyle(6, 0xb03a2e).setVisible(true);
    let flashStep = 0;
    this.screenFlashTween = this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: 180,
      onUpdate: (tw) => {
        const next = tw.progress >= 0.5 ? 1 : 0;
        if (next !== flashStep) {
          flashStep = next;
          this.screenFlash.setStrokeStyle(4, 0x5a3a22);
        }
      },
      onComplete: () => {
        this.screenFlash.setVisible(false);
        this.screenFlashTween = null;
      },
    });
    // Force: hurt feedback must win over a kill shake that is still running
    // (Phaser drops a shake request while one is running unless force is true).
    this.cameras.main.shake(SIDE_HURT_SHAKE_MS, SIDE_HURT_SHAKE_INTENSITY, true);
    this.spawnFloatingNumber(this.player.x, this.player.y - 28, `-${amount}`, PALETTE.vermilion);
    playSound('hurt');

    if (this.hp <= 0) {
      this.triggerGameOver(cause);
    }
  }

  private updateCoinDrops(dt: number): void {
    for (let i = this.coinDrops.length - 1; i >= 0; i -= 1) {
      const drop = this.coinDrops[i];
      if (drop.scatterTimer > 0) {
        drop.scatterTimer = Math.max(0, drop.scatterTimer - dt);
        const off = computeSideCoinScatterOffset(
          drop.scatterVx,
          drop.scatterVy,
          drop.scatterHopPeak,
          drop.scatterTimer,
          drop.scatterMax,
        );
        drop.sprite.setPosition(drop.logicalX + off.x, drop.logicalY + off.y);
      } else {
        drop.sprite.setPosition(drop.logicalX, drop.logicalY);
      }
      // Pickup is measured against the logical position, never the visual arc.
      const dist = Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        drop.logicalX,
        drop.logicalY,
      );
      if (dist <= SIDE_COIN_PICKUP_RADIUS) {
        drop.sprite.destroy();
        this.coinDrops.splice(i, 1);
        if (drop.kind === 'coin') {
          this.coins += drop.value;
        } else if (drop.kind === 'oil') {
          this.lampOil += drop.value;
        } else if (drop.kind === 'heal') {
          const healed = Math.min(drop.value, this.maxHp - this.hp);
          this.hp = Math.min(this.maxHp, this.hp + drop.value);
          if (healed > 0) {
            this.spawnFloatingNumber(this.player.x, this.player.y - 32, `+${healed}`, PALETTE.jadeGreen);
          }
        }
      }
    }
  }


  private startSquash(phase: 'crouch' | 'land'): void {
    if (this.rollTimer > 0 || this.dashTimer > 0) {
      return;
    }
    this.squashPhase = phase;
    this.squashTimer =
      phase === 'crouch' ? SIDE_SQUASH_CROUCH_SECONDS : SIDE_SQUASH_LAND_SECONDS;
  }

  private cancelSquash(): void {
    if (!this.squashPhase) {
      return;
    }
    this.squashPhase = null;
    this.setPlayerVisualScale(1, 1);
  }

  private updateSquash(dt: number): void {
    if (!this.squashPhase) {
      return;
    }
    this.squashTimer -= dt;
    if (this.squashPhase === 'crouch' && this.squashTimer <= 0) {
      // Crouch flows into the stretch as the player leaves the ground.
      this.squashPhase = 'stretch';
      this.squashTimer = SIDE_SQUASH_STRETCH_SECONDS;
    } else if (this.squashTimer <= 0) {
      this.squashPhase = null;
      this.setPlayerVisualScale(1, 1);
      return;
    }
    const s =
      this.squashPhase === 'crouch'
        ? SIDE_SQUASH_CROUCH
        : this.squashPhase === 'stretch'
          ? SIDE_SQUASH_STRETCH
          : SIDE_SQUASH_LAND;
    this.setPlayerVisualScale(s.sx, s.sy);
  }

  /**
   * Scales the player sprite visually while keeping the physics body exactly
   * 28x48 in place (see compensatePlayerBodyScale): squash & stretch never
   * changes collision.
   *
   * Body.setSize computes width/height from the scale cached at the last
   * preUpdate, so right after a scale change the body is briefly the wrong
   * size (e.g. 23.33x60 when entering the crouch) until the next physics
   * step. updateBounds() re-derives it immediately from the current sprite
   * scale, so updateEnemies() in this same update() never reads it wrong.
   */
  private setPlayerVisualScale(sx: number, sy: number): void {
    this.player.setScale(sx, sy);
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const comp = compensatePlayerBodyScale(sx, sy);
    body.setSize(comp.width, comp.height);
    body.setOffset(comp.offsetX, comp.offsetY);
    body.updateBounds();
  }

  /** 缩放敌人显示但保持物理盒恒为 28x46 (适配 32/40/64 不同网格原点)。 */
  private setEnemyVisualScale(sprite: Phaser.Physics.Arcade.Sprite, scale: number): void {
    sprite.setScale(scale);
    const body = sprite.body as Phaser.Physics.Arcade.Body;
    const origin = sprite.displayOriginX || undefined;
    const comp = compensateEnemyBodyScale(scale, scale, origin);
    body.setSize(comp.width, comp.height);
    body.setOffset(comp.offsetX, comp.offsetY);
    body.updateBounds();
  }

  private clearEnemyBolts(): void {
    for (const bolt of this.enemyBolts) {
      bolt.sprite.destroy();
    }
    this.enemyBolts = [];
  }

  private animateSteppedSlash(
    sprite: Phaser.GameObjects.Image,
    step2Tex: string,
    step3Tex: string,
    width: number,
    height: number,
    durationMs: number,
  ): void {
    let step = 0;
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: durationMs,
      onUpdate: (tw) => {
        const next = tw.progress >= 0.7 ? 2 : tw.progress >= 0.35 ? 1 : 0;
        if (next !== step) {
          step = next;
          if (step === 1) {
            sprite
              .setTexture(step2Tex)
              .setDisplaySize(width, Math.round(height * 0.85));
          } else {
            sprite
              .setTexture(step3Tex)
              .setDisplaySize(Math.round(width * 0.85), Math.round(height * 0.65));
          }
        }
      },
      onComplete: () => sprite.destroy(),
    });
  }

  private spawnAfterimage(): void {
    const key = this.player.texture.key;
    const step1 = this.textures.exists(`${key}_after_1`) ? `${key}_after_1` : 'player_idle_after_1';
    const step2 = this.textures.exists(`${key}_after_2`) ? `${key}_after_2` : 'player_idle_after_2';
    const ghost = this.add
      .image(this.player.x, this.player.y, step1)
      .setFlipX(this.facing < 0)
      .setDepth(7);
    let step = 0;
    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: SIDE_AFTERIMAGE_LIFETIME_MS,
      onUpdate: (tw) => {
        const next = tw.progress >= 0.5 ? 1 : 0;
        if (next !== step) {
          step = next;
          ghost.setTexture(step2);
        }
      },
      onComplete: () => ghost.destroy(),
    });
  }

  private spawnSpeedLine(): void {
    const dir = this.dashDir;
    const y = this.player.y + (Math.random() - 0.5) * 36;
    const x = this.player.x - dir * (20 + Math.random() * 30);
    const line = this.add.rectangle(x, y, 24, 2, 0xf2e3c6).setDepth(7);
    let step = 0;
    this.tweens.add({
      targets: line,
      x: x - dir * 60,
      duration: 150,
      onUpdate: (tw) => {
        const next = tw.progress >= 0.65 ? 2 : tw.progress >= 0.35 ? 1 : 0;
        if (next !== step) {
          step = next;
          if (step === 1) {
            line.setFillStyle(0x8fa8c8).setSize(16, 2);
          } else {
            line.setFillStyle(0x2e4a73).setSize(8, 2);
          }
        }
      },
      onComplete: () => line.destroy(),
    });
  }

  private spawnDust(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i += 1) {
      const dir = i % 2 === 0 ? 1 : -1;
      const puff = this.add
        .rectangle(x + dir * (4 + i * 3), y - 2, 6, 4, 0xd9a066)
        .setDepth(6);
      let step = 0;
      this.tweens.add({
        targets: puff,
        x: puff.x + dir * 14,
        y: puff.y - 6,
        duration: 300,
        onUpdate: (tw) => {
          const next = tw.progress >= 0.65 ? 2 : tw.progress >= 0.35 ? 1 : 0;
          if (next !== step) {
            step = next;
            if (step === 1) {
              puff.setFillStyle(0x8a5a33).setSize(4, 2);
            } else {
              puff.setFillStyle(0x5a3a22).setSize(2, 2);
            }
          }
        },
        onComplete: () => puff.destroy(),
      });
    }
  }

  /** Ages merged damage numbers; a merged number caps at MAX_MERGED_LIFE. */
  private updateDamageNumbers(dt: number): void {
    for (let i = this.damageNumbers.length - 1; i >= 0; i -= 1) {
      const entry = this.damageNumbers[i];
      entry.sinceLastHit += dt;
      entry.totalLife += dt;
      if (entry.totalLife >= SIDE_DAMAGE_NUMBER_MAX_MERGED_LIFE) {
        this.removeDamageNumber(entry);
      }
    }
  }

}
