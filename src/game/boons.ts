import { PALETTE } from './pixelart.ts';

export type BoonPath = 'sword' | 'talisman' | 'agility' | 'survival';

export type BoonId =
  | 'sword_combo3'
  | 'sword_charge'
  | 'sword_reach'
  | 'sword_dash_crit'
  | 'talisman_switch'
  | 'talisman_pierce'
  | 'talisman_leech'
  | 'talisman_split'
  | 'agility_double_jump'
  | 'agility_roll_echo'
  | 'agility_dash_cd'
  | 'agility_air_hover'
  | 'surv_vampiric'
  | 'surv_greed'
  | 'surv_iframe'
  | 'surv_vitality';

export type EvolutionId = 'evo_sword_wave' | 'evo_talisman_storm' | 'evo_shadow_step';

export const MAX_BOON_LEVEL = 3;

export interface BoonDef {
  id: BoonId;
  path: BoonPath;
  name: string;
  shortTag: string;
  color: string;
  borderHex: number;
  descByLevel: readonly [string, string, string];
}

export interface EvolutionDef {
  id: EvolutionId;
  name: string;
  requires: readonly [BoonId, BoonId];
  color: string;
  borderHex: number;
  desc: string;
}

export const BOON_PATH_LABELS: Record<BoonPath, { name: string; tag: string; color: string; borderHex: number }> = {
  sword: { name: '剑道', tag: '剑', color: PALETTE.vermilion, borderHex: 0xb03a2e },
  talisman: { name: '符道', tag: '符', color: PALETTE.jadeGreen, borderHex: 0x4e7a5a },
  agility: { name: '身法', tag: '身', color: PALETTE.silverBlue, borderHex: 0x8fa8c8 },
  survival: { name: '生财', tag: '命', color: PALETTE.lanternYellow, borderHex: 0xe8b34b },
};

