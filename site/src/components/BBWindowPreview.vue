<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Play,
  Square,
  Minus,
  Plus,
  X,
  RotateCcw,
  RotateCw,
  ChevronDown,
  Search,
  Check,
  Monitor,
  Sun,
  Moon,
} from 'kubai-icons-vue/line';
import { useTheme } from '../composables/useTheme';
import { BB_THEMES, type ThemeStyleId } from '../data/themes';
import { LATEST_VERSION } from '../data/releases';

const { styleId, colorMode, setStyle, toggleMode } = useTheme();

const asset = (p: string) => `${import.meta.env.BASE_URL}assets/${p}`;

type TopTabId = 'battle' | 'device' | 'logs' | 'settings';
type CardColor = 'B' | 'A' | 'Q';
type AppleId = 'gold' | 'silver' | 'blue' | 'copper';

interface ServantSlot {
  id: string;
  slot: number;
  name: string;
  shortName: string;
  art: string;
  avatar: string;
  ce?: string;
  supportCes?: string[];
  isSupport?: boolean;
  npColor: CardColor;
  skills: { key: 'S1' | 'S2' | 'S3'; icon: string; name: string }[];
}

interface ActionStep {
  id: string;
  actorSlot: number;
  actorName: string;
  avatar: string;
  icon?: string;
  label: string;
  isSpell?: boolean;
  targets?: string[];
}

interface TurnData {
  id: string;
  label: string;
  actions: ActionStep[];
  npOrder: number[];
  enemyTarget: number;
}

const TOP_TABS: { id: TopTabId; label: string }[] = [
  { id: 'battle', label: '自动战斗' },
  { id: 'device', label: '设备连接' },
  { id: 'logs', label: '运行日志' },
  { id: 'settings', label: '设置' },
];

const activeTab = ref<TopTabId>('battle');
const activeTabIndex = computed(() => TOP_TABS.findIndex((t) => t.id === activeTab.value));
const isRunning = ref(false);
const activeChannel = ref('雷电高速接口');

const PRESET_TEAMS: {
  id: string;
  name: string;
  server: string;
  note: string;
  slots: ServantSlot[];
}[] = [
  {
    id: 'morgan-koyan',
    name: '摩根双杀狐奥伯龙 3T',
    server: '国服 · 90++ 通用',
    note: '决战服换人 · 6 加成 / 黑杯',
    slots: [
      {
        id: 'morgan',
        slot: 1,
        name: '摩根',
        shortName: '摩根',
        art: 'art/morgan.png',
        avatar: 'servant/morgan.png',
        ce: 'ce/black_grail.png',
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00303.png', name: 'S3' },
        ],
      },
      {
        id: 'koyan-sup',
        slot: 2,
        name: '光之高扬斯卡娅',
        shortName: '光之高扬斯卡娅',
        art: 'art/koyan.png',
        avatar: 'servant/koyan.png',
        isSupport: true,
        supportCes: ['ce/teatime.png', 'ce/lunchtime.png'],
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00304.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00305.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00306.png', name: 'S3' },
        ],
      },
      {
        id: 'koyan-own',
        slot: 3,
        name: '光之高扬斯卡娅',
        shortName: '光之高扬斯卡娅',
        art: 'art/koyan.png',
        avatar: 'servant/koyan.png',
        ce: 'ce/lunchtime.png',
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00304.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00305.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00306.png', name: 'S3' },
        ],
      },
      {
        id: 'oberon',
        slot: 4,
        name: '奥伯龙',
        shortName: '奥伯龙',
        art: 'art/oberon.png',
        avatar: 'servant/oberon.png',
        ce: 'ce/teatime.png',
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00306.png', name: 'S3' },
        ],
      },
      {
        id: 'castoria',
        slot: 5,
        name: '阿尔托莉雅·卡斯特',
        shortName: '阿尔托莉雅·卡...',
        art: 'art/castoria.png',
        avatar: 'servant/castoria.png',
        ce: 'ce/kscope.png',
        npColor: 'A',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00303.png', name: 'S3' },
        ],
      },
      {
        id: 'mash',
        slot: 6,
        name: '玛修·基列莱特',
        shortName: '玛修·基列莱特',
        art: 'art/mash.png',
        avatar: 'servant/mash.png',
        npColor: 'A',
        skills: [
          { key: 'S1', icon: 'skill/skill_00303.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00304.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00305.png', name: 'S3' },
        ],
      },
    ],
  },
  {
    id: 'arts-castoria',
    name: '双术呆蓝卡不换人 3T',
    server: '国服 · 90+ 周回',
    note: '极地服 / 决战服 · 稳定回转',
    slots: [
      {
        id: 'artoria',
        slot: 1,
        name: '阿尔托莉雅',
        shortName: '阿尔托莉雅',
        art: 'art/artoria.png',
        avatar: 'servant/artoria.png',
        ce: 'ce/black_grail.png',
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00305.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00306.png', name: 'S3' },
        ],
      },
      {
        id: 'castoria-sup',
        slot: 2,
        name: '阿尔托莉雅·卡斯特',
        shortName: '阿尔托莉雅·卡...',
        art: 'art/castoria.png',
        avatar: 'servant/castoria.png',
        isSupport: true,
        supportCes: ['ce/teatime.png', 'ce/lunchtime.png'],
        npColor: 'A',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00303.png', name: 'S3' },
        ],
      },
      {
        id: 'castoria-own',
        slot: 3,
        name: '阿尔托莉雅·卡斯特',
        shortName: '阿尔托莉雅·卡...',
        art: 'art/castoria.png',
        avatar: 'servant/castoria.png',
        ce: 'ce/lunchtime.png',
        npColor: 'A',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00303.png', name: 'S3' },
        ],
      },
      {
        id: 'oberon-2',
        slot: 4,
        name: '奥伯龙',
        shortName: '奥伯龙',
        art: 'art/oberon.png',
        avatar: 'servant/oberon.png',
        ce: 'ce/teatime.png',
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00306.png', name: 'S3' },
        ],
      },
      {
        id: 'morgan-2',
        slot: 5,
        name: '摩根',
        shortName: '摩根',
        art: 'art/morgan.png',
        avatar: 'servant/morgan.png',
        ce: 'ce/kscope.png',
        npColor: 'B',
        skills: [
          { key: 'S1', icon: 'skill/skill_00300.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00302.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00303.png', name: 'S3' },
        ],
      },
      {
        id: 'mash-2',
        slot: 6,
        name: '玛修·基列莱特',
        shortName: '玛修·基列莱特',
        art: 'art/mash.png',
        avatar: 'servant/mash.png',
        npColor: 'A',
        skills: [
          { key: 'S1', icon: 'skill/skill_00303.png', name: 'S1' },
          { key: 'S2', icon: 'skill/skill_00304.png', name: 'S2' },
          { key: 'S3', icon: 'skill/skill_00305.png', name: 'S3' },
        ],
      },
    ],
  },
];

