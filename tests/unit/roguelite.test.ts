import { describe, expect, it } from 'vitest';
import {
  AFFIX_ORDER,
  applyAffixToConfig,
  pickEnemyAffix,
} from '../../src/game/affixes.ts';
import { sideEnemyStatsForKind } from '../../src/game/balance.ts';
import {
  addBoon,
  BOON_DEFS,
  BOON_IDS,
  computeBoonModifiers,
  createBoonState,
  EVOLUTION_DEFS,
  getBoonLevel,
  getUnlockedEvolutions,
  MAX_BOON_LEVEL,
  rollBoonChoices,
} from '../../src/game/boons.ts';
import {
  advanceCombo,
  createComboState,
  getComboStrikeSpec,
  resetCombo,
} from '../../src/game/combo.ts';

describe('Roguelite boons & evolutions', () => {
  it('defines at least 12 boons across 4 paths and 2+ evolutions', () => {
    expect(BOON_IDS.length).toBeGreaterThanOrEqual(16);
    const paths = new Set(BOON_IDS.map((id) => BOON_DEFS[id].path));
    expect(paths).toEqual(new Set(['sword', 'talisman', 'agility', 'survival']));
    expect(Object.keys(EVOLUTION_DEFS).length).toBeGreaterThanOrEqual(3);
  });

  it('stacks boons up to MAX_BOON_LEVEL and unlocks evolutions when prerequisites are met', () => {
    const state = createBoonState();
    expect(getBoonLevel(state, 'sword_combo3')).toBe(0);

    const r1 = addBoon(state, 'sword_combo3');
    expect(r1.nextLevel).toBe(1);
    expect(r1.newlyUnlockedEvos).toEqual([]);

    addBoon(state, 'sword_combo3');
    addBoon(state, 'sword_combo3');
    const r4 = addBoon(state, 'sword_combo3');
    expect(r4.nextLevel).toBe(MAX_BOON_LEVEL);

    const rReach = addBoon(state, 'sword_reach');
    expect(rReach.newlyUnlockedEvos).toEqual(['evo_sword_wave']);
    expect(getUnlockedEvolutions(state)).toEqual(['evo_sword_wave']);

    const mods = computeBoonModifiers(state);
    expect(mods.combo3Mult).toBe(3);
    expect(mods.slashRangeMult).toBe(1.35);
    expect(mods.hasSwordWave).toBe(true);
  });

  it('rolls 3 unique non-maxed boons and respects preferredPath', () => {
    const state = createBoonState();
    const choices = rollBoonChoices(state, () => 0.1, 3, 'talisman');
    expect(choices).toHaveLength(3);
    expect(new Set(choices).size).toBe(3);
    expect(choices.some((id) => BOON_DEFS[id].path === 'talisman')).toBe(true);
  });
});

describe('Ground 3-hit combo state machine', () => {
  it('chains 1 -> 2 -> 3 -> 1 inside window and resets after timeout', () => {
    const combo = createComboState();
    expect(advanceCombo(combo, 1000)).toBe(1);
    expect(advanceCombo(combo, 1300)).toBe(2);
    expect(advanceCombo(combo, 1600)).toBe(3);
    expect(advanceCombo(combo, 1900)).toBe(1);

    // Timeout (> 650ms) resets to step 1
    expect(advanceCombo(combo, 3000)).toBe(1);
    resetCombo(combo);
    expect(combo.step).toBe(1);
  });

  it('gives distinct specs for each combo step', () => {
    const s1 = getComboStrikeSpec(1, 6);
    const s2 = getComboStrikeSpec(2, 6);
    const s3 = getComboStrikeSpec(3, 6);

    expect(s1.damage).toBe(6);
    expect(s2.damage).toBeGreaterThan(s1.damage);
    expect(s2.flipVertical).toBe(true);
    expect(s3.damage).toBeGreaterThan(s2.damage);
    expect(s3.width).toBeGreaterThan(s1.width);
    expect(s3.knockbackPx).toBeGreaterThan(0);
    expect(s3.hitstopMs).toBeGreaterThan(s1.hitstopMs);
  });
});

describe('Enemy affixes', () => {
  it('defines at least 3 affixes and skips entrance/boss', () => {
    expect(AFFIX_ORDER.length).toBeGreaterThanOrEqual(4);
    expect(pickEnemyAffix('paper', 0, () => 0)).toBeNull();
    expect(pickEnemyAffix('boss', 5, () => 0)).toBeNull();
    expect(pickEnemyAffix('elite', 4, () => 0.1)).not.toBeNull();
  });

  it('modifies enemy stats for swift and armored affixes', () => {
    const base = sideEnemyStatsForKind('paper');
    const swift = applyAffixToConfig(base, 'swift');
    const armored = applyAffixToConfig(base, 'armored');

    expect(swift.speed).toBeGreaterThan(base.speed);
    expect(armored.maxHp).toBeGreaterThan(base.maxHp);
    expect(armored.speed).toBeLessThan(base.speed);
  });
});
