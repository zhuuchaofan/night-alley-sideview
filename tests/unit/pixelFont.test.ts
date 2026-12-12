import { describe, expect, it } from 'vitest';
import { CURSE_DEFS, CURSE_ORDER, SHOP_ITEMS } from '../../src/game/balance.ts';
import { PIXEL_FONT_DATA } from '../../src/game/pixelFont.ts';
import { ROOM_TEMPLATES } from '../../src/game/rooms.ts';

describe('pixel font coverage for S2 labels', () => {
  it('every character used in room labels, door labels and banners exists', () => {
    // S2 切片 (a) 新加或改动的全部界面文本: 模板 label (房间横幅与分支门标),
    // 单门「继续前进」、商店柜台、房间横幅格式 (夜巷 i/n · label)、结算提示。
    const strings = [
      ...ROOM_TEMPLATES.map((t) => t.label),
      '继续前进',
      '巷口 杂货巷 后巷 金箱 药铺 魔面坛 祠堂',
      '轻击试探 · 蓄力或切形收尾',
      '符纸打远 · 翻滚穿弹',
      '跳开冲撞 · 落地反击',
      '柜台',
      '大心魔 · 狂暴',
      '狂暴',
      // 房间横幅按实际骨架枚举全部房号 (夜巷 i/5), 不只抽查 1/5。
      ...[1, 2, 3, 4, 5].map((i) => `夜巷 ${i}/5 · 入口 · 夜巷`),
      'R 重试本局 · Esc 返回标题',
      // S2 (c) 双形态 + 霉运 + 商店 + 灯油/心魔核文案
      '形态：剑 [Q]',
      '形态：符 [Q]',
      '油：0 核：0',
      '按 F 开店',
      '霉运抉择（三选一）',
      '按 1/2/3 或点击选择（整局生效，选完开门）',
      ...CURSE_ORDER.flatMap((id) => [
        CURSE_DEFS[id].name,
        CURSE_DEFS[id].desc,
        CURSE_DEFS[id].badge,
      ]),
      '夜巷当铺（铜钱：0）',
      '按 1/2/3 或点击购买 · F/Esc 关闭',
      ...SHOP_ITEMS.flatMap((it) => [it.name, it.desc]),
      '已购',
      '铜钱不足',
    ];
    const missing = new Set<string>();
    for (const s of strings) {
      for (const ch of s) {
        if (ch === ' ' || ch === '\n') {
          continue;
        }
        if (!PIXEL_FONT_DATA.glyphs[ch]) {
          missing.add(ch);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });

  it('every character used in DOM panels and touch buttons exists', () => {
    const domStrings = [
      '夜巷通关',
      '倒在夜巷',
      '夜市',
      '夜巷结算',
      '余额　灯油 0123456789 ／ 心魔核',
      '本局未带回灯油或心魔核',
      '点灯 · 油 核',
      '杀敌 剩余铜钱 带回 0',
      '同种子精英灯油已领',
      '夜市存档不可用 未保存 未入账的奖励将随离开丢失',
      '其他标签已更新夜市，请刷新',
      '仍然同种子重开 仍然开新一局 返回结算 进夜市 重试保存 同种子重开 [R] 新一局',
      '长明灯桃符炉双风开局满血，上限每层+5轻击基础伤害6→7纸4重12切形冷却0.9秒翻滚275已点购买窗口关闭本未带回油不足核',
      '攻跳切疾翻开店离开',
    ];
    const missing = new Set<string>();
    for (const s of domStrings) {
      for (const ch of s) {
        if (ch === ' ' || ch === '\n') continue;
        if (!PIXEL_FONT_DATA.glyphs[ch]) {
          missing.add(ch);
        }
      }
    }
    expect([...missing]).toEqual([]);
  });
});