const schemeName = ref('未命名方案');
const slots = ref<ServantSlot[]>(PRESET_TEAMS[0].slots.map((s) => ({ ...s })));
const orderChanged = ref(false);
const showChaldeaModal = ref(false);
const chaldeaSearch = ref('');

// Farming sidebar controls
const farmingMode = ref<'loop' | 'freequest'>('loop');
const targetRuns = ref(30);
const selectedApples = ref<AppleId[]>(['gold', 'blue']);
const spellRevive = ref(false);

const APPLES: { id: AppleId; label: string; img: string }[] = [
  { id: 'gold', label: '金', img: 'apple/gold.png' },
  { id: 'silver', label: '银', img: 'apple/silver.png' },
  { id: 'blue', label: '蓝', img: 'apple/blue.png' },
  { id: 'copper', label: '铜', img: 'apple/copper.png' },
];

// Turn state (T1 / T2 / T3)
const turns = ref<TurnData[]>([
  {
    id: 'T1',
    label: 'T1',
    npOrder: [1],
    enemyTarget: 2,
    actions: [
      {
        id: 't1-1',
        actorSlot: 1,
        actorName: '1·摩根',
        avatar: 'servant/morgan.png',
        icon: 'skill/skill_00300.png',
        label: '1·摩根 S1',
      },
      {
        id: 't1-2',
        actorSlot: 1,
        actorName: '1·摩根',
        avatar: 'servant/morgan.png',
        icon: 'skill/skill_00302.png',
        label: '1·摩根 S2',
        targets: ['servant/morgan.png', 'servant/koyan.png', 'servant/koyan.png'],
      },
      {
        id: 't1-3',
        actorSlot: 1,
        actorName: '1·摩根',
        avatar: 'servant/morgan.png',
        icon: 'skill/skill_00303.png',
        label: '1·摩根 S3',
      },
      {
        id: 't1-4',
        actorSlot: 2,
        actorName: '2·光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        icon: 'skill/skill_00304.png',
        label: '2·光之高扬斯卡娅 S1',
        targets: ['servant/morgan.png', 'servant/koyan.png', 'servant/koyan.png'],
      },
      {
        id: 't1-5',
        actorSlot: 2,
        actorName: '2·光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        icon: 'skill/skill_00305.png',
        label: '2·光之高扬斯卡娅 S2',
        targets: ['servant/morgan.png', 'servant/koyan.png', 'servant/koyan.png'],
      },
      {
        id: 't1-6',
        actorSlot: 2,
        actorName: '2·光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        icon: 'skill/skill_00306.png',
        label: '2·光之高扬斯卡娅 S3',
        targets: ['servant/morgan.png', 'servant/koyan.png', 'servant/koyan.png'],
      },
    ],
  },
  {
    id: 'T2',
    label: 'T2',
    npOrder: [1],
    enemyTarget: 2,
    actions: [
      {
        id: 't2-1',
        actorSlot: 3,
        actorName: '3·光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        icon: 'skill/skill_00304.png',
        label: '3·光之高扬斯卡娅 S1',
        targets: ['servant/morgan.png', 'servant/koyan.png', 'servant/koyan.png'],
      },
      {
        id: 't2-2',
        actorSlot: 3,
        actorName: '3·光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        icon: 'skill/skill_00306.png',
        label: '3·光之高扬斯卡娅 S3',
        targets: ['servant/morgan.png', 'servant/koyan.png', 'servant/koyan.png'],
      },
      {
        id: 't2-3',
        actorSlot: 1,
        actorName: '1·摩根',
        avatar: 'servant/morgan.png',
        icon: 'skill/skill_00300.png',
        label: '1·摩根 S1',
      },
    ],
  },
  {
    id: 'T3',
    label: 'T3',
    npOrder: [1],
    enemyTarget: 2,
    actions: [
      {
        id: 't3-1',
        actorSlot: 0,
        actorName: '决战用迦勒底制服',
        avatar: 'master/decisive.png',
        icon: 'skill/skill_00305.png',
        label: '决战服 M3 · 换人 2⇄4',
      },
      {
        id: 't3-2',
        actorSlot: 2,
        actorName: '2·奥伯龙',
        avatar: 'servant/oberon.png',
        icon: 'skill/skill_00302.png',
        label: '2·奥伯龙 S2',
        targets: ['servant/morgan.png', 'servant/oberon.png', 'servant/koyan.png'],
      },
      {
        id: 't3-3',
        actorSlot: 2,
        actorName: '2·奥伯龙',
        avatar: 'servant/oberon.png',
        icon: 'skill/skill_00306.png',
        label: '2·奥伯龙 S3',
        targets: ['servant/morgan.png', 'servant/oberon.png', 'servant/koyan.png'],
      },
      {
        id: 't3-4',
        actorSlot: 0,
        actorName: '决战用迦勒底制服',
        avatar: 'master/decisive.png',
        icon: 'skill/skill_00300.png',
        label: '决战服 M1 · 全体增伤',
      },
    ],
  },
]);

