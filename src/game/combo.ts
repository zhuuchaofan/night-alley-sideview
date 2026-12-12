import {
  SIDE_AIR_PLUNGE_DAMAGE,
  SIDE_AIR_PLUNGE_HEIGHT,
  SIDE_AIR_PLUNGE_HITSTOP_MS,
  SIDE_AIR_PLUNGE_WIDTH,
  SIDE_AIR_SLASH_DAMAGE,
  SIDE_AIR_SLASH_HEIGHT,
  SIDE_AIR_SLASH_WIDTH,
  SIDE_COMBO3_KNOCKBACK,
  SIDE_COMBO_DAMAGE_MULTS,
  SIDE_COMBO_HITSTOP_MS,
  SIDE_COMBO_WINDOW_MS,
  SIDE_SWING_DAMAGE,
  SIDE_SWING_HEIGHT,
  SIDE_SWING_WIDTH,
} from './balance.ts';

export type ComboStep = 1 | 2 | 3;

export interface ComboState {
  step: ComboStep;
  lastStrikeAtMs: number;
}

export interface StrikeSpec {
  step: ComboStep;
  width: number;
  height: number;
  damage: number;
  hitstopMs: number;
  stunDuration: number;
  knockbackPx: number;
  visualDuration: number;
  sweepMs: number;
  cooldown: number;
  /** True on step 2 so slash arc flips vertically for distinct upward/reverse cut. */
  flipVertical: boolean;
}

export function createComboState(): ComboState {
  return { step: 1, lastStrikeAtMs: -Infinity };
}

/**
 * Determine which combo step triggers at `nowMs`, advancing 1 -> 2 -> 3 -> 1
 * when `nowMs - state.lastStrikeAtMs <= SIDE_COMBO_WINDOW_MS`.
 */
export function nextComboStep(state: ComboState, nowMs: number): ComboStep {
  if (nowMs - state.lastStrikeAtMs <= SIDE_COMBO_WINDOW_MS) {
    return state.step === 1 ? 2 : state.step === 2 ? 3 : 1;
  }
  return 1;
}

export function advanceCombo(state: ComboState, nowMs: number): ComboStep {
  const step = state.lastStrikeAtMs < 0 ? 1 : nextComboStep(state, nowMs);
  state.step = step;
  state.lastStrikeAtMs = nowMs;
  return step;
}

export function resetCombo(state: ComboState): void {
  state.step = 1;
  state.lastStrikeAtMs = -Infinity;
}

export function getComboStrikeSpec(step: ComboStep, baseLightDamage = SIDE_SWING_DAMAGE): StrikeSpec {
  const idx = step - 1;
  const mult = SIDE_COMBO_DAMAGE_MULTS[idx];
  const hitstopMs = SIDE_COMBO_HITSTOP_MS[idx];
  if (step === 1) {
    return {
      step: 1,
      width: SIDE_SWING_WIDTH,
      height: SIDE_SWING_HEIGHT,
      damage: Math.round(baseLightDamage * mult),
      hitstopMs,
      stunDuration: 0.16,
      knockbackPx: 0,
      visualDuration: 0.16,
      sweepMs: 120,
      cooldown: 0.22,
      flipVertical: false,
    };
  }
  if (step === 2) {
    return {
      step: 2,
      width: SIDE_SWING_WIDTH + 8,
      height: SIDE_SWING_HEIGHT + 6,
      damage: Math.round(baseLightDamage * mult),
      hitstopMs,
      stunDuration: 0.18,
      knockbackPx: 0,
      visualDuration: 0.16,
      sweepMs: 110,
      cooldown: 0.22,
      flipVertical: true,
    };
  }
  return {
    step: 3,
    width: SIDE_SWING_WIDTH + 20,
    height: SIDE_SWING_HEIGHT + 12,
    damage: Math.round(baseLightDamage * mult),
    hitstopMs,
    stunDuration: 0.26,
    knockbackPx: SIDE_COMBO3_KNOCKBACK,
    visualDuration: 0.22,
    sweepMs: 150,
    cooldown: 0.34,
    flipVertical: false,
  };
}

export const AIR_SLASH_SPEC = {
  width: SIDE_AIR_SLASH_WIDTH,
  height: SIDE_AIR_SLASH_HEIGHT,
  damage: SIDE_AIR_SLASH_DAMAGE,
  hitstopMs: 40,
  stunDuration: 0.18,
  cooldown: 0.24,
} as const;

export const AIR_PLUNGE_SPEC = {
  width: SIDE_AIR_PLUNGE_WIDTH,
  height: SIDE_AIR_PLUNGE_HEIGHT,
  damage: SIDE_AIR_PLUNGE_DAMAGE,
  hitstopMs: SIDE_AIR_PLUNGE_HITSTOP_MS,
  stunDuration: 0.28,
} as const;
