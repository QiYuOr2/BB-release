<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  Play,
  Square,
  Minus,
  Plus,
  X,
  RotateCcw,
  ChevronDown,
  Search,
  Terminal,
  ShieldCheck,
  ShieldAlert,
  Info,
  ArrowUpRight,
} from 'kubai-icons-vue/line';
import { useTheme } from '../composables/useTheme';
import { BB_THEMES, type ThemeStyleId } from '../data/themes';
import { GITHUB_RELEASES_URL } from '../data/releases';

const props = defineProps<{
  latestVersion: string;
}>();

const { styleId, colorMode, setStyle, setMode } = useTheme();

const BASE_WIN_WIDTH = 960;
const stageRef = ref<HTMLElement | null>(null);
const shellRef = ref<HTMLElement | null>(null);
const winScale = ref(1);
const shellHeight = ref(0);

let stageRo: ResizeObserver | undefined;
let shellRo: ResizeObserver | undefined;

function updateScale() {
  if (stageRef.value) {
    const w = stageRef.value.clientWidth;
    if (w > 0) {
      winScale.value = Math.min(1, w / BASE_WIN_WIDTH);
    }
  }
  if (shellRef.value) {
    shellHeight.value = shellRef.value.offsetHeight;
  }
}

onMounted(() => {
  updateScale();
  if (typeof ResizeObserver !== 'undefined') {
    if (stageRef.value) {
      stageRo = new ResizeObserver(updateScale);
      stageRo.observe(stageRef.value);
    }
    if (shellRef.value) {
      shellRo = new ResizeObserver(updateScale);
      shellRo.observe(shellRef.value);
    }
  }
});

onBeforeUnmount(() => {
  stageRo?.disconnect();
  shellRo?.disconnect();
});

const stageStyle = computed(() => {
  if (winScale.value >= 1 || shellHeight.value <= 0) return undefined;
  return { height: `${Math.ceil(shellHeight.value * winScale.value)}px` };
});

const shellStyle = computed(() => {
  if (winScale.value >= 1) return undefined;
  return {
    width: `${BASE_WIN_WIDTH}px`,
    transform: `scale(${winScale.value})`,
    transformOrigin: 'top left',
  };
});

const rootAsset = (p: string) => `${import.meta.env.BASE_URL}${p}`;
const asset = (p: string) => `${import.meta.env.BASE_URL}assets/${p}`;

type TopTabId = 'battle' | 'device' | 'logs' | 'settings';
type CardColor = 'B' | 'A' | 'Q';
type AppleId = 'gold' | 'silver' | 'blue' | 'copper';
type DeviceModeKey = 'ld' | 'adb' | 'mumu' | 'win32';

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

// ============================================================================
// Tab 1: 自动战斗（对齐 internal/app/battlepage.go）
// ============================================================================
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
  turns.value.push({ id, label: id, npOrder: [1], enemyTarget: 2, actions: [] });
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

// ============================================================================
// Tab 2: 设备连接（1:1 对齐 internal/app/pages.go devicePage）
// ============================================================================
const DEVICE_MODES: {
  key: DeviceModeKey;
  name: string;
  restart: boolean;
  summary: string;
}[] = [
  { key: 'ld', name: '雷电高速接口', restart: false, summary: 'ldopengl64.dll + Win32 点击' },
  { key: 'adb', name: 'ADB 方式', restart: true, summary: '独立 ADB 通道 · 通用模拟器/真机' },
  {
    key: 'mumu',
    name: 'MuMu 高速接口',
    restart: true,
    summary: 'external_renderer_ipc.dll + MuMuManager',
  },
  {
    key: 'win32',
    name: 'Win32 窗口方式',
    restart: false,
    summary: 'BitBlt / PrintWindow + SendMessage',
  },
];

const deviceMode = ref<DeviceModeKey>('ld');
const deviceConnected = ref(true);
const probeMsg = ref('');
const ldInstallDir = ref('D:\\leidian\\LDPlayer9');
const ldInstanceIdx = ref('0');
const adbExecPath = ref('D:\\platform-tools\\adb.exe');
const adbSerial = ref('127.0.0.1:5555');
const mumuInstallDir = ref('D:\\Program Files\\Netease\\MuMuPlayer-12.0');
const mumuInstanceIdx = ref('0');
const gamePackage = ref('com.bilibili.fatego');
const win32Title = ref('雷电模拟器');