const activeTurnId = ref('T1');
const currentTurn = computed(
  () => turns.value.find((t) => t.id === activeTurnId.value) ?? turns.value[0],
);

// Effective lineup for current turn (Order Change swaps slot 2 & 4 on T3 or manual toggle)
const effectiveSlots = computed(() => {
  const arr = slots.value.map((s) => ({ ...s }));
  if (orderChanged.value || activeTurnId.value === 'T3') {
    const tmp = arr[1];
    arr[1] = { ...arr[3], slot: 2 };
    arr[3] = { ...tmp, slot: 4 };
  }
  return arr;
});

const frontline = computed(() => effectiveSlots.value.slice(0, 3));
const backline = computed(() => effectiveSlots.value.slice(3, 6));

const spellWatermark = computed(() => {
  if (styleId.value === 'samurai') return asset('spell/fsr.png');
  if (styleId.value === 'extra') return asset('spell/extra.png');
  return asset('spell/fgo.png');
});

function toggleApple(id: AppleId) {
  if (selectedApples.value.includes(id)) {
    selectedApples.value = selectedApples.value.filter((a) => a !== id);
  } else {
    selectedApples.value = [...selectedApples.value, id];
  }
}

function stepRuns(delta: number) {
  if (farmingMode.value === 'freequest') return;
  targetRuns.value = Math.max(1, Math.min(999, targetRuns.value + delta));
}

function addTurn() {
  if (turns.value.length >= 5) return;
  const nextNum = turns.value.length + 1;
  const id = `T${nextNum}`;
  turns.value.push({
    id,
    label: id,
    npOrder: [1],
    enemyTarget: 2,
    actions: [],
  });
  activeTurnId.value = id;
}

function removeTurn(id: string) {
  if (turns.value.length <= 1) return;
  turns.value = turns.value.filter((t) => t.id !== id);
  if (activeTurnId.value === id) {
    activeTurnId.value = turns.value[0].id;
  }
}

function triggerSkill(servant: ServantSlot, skill: { key: string; icon: string }) {
  const turn = currentTurn.value;
  if (!turn) return;
  turn.actions.push({
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    actorSlot: servant.slot,
    actorName: `${servant.slot}·${servant.name}`,
    avatar: servant.avatar,
    icon: skill.icon,
    label: `${servant.slot}·${servant.name} ${skill.key}`,
  });
}

