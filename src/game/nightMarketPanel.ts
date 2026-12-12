import { renderPixelTextToElement } from './pixelFont.ts';
import { formatTime } from './balance.ts';
import { loadBestRecord } from './bestRecord.ts';
import {
  buyLamp, canBuyLamp, emptyMarket, LAMPS, LAMP_IDS, loadMarket,
  NIGHT_MARKET_KEY, settle, transactMarket, type MarketSave, type Outcome, type Settlement,
} from './nightMarket.ts';

export function showNightMarket(
  result: Outcome | Settlement,
  restore: boolean,
  restart: (seed?: number, title?: boolean) => void,
): () => void {
  const panel = document.createElement('section');
  panel.className = 'night-market-panel';
  panel.hidden = true;
  panel.setAttribute('aria-label', '夜巷结算');
  document.body.append(panel);
  let save = emptyMarket();
  let busy = false;
  let stale = false;
  let message = '';
  let alive = true;
  let retryWrite: (() => void) | undefined;

  const text = (parent: HTMLElement, tag: string, label: string): HTMLElement => {
    const node = document.createElement(tag);
    node.textContent = label;
    parent.append(node);
    if (label) {
      const scale = tag === 'h1' ? 2 : 1;
      const color = tag === 'h1' ? '#e8b34b' : '#fbf6e9';
      renderPixelTextToElement(node, label, { scale, color, srClassName: 'night-market-sr' });
    }
    return node;
  };
  const button = (parent: HTMLElement, label: string, action: () => void): HTMLButtonElement => {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    renderPixelTextToElement(node, label, {
      scale: 1,
      color: '#fbf6e9',
      srClassName: 'night-market-sr',
    });
    node.addEventListener('click', action);
    parent.append(node);
    return node;
  };
  const update = async (change: (s: MarketSave) => boolean, committed?: () => void): Promise<void> => {
    if (busy || stale) return;
    busy = true;
    const focused = document.activeElement?.getAttribute('data-action');
    try {
      save = await transactMarket(change);
      message = '';
      retryWrite = undefined;
      if (alive) committed?.();
    } catch (error) {
      message = error instanceof SyntaxError || (error instanceof Error && error.message === '夜市存档不可用')
        ? '夜市存档不可用' : '未保存';
      retryWrite = () => { void update(change, committed); };
    } finally {
      busy = false;
      if (alive) {
        render();
        if (focused) {
          const action = [...panel.querySelectorAll('button')].find(
            (node) => node.dataset.action === focused && !node.disabled,
          );
          action?.focus({ preventScroll: true });
        }
      }
    }
  };
  const credit = (): void => { void update((s) => settle(s, result)); };
  const leave = (same: boolean, title = false): void => {
    if (busy) return;
    if (message || stale) {
      if (!stale && save.last?.id === result.id) return;
      message = '未入账的奖励将随离开丢失';
      render(true);
      return;
    }
    void update((s) => {
      if (s.last?.id !== result.id || s.last.page === 'closed') return false;
      s.last.page = 'closed';
      return true;
    }, () => restart(same ? result.seed : undefined, title));
  };
  const render = (confirmLeave = false): void => {
    panel.replaceChildren();
    panel.hidden = false;
    const current = save.last?.id === result.id ? save.last : null;
    const market = current?.page === 'market';
    const summary = current ?? result;
    panel.setAttribute('aria-label', market ? '夜市' : '夜巷结算');
    text(panel, 'h1', market ? '夜市' : result.won ? '夜巷通关' : '倒在夜巷');
    if (market && current) {
      text(panel, 'p', `余额　灯油 ${save.oil} ／ 心魔核 ${save.core}`);
      if (!current.oil && !current.core) text(panel, 'p', '本局未带回灯油或心魔核');
      const grid = text(panel, 'div', '');
      grid.className = 'night-market-grid';
      for (const lamp of LAMP_IDS) {
        const def = LAMPS[lamp];
        const level = save.levels[lamp];
        const cost = def.costs[level];
        const card = text(grid, 'article', '');
        text(card, 'h2', `${def.name} ${level}/${def.costs.length}`);
        text(card, 'p', def.effect);
        const reason = canBuyLamp(save, result.id, lamp);
        const price = cost === undefined ? '' : ` · ${cost} ${def.currency === 'oil' ? '油' : '核'}`;
        const purchase = button(card, `${reason || '点灯'}${price}`, () => {
          void update((s) => buyLamp(s, result.id, lamp));
        });
        purchase.dataset.action = lamp;
        purchase.disabled = Boolean(reason || stale || message);
        if (purchase.disabled) {
          renderPixelTextToElement(purchase, `${reason || '点灯'}${price}`, {
            scale: 1,
            color: '#8fa8c8',
            srClassName: 'night-market-sr',
          });
        }
      }
    } else {
      if (!result.won) text(panel, 'p', `${result.room}　${result.cause}`);
      else text(panel, 'p', `到达房间 ${result.room}`);
      const elapsed = result.elapsedSeconds !== undefined ? formatTime(result.elapsedSeconds) : '00:00';
      text(panel, 'p', `用时 ${elapsed}　杀敌 ${result.kills}　剩余铜钱 ${result.coins}　铜钱带回 0`);
      text(panel, 'p', `带回 灯油 +${summary.oil}／心魔核 +${summary.core}`);
      if (current?.duplicateOil) text(panel, 'p', '同种子精英灯油已领');
      const boonList = result.boons?.length
        ? result.boons.map((b) => `${b.name}Lv${b.level}`).join(' · ')
        : '无';
      text(panel, 'p', `本局构筑：${boonList}`);
      if (result.evolutions?.length) {
        text(panel, 'p', `进化觉醒：${result.evolutions.join(' · ')}`);
      }
      const best = loadBestRecord();
      const bestTime = best.fastestWinSeconds !== null ? formatTime(best.fastestWinSeconds) : '--:--';
      text(panel, 'p', `最佳纪录：最高第 ${best.bestRoomIndex + 1}/6 房 · 最多杀敌 ${best.bestKills} · 最快通关 ${bestTime}`);
    }
    if (message) text(panel, 'p', message).setAttribute('role', 'status');
    const actions = text(panel, 'footer', '');
    if (confirmLeave) {
      button(actions, '仍然同种子重开', () => restart(result.seed));
      button(actions, '仍然开新一局', () => restart());
      button(actions, '返回结算', () => { message = '未保存'; render(); });
      return;
    }
    if (!market) {
      const open = button(actions, '进夜市', () => {
        void update((s) => {
          if (s.last?.id !== result.id || s.last.page !== 'result') return false;
          s.last.page = 'market';
          return true;
        });
      });
      open.dataset.action = 'market';
      open.disabled = current?.page !== 'result' || stale || Boolean(message);
      if (open.disabled) {
        renderPixelTextToElement(open, '进夜市', {
          scale: 1,
          color: '#8fa8c8',
          srClassName: 'night-market-sr',
        });
      }
    }
    if (message && !stale && retryWrite) button(actions, '重试保存', retryWrite);
    const retry = button(actions, '同种子重开 [R]', () => leave(true));
    button(actions, '新一局', () => leave(false));
    button(actions, '返回标题 [Esc]', () => leave(false, true));
    if (!market && !summary.oil && !summary.core && !confirmLeave) retry.focus({ preventScroll: true });
  };
  const onKey = (event: KeyboardEvent): void => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target;
    if (target instanceof HTMLButtonElement && panel.contains(target) &&
      (event.code === 'Enter' || event.code === 'Space')) {
      event.preventDefault();
      if (!event.repeat) target.click();
      return;
    }
    if (event.repeat) return;
    if (event.code === 'KeyR') leave(true);
    if (event.code === 'Escape') leave(false, true);
  };
  const onStorage = (event: StorageEvent): void => {
    if (event.key !== NIGHT_MARKET_KEY && event.key !== null) return;
    if (!navigator.locks) {
      stale = true;
      message = '其他标签已更新夜市，请刷新';
    } else {
      try { save = loadMarket(); } catch { message = '夜市存档不可用'; }
    }
    render();
  };
  window.addEventListener('keydown', onKey, true);
  window.addEventListener('storage', onStorage);
  if (restore) {
    try { save = loadMarket(); } catch { message = '夜市存档不可用'; }
    render();
  } else {
    credit();
  }
  return () => {
    alive = false;
    panel.remove();
    window.removeEventListener('keydown', onKey, true);
    window.removeEventListener('storage', onStorage);
  };
}