export const BOON_DEFS: Record<BoonId, BoonDef> = {
  sword_combo3: {
    id: 'sword_combo3',
    path: 'sword',
    name: '三段重击',
    shortTag: '三',
    color: PALETTE.vermilion,
    borderHex: 0xb03a2e,
    descByLevel: [
      '连招第三段伤害翻倍（200%）',
      '连招第三段伤害增至 250%',
      '连招第三段伤害增至 300%',
    ],
  },
  sword_charge: {
    id: 'sword_charge',
    path: 'sword',
    name: '急蓄重劈',
    shortTag: '蓄',
    color: PALETTE.vermilion,
    borderHex: 0xb03a2e,
    descByLevel: [
      '蓄力重劈时间减半',
      '蓄力时间减至 35%',
      '蓄力时间减至 25% · 伤害+25%',
    ],
  },
  sword_reach: {
    id: 'sword_reach',
    path: 'sword',
    name: '长虹剑光',
    shortTag: '长',
    color: PALETTE.vermilion,
    borderHex: 0xb03a2e,
    descByLevel: [
      '剑光攻击范围 +35%',
      '剑光攻击范围 +60%',
      '剑光攻击范围 +90%',
    ],
  },
  sword_dash_crit: {
    id: 'sword_dash_crit',
    path: 'sword',
    name: '疾影必暴',
    shortTag: '暴',
    color: PALETTE.vermilion,
    borderHex: 0xb03a2e,
    descByLevel: [
      '疾攻后下一击必暴（1.8倍伤）',
      '疾攻后下一击必暴（2.2倍伤）',
      '疾攻后下一击必暴（2.6倍伤）',
    ],
  },
  talisman_switch: {
    id: 'talisman_switch',
    path: 'talisman',
    name: '瞬息切形',
    shortTag: '切',
    color: PALETTE.jadeGreen,
    borderHex: 0x4e7a5a,
    descByLevel: [
      '切形冷却时间减半',
      '切形冷却时间减至 35%',
      '切形冷却减至 20% · 切形伤+3',
    ],
  },
  talisman_pierce: {
    id: 'talisman_pierce',
    path: 'talisman',
    name: '破障灵符',
    shortTag: '穿',
    color: PALETTE.jadeGreen,
    borderHex: 0x4e7a5a,
    descByLevel: [
      '符纸可穿透 1 名敌人',
      '符纸可穿透 2 名敌人',
      '符纸穿透全路径敌人',
    ],
  },
  talisman_leech: {
    id: 'talisman_leech',
    path: 'talisman',
    name: '回春符',
    shortTag: '回',
    color: PALETTE.jadeGreen,
    borderHex: 0x4e7a5a,
    descByLevel: [
      '符纸每命中 3 次回 1 血',
      '符纸每命中 2 次回 1 血',
      '符纸每次命中回 1 血',
    ],
  },
  talisman_split: {
    id: 'talisman_split',
    path: 'talisman',
    name: '分光灵符',
    shortTag: '分',
    color: PALETTE.jadeGreen,
    borderHex: 0x4e7a5a,
    descByLevel: [
      '每次发出 2 道扇形符纸',
      '每次发出 3 道扇形符纸',
      '每次发出 4 道扇形符纸',
    ],
  },
  agility_double_jump: {
    id: 'agility_double_jump',
    path: 'agility',
    name: '踏虚步',
    shortTag: '踏',
    color: PALETTE.silverBlue,
    borderHex: 0x8fa8c8,
    descByLevel: [
      '获得二段跳能力',
      '获得三段跳能力',
      '三段跳 · 空中起跳伤附近敌',
    ],
  },
  agility_roll_echo: {
    id: 'agility_roll_echo',
    path: 'agility',
    name: '残影步',
    shortTag: '影',
    color: PALETTE.silverBlue,
    borderHex: 0x8fa8c8,
    descByLevel: [
      '翻滚原地留残影伤敌（5伤）',
      '翻滚残影伤害提升（8伤）',
      '翻滚残影伤害提升（12伤）',
    ],
  },
  agility_dash_cd: {
    id: 'agility_dash_cd',
    path: 'agility',
    name: '缩地疾行',
    shortTag: '疾',
    color: PALETTE.silverBlue,
    borderHex: 0x8fa8c8,
    descByLevel: [
      '疾攻冷却时间减半',
      '疾攻冷却时间减至 35%',
      '疾攻冷却时间减至 20%',
    ],
  },
  agility_air_hover: {
    id: 'agility_air_hover',
    path: 'agility',
    name: '滞空连击',
    shortTag: '空',
    color: PALETTE.silverBlue,
    borderHex: 0x8fa8c8,
    descByLevel: [
      '空中挥砍短暂滞空',
      '滞空更稳 · 空攻伤害+30%',
      '滞空 · 空攻伤害+60%',
    ],
  },
  surv_vampiric: {
    id: 'surv_vampiric',
    path: 'survival',
    name: '血钱引',
    shortTag: '血',
    color: PALETTE.lanternYellow,
    borderHex: 0xe8b34b,
    descByLevel: [
      '击杀 25% 概率掉回血丹(+2)',
      '击杀 40% 概率掉回血丹(+3)',
      '击杀 60% 概率掉回血丹(+4)',
    ],
  },
  surv_greed: {
    id: 'surv_greed',
    path: 'survival',
    name: '聚宝钱袋',
    shortTag: '钱',
    color: PALETTE.lanternYellow,
    borderHex: 0xe8b34b,
    descByLevel: [
      '铜钱收益翻倍（200%）',
      '铜钱收益增至 250%',
      '铜钱收益增至 300%',
    ],
  },
  surv_iframe: {
    id: 'surv_iframe',
    path: 'survival',
    name: '金钟护体',
    shortTag: '钟',
    color: PALETTE.lanternYellow,
    borderHex: 0xe8b34b,
    descByLevel: [
      '受伤后短暂无敌延长 +0.6s',
      '受伤后短暂无敌延长 +1.0s',
      '受伤后短暂无敌延长 +1.5s',
    ],
  },
  surv_vitality: {
    id: 'surv_vitality',
    path: 'survival',
    name: '养命丹',
    shortTag: '寿',
    color: PALETTE.lanternYellow,
    borderHex: 0xe8b34b,
    descByLevel: [
      '生命上限 +8 并回满生命',
      '生命上限 +12 并回满生命',
      '生命上限 +16 并回满生命',
    ],
  },
};