function triggerCommandSpell(kind: 'NP' | 'HP') {
  const turn = currentTurn.value;
  if (!turn) return;
  turn.actions.push({
    id: `spell-${Date.now()}`,
    actorSlot: 0,
    actorName: '令咒',
    avatar: 'master/decisive.png',
    isSpell: true,
    label: kind === 'NP' ? '令咒 NP+100%' : '令咒 体力全恢复',
    targets: frontline.value.map((s) => s.avatar),
  });
}

function triggerOrderChange() {
  orderChanged.value = !orderChanged.value;
}

function toggleNp(slotNum: number) {
  const turn = currentTurn.value;
  if (!turn) return;
  if (turn.npOrder.includes(slotNum)) {
    turn.npOrder = turn.npOrder.filter((n) => n !== slotNum);
  } else {
    turn.npOrder = [...turn.npOrder, slotNum];
  }
}

function removeAction(id: string) {
  const turn = currentTurn.value;
  if (!turn) return;
  turn.actions = turn.actions.filter((a) => a.id !== id);
}

function cycleEnemyTarget() {
  const turn = currentTurn.value;
  if (!turn) return;
  turn.enemyTarget = (turn.enemyTarget % 3) + 1;
}

function enemyTargetLabel(n: number) {
  return n === 1 ? '敌1 左' : n === 2 ? '敌2 中' : '敌3 右';
}

function applyPresetTeam(presetId: string) {
  const found = PRESET_TEAMS.find((p) => p.id === presetId);
  if (!found) return;
  slots.value = found.slots.map((s) => ({ ...s }));
  schemeName.value = found.name;
  orderChanged.value = false;
  showChaldeaModal.value = false;
}

const filteredPresets = computed(() => {
  const q = chaldeaSearch.value.trim().toLowerCase();
  if (!q) return PRESET_TEAMS;
  return PRESET_TEAMS.filter(
    (p) => p.name.toLowerCase().includes(q) || p.note.toLowerCase().includes(q),
  );
});

// Device tab data
const DEVICE_CHANNELS = [
  {
    name: '雷电高速接口',
    desc: 'ldopengl64 直抓 + Win32 窗口消息，自动枚举多开实例',
    status: '已就绪 · 实例 #0 (1280×720)',
  },
  {
    name: 'MuMu 高速接口',
    desc: 'nemu IPC 直抓与原生输入，支持卡死自动重启恢复',
    status: '待连接',
  },
  {
    name: 'ADB 方式',
    desc: '通用 adb screencap / shell input，支持自定义端口与重启',
    status: '待连接',
  },
  {
    name: 'Win32 窗口',
    desc: 'BitBlt / PrintWindow 兜底采集，不依赖模拟器专用接口',
    status: '待连接',
  },
];

// Logs tab data
const logFilter = ref('全部');
const LOG_CATEGORIES = ['全部', '校验', '助战', '战斗', '自由本'];
const SAMPLE_LOGS = [
  {
    time: '22:14:02',
    cat: '校验',
    msg: '队伍确认 350ms 稳态完成，6/6 槽位匹配通过（276px 基准宽）',
  },
  {
    time: '22:14:08',
    cat: '助战',
    msg: '职阶切页 → 杀阶，命中「光之高扬斯卡娅」满破午茶',
    repeat: 3,
  },
  { time: '22:14:19', cat: '战斗', msg: 'T1 执行完毕：1·摩根宝具 + B·B 三同色连携' },
  {
    time: '22:14:46',
    cat: '自由本',
    msg: '2D 地图 6 锚块刚体聚类：触右边界，自动转入下一行蛇形扫描',
  },
  {
    time: '22:15:11',
    cat: '校验',
    msg: '若单槽复检仍异常：自动保存截图至 BB/debug/ 并允许强制开始',
  },
];
const visibleLogs = computed(() =>
  logFilter.value === '全部' ? SAMPLE_LOGS : SAMPLE_LOGS.filter((l) => l.cat === logFilter.value),
);

function onSelectTheme(id: ThemeStyleId, ev: MouseEvent) {
  setStyle(id, ev);
}
</script>