const currentDeviceMode = computed(
  () => DEVICE_MODES.find((m) => m.key === deviceMode.value) ?? DEVICE_MODES[0],
);

function selectDeviceMode(key: DeviceModeKey) {
  if (deviceMode.value === key) return;
  deviceMode.value = key;
  deviceConnected.value = false;
  probeMsg.value = '';
}

function probeDevice(connect: boolean) {
  if (connect) {
    deviceConnected.value = true;
    probeMsg.value = `${currentDeviceMode.value.name} 已建立连接（1280×720）`;
  } else {
    probeMsg.value = `检测通过：${currentDeviceMode.value.name} 可正常抓图与输入`;
  }
}

// ============================================================================
// Tab 3: 运行日志（1:1 对齐 internal/app/pages.go logsPage & state.go）
// ============================================================================
const CORE_LOG_TAGS = ['全部', '任务', '寻本', '识图', '操作', '策略'];
const OVERFLOW_LOG_TAGS = ['令咒', '编队', '编排', '配置', '设备', '系统'];

const logFilter = ref('全部');
const logOverflowOpen = ref(false);
const autoScroll = ref(true);

const activeOverflowTag = computed(() =>
  OVERFLOW_LOG_TAGS.includes(logFilter.value) ? logFilter.value : '',
);

const overflowCapsuleLabel = computed(() => {
  if (!activeOverflowTag.value) return `+${OVERFLOW_LOG_TAGS.length}`;
  const rem = OVERFLOW_LOG_TAGS.length - 1;
  return `${activeOverflowTag.value} +${rem}`;
});

interface SampleLog {
  time: string;
  tag: string;
  tone: 'brand' | 'live' | 'gold' | 'cs' | 'target';
  text: string;
  count?: number;
}

const logsData = ref<SampleLog[]>([
  {
    time: '2026-12-09 22:49:36',
    tag: '系统',
    tone: 'brand',
    text: '就绪：请先配置出战编队或在设备连接页连接模拟器',
  },
  {
    time: '2026-12-09 21:24:10',
    tag: '任务',
    tone: 'gold',
    text: '任务结束（完成 2 场）：flow: 未启用任何可用体力果实',
  },
  {
    time: '2026-12-09 21:24:10',
    tag: '操作',
    tone: 'gold',
    text: '进关前检测到体力不足，触发吃苹果补体力',
  },
  {
    time: '2026-12-09 21:24:09',
    tag: '寻本',
    tone: 'live',
    text: '发现未首通自由本 (1050,286)，点击进入关卡',
  },
  {
    time: '2026-12-09 21:24:08',
    tag: '任务',
    tone: 'live',
    text: '第 2 场结算完成，已返回地图/关卡界面，准备寻找下一个未首通自由本',
  },
  { time: '2026-12-09 21:23:55', tag: '识图', tone: 'live', text: '战斗已进入结算' },
  {
    time: '2026-12-09 21:23:16',
    tag: '操作',
    tone: 'brand',
    text: '进入回合 T3（技能 6 步，宝具 2 个）',
  },
  { time: '2026-12-09 21:22:16', tag: '策略', tone: 'live', text: '宝具色卡连携：凑齐三红卡连携' },
  {
    time: '2026-12-09 21:22:01',
    tag: '识图',
    tone: 'gold',
    text: '检测到提示弹窗，点击空白区域跳过',
    count: 13,
  },
  {
    time: '2026-12-09 21:21:45',
    tag: '识图',
    tone: 'live',
    text: '命中目标助战「光之高扬斯卡娅」+ 礼装「迦勒底午茶时光」，点击选择',
  },
  {
    time: '2026-12-09 21:21:42',
    tag: '操作',
    tone: 'brand',
    text: '助战职阶切换：Assassin → Extra',
    count: 2,
  },
]);

const visibleLogs = computed(() =>
  logFilter.value === '全部'
    ? logsData.value
    : logsData.value.filter((l) => l.tag === logFilter.value),
);

function selectLogFilter(tag: string) {
  logFilter.value = tag;
  logOverflowOpen.value = false;
}

