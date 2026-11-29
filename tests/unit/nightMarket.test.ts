import { describe, expect, it } from 'vitest';
import {
  buyLamp, canBuyLamp, emptyMarket, LAMP_IDS, parseMarket, settle, type Outcome,
} from '../../src/game/nightMarket.ts';

function run(id: string, seed: number, oil: number, won = false): Outcome {
  return { id, seed, oil, core: Number(won), won, room: '祠堂 6/6', cause: '', kills: 11, coins: 20 };
}

describe('night market wallet', () => {
  it('credits each run once and caps failed elite awards by seed', () => {
    const save = emptyMarket();
    expect(settle(save, run('missed', 1, 0))).toBe(true);
    expect(save.deathSeeds).toEqual([]);
    expect(settle(save, run('first', 1, 1))).toBe(true);
    expect(settle(save, run('first', 1, 1))).toBe(false);
    expect(settle(save, run('again', 1, 1))).toBe(true);
    expect(save.last).toMatchObject({ oil: 0, duplicateOil: true });
    expect(settle(save, run('other', 2, 1))).toBe(true);
    for (const id of ['victory-1', 'victory-2']) {
      settle(save, run(id, 1, 3, true));
      expect(save.last).toMatchObject({ oil: 3, core: 1, duplicateOil: false });
    }
    expect(save).toMatchObject({ oil: 8, core: 2, deathSeeds: [1, 2] });
    expect(parseMarket(JSON.stringify(save))).toEqual(save);
  });

  it('denies purchases after empty, mismatched and closed settlements', () => {
    const save = emptyMarket();
    save.oil = 15;
    save.core = 2;
    settle(save, run('empty', 1, 0));
    save.last!.page = 'market';
    expect(LAMP_IDS.every((lamp) => !buyLamp(save, 'empty', lamp))).toBe(true);
    settle(save, run('win', 1, 3, true));
    expect(buyLamp(save, 'win', 'health')).toBe(false);
    save.last!.page = 'market';
    expect(buyLamp(save, 'empty', 'health')).toBe(false);
    save.last!.page = 'closed';
    expect(buyLamp(save, 'win', 'health')).toBe(false);
    expect(save.oil).toBe(18);
  });

  it('reaches all six lamps for 15 oil and 2 cores across five victories', () => {
    const save = emptyMarket();
    const order = [['health'], ['health', 'roll'], ['light'], ['talisman'], ['heavy', 'switch']] as const;
    order.forEach((lamps, i) => {
      const id = String(i);
      settle(save, run(id, 1, 3, true));
      save.last!.page = 'market';
      if (i === 0) expect(canBuyLamp(save, id, 'roll')).toBe('核不足');
      lamps.forEach((lamp) => expect(buyLamp(save, id, lamp)).toBe(true));
    });
    expect(save).toMatchObject({ oil: 0, core: 3, levels: { health: 2, light: 1, talisman: 1, heavy: 1, switch: 1, roll: 1 } });
    expect(LAMP_IDS.every((lamp) => !buyLamp(save, '4', lamp))).toBe(true);
  });

  it('rejects invalid and future saves while accepting a missing key', () => {
    expect(parseMarket(null)).toEqual(emptyMarket());
    expect(() => parseMarket('{')).toThrow();
    for (const changes of [{ version: 2 }, { core: -1 }, { deathSeeds: [1, 1] }, { levels: { ...emptyMarket().levels, health: 3 } }]) {
      expect(() => parseMarket(JSON.stringify({ ...emptyMarket(), ...changes }))).toThrow('夜市存档不可用');
    }
  });
});
