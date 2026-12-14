export type WorkflowStepKind =
  | 'launch_game'
  | 'return_lobby'
  | 'auto_form'
  | 'navigate_quest'
  | 'battle'
  | 'craft_blue_apple'
  | 'free_summon'
  | 'close_game'
  | 'close_emulator'
  | 'power_action';

export type WorkflowCategory = '前置' | '核心' | '收尾';
export type ErrorPolicy = 'stop' | 'continue';
export type QuestMode = 'daily' | 'grand_duel' | 'free_quest' | 'custom_image';
export type PowerActionType = 'sleep' | 'shutdown';

export interface StepMeta {
  kind: WorkflowStepKind;
  label: string;
  category: WorkflowCategory;
  danger?: boolean;
}

export interface StepParams {
  presetId?: string;
  presetName?: string;
  targetRuns?: number;
  powerAction?: PowerActionType;
  questMode?: QuestMode;
  dailyKind?: string;
  dailyDifficulty?: string;
  grandDuelClass?: string;
  grandDuelLevel?: string;
  warId?: number;
  spotId?: number;
  customQuestImagePath?: string;
}

export interface WorkflowStepConfig {
  id: string;
  kind: WorkflowStepKind;
  enabled: boolean;
  onError: ErrorPolicy;
  params: StepParams;
}

export interface WorkflowItem {
  id: string;
  name: string;
  steps: WorkflowStepConfig[];
}

export const WORKFLOW_CATEGORIES: WorkflowCategory[] = ['前置', '核心', '收尾'];

export const WORKFLOW_STEP_METAS: StepMeta[] = [
  { kind: 'launch_game', label: '连接并启动游戏', category: '前置' },
  { kind: 'return_lobby', label: '返回游戏主界面', category: '前置' },
  { kind: 'auto_form', label: '自动编队', category: '核心' },
  { kind: 'navigate_quest', label: '前往指定副本', category: '核心' },
  { kind: 'battle', label: '自动刷本', category: '核心' },
  { kind: 'craft_blue_apple', label: '合成青铜果实', category: '核心' },
  { kind: 'free_summon', label: '剧情池免费召唤', category: '核心' },
  { kind: 'close_game', label: '关闭游戏', category: '收尾', danger: true },
  { kind: 'close_emulator', label: '关闭模拟器', category: '收尾', danger: true },
  { kind: 'power_action', label: '系统休眠 / 关机', category: '收尾', danger: true },
];

export function lookupStepMeta(kind: WorkflowStepKind): StepMeta {
  return (
    WORKFLOW_STEP_METAS.find((m) => m.kind === kind) ?? {
      kind,
      label: kind,
      category: '核心',
    }
  );
}

export const QUEST_MODES: { id: QuestMode; label: string }[] = [
  { id: 'daily', label: '每日任务' },
  { id: 'grand_duel', label: '冠位戴冠战' },
  { id: 'free_quest', label: '常驻 Free 本' },
  { id: 'custom_image', label: '自定义小图' },
];

export const DAILY_QUEST_KINDS = [
  { id: 'ember', label: '搜集种火' },
  { id: 'training', label: '修炼场' },
  { id: 'treasure', label: '打开宝物库之门' },
];

export const DAILY_QUEST_DIFFICULTIES = [
  { id: 'novice', label: '初级' },
  { id: 'intermediate', label: '中级' },
  { id: 'advanced', label: '上级' },
  { id: 'expert', label: '超级' },
  { id: 'extreme', label: '极级' },
];

export const GRAND_DUEL_CLASSES = [
  { id: 'saber', label: '剑士' },
  { id: 'archer', label: '弓兵' },
  { id: 'lancer', label: '枪兵' },
  { id: 'rider', label: '骑兵' },
  { id: 'caster', label: '魔术师' },
  { id: 'assassin', label: '暗匿者' },
  { id: 'berserker', label: '狂战士' },
  { id: 'extra1', label: '额外职阶Ⅰ' },
  { id: 'extra2', label: '额外职阶Ⅱ' },
];

export const GRAND_DUEL_LEVEL_OPTIONS = [
  { id: 'I', label: 'I · 100' },
  { id: 'II', label: 'II · 100+' },
  { id: 'III', label: 'III · 100++' },
  { id: 'IV', label: 'IV · 100+++' },
  { id: 'V', label: 'V · 100★' },
  { id: 'VI', label: 'VI · 100★★' },
  { id: 'VII', label: 'VII · 100★★★' },
];

export interface FreeQuestWarDemo {
  id: number;
  label: string;
  unsupportedReason?: string;
  spots: { id: number; name: string }[];
}

