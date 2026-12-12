export const NIGHT_MARKET_KEY = 'night-alley.sideview.night-market';

export const LAMPS = {
  health: { name: '长明灯', currency: 'oil', costs: [1, 3], effect: '开局满血，血上限每层 +5' },
  light: { name: '桃灯', currency: 'oil', costs: [3], effect: '轻击基础伤害 6 → 7' },
  talisman: { name: '符灯', currency: 'oil', costs: [3], effect: '符纸基础伤害 4 → 5' },
  heavy: { name: '炉灯', currency: 'oil', costs: [2], effect: '重击基础伤害 12 → 13' },
  switch: { name: '双灯', currency: 'oil', costs: [3], effect: '切形冷却 1 → 0.9 秒' },
  roll: { name: '风灯', currency: 'core', costs: [2], effect: '翻滚冷却 2 → 1.75 秒' },
} as const;

export type LampId = keyof typeof LAMPS;
export const LAMP_IDS = Object.keys(LAMPS) as LampId[];
export type LampLevels = Record<LampId, number>;

export interface Outcome {
  id: string;
  seed: number;
  won: boolean;
  room: string;
  cause: string;
  stageVersion?: number;
  slot?: number;
  branch?: number | null;
  segment?: number;
  kills: number;
  coins: number;
  oil: number;
  core: number;
  elapsedSeconds?: number;
  roomIndex?: number;
  boons?: { name: string; level: number }[];
  evolutions?: string[];
}

export interface Settlement extends Outcome {
  duplicateOil: boolean;
  page: 'result' | 'market' | 'closed';
}

export interface MarketSave {
  version: 1;
  oil: number;
  core: number;
  levels: LampLevels;
  deathSeeds: number[];
  settledIds: string[];
  last: Settlement | null;
}

export function emptyMarket(): MarketSave {
  return {
    version: 1, oil: 0, core: 0,
    levels: { health: 0, light: 0, talisman: 0, heavy: 0, switch: 0, roll: 0 },
    deathSeeds: [], settledIds: [], last: null,
  };
}

const count = (n: unknown): n is number => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0;
const seed = (n: unknown): n is number => count(n) && n <= 0xffffffff;
const id = (value: unknown): value is string => typeof value === 'string' && value.length > 0;
const unique = (values: unknown[], valid: (value: unknown) => boolean): boolean =>
  values.every(valid) && new Set(values).size === values.length;

export function parseMarket(raw: string | null): MarketSave {
  if (raw === null) return emptyMarket();
  const s = JSON.parse(raw) as MarketSave;
  if (!s || s.version !== 1 || !count(s.oil) || !count(s.core) || !s.levels ||
    !LAMP_IDS.every((key) => count(s.levels[key]) && s.levels[key] <= LAMPS[key].costs.length) ||
    !Array.isArray(s.deathSeeds) || !unique(s.deathSeeds, seed) ||
    !Array.isArray(s.settledIds) || !unique(s.settledIds, id)) {
    throw new Error('夜市存档不可用');
  }
  const r = s.last;
  if (r !== null && (!r || !id(r.id) || !s.settledIds.includes(r.id) || !seed(r.seed) ||
    typeof r.won !== 'boolean' || typeof r.room !== 'string' || typeof r.cause !== 'string' ||
    !count(r.kills) || !count(r.coins) || !count(r.oil) || r.oil > (r.won ? 3 : 1) ||
    (r.won && r.oil < 2) || r.core !== Number(r.won) || typeof r.duplicateOil !== 'boolean' ||
    !['result', 'market', 'closed'].includes(r.page))) {
    throw new Error('夜市存档不可用');
  }
  return s;
}

export function loadMarket(): MarketSave {
  return parseMarket(localStorage.getItem(NIGHT_MARKET_KEY));
}

export function settle(save: MarketSave, outcome: Outcome): boolean {
  if (save.settledIds.includes(outcome.id)) return false;
  const duplicateOil = !outcome.won && outcome.oil > 0 && save.deathSeeds.includes(outcome.seed);
  const oil = duplicateOil ? 0 : outcome.oil;
  if (!outcome.won && oil > 0) save.deathSeeds.push(outcome.seed);
  save.oil += oil;
  save.core += outcome.core;
  save.settledIds.push(outcome.id);
  save.last = { ...outcome, oil, duplicateOil, page: 'result' };
  return true;
}

export function canBuyLamp(save: MarketSave, runId: string, lamp: LampId): string {
  const def = LAMPS[lamp];
  const cost = def.costs[save.levels[lamp]];
  if (cost === undefined) return '已点满';
  const r = save.last;
  if (r?.id !== runId || r.page !== 'market') return '购买窗口已关闭';
  if (r.oil === 0 && r.core === 0) return '本局未带回';
  if (save[def.currency] < cost) return def.currency === 'oil' ? '油不足' : '核不足';
  return '';
}

export function buyLamp(save: MarketSave, runId: string, lamp: LampId): boolean {
  if (canBuyLamp(save, runId, lamp)) return false;
  const def = LAMPS[lamp];
  save[def.currency] -= def.costs[save.levels[lamp]];
  save.levels[lamp] += 1;
  return true;
}

export async function transactMarket(change: (save: MarketSave) => boolean): Promise<MarketSave> {
  const write = (): MarketSave => {
    const save = loadMarket();
    if (change(save)) {
      const encoded = JSON.stringify(save);
      parseMarket(encoded);
      localStorage.setItem(NIGHT_MARKET_KEY, encoded);
    }
    return save;
  };
  return navigator.locks ? navigator.locks.request(NIGHT_MARKET_KEY, write) : write();
}
