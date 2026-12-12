import { BEST_RECORD_KEY } from './balance.ts';

export interface BestRecord {
  bestKills: number;
  bestRoomIndex: number;
  fastestWinSeconds: number | null;
  totalRuns: number;
  wins: number;
}

export function emptyBestRecord(): BestRecord {
  return {
    bestKills: 0,
    bestRoomIndex: 0,
    fastestWinSeconds: null,
    totalRuns: 0,
    wins: 0,
  };
}

export function loadBestRecord(): BestRecord {
  try {
    const raw = localStorage.getItem(BEST_RECORD_KEY);
    if (!raw) return emptyBestRecord();
    const parsed = JSON.parse(raw) as Partial<BestRecord>;
    return {
      bestKills: typeof parsed.bestKills === 'number' ? parsed.bestKills : 0,
      bestRoomIndex: typeof parsed.bestRoomIndex === 'number' ? parsed.bestRoomIndex : 0,
      fastestWinSeconds: typeof parsed.fastestWinSeconds === 'number' ? parsed.fastestWinSeconds : null,
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
    };
  } catch {
    return emptyBestRecord();
  }
}

export function updateBestRecord(run: {
  won: boolean;
  kills: number;
  roomIndex: number;
  elapsedSeconds: number;
}): BestRecord {
  const prev = loadBestRecord();
  const next: BestRecord = {
    bestKills: Math.max(prev.bestKills, run.kills),
    bestRoomIndex: Math.max(prev.bestRoomIndex, run.roomIndex),
    fastestWinSeconds: run.won
      ? prev.fastestWinSeconds === null
        ? run.elapsedSeconds
        : Math.min(prev.fastestWinSeconds, run.elapsedSeconds)
      : prev.fastestWinSeconds,
    totalRuns: prev.totalRuns + 1,
    wins: prev.wins + (run.won ? 1 : 0),
  };
  try {
    localStorage.setItem(BEST_RECORD_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}
