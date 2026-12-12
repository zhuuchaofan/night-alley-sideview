import {
  AFFIX_ARMORED_HP_MULT,
  AFFIX_ARMORED_SPEED_MULT,
  AFFIX_SWIFT_SPEED_MULT,
  type EnemyKind,
  type SideEnemyConfig,
} from './balance.ts';
import { PALETTE } from './pixelart.ts';

export type EnemyAffixId = 'swift' | 'armored' | 'explosive' | 'vampiric';

export interface AffixDef {
  id: EnemyAffixId;
  name: string;
  badge: string;
  color: string;
  tintHex: number;
}

export const AFFIX_ORDER: readonly EnemyAffixId[] = ['swift', 'armored', 'explosive', 'vampiric'];

export const AFFIX_DEFS: Record<EnemyAffixId, AffixDef> = {
  swift: {
    id: 'swift',
    name: '疾风',
    badge: '[疾]',
    color: PALETTE.silverBlue,
    tintHex: 0x8fa8c8,
  },
  armored: {
    id: 'armored',
    name: '厚甲',
    badge: '[甲]',
    color: PALETTE.brass,
    tintHex: 0xc9973f,
  },
  explosive: {
    id: 'explosive',
    name: '爆裂',
    badge: '[爆]',
    color: PALETTE.vermilion,
    tintHex: 0xb03a2e,
  },
  vampiric: {
    id: 'vampiric',
    name: '吸血',
    badge: '[吸]',
    color: PALETTE.jadeGreen,
    tintHex: 0x4e7a5a,
  },
};

/**
 * Deterministically pick an affix for an enemy based on kind and roomIndex.
 * Entrance room (roomIndex === 0) and Boss never get random affixes so
 * early onboarding and Boss fights remain predictable.
 */
export function pickEnemyAffix(
  kind: EnemyKind,
  roomIndex: number,
  rng: () => number,
): EnemyAffixId | null {
  if (kind === 'boss' || roomIndex <= 0) {
    return null;
  }
  const chance = kind === 'elite' ? 1.0 : 0.45;
  if (rng() >= chance) {
    return null;
  }
  const idx = Math.floor(rng() * AFFIX_ORDER.length);
  return AFFIX_ORDER[Math.min(AFFIX_ORDER.length - 1, idx)];
}

export function applyAffixToConfig(
  cfg: SideEnemyConfig,
  affix: EnemyAffixId | null,
): SideEnemyConfig {
  if (!affix) return cfg;
  if (affix === 'swift') {
    return {
      ...cfg,
      speed: Math.round(cfg.speed * AFFIX_SWIFT_SPEED_MULT),
    };
  }
  if (affix === 'armored') {
    return {
      ...cfg,
      maxHp: Math.round(cfg.maxHp * AFFIX_ARMORED_HP_MULT),
      speed: Math.round(cfg.speed * AFFIX_ARMORED_SPEED_MULT),
      stunScale: cfg.stunScale * 0.7,
    };
  }
  return cfg;
}