// 对齐 internal/catalog/data/quests_cn.json 与 DisplayLabel()
export const FREE_QUEST_WARS_DEMO: FreeQuestWarDemo[] = [
  {
    id: 100,
    label: '特异点F',
    spots: [
      { id: 10001, name: '未确认坐标Ｘ－Ａ' },
      { id: 10003, name: '未确认坐标Ｘ－Ｃ' },
      { id: 10005, name: '未确认坐标Ｘ－Ｅ' },
      { id: 10006, name: '未确认坐标Ｘ－Ｆ' },
      { id: 10007, name: '未确认坐标Ｘ－Ｇ' },
    ],
  },
  {
    id: 106,
    label: '第六特异点',
    spots: [
      { id: 10601, name: '大神殿' },
      { id: 10602, name: '死之荒野' },
      { id: 10603, name: '圣都正门' },
      { id: 10604, name: '隐秘之村' },
    ],
  },
  {
    id: 107,
    label: '第七特异点',
    spots: [
      { id: 10701, name: '北之高台' },
      { id: 10702, name: '黑色杉木林' },
      { id: 10703, name: '艾比夫山' },
      { id: 10704, name: '鲜血神殿' },
    ],
  },
  {
    id: 305,
    label: 'LB5 亚特兰蒂斯',
    spots: [
      { id: 30501, name: '赫斯提亚岛' },
      { id: 30502, name: '赫卡忒岛' },
      { id: 30503, name: '戴摩斯岛' },
      { id: 30504, name: '阿斯特赖亚岛' },
    ],
  },
  {
    id: 306,
    label: 'LB5 奥林波斯',
    spots: [
      { id: 30601, name: '星间都市西部' },
      { id: 30602, name: '星间都市南部' },
      { id: 30603, name: '星间都市东部' },
      { id: 30604, name: '破神同盟基地' },
    ],
  },
  {
    id: 307,
    label: '平安京',
    spots: [
      { id: 30701, name: '七条四坊' },
      { id: 30702, name: '六条大路' },
      { id: 30703, name: '贵族宅邸' },
      { id: 30704, name: '朱雀门' },
    ],
  },
  {
    id: 308,
    label: 'Lostbelt No.6',
    spots: [
      { id: 30801, name: '雾之海岸' },
      { id: 30802, name: '康沃尔之村' },
      { id: 30803, name: '索尔兹伯里' },
      { id: 30804, name: '格洛斯特' },
      { id: 30805, name: '泪之河' },
    ],
  },
  {
    id: 310,
    label: 'Traum',
    spots: [
      { id: 31001, name: '边界城镇' },
      { id: 31002, name: '破晓平原' },
      { id: 31003, name: '复权界域据点' },
      { id: 31004, name: '复仇界域据点' },
    ],
  },
  {
    id: 311,
    label: 'Lostbelt No.7',
    spots: [
      { id: 31101, name: '奇科莫斯托克' },
      { id: 31102, name: '角形岩山' },
      { id: 31103, name: '玉米地' },
      { id: 31104, name: '特拉特拉乌基' },
      { id: 31105, name: '大平原' },
    ],
  },
  {
    id: 401,
    label: '白纸化地球',
    unsupportedReason: '白纸化地球（3D 地球仪）自动选关暂未实现',
    spots: [],
  },
  {
    id: 402,
    label: '奏章Ⅰ',
    spots: [
      { id: 40201, name: '修理部郊外' },
      { id: 40202, name: '修理部本部' },
      { id: 40203, name: '警防部本部' },
      { id: 40204, name: '生产部农地' },
    ],
  },
  {
    id: 403,
    label: '奏章Ⅱ',
    spots: [
      { id: 40301, name: '闹市区' },
      { id: 40302, name: '学校' },
      { id: 40303, name: '上学路' },
      { id: 40304, name: '东京站' },
    ],
  },
  {
    id: 404,
    label: '奏章Ⅲ',
    spots: [
      { id: 40401, name: '哈利法塔' },
      { id: 40402, name: '市中心' },
      { id: 40403, name: '商务区' },
      { id: 40404, name: '沙上航线' },
    ],
  },
  {
    id: 405,
    label: '奏章Ⅳ',
    spots: [
      { id: 40501, name: '大法庭' },
      { id: 40502, name: '色欲区' },
      { id: 40503, name: '暴食区' },
      { id: 40504, name: '阿刻戎河' },
    ],
  },
];

export const TARGET_RUN_PRESETS = [
  { label: '沿用方案', val: 0 },
  { label: '1 场', val: 1 },
  { label: '3 场', val: 3 },
  { label: '5 场', val: 5 },
  { label: '10 场', val: 10 },
  { label: '20 场', val: 20 },
];