export const BOON_IDS = Object.keys(BOON_DEFS) as BoonId[];

export const EVOLUTION_DEFS: Record<EvolutionId, EvolutionDef> = {
  evo_sword_wave: {
    id: 'evo_sword_wave',
    name: '剑气外放',
    requires: ['sword_reach', 'sword_combo3'],
    color: PALETTE.lanternYellow,
    borderHex: 0xe8b34b,
    desc: '进化：三段斩与重劈额外发射穿透剑气波',
  },
  evo_talisman_storm: {
    id: 'evo_talisman_storm',
    name: '千符齐发',
    requires: ['talisman_split', 'talisman_pierce'],
    color: PALETTE.jadeGreen,
    borderHex: 0x4e7a5a,
    desc: '进化：符纸全穿透且额外增发+2道',
  },
  evo_shadow_step: {
    id: 'evo_shadow_step',
    name: '双影疾行',
    requires: ['agility_roll_echo', 'agility_dash_cd'],
    color: PALETTE.silverBlue,
    borderHex: 0x8fa8c8,
    desc: '进化：疾攻也留下爆裂残影 · 翻滚冷却-30%',
  },
};

export const EVOLUTION_IDS = Object.keys(EVOLUTION_DEFS) as EvolutionId[];

export type BoonLevels = Partial<Record<BoonId, number>>;

export interface BoonModifiers {
  combo3Mult: number;
  chargeTimeMult: number;
  heavyDamageMult: number;
  slashRangeMult: number;
  dashCritMult: number;
  switchCooldownMult: number;
  switchBonusDamage: number;
  talismanPierceCount: number;
  talismanLeechEvery: number;
  talismanSplitCount: number;
  extraAirJumps: number;
  airJumpShockDamage: number;
  rollEchoDamage: number;
  dashCooldownMult: number;
  rollCooldownMult: number;
  airHoverEnabled: boolean;
  airAttackMult: number;
  killHealChance: number;
  killHealAmount: number;
  coinMult: number;
  hurtIframeBonus: number;
  hasSwordWave: boolean;
  hasTalismanStorm: boolean;
  hasShadowStep: boolean;
}

export function createBoonState(): BoonLevels {
  return {};
}

export function getBoonLevel(levels: BoonLevels, id: BoonId): number {
  return levels[id] ?? 0;
}

export function addBoon(levels: BoonLevels, id: BoonId): { nextLevel: number; newlyUnlockedEvos: EvolutionId[] } {
  const prevEvos = new Set(getUnlockedEvolutions(levels));
  const cur = getBoonLevel(levels, id);
  const nextLevel = Math.min(MAX_BOON_LEVEL, cur + 1);
  levels[id] = nextLevel;
  const newlyUnlockedEvos = getUnlockedEvolutions(levels).filter((e) => !prevEvos.has(e));
  return { nextLevel, newlyUnlockedEvos };
}

export function hasEvolution(levels: BoonLevels, evoId: EvolutionId): boolean {
  const [a, b] = EVOLUTION_DEFS[evoId].requires;
  return getBoonLevel(levels, a) > 0 && getBoonLevel(levels, b) > 0;
}

export function getUnlockedEvolutions(levels: BoonLevels): EvolutionId[] {
  return EVOLUTION_IDS.filter((id) => hasEvolution(levels, id));
}