// ============================================================================
// Tab 4: 设置（1:1 对齐 internal/app/pages.go settingsPage & theme_picker.go）
// ============================================================================
const themeModeChoice = ref<'light' | 'dark' | 'system'>(colorMode.value);
const customCursor = ref(true);
const minToTray = ref(false);
const maxBondStop = ref(true);
const speedupSkill = ref(true);
const antiBanRandom = ref(true);
const stuckRestart = ref(false);
const watchdogTimeout = ref(90);
const chaldeaMirror = ref<'global' | 'cn'>('global');
const updateCheckMsg = ref('');

function onSelectThemeStyle(id: ThemeStyleId, ev: MouseEvent) {
  setStyle(id, ev);
}

function onSelectColorMode(m: 'light' | 'dark' | 'system', ev: MouseEvent) {
  themeModeChoice.value = m;
  if (m === 'system') {
    const prefersDark =
      typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
    setMode(prefersDark ? 'dark' : 'light', ev);
  } else {
    setMode(m, ev);
  }
}

function stepWatchdog(delta: number) {
  watchdogTimeout.value = Math.max(30, Math.min(600, watchdogTimeout.value + delta));
}

function checkUpdateDemo() {
  updateCheckMsg.value = `已是最新版本 ${props.latestVersion}`;
}
</script>