export function createDefaultWorkflows(): WorkflowItem[] {
  return [
    {
      id: 'wf_daily_default',
      name: '日常清体力',
      steps: [
        { id: 'd_launch', kind: 'launch_game', enabled: true, onError: 'stop', params: {} },
        { id: 'd_blue', kind: 'craft_blue_apple', enabled: true, onError: 'stop', params: {} },
        { id: 'd_summon', kind: 'free_summon', enabled: true, onError: 'continue', params: {} },
        { id: 'd_close_emu', kind: 'close_emulator', enabled: false, onError: 'stop', params: {} },
      ],
    },
    {
      id: 'wf_farm_pipeline',
      name: '挂机刷本一条龙',
      steps: [
        { id: 'f_launch', kind: 'launch_game', enabled: true, onError: 'stop', params: {} },
        {
          id: 'f_nav',
          kind: 'navigate_quest',
          enabled: true,
          onError: 'stop',
          params: {
            questMode: 'daily',
            dailyKind: 'treasure',
            dailyDifficulty: 'extreme',
          },
        },
        { id: 'f_auto_form', kind: 'auto_form', enabled: false, onError: 'stop', params: {} },
        {
          id: 'f_battle',
          kind: 'battle',
          enabled: true,
          onError: 'stop',
          params: { presetId: '', presetName: '', targetRuns: 0 },
        },
        { id: 'f_blue', kind: 'craft_blue_apple', enabled: true, onError: 'stop', params: {} },
        { id: 'f_close_emu', kind: 'close_emulator', enabled: false, onError: 'stop', params: {} },
      ],
    },
  ];
}

export function formatNavigateQuestSummary(p: StepParams): string {
  const mode = p.questMode || 'daily';
  if (mode === 'daily') {
    const kLabel = DAILY_QUEST_KINDS.find((k) => k.id === p.dailyKind)?.label || '打开宝物库之门';
    const dLabel =
      DAILY_QUEST_DIFFICULTIES.find((d) => d.id === p.dailyDifficulty)?.label || '极级';
    return `每日任务 · ${kLabel} · ${dLabel}`;
  }
  if (mode === 'grand_duel') {
    const cLabel = GRAND_DUEL_CLASSES.find((c) => c.id === p.grandDuelClass)?.label || '弓兵';
    const lLabel =
      GRAND_DUEL_LEVEL_OPTIONS.find((l) => l.id === p.grandDuelLevel)?.label || 'VII · 100★★★';
    return `冠位戴冠战 · ${cLabel} · ${lLabel}`;
  }
  if (mode === 'free_quest') {
    const w = FREE_QUEST_WARS_DEMO.find((item) => item.id === p.warId);
    const sp = w?.spots.find((s) => s.id === p.spotId);
    if (w && sp) return `常驻 Free 本 · ${w.label} · ${sp.name}`;
    return '常驻 Free 本 · 未选择地点';
  }
  if (mode === 'custom_image') {
    const path = (p.customQuestImagePath || '').trim();
    return path ? `自定义小图 · ${path}` : '自定义小图 · 未配置路径';
  }
  return '前往指定副本';
}

export function formatWorkflowStepSummary(step: WorkflowStepConfig): string {
  const parts: string[] = [];
  switch (step.kind) {
    case 'launch_game':
      parts.push('未连接时自动拉起模拟器并过启动弹窗进入主界面');
      break;
    case 'return_lobby':
      parts.push('从章节地图、副本列表、助战或编队等非战斗界面安全退回迦勒底主界面');
      break;
    case 'auto_form':
      parts.push(`编队方案：${step.params.presetName || '跟随当前刷本方案'}`);
      break;
    case 'navigate_quest':
      parts.push(formatNavigateQuestSummary(step.params));
      break;
    case 'battle':
      parts.push(`方案：${step.params.presetName || '跟随当前刷本方案'}`);
      parts.push(
        step.params.targetRuns && step.params.targetRuns > 0
          ? `目标 ${step.params.targetRuns} 场`
          : '场次沿用方案',
      );
      break;
    case 'craft_blue_apple':
      parts.push('将剩余体力合成为青铜果实，体力不足时自动跳过');
      break;
    case 'free_summon':
      parts.push('执行每日免费一抽，含防误花圣晶石校验');
      break;
    case 'close_game':
      parts.push('通过设备通道结束 FGO 客户端进程');
      break;
    case 'close_emulator':
      parts.push('关闭当前绑定的模拟器实例（雷电 / MuMu 通道）');
      break;
    case 'power_action': {
      const act = step.params.powerAction === 'shutdown' ? '关机' : '休眠';
      parts.push(`全部成功完成且未被取消时执行：${act}`);
      break;
    }
  }
  if (step.onError === 'continue') {
    parts.push('失败跳过');
  }
  return parts.join(' · ');
}