<template>
  <div class="bb-win-shell" :data-win-style="styleId">
    <!-- 44px 自绘主窗口顶栏（对齐 ui/widgets/chrome.go） -->
    <div class="bb-win-topbar">
      <div class="bb-win-brand">
        <img :src="asset('logo.svg')" alt="BB" class="bb-win-logo" width="20" height="20" />
        <span class="bb-win-title">BB</span>
        <span class="bb-win-status">
          <span class="bb-win-dot" :class="{ running: isRunning }" />
          {{ isRunning ? '周回运行中' : activeChannel }}
        </span>
      </div>

      <!-- 持久化顶栏四段导航 + 2px 滑动指示条（TopNavTabsReactive） -->
      <nav class="bb-win-nav" aria-label="BB 窗口预览标签">
        <button
          v-for="tab in TOP_TABS"
          :key="tab.id"
          type="button"
          class="bb-win-tab"
          :class="{ active: activeTab === tab.id }"
          @click="activeTab = tab.id"
        >
          {{ tab.label }}
        </button>
        <span
          class="bb-win-tab-bar"
          :style="{
            width: `${100 / TOP_TABS.length}%`,
            transform: `translateX(${activeTabIndex * 100}%)`,
          }"
        />
      </nav>

      <div class="bb-win-right">
        <button
          type="button"
          class="bb-win-cta"
          :class="{
            'is-samurai': styleId === 'samurai',
            'is-extra': styleId === 'extra',
            'is-running': isRunning,
          }"
          @click="isRunning = !isRunning"
        >
          <Square v-if="isRunning" :size="11" />
          <Play v-else :size="11" />
          <span>{{ isRunning ? '停止' : '开始' }}</span>
        </button>
        <div class="bb-win-captions" aria-hidden="true">
          <span>—</span>
          <span>▢</span>
          <span>×</span>
        </div>
      </div>
    </div>

    <!-- 主内容区 -->
    <div class="bb-win-body">
      <!-- Tab 1: 自动战斗 -->
      <div v-if="activeTab === 'battle'" class="bb-battle-view">
        <!-- 上半部分：左 1x6 出战编队 + 右 刷本配置 -->
        <div class="bb-battle-top">
          <!-- 左：出战编队 -->
          <div class="bb-party-pane">
            <div class="bb-pane-head">
              <div class="bb-pane-head-l">
                <span class="bb-pane-label">出战编队</span>
                <button type="button" class="bb-mini-btn" @click="orderChanged = false">
                  自动编队
                </button>
              </div>
              <div class="bb-pane-head-r">
                <input
                  v-model="schemeName"
                  type="text"
                  class="bb-scheme-input"
                  aria-label="方案名称"
                />
                <button
                  type="button"
                  class="bb-mini-btn strong"
                  @click="showChaldeaModal = !showChaldeaModal"
                >
                  Chaldea
                </button>
                <button type="button" class="bb-mini-btn">导出</button>
                <button type="button" class="bb-mini-btn">导入</button>
              </div>
            </div>

            <div class="bb-party-grid">
              <div
                v-for="s in slots"
                :key="s.id"
                class="bb-slot-card"
                :class="{ 'is-support': s.isSupport }"
              >
                <div class="bb-slot-art-wrap">
                  <img :src="asset(s.art)" :alt="s.name" class="bb-slot-art" loading="lazy" />
                  <span class="bb-slot-badge" :class="{ assist: s.isSupport }">
                    {{ s.isSupport ? `助${s.slot}` : `0${s.slot}` }}
                  </span>
                  <div v-if="s.supportCes" class="bb-slot-ce-stack">
                    <img
                      v-for="(ceImg, idx) in s.supportCes"
                      :key="idx"
                      :src="asset(ceImg)"
                      alt="礼装"
                      class="bb-slot-ce-mini"
                    />
                  </div>
                  <img v-else-if="s.ce" :src="asset(s.ce)" alt="礼装" class="bb-slot-ce" />
                  <span v-else class="bb-slot-ce-empty" />
                </div>
                <div class="bb-slot-name" :title="s.name">
                  <span>{{ s.shortName }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- 右：刷本配置 -->
          <div class="bb-farm-pane">
            <div class="bb-farm-row">
              <span class="bb-farm-label">刷本类型</span>
              <div class="bb-select-wrap">
                <select v-model="farmingMode" class="bb-select" aria-label="刷本类型">
                  <option value="loop">连续战斗</option>
                  <option value="freequest">清自由本</option>
                </select>
                <ChevronDown :size="12" class="bb-select-chev" />
              </div>
            </div>

            <div class="bb-farm-row" :class="{ disabled: farmingMode === 'freequest' }">
              <span class="bb-farm-label">目标次数</span>
              <div class="bb-stepper">
                <button
                  type="button"
                  class="bb-step-btn"
                  :disabled="farmingMode === 'freequest'"
                  aria-label="减少次数"
                  @click="stepRuns(-5)"
                >
                  <Minus :size="11" />
                </button>
                <span class="bb-step-val">{{
                  farmingMode === 'freequest' ? '—' : targetRuns
                }}</span>
                <button
                  type="button"
                  class="bb-step-btn"
                  :disabled="farmingMode === 'freequest'"
                  aria-label="增加次数"
                  @click="stepRuns(5)"
                >
                  <Plus :size="11" />
                </button>
              </div>
            </div>

            <div class="bb-farm-block">
              <span class="bb-farm-label">体力补充</span>
              <div class="bb-apple-grid">
                <button
                  v-for="ap in APPLES"
                  :key="ap.id"
                  type="button"
                  class="bb-apple-btn"
                  :class="{ active: selectedApples.includes(ap.id) }"
                  @click="toggleApple(ap.id)"
                >
                  <img :src="asset(ap.img)" :alt="ap.label" class="bb-apple-ico" />
                  <span>{{ ap.label }}</span>
                </button>
              </div>
            </div>

            <div class="bb-farm-block">
              <div class="bb-farm-row tight">
                <span class="bb-farm-label">默认出卡</span>
                <span class="bb-farm-muted">编辑</span>
              </div>
              <div class="bb-card-seq">
                <span class="bb-card-chip">1号 <em class="c-a">A</em></span>
                <span class="bb-card-arrow">›</span>
                <span class="bb-card-chip">1号 <em class="c-b">B</em></span>
                <span class="bb-card-arrow">›</span>
                <span class="bb-card-chip">3号 <em class="c-q">Q</em></span>
              </div>
              <div class="bb-farm-hint">序列优先，暴击率 ≥ 70% 插队</div>
            </div>
          </div>
        </div>

        <!-- 下半部分：回合编排 -->
        <div class="bb-turn-pane">
          <div class="bb-turn-head">
            <span class="bb-pane-label">回合编排</span>
            <div class="bb-turn-tabs">
              <button
                v-for="t in turns"
                :key="t.id"
                type="button"
                class="bb-turn-pill"
                :class="{ active: activeTurnId === t.id }"
                @click="activeTurnId = t.id"
              >
                <span>{{ t.label }}</span>
                <X
                  v-if="turns.length > 1"
                  :size="10"
                  class="bb-turn-x"
                  @click.stop="removeTurn(t.id)"
                />
              </button>
              <button
                v-if="turns.length < 5"
                type="button"
                class="bb-turn-add"
                aria-label="新增回合"
                @click="addTurn"
              >
                <Plus :size="12" />
              </button>
            </div>
          </div>

          <div class="bb-turn-body">
            <!-- 左：前排 3 人技能/宝具 + 后排站位 -->
            <div class="bb-turn-left">
              <div v-for="s in frontline" :key="`${s.id}-${s.slot}`" class="bb-actor-row">
                <div class="bb-actor-info">
                  <img :src="asset(s.avatar)" :alt="s.name" class="bb-actor-ava" />
                  <span class="bb-actor-name">{{ s.slot }} · {{ s.name }}</span>
                  <span v-if="s.isSupport" class="bb-assist-tag">助战</span>
                </div>
                <div class="bb-actor-skills">
                  <button
                    v-for="sk in s.skills"
                    :key="sk.key"
                    type="button"
                    class="bb-skill-btn"
                    :title="`添加 ${s.slot}·${s.name} ${sk.key}`"
                    @click="triggerSkill(s, sk)"
                  >
                    <img :src="asset(sk.icon)" :alt="sk.key" class="bb-skill-ico" />
                    <span class="bb-skill-tag">{{ sk.key }}</span>
                  </button>
                  <button
                    type="button"
                    class="bb-np-btn"
                    :class="{ active: currentTurn.npOrder.includes(s.slot) }"
                    @click="toggleNp(s.slot)"
                  >
                    宝具 {{ s.slot }}
                  </button>
                </div>
              </div>

              <div class="bb-backline-row">
                <span class="bb-backline-label">后排</span>
                <span v-for="b in backline" :key="b.id" class="bb-backline-item">
                  <img :src="asset(b.avatar)" :alt="b.name" class="bb-back-ava" />
                  <span>{{ b.slot }}·{{ b.name.slice(0, 4) }}</span>
                </span>
              </div>

              <!-- 左下：御主礼装 + 指令卡策略 -->
              <div class="bb-master-strip">
                <div class="bb-master-row">
                  <img :src="asset('master/decisive.png')" alt="决战服" class="bb-master-ico" />
                  <span class="bb-master-name">决战用迦勒底制服</span>
                  <div class="bb-master-skills">
                    <button
                      type="button"
                      class="bb-mskill-btn"
                      title="M1 全体增伤"
                      @click="
                        currentTurn.actions.push({
                          id: `m1-${Date.now()}`,
                          actorSlot: 0,
                          actorName: '决战服',
                          avatar: 'master/decisive.png',
                          icon: 'skill/skill_00300.png',
                          label: '决战服 M1 · 全体增伤',
                        })
                      "
                    >
                      <img :src="asset('skill/skill_00300.png')" alt="M1" />
                      <span>M1</span>
                    </button>
                    <button
                      type="button"
                      class="bb-mskill-btn"
                      title="M2 敌方眩晕"
                      @click="
                        currentTurn.actions.push({
                          id: `m2-${Date.now()}`,
                          actorSlot: 0,
                          actorName: '决战服',
                          avatar: 'master/decisive.png',
                          icon: 'skill/skill_00303.png',
                          label: '决战服 M2 · 敌方眩晕',
                        })
                      "
                    >
                      <img :src="asset('skill/skill_00303.png')" alt="M2" />
                      <span>M2</span>
                    </button>
                    <button
                      type="button"
                      class="bb-mskill-btn"
                      :class="{ active: orderChanged || activeTurnId === 'T3' }"
                      title="M3 Order Change 换人"
                      @click="triggerOrderChange"
                    >
                      <img :src="asset('skill/skill_00305.png')" alt="M3" />
                      <span>M3</span>
                    </button>
                  </div>
                  <button type="button" class="bb-spell-btn" @click="triggerCommandSpell('NP')">
                    NP
                  </button>
                  <button type="button" class="bb-spell-btn" @click="triggerCommandSpell('HP')">
                    HP
                  </button>
                </div>

                <div class="bb-turn-card-row">
                  <span class="bb-farm-muted">出卡</span>
                  <span class="bb-mini-tag">默认</span>
                  <span class="bb-card-chip">1号 <em class="c-a">A</em></span>
                  <span class="bb-card-arrow">›</span>
                  <span class="bb-card-chip">1号 <em class="c-b">B</em></span>
                  <span class="bb-card-arrow">›</span>
                  <span class="bb-card-chip">3号 <em class="c-q">Q</em></span>
                </div>
              </div>
            </div>

            <!-- 右：动作队列 + 令咒背景暗纹 + 宝具/切敌栏 -->
            <div class="bb-turn-right">
              <div class="bb-queue-list">
                <img :src="spellWatermark" alt="" aria-hidden="true" class="bb-spell-watermark" />
                <div v-if="currentTurn.actions.length === 0" class="bb-queue-empty">
                  点击左侧技能或令咒即可加入本回合动作队列
                </div>
                <div v-for="(act, idx) in currentTurn.actions" :key="act.id" class="bb-queue-item">
                  <span class="bb-queue-idx">{{ idx + 1 }}</span>
                  <img v-if="!act.isSpell" :src="asset(act.avatar)" alt="" class="bb-queue-ava" />
                  <img v-if="act.icon" :src="asset(act.icon)" alt="" class="bb-queue-sk" />
                  <span class="bb-queue-label" :class="{ spell: act.isSpell }">
                    {{ act.label }}
                  </span>
                  <div v-if="act.targets" class="bb-queue-targets">
                    <img
                      v-for="(tImg, ti) in act.targets"
                      :key="ti"
                      :src="asset(tImg)"
                      alt=""
                      class="bb-target-mini"
                      :class="{ focus: ti === 0 }"
                    />
                  </div>
                  <button
                    type="button"
                    class="bb-queue-del"
                    aria-label="移除步骤"
                    @click="removeAction(act.id)"
                  >
                    <X :size="11" />
                  </button>
                </div>
              </div>

              <div class="bb-np-strip">
                <button type="button" class="bb-enemy-btn" @click="cycleEnemyTarget">
                  {{ enemyTargetLabel(currentTurn.enemyTarget) }}
                </button>
                <div class="bb-np-pills">
                  <template v-for="(slotNum, idx) in currentTurn.npOrder" :key="slotNum">
                    <span v-if="idx > 0" class="bb-card-arrow">›</span>
                    <span class="bb-np-pill">
                      <img
                        :src="asset(frontline[slotNum - 1]?.avatar ?? 'servant/morgan.png')"
                        alt=""
                      />
                      <span>宝具</span>
                    </span>
                  </template>
                  <span v-if="currentTurn.npOrder.length === 0" class="bb-farm-muted">
                    未选宝具
                  </span>
                </div>
                <button type="button" class="bb-enemy-add" @click="cycleEnemyTarget">
                  + 切敌目标
                </button>
              </div>
            </div>
          </div>

          <!-- 窗口底栏 -->
          <div class="bb-turn-foot">
            <span class="bb-foot-note">
              <RotateCcw :size="12" />
              超出 {{ turns.length }} 回合自动续打（优先宝具 · 按默认出卡）
            </span>
            <label class="bb-revive-toggle">
              <span>令咒复活</span>
              <input v-model="spellRevive" type="checkbox" class="sr-only" />
              <span class="bb-switch" :class="{ on: spellRevive }" />
            </label>
          </div>
        </div>

        <!-- 内联 Chaldea 快速导入浮层 -->
        <div
          v-if="showChaldeaModal"
          class="bb-modal-backdrop"
          @click.self="showChaldeaModal = false"
        >
          <div class="bb-modal-card">
            <div class="bb-modal-head">
              <span class="bb-pane-label">Chaldea 编队库</span>
              <button type="button" class="bb-queue-del" @click="showChaldeaModal = false">
                <X :size="14" />
              </button>
            </div>
            <div class="bb-modal-search">
              <Search :size="13" />
              <input
                v-model="chaldeaSearch"
                type="text"
                placeholder="搜索编队或粘贴 chaldea.center 分享链接..."
              />
            </div>
            <div class="bb-modal-list">
              <button
                v-for="p in filteredPresets"
                :key="p.id"
                type="button"
                class="bb-preset-item"
                @click="applyPresetTeam(p.id)"
              >
                <div class="bb-preset-avas">
                  <img
                    v-for="sv in p.slots.slice(0, 4)"
                    :key="sv.id"
                    :src="asset(sv.avatar)"
                    :alt="sv.name"
                  />
                </div>
                <div class="bb-preset-meta">
                  <strong>{{ p.name }}</strong>
                  <span>{{ p.server }} · {{ p.note }}</span>
                </div>
                <span class="bb-preset-apply">导入</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Tab 2: 设备连接 -->
      <div v-else-if="activeTab === 'device'" class="bb-sub-view">
        <div class="bb-sub-head">
          <span class="bb-pane-label">设备通道（四通道独立运行，不静默回退）</span>
          <span class="bb-farm-muted">当前：{{ activeChannel }}</span>
        </div>
        <div class="bb-device-grid">
          <button
            v-for="ch in DEVICE_CHANNELS"
            :key="ch.name"
            type="button"
            class="bb-device-card"
            :class="{ active: activeChannel === ch.name }"
            @click="activeChannel = ch.name"
          >
            <div class="bb-device-top">
              <span class="bb-device-title">
                <Monitor :size="14" />
                {{ ch.name }}
              </span>
              <Check v-if="activeChannel === ch.name" :size="14" class="bb-device-check" />
            </div>
            <p class="bb-device-desc">{{ ch.desc }}</p>
            <span class="bb-device-stat">
              {{ activeChannel === ch.name ? '已选定 · 就绪' : ch.status }}
            </span>
          </button>
        </div>
      </div>

      <!-- Tab 3: 运行日志 -->
      <div v-else-if="activeTab === 'logs'" class="bb-sub-view">
        <div class="bb-sub-head">
          <span class="bb-pane-label">运行日志（12 类标签筛选 · 相邻重复折叠）</span>
          <div class="bb-log-filters">
            <button
              v-for="cat in LOG_CATEGORIES"
              :key="cat"
              type="button"
              class="bb-mini-btn"
              :class="{ strong: logFilter === cat }"
              @click="logFilter = cat"
            >
              {{ cat }}
            </button>
          </div>
        </div>
        <div class="bb-log-list">
          <div v-for="(item, idx) in visibleLogs" :key="idx" class="bb-log-line">
            <span class="bb-log-time">{{ item.time }}</span>
            <span class="bb-log-cat">{{ item.cat }}</span>
            <span class="bb-log-msg">{{ item.msg }}</span>
            <span v-if="item.repeat" class="bb-log-rep">× {{ item.repeat }}</span>
          </div>
        </div>
      </div>

      <!-- Tab 4: 设置（实时联动整站与窗口主题） -->
      <div v-else class="bb-sub-view">
        <div class="bb-sub-head">
          <span class="bb-pane-label">外观与主题（点击体验 v0.3.10 400ms 圆形扩散切换）</span>
          <button type="button" class="bb-mini-btn strong" @click="toggleMode($event)">
            <Sun v-if="colorMode === 'dark'" :size="12" />
            <Moon v-else :size="12" />
            <span>{{ colorMode === 'dark' ? '切换浅色' : '切换深色' }}</span>
          </button>
        </div>
        <div class="bb-theme-grid">
          <button
            v-for="t in BB_THEMES"
            :key="t.id"
            type="button"
            class="bb-theme-card"
            :class="{ active: styleId === t.id }"
            @click="onSelectTheme(t.id, $event)"
          >
            <div class="bb-theme-top">
              <strong>{{ t.name }}</strong>
              <span class="bb-theme-badge">{{ styleId === t.id ? '使用中' : t.subtitle }}</span>
            </div>
            <p class="bb-theme-desc">{{ t.description }}</p>
            <div class="bb-theme-swatches">
              <span
                v-for="(hex, hi) in colorMode === 'dark' ? t.swatchesDark : t.swatchesLight"
                :key="hi"
                class="bb-swatch"
                :style="{ background: hex }"
              />
            </div>
          </button>
        </div>
        <div class="bb-about-strip">
          <span>关于 BB · {{ LATEST_VERSION }}</span>
          <span class="bb-farm-muted">
            <RotateCw :size="11" /> 支持增量原地自动更新（约 400–650 KB）
          </span>
        </div>
      </div>
    </div>
  </div>
</template>