<template>
  <div ref="stageRef" class="bb-win-stage" :style="stageStyle">
    <div ref="shellRef" class="bb-win-shell" :data-win-style="styleId" :style="shellStyle">
      <!-- 44px 自绘主窗口顶栏（对齐 ui/widgets/chrome.go） -->
      <div class="bb-win-topbar">
        <div class="bb-win-brand">
          <img :src="rootAsset('logo.svg')" alt="BB" class="bb-win-logo" width="20" height="20" />
          <span class="bb-win-title">BB</span>
          <button type="button" class="bb-win-status" @click="activeTab = 'device'">
            <span class="bb-win-dot" :class="{ off: !deviceConnected, running: isRunning }" />
            <span>{{ isRunning ? '周回运行中' : currentDeviceMode.name }}</span>
          </button>
        </div>

        <!-- TopNavTabsReactive 持久化四段导航 + 2px 滑动指示条 -->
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

          <!-- WindowCaptionButtons: 26x26 + 13x13 kubai-icons-vue/line 矢量图标 -->
          <div class="bb-win-captions" aria-hidden="true">
            <span class="bb-cap-btn"><Minus :size="13" /></span>
            <span class="bb-cap-btn"><Square :size="11" /></span>
            <span class="bb-cap-btn is-close"><X :size="13" /></span>
          </div>
        </div>
      </div>

      <!-- 主内容区 -->
      <div class="bb-win-body">
        <!-- ==================== Tab 1: 自动战斗 ==================== -->
        <div v-if="activeTab === 'battle'" class="bb-battle-view">
          <div class="bb-battle-top">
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

              <div class="bb-turn-right">
                <div class="bb-queue-list">
                  <img :src="spellWatermark" alt="" aria-hidden="true" class="bb-spell-watermark" />
                  <div v-if="currentTurn.actions.length === 0" class="bb-queue-empty">
                    点击左侧技能或令咒即可加入本回合动作队列
                  </div>
                  <div
                    v-for="(act, idx) in currentTurn.actions"
                    :key="act.id"
                    class="bb-queue-item"
                  >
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

        <!-- ==================== Tab 2: 设备连接（1:1 对齐 pages.go devicePage） ==================== -->
        <div v-else-if="activeTab === 'device'" class="bb-device-page">
          <aside class="bb-dev-left">
            <div class="bb-sec-heading">
              <span>连接方式</span>
            </div>
            <div class="bb-dev-list">
              <button
                v-for="m in DEVICE_MODES"
                :key="m.key"
                type="button"
                class="bb-mode-row"
                :class="{ selected: deviceMode === m.key }"
                @click="selectDeviceMode(m.key)"
              >
                <div class="bb-mode-top">
                  <span class="bb-mode-title">
                    <span class="bb-radio-dot" :class="{ checked: deviceMode === m.key }" />
                    <span>{{ m.name }}</span>
                  </span>
                  <span class="bb-pill-badge" :class="m.restart ? 'tone-live' : 'tone-gold'">
                    {{ m.restart ? '可重启' : '不可重启' }}
                  </span>
                </div>
                <div class="bb-mode-summary">{{ m.summary }}</div>
              </button>
            </div>
          </aside>

          <div class="bb-dev-right">
            <div class="bb-dev-main">
              <div class="bb-sec-heading">
                <span>{{ currentDeviceMode.name }}</span>
                <div class="bb-sec-actions">
                  <button type="button" class="bb-mini-btn" @click="probeDevice(false)">
                    检测连接
                  </button>
                  <button
                    v-if="deviceConnected"
                    type="button"
                    class="bb-mini-btn danger"
                    @click="
                      deviceConnected = false;
                      probeMsg = '';
                    "
                  >
                    断开连接
                  </button>
                  <button
                    v-else
                    type="button"
                    class="bb-mini-btn primary"
                    @click="probeDevice(true)"
                  >
                    连接
                  </button>
                </div>
              </div>

              <div v-if="probeMsg" class="bb-probe-banner">
                <span class="bb-pill-badge tone-live">连接正常</span>
                <span>{{ probeMsg }}</span>
              </div>

              <template v-if="deviceMode === 'ld'">
                <div class="bb-field-row">
                  <span class="bb-field-label">雷电安装目录</span>
                  <div class="bb-field-ctrl">
                    <input v-model="ldInstallDir" type="text" class="bb-input w-240" />
                    <button type="button" class="bb-mini-btn">浏览</button>
                  </div>
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label">多开实例序号</span>
                  <input v-model="ldInstanceIdx" type="text" class="bb-input w-76" />
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label muted">截图后端</span>
                  <span class="bb-readonly-pill">ldopengl64.dll (vtable #1)</span>
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label muted">操作后端</span>
                  <span class="bb-readonly-pill">Win32 SendMessage (BndWnd)</span>
                </div>
              </template>

              <template v-else-if="deviceMode === 'adb'">
                <div class="bb-field-row">
                  <span class="bb-field-label">ADB 可执行路径</span>
                  <div class="bb-field-ctrl">
                    <input v-model="adbExecPath" type="text" class="bb-input w-240" />
                    <button type="button" class="bb-mini-btn">浏览</button>
                  </div>
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label">设备地址 / 端口</span>
                  <input v-model="adbSerial" type="text" class="bb-input w-200" />
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label">FGO 游戏包名</span>
                  <input v-model="gamePackage" type="text" class="bb-input w-200" />
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label muted">截图与操作后端</span>
                  <span class="bb-readonly-pill">adb screencap / shell input</span>
                </div>
              </template>

              <template v-else-if="deviceMode === 'mumu'">
                <div class="bb-field-row">
                  <span class="bb-field-label">MuMu 安装目录</span>
                  <div class="bb-field-ctrl">
                    <input v-model="mumuInstallDir" type="text" class="bb-input w-240" />
                    <button type="button" class="bb-mini-btn">浏览</button>
                  </div>
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label">多开序号 (index)</span>
                  <input v-model="mumuInstanceIdx" type="text" class="bb-input w-76" />
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label">FGO 游戏包名</span>
                  <input v-model="gamePackage" type="text" class="bb-input w-200" />
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label muted">高速接口与重启</span>
                  <span class="bb-readonly-pill">nemu_* IPC + MuMuManager</span>
                </div>
              </template>

              <template v-else>
                <div class="bb-field-row">
                  <span class="bb-field-label">目标窗口标题</span>
                  <input v-model="win32Title" type="text" class="bb-input w-200" />
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label muted">窗口句柄 (hwnd)</span>
                  <span class="bb-readonly-pill">连接后自动定位</span>
                </div>
                <div class="bb-field-row">
                  <span class="bb-field-label muted">抓图与输入</span>
                  <span class="bb-readonly-pill">PrintWindow + WM_LBUTTONDOWN</span>
                </div>
              </template>
            </div>

            <div class="bb-dev-bot">
              <span class="bb-dev-bot-l">
                <ShieldCheck v-if="currentDeviceMode.restart" :size="15" />
                <ShieldAlert v-else :size="15" />
                <span>
                  {{ currentDeviceMode.restart ? '支持重启游戏' : '不支持重启游戏 · 仅报警留证' }}
                </span>
              </span>
              <span class="bb-pill-badge" :class="deviceConnected ? 'tone-live' : ''">
                {{ deviceConnected ? `${currentDeviceMode.name} · 实例 #0` : '不切换通道' }}
              </span>
            </div>
          </div>
        </div>

        <!-- ==================== Tab 3: 运行日志（1:1 对齐 pages.go logsPage） ==================== -->
        <div v-else-if="activeTab === 'logs'" class="bb-logs-page">
          <div class="bb-logs-header">
            <div class="bb-logs-left">
              <Terminal :size="15" />
              <span class="bb-pane-label">运行日志</span>
              <button
                v-for="tag in CORE_LOG_TAGS"
                :key="tag"
                type="button"
                class="bb-chip-btn"
                :class="{ active: logFilter === tag }"
                @click="selectLogFilter(tag)"
              >
                {{ tag }}
              </button>

              <div class="bb-log-overflow-wrap">
                <button
                  type="button"
                  class="bb-overflow-pill"
                  :class="{ active: Boolean(activeOverflowTag) || logOverflowOpen }"
                  @click="logOverflowOpen = !logOverflowOpen"
                >
                  {{ overflowCapsuleLabel }}
                </button>
                <div v-if="logOverflowOpen" class="bb-overflow-pop">
                  <div class="bb-overflow-title">更多日志分类</div>
                  <div class="bb-overflow-row">
                    <button
                      v-for="ot in OVERFLOW_LOG_TAGS"
                      :key="ot"
                      type="button"
                      class="bb-chip-btn"
                      :class="{ active: logFilter === ot }"
                      @click="selectLogFilter(ot)"
                    >
                      {{ ot }}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="bb-logs-right">
              <label class="bb-led-label">
                <span>自动滚动</span>
                <input v-model="autoScroll" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: autoScroll }" />
              </label>
              <button type="button" class="bb-mini-btn">导出</button>
              <button type="button" class="bb-mini-btn" @click="logsData = []">清空</button>
            </div>
          </div>

          <div class="bb-logs-list">
            <div v-if="visibleLogs.length === 0" class="bb-logs-empty">暂无匹配的运行日志</div>
            <div v-for="(l, idx) in visibleLogs" :key="idx" class="bb-log-entry">
              <span class="bb-log-time">{{ l.time }}</span>
              <span class="bb-pill-badge" :class="`tone-${l.tone}`">{{ l.tag }}</span>
              <span class="bb-log-text">{{ l.text }}</span>
              <span v-if="l.count && l.count > 1" class="bb-pill-badge">× {{ l.count }}</span>
            </div>
          </div>
        </div>

        <!-- ==================== Tab 4: 设置（1:1 对齐 pages.go settingsPage） ==================== -->
        <div v-else class="bb-settings-page">
          <!-- 左栏：外观与停止条件 -->
          <div class="bb-set-left">
            <div class="bb-sec-heading"><span>外观与停止条件</span></div>

            <div class="bb-style-cards">
              <button
                v-for="t in BB_THEMES"
                :key="t.id"
                type="button"
                class="bb-style-card"
                :class="{ active: styleId === t.id }"
                @click="onSelectThemeStyle(t.id, $event)"
              >
                <div class="bb-style-card-top">
                  <img :src="rootAsset(t.spellAsset)" :alt="t.name" class="bb-style-spell" />
                  <div class="bb-style-swatches">
                    <span
                      v-for="(hex, hi) in colorMode === 'dark' ? t.swatchesDark : t.swatchesLight"
                      :key="hi"
                      class="bb-sw-dot"
                      :style="{ background: hex }"
                    />
                  </div>
                </div>
                <div class="bb-style-card-bot">
                  <strong>{{ t.name }}</strong>
                  <span>{{ t.subtitle }}</span>
                </div>
              </button>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label">色彩模式</span>
              <div class="bb-seg-ctrl">
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: themeModeChoice === 'light' }"
                  @click="onSelectColorMode('light', $event)"
                >
                  浅色
                </button>
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: themeModeChoice === 'dark' }"
                  @click="onSelectColorMode('dark', $event)"
                >
                  深色
                </button>
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: themeModeChoice === 'system' }"
                  @click="onSelectColorMode('system', $event)"
                >
                  跟随系统
                </button>
              </div>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label with-ico">
                <span>使用 BB 主题鼠标指针</span>
                <Info :size="13" class="bb-info-ico" />
              </span>
              <label class="bb-led-label">
                <input v-model="customCursor" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: customCursor }" />
              </label>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label">关闭主窗最小化至系统托盘</span>
              <label class="bb-led-label">
                <input v-model="minToTray" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: minToTray }" />
              </label>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label">从者满羁绊时自动停止</span>
              <label class="bb-led-label">
                <input v-model="maxBondStop" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: maxBondStop }" />
              </label>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label">点击技能后点屏加速动画</span>
              <label class="bb-led-label">
                <input v-model="speedupSkill" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: speedupSkill }" />
              </label>
            </div>
          </div>

          <!-- 右栏：稳定性与防封 + 独立「关于 BB」 -->
          <div class="bb-set-right">
            <div class="bb-set-sec">
              <div class="bb-sec-heading"><span>稳定性与防封</span></div>
              <div class="bb-field-row">
                <span class="bb-field-label">随机点击偏移与延时（防封）</span>
                <label class="bb-led-label">
                  <input v-model="antiBanRandom" type="checkbox" class="sr-only" />
                  <span class="bb-switch sm" :class="{ on: antiBanRandom }" />
                </label>
              </div>
              <div class="bb-field-row">
                <span class="bb-field-label">卡死时允许自动重启游戏</span>
                <label class="bb-led-label">
                  <input v-model="stuckRestart" type="checkbox" class="sr-only" />
                  <span class="bb-switch sm" :class="{ on: stuckRestart }" />
                </label>
              </div>
              <div class="bb-field-row">
                <span class="bb-field-label">卡死判定超时（秒）</span>
                <div class="bb-stepper">
                  <button type="button" class="bb-step-btn" @click="stepWatchdog(-15)">
                    <Minus :size="11" />
                  </button>
                  <span class="bb-step-val">{{ watchdogTimeout }} s</span>
                  <button type="button" class="bb-step-btn" @click="stepWatchdog(15)">
                    <Plus :size="11" />
                  </button>
                </div>
              </div>
              <div class="bb-field-row">
                <span class="bb-field-label">Chaldea 编队源</span>
                <div class="bb-field-ctrl">
                  <div class="bb-seg-ctrl">
                    <button
                      type="button"
                      class="bb-seg-btn"
                      :class="{ active: chaldeaMirror === 'global' }"
                      @click="chaldeaMirror = 'global'"
                    >
                      全球直连
                    </button>
                    <button
                      type="button"
                      class="bb-seg-btn"
                      :class="{ active: chaldeaMirror === 'cn' }"
                      @click="chaldeaMirror = 'cn'"
                    >
                      国内镜像
                    </button>
                  </div>
                  <button type="button" class="bb-mini-btn">清缓存</button>
                </div>
              </div>
            </div>

            <div class="bb-about-sec">
              <div class="bb-sec-heading"><span>关于 BB</span></div>
              <div class="bb-about-body">
                <img :src="spellWatermark" alt="" aria-hidden="true" class="bb-about-watermark" />
                <div class="bb-about-rows">
                  <div class="bb-field-row">
                    <span class="bb-pill-badge tone-brand">{{ props.latestVersion }}</span>
                    <button type="button" class="bb-mini-btn" @click="checkUpdateDemo">
                      检查更新
                    </button>
                  </div>
                  <div class="bb-field-row">
                    <span class="bb-field-label">发布地址</span>
                    <a
                      :href="GITHUB_RELEASES_URL"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="bb-ext-link"
                    >
                      <span>BB-release</span>
                      <ArrowUpRight :size="12" />
                    </a>
                  </div>
                  <div class="bb-field-row">
                    <span class="bb-field-label">作者主页</span>
                    <a
                      href="https://github.com/QiYuOr2"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="bb-ext-link"
                    >
                      <span>GitHub · QiYuOr2</span>
                      <ArrowUpRight :size="12" />
                    </a>
                  </div>
                  <div v-if="updateCheckMsg" class="bb-update-msg">
                    <span class="bb-pill-badge tone-live">已是最新</span>
                    <span>{{ updateCheckMsg }}</span>
                  </div>
                </div>
                <div class="bb-disclaimer">
                  免责声明：此软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