export function computeBoonModifiers(levels: BoonLevels): BoonModifiers {
  const lv = (id: BoonId): number => getBoonLevel(levels, id);
  const hasSwordWave = hasEvolution(levels, 'evo_sword_wave');
  const hasTalismanStorm = hasEvolution(levels, 'evo_talisman_storm');
  const hasShadowStep = hasEvolution(levels, 'evo_shadow_step');

  const c3 = lv('sword_combo3');
  const sc = lv('sword_charge');
  const sr = lv('sword_reach');
  const dc = lv('sword_dash_crit');

  const ts = lv('talisman_switch');
  const tp = lv('talisman_pierce');
  const tl = lv('talisman_leech');
  const tsp = lv('talisman_split');

  const dj = lv('agility_double_jump');
  const re = lv('agility_roll_echo');
  const dcd = lv('agility_dash_cd');
  const ah = lv('agility_air_hover');

  const sv = lv('surv_vampiric');
  const sg = lv('surv_greed');
  const si = lv('surv_iframe');

  return {
    combo3Mult: c3 === 0 ? 1 : c3 === 1 ? 2 : c3 === 2 ? 2.5 : 3,
    chargeTimeMult: sc === 0 ? 1 : sc === 1 ? 0.5 : sc === 2 ? 0.35 : 0.25,
    heavyDamageMult: sc >= 3 ? 1.25 : 1,
    slashRangeMult: sr === 0 ? 1 : sr === 1 ? 1.35 : sr === 2 ? 1.6 : 1.9,
    dashCritMult: dc === 0 ? 1 : dc === 1 ? 1.8 : dc === 2 ? 2.2 : 2.6,
    switchCooldownMult: ts === 0 ? 1 : ts === 1 ? 0.5 : ts === 2 ? 0.35 : 0.2,
    switchBonusDamage: ts >= 3 ? 3 : 0,
    talismanPierceCount: hasTalismanStorm || tp >= 3 ? 99 : tp,
    talismanLeechEvery: tl === 0 ? 0 : tl === 1 ? 3 : tl === 2 ? 2 : 1,
    talismanSplitCount: (tsp === 0 ? 1 : tsp + 1) + (hasTalismanStorm ? 2 : 0),
    extraAirJumps: dj === 0 ? 0 : dj === 1 ? 1 : 2,
    airJumpShockDamage: dj >= 3 ? 4 : 0,
    rollEchoDamage: re === 0 ? 0 : re === 1 ? 5 : re === 2 ? 8 : 12,
    dashCooldownMult: dcd === 0 ? 1 : dcd === 1 ? 0.5 : dcd === 2 ? 0.35 : 0.2,
    rollCooldownMult: hasShadowStep ? 0.7 : 1,
    airHoverEnabled: ah > 0,
    airAttackMult: ah === 0 ? 1 : ah === 1 ? 1 : ah === 2 ? 1.3 : 1.6,
    killHealChance: sv === 0 ? 0 : sv === 1 ? 0.25 : sv === 2 ? 0.4 : 0.6,
    killHealAmount: sv === 0 ? 0 : sv === 1 ? 2 : sv === 2 ? 3 : 4,
    coinMult: sg === 0 ? 1 : sg === 1 ? 2 : sg === 2 ? 2.5 : 3,
    hurtIframeBonus: si === 0 ? 0 : si === 1 ? 0.6 : si === 2 ? 1.0 : 1.5,
    hasSwordWave,
    hasTalismanStorm,
    hasShadowStep,
  };
}

/**
 * Roll `count` unique boon choices not yet maxed.
 * If `preferredPath` is given, guarantees at least 1 card from that path when available.
 */
export function rollBoonChoices(
  levels: BoonLevels,
  rng: () => number = Math.random,
  count = 3,
  preferredPath?: BoonPath,
): BoonId[] {
  const pool = BOON_IDS.filter((id) => getBoonLevel(levels, id) < MAX_BOON_LEVEL);
  if (pool.length <= count) return [...pool];

  const picked: BoonId[] = [];
  const remaining = [...pool];

  if (preferredPath) {
    const pathCandidates = remaining.filter((id) => BOON_DEFS[id].path === preferredPath);
    if (pathCandidates.length > 0) {
      const idx = Math.floor(rng() * pathCandidates.length);
      const chosen = pathCandidates[idx];
      picked.push(chosen);
      remaining.splice(remaining.indexOf(chosen), 1);
    }
  }

  while (picked.length < count && remaining.length > 0) {
    const idx = Math.floor(rng() * remaining.length);
    picked.push(remaining.splice(idx, 1)[0]);
  }
  return picked;
}

/** Returns vitality maxHp bonus when picking `surv_vitality` at `nextLevel`. */
export function vitalityBonusForLevel(nextLevel: number): number {
  return nextLevel === 1 ? 8 : nextLevel === 2 ? 12 : 16;
}
