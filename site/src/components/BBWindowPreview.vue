<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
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
  Sliders,
  MoreHorizontal,
} from 'kubai-icons-vue/line';
import { useTheme } from '../composables/useTheme';
import RollingNumber from './RollingNumber.vue';
import { BB_THEMES, type ThemeStyleId } from '../data/themes';
import { GITHUB_RELEASES_URL } from '../data/releases';
import {
  WORKFLOW_CATEGORIES,
  WORKFLOW_STEP_METAS,
  QUEST_MODES,
  DAILY_QUEST_KINDS,
  DAILY_QUEST_DIFFICULTIES,
  GRAND_DUEL_CLASSES,
  GRAND_DUEL_LEVEL_OPTIONS,
  FREE_QUEST_WARS_DEMO,
  TARGET_RUN_PRESETS,
  createDefaultWorkflows,
  lookupStepMeta,
  formatWorkflowStepSummary,
  type WorkflowItem,
  type WorkflowStepConfig,
  type WorkflowStepKind,
  type QuestMode,
} from '../data/workflowDemo';
import {
  CHALDEA_DEMO_TEAMS,
  createDefaultAccountBox,
  type AccountBoxDemo,
  type ChaldeaDemoTeam,
  type GameDeckDemo,
} from '../data/accountCaptureDemo';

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
  nextTick(updateTabBar);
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
  clearTimeout(captureTimer);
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

type TopTabId = 'battle' | 'workflow' | 'device' | 'logs' | 'settings';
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
  { id: 'workflow', label: '任务编排' },
  { id: 'device', label: '设备连接' },
  { id: 'logs', label: '运行日志' },
  { id: 'settings', label: '设置' },
];

const activeTab = ref<TopTabId>('battle');
const activeTabIndex = computed(() => TOP_TABS.findIndex((t) => t.id === activeTab.value));
const tabBtnRefs = ref<(HTMLButtonElement | null)[]>([]);
const tabBarX = ref(0);
const tabBarW = ref(0);
const tabBarReady = ref(false);

function setTabBtnRef(el: unknown, idx: number) {
  tabBtnRefs.value[idx] = el instanceof HTMLButtonElement ? el : null;
}

function updateTabBar() {
  const btn = tabBtnRefs.value[activeTabIndex.value];
  if (!btn || btn.offsetWidth <= 0) return;
  const barW = btn.offsetWidth - 20 >= 12 ? btn.offsetWidth - 20 : btn.offsetWidth;
  tabBarW.value = barW;
  tabBarX.value = btn.offsetLeft + (btn.offsetWidth - barW) / 2;
  tabBarReady.value = true;
}

watch(activeTab, () => {
  nextTick(updateTabBar);
});
const isRunning = ref(false);
const runMenuOpen = ref(false);

// ============================================================================
// Tab 2: 任务编排（1:1 对齐 v0.7.0 internal/app/workflow_page.go & daily_routine.go）
// ============================================================================
const workflows = ref<WorkflowItem[]>(createDefaultWorkflows());
const activeWorkflowId = ref<string>('wf_farm_pipeline');
const expandedStepId = ref<string>('f_nav');
const wfNewFormOpen = ref(false);
const wfNewName = ref('');
const wfRenameId = ref('');
const wfRenameName = ref('');
const wfDeleteConfirmId = ref('');
const wfSidebarMenuId = ref('');
const wfAddStepMenuOpen = ref(false);
const wfStepMenuId = ref('');

// 拖拽排序状态
const wfDragStepId = ref('');
const wfDragFromIdx = ref(-1);
const wfDragOverIdx = ref(-1);

// 模拟运行状态
const wfLastRunWorkflowId = ref('');
const wfLastRunSummary = ref('');
const wfStepStatuses = ref<Record<string, 'success' | 'skipped'>>({});

const activeWorkflow = computed(
  () => workflows.value.find((w) => w.id === activeWorkflowId.value) ?? workflows.value[0],
);

function enabledStepCount(wf: WorkflowItem): number {
  return wf.steps.filter((s) => s.enabled).length;
}

function closeWorkflowMenus() {
  wfSidebarMenuId.value = '';
  wfAddStepMenuOpen.value = false;
  wfStepMenuId.value = '';
}

function selectWorkflow(id: string) {
  activeWorkflowId.value = id;
  wfRenameId.value = '';
  wfDeleteConfirmId.value = '';
  closeWorkflowMenus();
}

function createWorkflowDemo() {
  const name = wfNewName.value.trim();
  if (!name) return;
  const id = `wf_${Date.now()}`;
  workflows.value.push({
    id,
    name,
    steps: [
      { id: `${id}_s1`, kind: 'launch_game', enabled: true, onError: 'stop', params: {} },
      {
        id: `${id}_s2`,
        kind: 'navigate_quest',
        enabled: true,
        onError: 'stop',
        params: { questMode: 'daily', dailyKind: 'treasure', dailyDifficulty: 'extreme' },
      },
      {
        id: `${id}_s3`,
        kind: 'battle',
        enabled: true,
        onError: 'stop',
        params: { presetId: '', presetName: '', targetRuns: 0 },
      },
    ],
  });
  activeWorkflowId.value = id;
  expandedStepId.value = `${id}_s2`;
  wfNewName.value = '';
  wfNewFormOpen.value = false;
}

function startRenameWorkflow(wf: WorkflowItem) {
  closeWorkflowMenus();
  wfDeleteConfirmId.value = '';
  wfRenameId.value = wf.id;
  wfRenameName.value = wf.name;
}

function commitRenameWorkflow(wf: WorkflowItem) {
  const name = wfRenameName.value.trim();
  if (name) wf.name = name;
  wfRenameId.value = '';
}

function duplicateWorkflowDemo(wf: WorkflowItem) {
  closeWorkflowMenus();
  const id = `wf_${Date.now()}`;
  workflows.value.push({
    id,
    name: `${wf.name} 副本`,
    steps: wf.steps.map((st, idx) => ({
      ...st,
      id: `${id}_s${idx}`,
      params: { ...st.params },
    })),
  });
  activeWorkflowId.value = id;
}

function deleteWorkflowDemo(id: string) {
  if (workflows.value.length <= 1) return;
  workflows.value = workflows.value.filter((w) => w.id !== id);
  if (activeWorkflowId.value === id) {
    activeWorkflowId.value = workflows.value[0]?.id ?? '';
  }
  wfDeleteConfirmId.value = '';
}

function addWorkflowStepDemo(kind: WorkflowStepKind) {
  const wf = activeWorkflow.value;
  if (!wf) return;
  const id = `st_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const step: WorkflowStepConfig = {
    id,
    kind,
    enabled: true,
    onError: 'stop',
    params:
      kind === 'navigate_quest'
        ? { questMode: 'daily', dailyKind: 'treasure', dailyDifficulty: 'extreme' }
        : kind === 'battle'
          ? { presetId: '', presetName: '', targetRuns: 0 }
          : kind === 'power_action'
            ? { powerAction: 'sleep' }
            : {},
  };
  wf.steps.push(step);
  expandedStepId.value = id;
  wfAddStepMenuOpen.value = false;
}

function removeWorkflowStepDemo(stepId: string) {
  const wf = activeWorkflow.value;
  if (!wf) return;
  wf.steps = wf.steps.filter((s) => s.id !== stepId);
  if (expandedStepId.value === stepId) expandedStepId.value = '';
  wfStepMenuId.value = '';
}

function setStepQuestMode(step: WorkflowStepConfig, mode: QuestMode) {
  step.params.questMode = mode;
  if (mode === 'daily') {
    if (!step.params.dailyKind) step.params.dailyKind = 'treasure';
    if (!step.params.dailyDifficulty) step.params.dailyDifficulty = 'extreme';
  } else if (mode === 'grand_duel') {
    if (!step.params.grandDuelClass) step.params.grandDuelClass = 'archer';
    if (!step.params.grandDuelLevel) step.params.grandDuelLevel = 'VII';
  } else if (mode === 'free_quest') {
    if (!step.params.warId) {
      const defWar = FREE_QUEST_WARS_DEMO[FREE_QUEST_WARS_DEMO.length - 1];
      step.params.warId = defWar.id;
      step.params.spotId = defWar.spots[0]?.id ?? 0;
    }
  }
}

function selectFreeQuestWar(step: WorkflowStepConfig, warId: number) {
  const war = FREE_QUEST_WARS_DEMO.find((w) => w.id === warId);
  if (!war || war.unsupportedReason) return;
  step.params.warId = war.id;
  step.params.spotId = war.spots[0]?.id ?? 0;
}

function getSelectedWar(step: WorkflowStepConfig) {
  return (
    FREE_QUEST_WARS_DEMO.find((w) => w.id === step.params.warId) ??
    FREE_QUEST_WARS_DEMO[FREE_QUEST_WARS_DEMO.length - 1]
  );
}

function pickDemoCustomImage(step: WorkflowStepConfig) {
  step.params.customQuestImagePath = 'C:\\BB\\templates\\event_90pp_entry.png';
}

function onStepDragStart(step: WorkflowStepConfig, idx: number, ev: DragEvent) {
  wfDragStepId.value = step.id;
  wfDragFromIdx.value = idx;
  wfDragOverIdx.value = idx;
  if (ev.dataTransfer) {
    ev.dataTransfer.effectAllowed = 'move';
    ev.dataTransfer.setData('text/plain', step.id);
  }
}

function onStepDragOver(idx: number, ev: DragEvent) {
  if (!wfDragStepId.value) return;
  ev.preventDefault();
  wfDragOverIdx.value = idx;
}

function onStepDrop(idx: number) {
  const wf = activeWorkflow.value;
  if (wf && wfDragFromIdx.value >= 0 && wfDragFromIdx.value !== idx) {
    const [moved] = wf.steps.splice(wfDragFromIdx.value, 1);
    wf.steps.splice(idx, 0, moved);
  }
  wfDragStepId.value = '';
  wfDragFromIdx.value = -1;
  wfDragOverIdx.value = -1;
}

function onStepDragEnd() {
  wfDragStepId.value = '';
  wfDragFromIdx.value = -1;
  wfDragOverIdx.value = -1;
}

function runWorkflowDemo(wf: WorkflowItem) {
  runMenuOpen.value = false;
  closeWorkflowMenus();
  const enabledSteps = wf.steps.filter((s) => s.enabled);
  if (enabledSteps.length === 0) return;
  const statuses: Record<string, 'success' | 'skipped'> = {};
  for (const s of wf.steps) {
    statuses[s.id] = s.enabled ? 'success' : 'skipped';
  }
  wfStepStatuses.value = statuses;
  wfLastRunWorkflowId.value = wf.id;
  const labels = enabledSteps.map((s) => lookupStepMeta(s.kind).label);
  wfLastRunSummary.value = `已完成：${labels.join(' → ')}`;
  if (enabledSteps.some((s) => s.kind === 'launch_game')) {
    deviceConnected.value = true;
    connectedDeviceMode.value = deviceMode.value;
  }
  logsData.value.unshift({
    time: '2026-12-15 03:50:12',
    tag: '任务',
    tone: 'live',
    text: `任务编排「${wf.name}」${wfLastRunSummary.value}`,
  });
  activeWorkflowId.value = wf.id;
  activeTab.value = 'workflow';
}

function runSingleStepDemo(wf: WorkflowItem, step: WorkflowStepConfig) {
  closeWorkflowMenus();
  const label = lookupStepMeta(step.kind).label;
  wfLastRunWorkflowId.value = wf.id;
  wfStepStatuses.value = { [step.id]: 'success' };
  wfLastRunSummary.value = `单步试运行完成：${label}`;
  logsData.value.unshift({
    time: '2026-12-15 03:51:04',
    tag: '任务',
    tone: 'live',
    text: `单步执行「${label}」已完成`,
  });
}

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

const activePresetId = ref(PRESET_TEAMS[0].id);
const schemeName = ref(PRESET_TEAMS[0].name);
const showPresetMenu = ref(false);
const slots = ref<ServantSlot[]>(PRESET_TEAMS[0].slots.map((s) => ({ ...s })));
const orderChanged = ref(false);
const showChaldeaModal = ref(false);
const showGameDeckModal = ref(false);
const chaldeaSearch = ref('');
const chaldeaSort = ref<'upvotes' | 'net'>('upvotes');
const chaldeaHideCrit = ref(false);
const chaldeaNoSwap = ref(false);
const chaldeaCopyableOnly = ref(false);

// ============================================================================
// 账号抓包导入 & Box 联动状态（1:1 对齐 v0.8.0 capture.go / game_deck.go / chaldea_picker.go）
// ============================================================================
const accountBox = ref<AccountBoxDemo>(createDefaultAccountBox());
const showCaptureModal = ref(false);
const capturePhase = ref<'idle' | 'working' | 'listening' | 'ok' | 'error'>('idle');
const captureCertState = ref<'installed' | 'missing'>('installed');
const captureCanExport = ref(true);
const captureMessage = ref('');
let captureTimer: ReturnType<typeof setTimeout> | undefined;

const accountCaptureSummary = computed(() => {
  if (capturePhase.value === 'listening') {
    return { text: '抓包监听中…', active: true };
  }
  if (!accountBox.value.imported) {
    return { text: '未导入', active: false };
  }
  return {
    text: `${accountBox.value.servantsCount} 从者 · ${accountBox.value.cesCount} 礼装`,
    active: true,
  };
});

const captureBannerMeta = computed(() => {
  switch (capturePhase.value) {
    case 'listening':
      return { tone: 'brand', badge: '监听中' };
    case 'working':
      return { tone: 'brand', badge: '处理中' };
    case 'ok':
      return { tone: 'live', badge: '完成' };
    case 'error':
      return { tone: 'gold', badge: '失败' };
    default:
      return { tone: 'live', badge: '已停止' };
  }
});

function openCaptureModal() {
  showCaptureModal.value = true;
}

function detectCaptureDeviceDemo() {
  if (!adbSerial.value.trim()) {
    adbSerial.value = '127.0.0.1:5555';
  }
  capturePhase.value = 'ok';
  captureMessage.value =
    captureCertState.value === 'installed'
      ? `已检测到在线模拟器 ADB（${adbSerial.value}），系统证书已就绪。`
      : `已检测到在线模拟器 ADB（${adbSerial.value}），尚未安装系统证书。`;
}

function installCaptureCertDemo() {
  clearTimeout(captureTimer);
  capturePhase.value = 'working';
  captureMessage.value = '正在准备本地根证书并加载至模拟器…';
  captureTimer = setTimeout(() => {
    captureCertState.value = 'installed';
    capturePhase.value = 'ok';
    captureMessage.value = '证书已就绪，请点击「开始抓包」。';
    logsData.value.unshift({
      time: '2026-12-16 11:29:42',
      tag: '设备',
      tone: 'live',
      text: '已加载抓包系统证书，无需重启模拟器',
    });
  }, 450);
}

function startAccountCaptureDemo() {
  clearTimeout(captureTimer);
  capturePhase.value = 'listening';
  captureMessage.value = '等待数据中，请重进 FGO 登录至主界面…';
  logsData.value.unshift({
    time: '2026-12-16 11:30:02',
    tag: '配置',
    tone: 'brand',
    text: '已开启模拟器只读抓包监听（127.0.0.1:18443）',
  });
  captureTimer = setTimeout(() => {
    accountBox.value = createDefaultAccountBox();
    captureCanExport.value = true;
    capturePhase.value = 'ok';
    captureMessage.value =
      '导入成功（模拟器抓包）：286 名从者 / 412 种礼装（满破 138）/ 24 套御主礼装';
    logsData.value.unshift({
      time: '2026-12-16 11:30:18',
      tag: '配置',
      tone: 'live',
      text: '导入成功（模拟器抓包）：286 名从者 / 412 种礼装（满破 138）/ 24 套御主礼装',
    });
  }, 1400);
}

function stopAccountCaptureDemo() {
  clearTimeout(captureTimer);
  capturePhase.value = 'idle';
  captureMessage.value = '已停止抓包并还原模拟器代理。';
  logsData.value.unshift({
    time: '2026-12-16 11:30:25',
    tag: '配置',
    tone: 'brand',
    text: '已停止抓包并还原模拟器代理',
  });
}

function importCaptureFileDemo() {
  clearTimeout(captureTimer);
  accountBox.value = createDefaultAccountBox();
  captureCanExport.value = true;
  capturePhase.value = 'ok';
  captureMessage.value = '导入成功（文件导入）：286 名从者 / 412 种礼装（满破 138）/ 24 套御主礼装';
  logsData.value.unshift({
    time: '2026-12-16 11:31:05',
    tag: '配置',
    tone: 'live',
    text: '导入成功（文件导入）：286 名从者 / 412 种礼装（满破 138）/ 24 套御主礼装',
  });
}

function exportCaptureJsonDemo() {
  capturePhase.value = 'ok';
  captureMessage.value = '已导出解码 JSON：fgo_toplogin_20261216.json（可直接导入 Chaldea）';
}

function clearAccountBoxDemo() {
  clearTimeout(captureTimer);
  accountBox.value = {
    ...accountBox.value,
    imported: false,
    decks: [],
  };
  captureCanExport.value = false;
  chaldeaCopyableOnly.value = false;
  if (capturePhase.value !== 'listening') {
    capturePhase.value = 'idle';
    captureMessage.value = '已清空本地导入的账号数据。';
  }
  logsData.value.unshift({
    time: '2026-12-16 11:32:00',
    tag: '配置',
    tone: 'brand',
    text: '已清空账号抓包导入数据',
  });
}

function applyGameDeckDemo(deck: GameDeckDemo) {
  const baseTemplate = PRESET_TEAMS[0].slots;
  const nextSlots: ServantSlot[] = [];
  let svtCount = 0;
  let ceCount = 0;
  for (let i = 0; i < 6; i++) {
    const isAssist = deck.assistSlot === i;
    const ds = deck.slots[i];
    if (isAssist) {
      const refSup = PRESET_TEAMS[0].slots[1];
      nextSlots.push({
        ...refSup,
        id: `gd-${deck.deckNo}-${i}`,
        slot: i + 1,
        isSupport: true,
      });
      svtCount++;
      continue;
    }
    if (ds) {
      svtCount++;
      if (ds.ceIcon) ceCount++;
      nextSlots.push({
        id: `gd-${deck.deckNo}-${i}`,
        slot: i + 1,
        name: ds.name,
        shortName: ds.shortName,
        art: ds.art,
        avatar: ds.avatar,
        ce: ds.ceIcon,
        isSupport: false,
        npColor: ds.npColor,
        skills: baseTemplate[i]?.skills ?? baseTemplate[0].skills,
      });
    } else {
      nextSlots.push({
        ...baseTemplate[5],
        id: `gd-empty-${deck.deckNo}-${i}`,
        slot: i + 1,
        isSupport: false,
        ce: undefined,
      });
    }
  }
  slots.value = nextSlots;
  schemeName.value = deck.name;
  orderChanged.value = false;
  showGameDeckModal.value = false;
  logsData.value.unshift({
    time: '2026-12-16 11:33:10',
    tag: '编队',
    tone: 'live',
    text: `已导入游戏编队「${deck.name}」（${svtCount} 从者 · ${ceCount} 礼装）`,
  });
}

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
  if (styleId.value === 'fake') return asset('spell/fsf.png');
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
  activePresetId.value = found.id;
  slots.value = found.slots.map((s) => ({ ...s }));
  schemeName.value = found.name;
  orderChanged.value = false;
  showChaldeaModal.value = false;
  showPresetMenu.value = false;
}

const filteredChaldeaTeams = computed(() => {
  const q = chaldeaSearch.value.trim().toLowerCase();
  const hasBox = accountBox.value.imported;
  const list = CHALDEA_DEMO_TEAMS.filter((tm) => {
    if (chaldeaHideCrit.value && tm.isCritTeam) return false;
    if (chaldeaNoSwap.value && tm.hasSwap) return false;
    if (chaldeaCopyableOnly.value && hasBox && !tm.boxEval.copyable) return false;
    if (!q) return true;
    return (
      tm.name.toLowerCase().includes(q) ||
      tm.author.toLowerCase().includes(q) ||
      String(tm.teamId).includes(q)
    );
  });
  return [...list].sort((a, b) =>
    chaldeaSort.value === 'net' ? b.netVotes - a.netVotes : b.upvotes - a.upvotes,
  );
});

function applyChaldeaTeamDemo(tm: ChaldeaDemoTeam) {
  applyPresetTeam(tm.presetId);
  schemeName.value = tm.name;
  if (accountBox.value.imported && tm.boxEval.autoAssistSlot !== undefined) {
    const swapIdx = tm.boxEval.autoAssistSlot;
    slots.value = slots.value.map((sl, idx) => ({
      ...sl,
      isSupport: idx === swapIdx,
    }));
    logsData.value.unshift({
      time: '2026-12-16 11:34:02',
      tag: '编队',
      tone: 'brand',
      text: `已按账号 Box 自动将「${tm.boxEval.autoAssistName ?? '缺失从者'}」设为助战位`,
    });
  }
}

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
const connectedDeviceMode = ref<DeviceModeKey>('ld');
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
const activeConnectedMode = computed(
  () => DEVICE_MODES.find((m) => m.key === connectedDeviceMode.value) ?? DEVICE_MODES[0],
);
const canLaunchGame = computed(() => deviceMode.value !== 'win32');

function selectDeviceMode(key: DeviceModeKey) {
  if (deviceMode.value === key) return;
  deviceMode.value = key;
  probeMsg.value = '';
}

function probeDevice(connect: boolean) {
  if (connect) {
    deviceConnected.value = true;
    connectedDeviceMode.value = deviceMode.value;
    probeMsg.value = `${currentDeviceMode.value.name} 已建立连接（1280×720）`;
  } else {
    probeMsg.value = `检测通过：${currentDeviceMode.value.name} 可正常抓图与输入`;
  }
}

function launchGameDemo() {
  deviceConnected.value = true;
  connectedDeviceMode.value = deviceMode.value;
  probeMsg.value = `已通过 ${currentDeviceMode.value.name} 启动游戏并跳过开屏/公告直达主界面`;
}

// ============================================================================
// Tab 3: 运行日志（1:1 对齐 internal/app/pages.go logsPage & state.go）
// ============================================================================
const CORE_LOG_TAGS = ['全部', '任务', '寻本', '识图', '操作', '策略'];
const OVERFLOW_LOG_TAGS = ['令咒', '编队', '编排', '配置', '设备', '系统'];

const logFilter = ref('全部');
const logOverflowOpen = ref(false);
const autoScroll = ref(true);
const statsExpanded = ref(true);
const statsViewTab = ref<'current' | 'history'>('current');
const sessionStats = ref({
  doneRuns: 21,
  targetRuns: 30,
  avgSec: 102,
  totalSec: 2142,
  bestSec: 88,
  goldApples: 4,
  silverApples: 0,
  blueApples: 7,
  bronzeApples: 0,
  assistRefreshes: 12,
  reconnects: 0,
  stuckRecovers: 0,
  modalRetries: 0,
});
const statsHistory = ref([
  {
    finishedAt: '12-13 11:40',
    planName: '摩根双杀狐奥伯龙 3T',
    doneRuns: 30,
    targetRuns: 30,
    avgText: '1m 41s',
    apples: '5 / 0 / 11 / 0',
    recovers: 0,
  },
  {
    finishedAt: '12-12 22:15',
    planName: '双术呆蓝卡不换人 3T',
    doneRuns: 18,
    targetRuns: 20,
    avgText: '1m 53s',
    apples: '3 / 2 / 4 / 0',
    recovers: 1,
  },
]);

function formatDurationShort(sec: number) {
  if (sec <= 0) return '—';
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m >= 60) {
    const h = Math.floor(m / 60);
    return `${h}h ${m % 60}m`;
  }
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

const statsPct = computed(() => {
  const s = sessionStats.value;
  if (s.targetRuns <= 0) return 100;
  return Math.min(100, Math.round((s.doneRuns * 100) / s.targetRuns));
});
const statsEtaText = computed(() => {
  const s = sessionStats.value;
  if (s.doneRuns >= s.targetRuns && s.targetRuns > 0) return '已达成目标场次';
  if (s.doneRuns === 0 || s.avgSec <= 0) return '等待首场结算估算';
  return `预计剩余 ${formatDurationShort((s.targetRuns - s.doneRuns) * s.avgSec)}`;
});
const statsRunsPerHour = computed(() => {
  const s = sessionStats.value;
  if (s.doneRuns <= 0 || s.totalSec <= 0) return '0.0';
  return ((s.doneRuns * 3600) / s.totalSec).toFixed(1);
});
const statsEstimatedAP = computed(() => {
  const s = sessionStats.value;
  return s.goldApples * 140 + s.silverApples * 70 + s.blueApples * 40 + s.bronzeApples * 10;
});
const statsTotalRecovers = computed(
  () =>
    sessionStats.value.reconnects +
    sessionStats.value.stuckRecovers +
    sessionStats.value.modalRetries,
);

function clearSessionStatsDemo() {
  sessionStats.value = {
    doneRuns: 0,
    targetRuns: targetRuns.value,
    avgSec: 0,
    totalSec: 0,
    bestSec: 0,
    goldApples: 0,
    silverApples: 0,
    blueApples: 0,
    bronzeApples: 0,
    assistRefreshes: 0,
    reconnects: 0,
    stuckRecovers: 0,
    modalRetries: 0,
  };
}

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
    time: '2026-12-16 11:30:18',
    tag: '配置',
    tone: 'live',
    text: '导入成功（模拟器抓包）：286 名从者 / 412 种礼装（满破 138）/ 24 套御主礼装',
  },
  {
    time: '2026-12-14 21:18:06',
    tag: '任务',
    tone: 'live',
    text: '任务编排「挂机刷本一条龙」已完成：连接并启动游戏 → 前往指定副本 → 自动刷本 → 合成青铜果实',
  },
  {
    time: '2026-12-14 21:12:41',
    tag: '选关',
    tone: 'brand',
    text: '已进入迦勒底之门 → 每日任务 · 打开宝物库之门 · 极级，到达助战选择界面',
  },
  {
    time: '2026-12-13 13:05:12',
    tag: '任务',
    tone: 'live',
    text: '日常流程已完成：启动进游戏 → 合成青铜果实 → 剧情池免费召唤',
  },
  {
    time: '2026-12-13 13:04:48',
    tag: '操作',
    tone: 'brand',
    text: '已二次校验免费召唤确认弹窗，点击「决定」执行召唤并停留在结果页',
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
const minToTray = ref(true);
const maxBondStop = ref(true);
const speedupSkill = ref(true);
const autoCraftBlueApple = ref(false);
const postAction = ref<'none' | 'close_game' | 'close_emulator' | 'sleep' | 'shutdown'>('none');
const autoCheckUpdates = ref(true);
const preventSleep = ref(true);
const maxRunMinutes = ref(0);
const antiBanRandom = ref(true);
const stuckRestart = ref(false);
const watchdogTimeout = ref(90);
const chaldeaMirror = ref<'global' | 'cn'>('global');
const updateCheckMsg = ref('');

// 远程通知弹窗演示状态（1:1 对齐 internal/app/notify.go）
type NotifyChannelId =
  | 'webhook'
  | 'serverchan'
  | 'bark'
  | 'pushplus'
  | 'feishu'
  | 'dingtalk'
  | 'discord';

const showNotifyModal = ref(false);
const notifyEnabled = ref(true);
const notifyChannel = ref<NotifyChannelId>('feishu');
const notifyShowSecret = ref(false);
const notifyTarget = ref('https://open.feishu.cn/open-apis/bot/v2/hook/demo-token-xxxxxxxx');
const notifyTemplate = ref('{"title":"{{title}}","body":"{{body}}"}');
const notifyTestSent = ref(false);
const notifyEvents = ref({ done: true, error: true, teamVerify: true, maxBond: true });

const NOTIFY_CHANNELS: {
  id: NotifyChannelId;
  label: string;
  targetLabel: string;
  placeholder: string;
  needsTemplate?: boolean;
}[] = [
  {
    id: 'webhook',
    label: '通用',
    targetLabel: 'Webhook 地址',
    placeholder: 'https://example.com/webhook',
    needsTemplate: true,
  },
  {
    id: 'serverchan',
    label: 'Server酱',
    targetLabel: 'SendKey',
    placeholder: 'SCTxxxxxxxxxxxxxxxx',
  },
  {
    id: 'bark',
    label: 'Bark',
    targetLabel: 'Bark 推送地址 / Device Key',
    placeholder: 'https://api.day.app/your_key',
  },
  {
    id: 'pushplus',
    label: 'PushPlus',
    targetLabel: 'PushPlus Token',
    placeholder: '输入 PushPlus Token',
  },
  {
    id: 'feishu',
    label: '飞书',
    targetLabel: '飞书机器人 Webhook 地址',
    placeholder: 'https://open.feishu.cn/open-apis/bot/v2/hook/...',
  },
  {
    id: 'dingtalk',
    label: '钉钉',
    targetLabel: '钉钉机器人 Webhook 地址',
    placeholder: 'https://oapi.dingtalk.com/robot/send?access_token=...',
  },
  {
    id: 'discord',
    label: 'Discord',
    targetLabel: 'Discord Webhook 地址',
    placeholder: 'https://discord.com/api/webhooks/...',
  },
];

const currentNotifyChannelMeta = computed(
  () => NOTIFY_CHANNELS.find((c) => c.id === notifyChannel.value) ?? NOTIFY_CHANNELS[0],
);

const notifySummary = computed(() => {
  if (!notifyEnabled.value) return '未启用';
  const ch = currentNotifyChannelMeta.value.label;
  const cnt = Object.values(notifyEvents.value).filter(Boolean).length;
  return `${ch} · ${cnt} 项`;
});

function selectNotifyChannel(id: NotifyChannelId) {
  notifyChannel.value = id;
  notifyTestSent.value = false;
}

function sendTestNotifyDemo() {
  notifyTestSent.value = true;
}

function stepMaxRunMinutes(delta: number) {
  maxRunMinutes.value = Math.max(0, Math.min(720, maxRunMinutes.value + delta));
}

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
            <span>{{
              isRunning ? '周回运行中' : deviceConnected ? activeConnectedMode.name : '未连接'
            }}</span>
          </button>
        </div>

        <!-- TopNavTabsReactive 持久化四段导航 + 2px 滑动指示条（1:1 对齐 chrome.go） -->
        <nav class="bb-win-nav" aria-label="BB 窗口预览标签">
          <button
            v-for="(tab, idx) in TOP_TABS"
            :key="tab.id"
            :ref="(el) => setTabBtnRef(el, idx)"
            type="button"
            class="bb-win-tab"
            :class="{ active: activeTab === tab.id }"
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </button>
          <span
            v-if="tabBarReady"
            class="bb-win-tab-bar"
            :style="{
              width: `${tabBarW}px`,
              transform: `translateX(${tabBarX}px)`,
            }"
          />
        </nav>

        <div class="bb-win-right">
          <div class="bb-win-cta-wrap">
            <div
              class="bb-win-split"
              :class="{
                'is-samurai': styleId === 'samurai',
                'is-extra': styleId === 'extra',
                'is-fake': styleId === 'fake',
                'is-running': isRunning,
              }"
            >
              <button
                type="button"
                class="bb-win-cta-main"
                @click="
                  runMenuOpen = false;
                  isRunning = !isRunning;
                "
              >
                <Square v-if="isRunning" :size="11" />
                <Play v-else :size="11" />
                <span>{{ isRunning ? '停止' : '开始' }}</span>
              </button>
              <button
                v-if="!isRunning"
                type="button"
                class="bb-win-cta-drop"
                aria-label="展开任务编排快捷菜单"
                @click.stop="runMenuOpen = !runMenuOpen"
              >
                <ChevronDown :size="12" :class="{ rotated: runMenuOpen }" />
              </button>
            </div>

            <Transition name="bb-pop-tr">
              <div
                v-if="runMenuOpen && !isRunning"
                class="bb-daily-pop bb-wf-quick-pop"
                @click.stop
              >
                <div class="bb-wf-quick-head">
                  <span>任务编排</span>
                  <button
                    type="button"
                    class="bb-wf-quick-manage"
                    title="管理任务编排"
                    aria-label="管理任务编排"
                    @click="
                      runMenuOpen = false;
                      activeTab = 'workflow';
                    "
                  >
                    <Sliders :size="12" />
                  </button>
                </div>
                <div class="bb-daily-sep" />
                <button
                  v-for="wf in workflows.slice(0, 6)"
                  :key="wf.id"
                  type="button"
                  class="bb-wf-quick-row"
                  @click="runWorkflowDemo(wf)"
                >
                  <span class="bb-wf-quick-name">{{ wf.name }}</span>
                  <span class="bb-wf-quick-meta">
                    <span>{{ enabledStepCount(wf) }} 步</span>
                    <svg
                      viewBox="0 0 10 10"
                      width="9"
                      height="9"
                      class="bb-wf-play-ico"
                      aria-hidden="true"
                    >
                      <path d="M2.2 1.6L8.4 5L2.2 8.4Z" fill="currentColor" />
                    </svg>
                  </span>
                </button>
              </div>
            </Transition>
          </div>

          <!-- WindowCaptionButtons: 26x26 + 13x13 kubai-icons-vue/line 矢量图标 -->
          <div class="bb-win-captions" aria-hidden="true">
            <span class="bb-cap-btn"><Minus :size="13" /></span>
            <span class="bb-cap-btn"><Square :size="11" /></span>
            <span class="bb-cap-btn is-close"><X :size="13" /></span>
          </div>
        </div>
      </div>

      <!-- 主内容区 -->
      <div
        class="bb-win-body"
        @click="
          runMenuOpen = false;
          showPresetMenu = false;
          closeWorkflowMenus();
        "
      >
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
                  <div class="bb-preset-wrap" @click.stop>
                    <button
                      type="button"
                      class="bb-scheme-select"
                      @click="showPresetMenu = !showPresetMenu"
                    >
                      <span class="bb-scheme-label">{{ schemeName }}</span>
                      <ChevronDown :size="11" />
                    </button>
                    <Transition name="bb-pop-tr">
                      <div v-if="showPresetMenu" class="bb-preset-pop">
                        <div class="bb-overflow-title">本地刷本方案</div>
                        <button
                          v-for="p in PRESET_TEAMS"
                          :key="p.id"
                          type="button"
                          class="bb-preset-opt"
                          :class="{ active: activePresetId === p.id }"
                          @click="applyPresetTeam(p.id)"
                        >
                          <span>{{ p.name }}</span>
                          <span class="bb-preset-sub">{{ p.server }}</span>
                        </button>
                      </div>
                    </Transition>
                  </div>
                  <button
                    v-if="accountBox.imported && accountBox.decks.length > 0"
                    type="button"
                    class="bb-mini-btn"
                    @click="showGameDeckModal = true"
                  >
                    游戏编队
                  </button>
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
                  <span class="bb-step-val">
                    <span v-if="farmingMode === 'freequest'">—</span>
                    <RollingNumber v-else :value="targetRuns" />
                  </span>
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
              <span class="bb-foot-ver">{{ props.latestVersion }}</span>
            </div>
          </div>

          <!-- 内联 Chaldea 编队库浮层（1:1 对齐 v0.8.0 chaldea_picker.go） -->
          <Transition name="bb-modal-tr">
            <div
              v-if="showChaldeaModal"
              class="bb-modal-backdrop"
              @click.self="showChaldeaModal = false"
            >
              <div class="bb-modal-card bb-chaldea-modal">
                <div class="bb-notify-head">
                  <div class="bb-notify-title-col">
                    <strong class="bb-notify-title">Chaldea 编队库</strong>
                    <span class="bb-notify-subtitle">
                      搜索活动编队或粘贴 chaldea.center 分享链接
                    </span>
                  </div>
                  <button type="button" class="bb-queue-del" @click="showChaldeaModal = false">
                    <X :size="14" />
                  </button>
                </div>

                <div class="bb-chaldea-search-bar">
                  <div class="bb-modal-search">
                    <Search :size="13" />
                    <input
                      v-model="chaldeaSearch"
                      type="text"
                      placeholder="搜索编队名称、作者或队伍 #ID..."
                    />
                  </div>
                </div>

                <!-- 筛选条：左侧互斥排序分段器 + 竖分割线 + 右侧独立多选复选框 -->
                <div class="bb-chaldea-filter-bar">
                  <div class="bb-chaldea-filter-l">
                    <div class="bb-seg-ctrl">
                      <button
                        type="button"
                        class="bb-seg-btn"
                        :class="{ active: chaldeaSort === 'upvotes' }"
                        @click="chaldeaSort = 'upvotes'"
                      >
                        高赞优先
                      </button>
                      <button
                        type="button"
                        class="bb-seg-btn"
                        :class="{ active: chaldeaSort === 'net' }"
                        @click="chaldeaSort = 'net'"
                      >
                        净赞优先
                      </button>
                    </div>
                    <span class="bb-chaldea-vsep" aria-hidden="true" />
                    <label class="bb-check-item">
                      <input v-model="chaldeaHideCrit" type="checkbox" class="bb-checkbox" />
                      <span>隐藏暴击补刀</span>
                    </label>
                    <label class="bb-check-item">
                      <input v-model="chaldeaNoSwap" type="checkbox" class="bb-checkbox" />
                      <span>仅不换人</span>
                    </label>
                    <label v-if="accountBox.imported" class="bb-check-item">
                      <input v-model="chaldeaCopyableOnly" type="checkbox" class="bb-checkbox" />
                      <span>仅可抄作业</span>
                      <span
                        class="bb-info-tip-wrap"
                        :title="`基于最近一次抓包数据（${accountBox.updatedAt}）比对，非实时同步；抽卡或练度更新后，请前往「设置 → 账号抓包导入」重新抓取。`"
                      >
                        <Info :size="12" class="bb-info-ico" />
                      </span>
                    </label>
                  </div>
                  <span class="bb-chaldea-count">
                    {{ filteredChaldeaTeams.length }} / {{ CHALDEA_DEMO_TEAMS.length }}
                  </span>
                </div>

                <div class="bb-chaldea-team-list">
                  <div v-if="filteredChaldeaTeams.length === 0" class="bb-chaldea-empty">
                    暂无符合当前筛选条件的编队
                  </div>
                  <div
                    v-for="(tm, ti) in filteredChaldeaTeams"
                    :key="tm.teamId"
                    class="bb-chaldea-team-row"
                    :class="{ 'has-top-sep': ti > 0 }"
                  >
                    <div class="bb-chaldea-team-top">
                      <div class="bb-chaldea-team-title">
                        <strong>{{ tm.author }}</strong>
                        <span class="bb-chaldea-team-id">#{{ tm.teamId }}</span>
                        <span
                          v-if="accountBox.imported"
                          class="bb-pill-badge"
                          :class="`tone-${tm.boxEval.badgeTone}`"
                          :title="tm.boxEval.summary"
                        >
                          {{ tm.boxEval.badgeText }}
                        </span>
                        <span
                          class="bb-pill-badge"
                          :class="tm.directRunnable ? 'tone-live' : 'tone-gold'"
                        >
                          {{ tm.directRunnable ? '可运行' : '暴击' }}
                        </span>
                      </div>
                      <span class="bb-chaldea-votes"
                        >赞 {{ tm.upvotes }} · 净 {{ tm.netVotes }}</span
                      >
                    </div>

                    <div class="bb-chaldea-slots-row">
                      <div
                        v-for="(sl, si) in tm.slots"
                        :key="si"
                        class="bb-ch-mini-slot"
                        :class="{
                          'is-missing':
                            accountBox.imported && tm.boxEval.missingSlots?.includes(si),
                        }"
                      >
                        <template v-if="sl">
                          <div class="bb-ch-mini-svt">
                            <img :src="asset(sl.avatar)" :alt="sl.name" />
                            <span
                              v-if="accountBox.imported && tm.boxEval.missingSlots?.includes(si)"
                              class="bb-ch-slot-dim"
                            />
                            <span v-if="sl.isAssist" class="bb-ch-tag is-assist">助</span>
                            <span
                              v-if="accountBox.imported && tm.boxEval.missingSlots?.includes(si)"
                              class="bb-ch-tag is-miss"
                            >
                              缺
                            </span>
                            <span
                              v-else-if="accountBox.imported && tm.boxEval.autoAssistSlot === si"
                              class="bb-ch-tag is-borrow"
                            >
                              借
                            </span>
                            <span v-if="sl.tdLv" class="bb-ch-tag is-np">宝{{ sl.tdLv }}</span>
                          </div>
                          <div class="bb-ch-mini-ce">
                            <template v-if="sl.ceIcon">
                              <img :src="asset(sl.ceIcon)" :alt="sl.ceName || '礼装'" />
                              <span>{{ sl.ceName }}</span>
                            </template>
                            <span v-else class="is-empty">无礼装</span>
                          </div>
                        </template>
                        <span v-else class="bb-ch-slot-empty">空</span>
                      </div>

                      <div class="bb-ch-mc-box" :title="tm.mcName">
                        <img :src="asset(tm.mcIcon)" :alt="tm.mcName" />
                        <span>{{ tm.mcName }}</span>
                      </div>
                    </div>

                    <div class="bb-chaldea-team-foot">
                      <span class="bb-chaldea-meta">
                        {{ tm.turnCount }}T · {{ tm.skillCount }} 技能 · {{ tm.npCount }} 宝具
                        <template v-if="accountBox.imported && tm.boxEval.summary">
                          · {{ tm.boxEval.summary }}
                        </template>
                      </span>
                      <button
                        type="button"
                        class="bb-mini-btn primary"
                        @click="applyChaldeaTeamDemo(tm)"
                      >
                        应用
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Transition>

          <!-- 游戏内编队一键导入弹窗（1:1 对齐 v0.8.0 game_deck.go） -->
          <Transition name="bb-modal-tr">
            <div
              v-if="showGameDeckModal"
              class="bb-modal-backdrop"
              @click.self="showGameDeckModal = false"
            >
              <div class="bb-modal-card bb-deck-modal">
                <div class="bb-notify-head">
                  <div class="bb-notify-title-col">
                    <strong class="bb-notify-title">游戏内编队</strong>
                    <span class="bb-notify-subtitle">
                      同步于 {{ accountBox.updatedAt }} · 编队变更后请重新抓包
                    </span>
                  </div>
                  <span class="bb-pill-badge tone-brand">{{ accountBox.decks.length }} 队</span>
                </div>

                <div class="bb-deck-list">
                  <div
                    v-for="(dk, di) in accountBox.decks"
                    :key="dk.deckNo"
                    class="bb-deck-row"
                    :class="{ 'has-top-sep': di > 0 }"
                  >
                    <div class="bb-deck-row-top">
                      <div class="bb-deck-row-title">
                        <span class="bb-pill-badge">#{{ dk.deckNo }}</span>
                        <strong>{{ dk.name }}</strong>
                      </div>
                      <button
                        type="button"
                        class="bb-mini-btn primary"
                        @click="applyGameDeckDemo(dk)"
                      >
                        导入
                      </button>
                    </div>

                    <div class="bb-deck-slots-row">
                      <div v-for="(sl, si) in dk.slots" :key="si" class="bb-deck-mini-slot">
                        <template v-if="dk.assistSlot === si">
                          <span class="bb-pill-badge tone-brand">助战位</span>
                        </template>
                        <template v-else-if="sl">
                          <div class="bb-deck-mini-svt" :title="sl.name">
                            <img :src="asset(sl.avatar)" :alt="sl.name" />
                          </div>
                          <div
                            class="bb-deck-mini-ce"
                            :title="sl.ceName ? `礼装：${sl.ceName}` : ''"
                          >
                            <template v-if="sl.ceIcon">
                              <img :src="asset(sl.ceIcon)" :alt="sl.ceName || '礼装'" />
                              <span>{{ sl.ceName }}</span>
                            </template>
                            <span v-else class="is-empty">无礼装</span>
                          </div>
                        </template>
                        <span v-else class="bb-deck-empty-txt">空</span>
                      </div>

                      <div class="bb-deck-mc-box" :title="dk.mcName">
                        <img :src="asset(dk.mcIcon)" :alt="dk.mcName" />
                        <span>{{ dk.mcShortName }}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="bb-notify-foot is-end">
                  <button type="button" class="bb-mini-btn" @click="showGameDeckModal = false">
                    关闭
                  </button>
                </div>
              </div>
            </div>
          </Transition>
        </div>

        <!-- ==================== Tab 2: 任务编排（1:1 对齐 v0.7.0 workflow_page.go） ==================== -->
        <div v-else-if="activeTab === 'workflow'" class="bb-workflow-page">
          <!-- 左栏：任务流目录（220px, BgSurfaceSub） -->
          <aside class="bb-wf-sidebar">
            <div class="bb-sec-heading">
              <span>任务流 ({{ workflows.length }})</span>
              <button
                type="button"
                class="bb-mini-btn"
                @click="
                  wfNewFormOpen = !wfNewFormOpen;
                  wfRenameId = '';
                  wfDeleteConfirmId = '';
                "
              >
                + 新建
              </button>
            </div>

            <div v-if="wfNewFormOpen" class="bb-wf-new-form">
              <input
                v-model="wfNewName"
                type="text"
                maxlength="24"
                placeholder="例如：无限池周回"
                class="bb-input bb-wf-name-input"
                @keydown.enter.prevent="createWorkflowDemo"
              />
              <div class="bb-wf-form-foot">
                <span class="bb-wf-form-hint">回车创建</span>
                <div class="bb-wf-form-btns">
                  <button type="button" class="bb-mini-btn" @click="wfNewFormOpen = false">
                    取消
                  </button>
                  <button type="button" class="bb-mini-btn primary" @click="createWorkflowDemo">
                    创建
                  </button>
                </div>
              </div>
            </div>

            <div class="bb-wf-list">
              <div
                v-for="wf in workflows"
                :key="wf.id"
                class="bb-wf-item"
                :class="{ selected: activeWorkflow?.id === wf.id }"
              >
                <div v-if="wfRenameId === wf.id" class="bb-wf-new-form is-inline">
                  <input
                    v-model="wfRenameName"
                    type="text"
                    maxlength="24"
                    placeholder="输入新任务流名称"
                    class="bb-input bb-wf-name-input"
                    @keydown.enter.prevent="commitRenameWorkflow(wf)"
                  />
                  <div class="bb-wf-form-foot">
                    <span class="bb-wf-form-hint">回车保存</span>
                    <div class="bb-wf-form-btns">
                      <button type="button" class="bb-mini-btn" @click="wfRenameId = ''">
                        取消
                      </button>
                      <button
                        type="button"
                        class="bb-mini-btn primary"
                        @click="commitRenameWorkflow(wf)"
                      >
                        保存
                      </button>
                    </div>
                  </div>
                </div>

                <template v-else>
                  <div class="bb-wf-item-row">
                    <button type="button" class="bb-wf-item-main" @click="selectWorkflow(wf.id)">
                      <span class="bb-wf-item-name">{{ wf.name }}</span>
                      <span class="bb-wf-item-count">{{ enabledStepCount(wf) }} 步</span>
                    </button>
                    <div class="bb-wf-more-wrap" @click.stop>
                      <button
                        type="button"
                        class="bb-wf-more-btn"
                        aria-label="任务流更多操作"
                        @click="wfSidebarMenuId = wfSidebarMenuId === wf.id ? '' : wf.id"
                      >
                        <MoreHorizontal :size="13" />
                      </button>
                      <Transition name="bb-pop-tr">
                        <div v-if="wfSidebarMenuId === wf.id" class="bb-wf-popover w-112">
                          <button
                            type="button"
                            class="bb-wf-pop-item"
                            @click="startRenameWorkflow(wf)"
                          >
                            重命名
                          </button>
                          <button
                            type="button"
                            class="bb-wf-pop-item"
                            @click="duplicateWorkflowDemo(wf)"
                          >
                            复制
                          </button>
                          <template v-if="workflows.length > 1">
                            <div class="bb-daily-sep" />
                            <button
                              type="button"
                              class="bb-wf-pop-item danger"
                              @click="
                                wfSidebarMenuId = '';
                                wfDeleteConfirmId = wf.id;
                              "
                            >
                              删除
                            </button>
                          </template>
                        </div>
                      </Transition>
                    </div>
                  </div>

                  <div v-if="wfDeleteConfirmId === wf.id" class="bb-wf-del-confirm">
                    <span>确认删除？</span>
                    <div class="bb-wf-form-btns">
                      <button type="button" class="bb-wf-ghost-btn" @click="wfDeleteConfirmId = ''">
                        取消
                      </button>
                      <button
                        type="button"
                        class="bb-wf-ghost-btn danger"
                        @click="deleteWorkflowDemo(wf.id)"
                      >
                        确认删除
                      </button>
                    </div>
                  </div>
                </template>
              </div>
            </div>
          </aside>

          <!-- 右栏：当前任务流步骤与底部状态栏 -->
          <div v-if="activeWorkflow" class="bb-wf-detail">
            <div class="bb-sec-heading">
              <span>
                {{ activeWorkflow.name }} · 已启用 {{ enabledStepCount(activeWorkflow) }} /
                {{ activeWorkflow.steps.length }} 步
              </span>
              <div class="bb-sec-actions">
                <div class="bb-wf-add-wrap" @click.stop>
                  <button
                    type="button"
                    class="bb-mini-btn bb-wf-add-trigger"
                    @click="
                      wfStepMenuId = '';
                      wfAddStepMenuOpen = !wfAddStepMenuOpen;
                    "
                  >
                    <Plus :size="11" />
                    <span>添加步骤</span>
                  </button>
                  <Transition name="bb-pop-tr">
                    <div v-if="wfAddStepMenuOpen" class="bb-wf-popover bb-wf-add-pop">
                      <template v-for="(cat, ci) in WORKFLOW_CATEGORIES" :key="cat">
                        <div v-if="ci > 0" class="bb-daily-sep" />
                        <div class="bb-wf-pop-sec">{{ cat }}</div>
                        <button
                          v-for="meta in WORKFLOW_STEP_METAS.filter((m) => m.category === cat)"
                          :key="meta.kind"
                          type="button"
                          class="bb-wf-pop-item"
                          :class="{ danger: meta.danger }"
                          @click="addWorkflowStepDemo(meta.kind)"
                        >
                          {{ meta.label }}
                        </button>
                      </template>
                    </div>
                  </Transition>
                </div>
                <button
                  type="button"
                  class="bb-mini-btn primary"
                  @click="runWorkflowDemo(activeWorkflow)"
                >
                  执行任务流
                </button>
              </div>
            </div>

            <div class="bb-wf-steps">
              <div v-if="activeWorkflow.steps.length === 0" class="bb-wf-empty">
                <strong>当前任务流暂无步骤</strong>
                <span>点击右上角「添加步骤」组合启动、编队、刷本、合果、抽卡与收尾动作</span>
              </div>

              <div
                v-for="(step, idx) in activeWorkflow.steps"
                :key="step.id"
                class="bb-wf-step-wrap"
                :class="{
                  'is-dragging': wfDragStepId === step.id,
                  'drop-before':
                    wfDragStepId &&
                    wfDragStepId !== step.id &&
                    wfDragOverIdx === idx &&
                    wfDragFromIdx > idx,
                  'drop-after':
                    wfDragStepId &&
                    wfDragStepId !== step.id &&
                    wfDragOverIdx === idx &&
                    wfDragFromIdx < idx,
                }"
                draggable="true"
                @dragstart="onStepDragStart(step, idx, $event)"
                @dragover="onStepDragOver(idx, $event)"
                @drop.prevent="onStepDrop(idx)"
                @dragend="onStepDragEnd"
              >
                <div class="bb-wf-step-row">
                  <div
                    class="bb-wf-step-left"
                    @click="expandedStepId = expandedStepId === step.id ? '' : step.id"
                  >
                    <span class="bb-wf-grip" title="拖拽排序" aria-hidden="true">
                      <i /><i /><i /><i /><i /><i />
                    </span>
                    <span class="bb-wf-idx">{{ String(idx + 1).padStart(2, '0') }}</span>
                    <span
                      v-if="wfLastRunWorkflowId === activeWorkflow.id && wfStepStatuses[step.id]"
                      class="bb-wf-rt-dot"
                      :class="wfStepStatuses[step.id]"
                    />
                    <div class="bb-wf-step-info">
                      <div class="bb-wf-step-title-row">
                        <span
                          class="bb-wf-step-title"
                          :class="{
                            disabled: !step.enabled,
                            danger: step.enabled && lookupStepMeta(step.kind).danger,
                          }"
                        >
                          {{ lookupStepMeta(step.kind).label }}
                        </span>
                        <span
                          v-if="
                            wfLastRunWorkflowId === activeWorkflow.id && wfStepStatuses[step.id]
                          "
                          class="bb-wf-rt-label"
                          :class="wfStepStatuses[step.id]"
                        >
                          {{ wfStepStatuses[step.id] === 'success' ? '已完成' : '已停用' }}
                        </span>
                      </div>
                      <span class="bb-wf-step-summary">{{ formatWorkflowStepSummary(step) }}</span>
                    </div>
                  </div>

                  <div class="bb-wf-step-right" @click.stop>
                    <label class="bb-led-label">
                      <input v-model="step.enabled" type="checkbox" class="sr-only" />
                      <span class="bb-switch sm" :class="{ on: step.enabled }" />
                    </label>
                    <div class="bb-wf-more-wrap">
                      <button
                        type="button"
                        class="bb-wf-more-btn"
                        aria-label="步骤更多操作"
                        @click="
                          wfAddStepMenuOpen = false;
                          wfStepMenuId = wfStepMenuId === step.id ? '' : step.id;
                        "
                      >
                        <MoreHorizontal :size="13" />
                      </button>
                      <Transition name="bb-pop-tr">
                        <div v-if="wfStepMenuId === step.id" class="bb-wf-popover w-132">
                          <button
                            type="button"
                            class="bb-wf-pop-item with-ico"
                            @click="runSingleStepDemo(activeWorkflow, step)"
                          >
                            <Play :size="11" />
                            <span>单独运行此步</span>
                          </button>
                          <button
                            type="button"
                            class="bb-wf-pop-item with-ico"
                            @click="
                              expandedStepId = expandedStepId === step.id ? '' : step.id;
                              wfStepMenuId = '';
                            "
                          >
                            <Sliders :size="11" />
                            <span>{{
                              expandedStepId === step.id ? '收起参数配置' : '展开参数配置'
                            }}</span>
                          </button>
                          <div class="bb-daily-sep" />
                          <button
                            type="button"
                            class="bb-wf-pop-item with-ico danger"
                            @click="removeWorkflowStepDemo(step.id)"
                          >
                            <X :size="11" />
                            <span>删除步骤</span>
                          </button>
                        </div>
                      </Transition>
                    </div>
                  </div>
                </div>

                <!-- 展开的内联参数配置托盘（1:1 对齐 workflowStepEditor） -->
                <div v-if="expandedStepId === step.id" class="bb-wf-editor">
                  <template v-if="step.kind === 'battle' || step.kind === 'auto_form'">
                    <div class="bb-wf-ed-row">
                      <span class="bb-wf-ed-label">刷本方案</span>
                      <div class="bb-wf-ed-chips">
                        <button
                          type="button"
                          class="bb-solid-chip"
                          :class="{ active: !step.params.presetId }"
                          @click="
                            step.params.presetId = '';
                            step.params.presetName = '';
                          "
                        >
                          跟随当前方案
                        </button>
                        <button
                          v-for="p in PRESET_TEAMS"
                          :key="p.id"
                          type="button"
                          class="bb-solid-chip"
                          :class="{ active: step.params.presetId === p.id }"
                          @click="
                            step.params.presetId = p.id;
                            step.params.presetName = p.name;
                          "
                        >
                          {{ p.name }}
                        </button>
                      </div>
                    </div>
                  </template>

                  <template v-if="step.kind === 'battle'">
                    <div class="bb-wf-ed-row">
                      <span class="bb-wf-ed-label">目标场次</span>
                      <div class="bb-wf-ed-chips">
                        <button
                          v-for="opt in TARGET_RUN_PRESETS"
                          :key="opt.val"
                          type="button"
                          class="bb-solid-chip"
                          :class="{ active: (step.params.targetRuns ?? 0) === opt.val }"
                          @click="step.params.targetRuns = opt.val"
                        >
                          {{ opt.label }}
                        </button>
                      </div>
                    </div>
                  </template>

                  <template v-if="step.kind === 'navigate_quest'">
                    <div class="bb-wf-ed-row">
                      <span class="bb-wf-ed-label">副本分类</span>
                      <div class="bb-wf-ed-chips">
                        <button
                          v-for="m in QUEST_MODES"
                          :key="m.id"
                          type="button"
                          class="bb-solid-chip"
                          :class="{ active: (step.params.questMode || 'daily') === m.id }"
                          @click="setStepQuestMode(step, m.id)"
                        >
                          {{ m.label }}
                        </button>
                      </div>
                    </div>

                    <template v-if="(step.params.questMode || 'daily') === 'daily'">
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">任务类型</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            v-for="k in DAILY_QUEST_KINDS"
                            :key="k.id"
                            type="button"
                            class="bb-solid-chip"
                            :class="{ active: step.params.dailyKind === k.id }"
                            @click="step.params.dailyKind = k.id"
                          >
                            {{ k.label }}
                          </button>
                        </div>
                      </div>
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">难度等级</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            v-for="d in DAILY_QUEST_DIFFICULTIES"
                            :key="d.id"
                            type="button"
                            class="bb-solid-chip"
                            :class="{ active: step.params.dailyDifficulty === d.id }"
                            @click="step.params.dailyDifficulty = d.id"
                          >
                            {{ d.label }}
                          </button>
                        </div>
                      </div>
                    </template>

                    <template v-else-if="step.params.questMode === 'grand_duel'">
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">目标职阶</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            v-for="c in GRAND_DUEL_CLASSES"
                            :key="c.id"
                            type="button"
                            class="bb-solid-chip"
                            :class="{ active: step.params.grandDuelClass === c.id }"
                            @click="step.params.grandDuelClass = c.id"
                          >
                            {{ c.label }}
                          </button>
                        </div>
                      </div>
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">钻研难度</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            v-for="lv in GRAND_DUEL_LEVEL_OPTIONS"
                            :key="lv.id"
                            type="button"
                            class="bb-solid-chip"
                            :class="{ active: step.params.grandDuelLevel === lv.id }"
                            @click="step.params.grandDuelLevel = lv.id"
                          >
                            {{ lv.label }}
                          </button>
                        </div>
                      </div>
                    </template>

                    <template v-else-if="step.params.questMode === 'free_quest'">
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">目标章节</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            v-for="w in FREE_QUEST_WARS_DEMO"
                            :key="w.id"
                            type="button"
                            class="bb-solid-chip"
                            :class="{
                              active: !w.unsupportedReason && getSelectedWar(step).id === w.id,
                              disabled: Boolean(w.unsupportedReason),
                            }"
                            :disabled="Boolean(w.unsupportedReason)"
                            :title="w.unsupportedReason || w.label"
                            @click="selectFreeQuestWar(step, w.id)"
                          >
                            {{ w.label }}
                          </button>
                        </div>
                      </div>
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">目标地点</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            v-for="sp in getSelectedWar(step).spots"
                            :key="sp.id"
                            type="button"
                            class="bb-solid-chip"
                            :class="{ active: step.params.spotId === sp.id }"
                            @click="step.params.spotId = sp.id"
                          >
                            {{ sp.name }}
                          </button>
                        </div>
                      </div>
                    </template>

                    <template v-else-if="step.params.questMode === 'custom_image'">
                      <div class="bb-wf-ed-row">
                        <span class="bb-wf-ed-label">模板文件</span>
                        <div class="bb-wf-ed-chips">
                          <button
                            type="button"
                            class="bb-solid-chip"
                            @click="pickDemoCustomImage(step)"
                          >
                            选择 PNG...
                          </button>
                          <button
                            v-if="step.params.customQuestImagePath"
                            type="button"
                            class="bb-solid-chip"
                            @click="step.params.customQuestImagePath = ''"
                          >
                            清除
                          </button>
                          <span
                            class="bb-wf-ed-path"
                            :class="{ muted: !step.params.customQuestImagePath }"
                          >
                            {{
                              step.params.customQuestImagePath ||
                              '未配置（请选择 1920×1080 截取的入口小图 PNG）'
                            }}
                          </span>
                        </div>
                      </div>
                    </template>
                  </template>

                  <template v-if="step.kind === 'power_action'">
                    <div class="bb-wf-ed-row">
                      <span class="bb-wf-ed-label">执行动作</span>
                      <div class="bb-wf-ed-chips">
                        <button
                          type="button"
                          class="bb-solid-chip"
                          :class="{ active: (step.params.powerAction || 'sleep') === 'sleep' }"
                          @click="step.params.powerAction = 'sleep'"
                        >
                          系统休眠
                        </button>
                        <button
                          type="button"
                          class="bb-solid-chip"
                          :class="{ active: step.params.powerAction === 'shutdown' }"
                          @click="step.params.powerAction = 'shutdown'"
                        >
                          系统关机
                        </button>
                      </div>
                    </div>
                  </template>

                  <div class="bb-wf-ed-row">
                    <span class="bb-wf-ed-label">失败策略</span>
                    <div class="bb-wf-ed-chips">
                      <button
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: step.onError !== 'continue' }"
                        @click="step.onError = 'stop'"
                      >
                        中止后续步骤
                      </button>
                      <button
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: step.onError === 'continue' }"
                        @click="step.onError = 'continue'"
                      >
                        记录并继续
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="bb-wf-footer">
              <span
                class="bb-wf-foot-text"
                :class="{ active: wfLastRunWorkflowId === activeWorkflow.id && wfLastRunSummary }"
              >
                {{
                  wfLastRunWorkflowId === activeWorkflow.id && wfLastRunSummary
                    ? `上次运行：${wfLastRunSummary}`
                    : '拖动步骤调整顺序 · 点击步骤展开参数配置'
                }}
              </span>
              <span class="bb-foot-ver">{{ props.latestVersion }}</span>
            </div>
          </div>
        </div>

        <!-- ==================== Tab 3: 设备连接（1:1 对齐 device_page.go） ==================== -->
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
                  <button
                    v-if="canLaunchGame"
                    type="button"
                    class="bb-mini-btn strong"
                    @click="launchGameDemo"
                  >
                    启动游戏
                  </button>
                  <button type="button" class="bb-mini-btn" @click="probeDevice(false)">
                    检测连接
                  </button>
                  <button
                    v-if="deviceConnected && connectedDeviceMode === deviceMode"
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
                  <span class="bb-readonly-pill">127.0.0.1:5037 原生帧缓冲 (framebuffer:)</span>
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
                {{ deviceConnected ? `当前活跃：${activeConnectedMode.name}` : '不切换通道' }}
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
                <Transition name="bb-pop-tl">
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
                </Transition>
              </div>
            </div>

            <div class="bb-logs-right">
              <label class="bb-led-label">
                <span>自动滚动</span>
                <input v-model="autoScroll" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: autoScroll }" />
              </label>
              <button type="button" class="bb-mini-btn">诊断包</button>
              <button type="button" class="bb-mini-btn">导出</button>
              <button type="button" class="bb-mini-btn" @click="logsData = []">清空</button>
            </div>
          </div>

          <div class="bb-logs-stage">
            <div class="bb-logs-list">
              <div v-if="visibleLogs.length === 0" class="bb-logs-empty">暂无匹配的运行日志</div>
              <div v-for="(l, idx) in visibleLogs" :key="idx" class="bb-log-entry">
                <span class="bb-log-time">{{ l.time }}</span>
                <span class="bb-pill-badge" :class="`tone-${l.tone}`">{{ l.tag }}</span>
                <span class="bb-log-text">{{ l.text }}</span>
                <span v-if="l.count && l.count > 1" class="bb-pill-badge">× {{ l.count }}</span>
              </div>
            </div>

            <!-- 收起态：右下角悬浮文件夹页签（1:1 对齐 stats_ui.go） -->
            <Transition name="bb-ear-tr">
              <button
                v-if="!statsExpanded"
                type="button"
                class="bb-stats-ear is-collapsed"
                @click="statsExpanded = true"
              >
                效率面板 ▴
              </button>
            </Transition>

            <!-- 展开态：底部整宽悬浮效率面板抽屉（1:1 对齐 stats_ui.go） -->
            <Transition name="bb-drawer-tr">
              <div v-if="statsExpanded" class="bb-stats-drawer" @click.stop>
                <div class="bb-stats-ear-row">
                  <button type="button" class="bb-stats-ear is-open" @click="statsExpanded = false">
                    效率面板 ▾
                  </button>
                </div>

                <div class="bb-stats-body">
                  <div class="bb-stats-subbar">
                    <div class="bb-stats-sub-l">
                      <button
                        type="button"
                        class="bb-solid-chip sm"
                        :class="{ active: statsViewTab === 'current' }"
                        @click="statsViewTab = 'current'"
                      >
                        本次任务
                      </button>
                      <button
                        type="button"
                        class="bb-solid-chip sm"
                        :class="{ active: statsViewTab === 'history' }"
                        @click="statsViewTab = 'history'"
                      >
                        历史摘要 ({{ statsHistory.length }})
                      </button>
                      <span class="bb-stats-plan">方案：{{ schemeName }}</span>
                    </div>
                    <div class="bb-stats-sub-r">
                      <span class="bb-pill-badge tone-live">{{ statsRunsPerHour }} 场/时</span>
                      <button
                        type="button"
                        class="bb-stats-compact-btn"
                        @click="clearSessionStatsDemo"
                      >
                        清零本次
                      </button>
                    </div>
                  </div>

                  <!-- 本次任务：4 列纯平 KPI 指标条 -->
                  <div v-if="statsViewTab === 'current'" class="bb-kpi-grid">
                    <div class="bb-kpi-cell">
                      <div class="bb-kpi-head">
                        <span>完成场次</span>
                        <span class="bb-kpi-tag live">{{ statsPct }}%</span>
                      </div>
                      <div class="bb-kpi-num-row">
                        <strong class="bb-kpi-big">{{ sessionStats.doneRuns }}</strong>
                        <span class="bb-kpi-unit">/ {{ sessionStats.targetRuns }} 场</span>
                      </div>
                      <div class="bb-kpi-bar">
                        <span class="bb-kpi-bar-fill" :style="{ width: `${statsPct}%` }" />
                      </div>
                      <span class="bb-kpi-foot">{{ statsEtaText }}</span>
                    </div>

                    <div class="bb-kpi-cell">
                      <div class="bb-kpi-head">
                        <span>单场均时 / 总耗时</span>
                        <span class="bb-kpi-tag muted">{{ turns.length }}T</span>
                      </div>
                      <strong class="bb-kpi-big">{{
                        formatDurationShort(sessionStats.avgSec)
                      }}</strong>
                      <span class="bb-kpi-foot">
                        总耗时 {{ formatDurationShort(sessionStats.totalSec) }} · 最快
                        {{ formatDurationShort(sessionStats.bestSec) }}
                      </span>
                    </div>

                    <div class="bb-kpi-cell">
                      <div class="bb-kpi-head">
                        <span>苹果消耗</span>
                        <span class="bb-kpi-tag secondary">折合 {{ statsEstimatedAP }} AP</span>
                      </div>
                      <strong class="bb-kpi-mid">
                        金 {{ sessionStats.goldApples }} · 银 {{ sessionStats.silverApples }} · 蓝
                        {{ sessionStats.blueApples }} · 铜 {{ sessionStats.bronzeApples }}
                      </strong>
                      <span class="bb-kpi-foot"
                        >助战刷新 {{ sessionStats.assistRefreshes }} 次</span
                      >
                    </div>

                    <div class="bb-kpi-cell no-border">
                      <div class="bb-kpi-head">
                        <span>异常恢复</span>
                        <span class="bb-kpi-tag" :class="statsTotalRecovers > 0 ? 'gold' : 'live'">
                          {{ statsTotalRecovers > 0 ? '已恢复' : '稳定' }}
                        </span>
                      </div>
                      <div class="bb-kpi-num-row">
                        <strong class="bb-kpi-big">{{ statsTotalRecovers }}</strong>
                        <span class="bb-kpi-unit">次</span>
                      </div>
                      <span class="bb-kpi-foot">
                        重连 {{ sessionStats.reconnects }} · 卡死 {{ sessionStats.stuckRecovers }} ·
                        弹窗 {{ sessionStats.modalRetries }}
                      </span>
                    </div>
                  </div>

                  <!-- 历史摘要：6 列紧凑表格 -->
                  <div v-else class="bb-history-table">
                    <div class="bb-hist-row is-head">
                      <span class="c-time">结束时间</span>
                      <span class="c-plan">刷本方案</span>
                      <span class="c-runs">完成场次</span>
                      <span class="c-avg">单场均时</span>
                      <span class="c-ap">苹果 金/银/蓝/铜</span>
                      <span class="c-rec">异常恢复</span>
                    </div>
                    <div v-for="(h, hi) in statsHistory" :key="hi" class="bb-hist-row">
                      <span class="c-time">{{ h.finishedAt }}</span>
                      <span class="c-plan">{{ h.planName }}</span>
                      <span class="c-runs">{{ h.doneRuns }} / {{ h.targetRuns }}</span>
                      <span class="c-avg">{{ h.avgText }}</span>
                      <span class="c-ap">{{ h.apples }}</span>
                      <span class="c-rec" :class="h.recovers > 0 ? 'gold' : 'live'">
                        {{ h.recovers }} 次
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </Transition>
          </div>
        </div>

        <!-- ==================== Tab 4: 设置（1:1 对齐 v0.5.2 settings_page.go） ==================== -->
        <div v-else class="bb-settings-page">
          <!-- 左栏：外观与窗口 + 刷本行为 -->
          <div class="bb-set-left">
            <div class="bb-sec-heading"><span>外观与窗口</span></div>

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

            <div class="bb-sec-heading bb-sec-sub"><span>刷本行为</span></div>

            <div class="bb-field-row">
              <span class="bb-field-label">点击技能后点屏加速动画</span>
              <label class="bb-led-label">
                <input v-model="speedupSkill" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: speedupSkill }" />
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
              <span class="bb-field-label with-ico">
                <img :src="spellWatermark" alt="" aria-hidden="true" class="bb-set-spell-ico" />
                <span>战败时使用令咒复活</span>
              </span>
              <label class="bb-led-label">
                <input v-model="spellRevive" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: spellRevive }" />
              </label>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label with-ico">
                <span>结束后剩余体力合青铜果实</span>
                <Info :size="13" class="bb-info-ico" />
              </span>
              <label class="bb-led-label">
                <input v-model="autoCraftBlueApple" type="checkbox" class="sr-only" />
                <span class="bb-switch sm" :class="{ on: autoCraftBlueApple }" />
              </label>
            </div>

            <div class="bb-field-row">
              <span class="bb-field-label with-ico">
                <span>结束后自动动作</span>
                <Info :size="13" class="bb-info-ico" />
              </span>
              <div class="bb-seg-ctrl">
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: postAction === 'none' }"
                  @click="postAction = 'none'"
                >
                  无
                </button>
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: postAction === 'close_game' }"
                  @click="postAction = 'close_game'"
                >
                  关游戏
                </button>
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: postAction === 'close_emulator' }"
                  @click="postAction = 'close_emulator'"
                >
                  关模拟器
                </button>
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: postAction === 'sleep' }"
                  @click="postAction = 'sleep'"
                >
                  休眠
                </button>
                <button
                  type="button"
                  class="bb-seg-btn"
                  :class="{ active: postAction === 'shutdown' }"
                  @click="postAction = 'shutdown'"
                >
                  关机
                </button>
              </div>
            </div>

            <button
              type="button"
              class="bb-field-row bb-field-clickable"
              @click="showNotifyModal = true"
            >
              <span class="bb-field-label">远程通知</span>
              <span class="bb-notify-summary">
                <span class="bb-notify-dot" :class="{ on: notifyEnabled }" />
                <span>{{ notifySummary }}</span>
                <span class="bb-notify-arrow">›</span>
              </span>
            </button>
          </div>

          <!-- 右栏：运行与防封 + 数据源 + 关于 BB -->
          <div class="bb-set-right">
            <div class="bb-set-sec">
              <div class="bb-sec-heading"><span>运行与防封</span></div>
              <div class="bb-field-row">
                <span class="bb-field-label">随机点击偏移与延时（防封）</span>
                <label class="bb-led-label">
                  <input v-model="antiBanRandom" type="checkbox" class="sr-only" />
                  <span class="bb-switch sm" :class="{ on: antiBanRandom }" />
                </label>
              </div>
              <div class="bb-field-row">
                <span class="bb-field-label">刷本期间阻止系统休眠</span>
                <label class="bb-led-label">
                  <input v-model="preventSleep" type="checkbox" class="sr-only" />
                  <span class="bb-switch sm" :class="{ on: preventSleep }" />
                </label>
              </div>
              <div class="bb-field-row">
                <span class="bb-field-label">最大运行时长上限</span>
                <div class="bb-stepper">
                  <button type="button" class="bb-step-btn" @click="stepMaxRunMinutes(-30)">
                    <Minus :size="11" />
                  </button>
                  <span class="bb-step-val">
                    <span v-if="maxRunMinutes === 0">不限</span>
                    <RollingNumber v-else :value="maxRunMinutes" suffix=" 分" />
                  </span>
                  <button type="button" class="bb-step-btn" @click="stepMaxRunMinutes(30)">
                    <Plus :size="11" />
                  </button>
                </div>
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
                  <span class="bb-step-val">
                    <RollingNumber :value="watchdogTimeout" suffix=" s" />
                  </span>
                  <button type="button" class="bb-step-btn" @click="stepWatchdog(15)">
                    <Plus :size="11" />
                  </button>
                </div>
              </div>
            </div>

            <div class="bb-set-sec bb-sec-border">
              <div class="bb-sec-heading">
                <span>数据源</span>
                <button type="button" class="bb-mini-btn">清缓存</button>
              </div>
              <div class="bb-field-row">
                <span class="bb-field-label">Chaldea 编队源</span>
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
              </div>
              <button
                type="button"
                class="bb-field-row bb-field-clickable"
                @click="openCaptureModal"
              >
                <span class="bb-field-label with-ico">
                  <span>账号抓包导入</span>
                  <span
                    class="bb-info-tip-wrap"
                    title="通过模拟器一键安装系统证书或离线导入抓包文件，解析已拥有从者、概念礼装与果实库存；仅只读解析，绝不篡改游戏通信或保存登录凭据。"
                  >
                    <Info :size="13" class="bb-info-ico" />
                  </span>
                </span>
                <span class="bb-notify-summary">
                  <span v-if="accountCaptureSummary.active" class="bb-notify-dot on" />
                  <span :class="{ 'is-muted': !accountCaptureSummary.active }">
                    {{ accountCaptureSummary.text }}
                  </span>
                  <span class="bb-notify-arrow">›</span>
                </span>
              </button>
            </div>

            <div class="bb-about-sec">
              <div class="bb-sec-heading">
                <span>关于 BB</span>
                <a
                  :href="GITHUB_RELEASES_URL"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="bb-ext-link"
                >
                  <span>官网</span>
                  <ArrowUpRight :size="12" />
                </a>
              </div>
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
                    <span class="bb-field-label">自动检查更新</span>
                    <label class="bb-led-label">
                      <input v-model="autoCheckUpdates" type="checkbox" class="sr-only" />
                      <span class="bb-switch sm" :class="{ on: autoCheckUpdates }" />
                    </label>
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

          <!-- 远程通知配置浮层（1:1 对齐实机 internal/app/notify.go） -->
          <Transition name="bb-modal-tr">
            <div
              v-if="showNotifyModal"
              class="bb-modal-backdrop"
              @click.self="showNotifyModal = false"
            >
              <div class="bb-modal-card bb-notify-modal">
                <div class="bb-notify-head">
                  <div class="bb-notify-title-col">
                    <strong class="bb-notify-title">远程通知</strong>
                    <span class="bb-notify-subtitle">
                      离开电脑挂机时，通过 Webhook 推送刷本结果与异常提醒
                    </span>
                  </div>
                  <label class="bb-led-label">
                    <input v-model="notifyEnabled" type="checkbox" class="sr-only" />
                    <span class="bb-switch" :class="{ on: notifyEnabled }" />
                  </label>
                </div>

                <div class="bb-notify-form">
                  <div class="bb-notify-section">
                    <span class="bb-notify-label">推送渠道</span>
                    <div class="bb-notify-chips">
                      <button
                        v-for="ch in NOTIFY_CHANNELS"
                        :key="ch.id"
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: notifyChannel === ch.id }"
                        @click="selectNotifyChannel(ch.id)"
                      >
                        {{ ch.label }}
                      </button>
                    </div>
                  </div>

                  <div class="bb-notify-section">
                    <div class="bb-notify-label-row">
                      <span class="bb-notify-label">{{
                        currentNotifyChannelMeta.targetLabel
                      }}</span>
                      <button
                        type="button"
                        class="bb-mini-btn"
                        @click="notifyShowSecret = !notifyShowSecret"
                      >
                        {{ notifyShowSecret ? '隐藏' : '显示' }}
                      </button>
                    </div>
                    <input
                      v-model="notifyTarget"
                      type="text"
                      autocomplete="off"
                      spellcheck="false"
                      data-1p-ignore="true"
                      data-lpignore="true"
                      :placeholder="currentNotifyChannelMeta.placeholder"
                      class="bb-notify-input"
                      :class="{ 'is-masked': !notifyShowSecret }"
                    />
                    <span class="bb-notify-hint">
                      仅保存在本机配置中，不会写入运行日志或随方案、诊断包导出。
                    </span>
                  </div>

                  <div v-if="currentNotifyChannelMeta.needsTemplate" class="bb-notify-section">
                    <div class="bb-notify-label-row">
                      <span class="bb-notify-label">JSON 请求模板</span>
                      <span class="bb-notify-hint"
                        >占位符：&#123;&#123;title&#125;&#125; / &#123;&#123;body&#125;&#125;</span
                      >
                    </div>
                    <input v-model="notifyTemplate" type="text" class="bb-notify-input" />
                  </div>

                  <div class="bb-notify-section">
                    <span class="bb-notify-label">触发事件</span>
                    <div class="bb-notify-chips">
                      <button
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: notifyEvents.done }"
                        @click="notifyEvents.done = !notifyEvents.done"
                      >
                        刷本完成
                      </button>
                      <button
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: notifyEvents.error }"
                        @click="notifyEvents.error = !notifyEvents.error"
                      >
                        异常停机
                      </button>
                      <button
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: notifyEvents.teamVerify }"
                        @click="notifyEvents.teamVerify = !notifyEvents.teamVerify"
                      >
                        编队校验失败
                      </button>
                      <button
                        type="button"
                        class="bb-solid-chip"
                        :class="{ active: notifyEvents.maxBond }"
                        @click="notifyEvents.maxBond = !notifyEvents.maxBond"
                      >
                        满羁绊停止
                      </button>
                    </div>
                  </div>

                  <div v-if="notifyTestSent" class="bb-notify-banner">
                    <strong>已发送</strong>
                    <span>测试通知已发送</span>
                  </div>
                </div>

                <div class="bb-notify-foot">
                  <button type="button" class="bb-mini-btn" @click="sendTestNotifyDemo">
                    发送测试通知
                  </button>
                  <button type="button" class="bb-notify-done-btn" @click="showNotifyModal = false">
                    完成
                  </button>
                </div>
              </div>
            </div>
          </Transition>

          <!-- 账号抓包导入居中弹窗（1:1 对齐 v0.8.0 internal/app/capture.go） -->
          <Transition name="bb-modal-tr">
            <div
              v-if="showCaptureModal"
              class="bb-modal-backdrop"
              @click.self="showCaptureModal = false"
            >
              <div class="bb-modal-card bb-capture-modal">
                <div class="bb-notify-head">
                  <div class="bb-notify-title-col">
                    <strong class="bb-notify-title">账号抓包导入</strong>
                    <span class="bb-notify-subtitle">
                      导入从者、礼装与果实数据，不保存账号密码
                    </span>
                  </div>
                  <span v-if="capturePhase === 'listening'" class="bb-pill-badge tone-live">
                    监听中
                  </span>
                  <span v-else-if="accountBox.imported" class="bb-pill-badge tone-brand">
                    已导入
                  </span>
                </div>

                <div class="bb-notify-form">
                  <!-- 已导入数据摘要卡片 -->
                  <div v-if="accountBox.imported" class="bb-cap-summary-card">
                    <div class="bb-cap-summary-top">
                      <strong>
                        Lv.{{ accountBox.masterLv }} · {{ accountBox.servantsCount }} 从者 ·
                        {{ accountBox.cesCount }} 礼装（满破 {{ accountBox.mlbCeCount }}）
                      </strong>
                      <div class="bb-cap-summary-btns">
                        <button
                          v-if="captureCanExport"
                          type="button"
                          class="bb-mini-btn"
                          @click="exportCaptureJsonDemo"
                        >
                          导出 JSON
                        </button>
                        <button type="button" class="bb-mini-btn" @click="clearAccountBoxDemo">
                          清空
                        </button>
                      </div>
                    </div>
                    <div class="bb-cap-apples">
                      金 {{ accountBox.apples.golden }} · 银 {{ accountBox.apples.silver }} · 蓝
                      {{ accountBox.apples.blue }} · 铜 {{ accountBox.apples.bronze }} · 树苗
                      {{ accountBox.apples.sapling }}
                    </div>
                  </div>

                  <!-- ADB 目标设备行 -->
                  <div class="bb-cap-row">
                    <div class="bb-cap-adb-info">
                      <span class="bb-cap-adb-label">模拟器 ADB</span>
                      <span class="bb-cap-adb-val">{{ adbSerial.trim() || '未检测' }}</span>
                    </div>
                    <button type="button" class="bb-mini-btn" @click="detectCaptureDeviceDemo">
                      检测设备
                    </button>
                  </div>

                  <!-- 步骤 1：安装抓包证书 -->
                  <div class="bb-cap-row">
                    <div class="bb-cap-step-col">
                      <strong>① 安装抓包证书</strong>
                      <span>模拟器需开启 Root 权限</span>
                    </div>
                    <div class="bb-cap-step-ctrl">
                      <span
                        class="bb-pill-badge"
                        :class="captureCertState === 'installed' ? 'tone-live' : 'tone-gold'"
                      >
                        {{ captureCertState === 'installed' ? '已安装' : '未安装' }}
                      </span>
                      <button type="button" class="bb-mini-btn" @click="installCaptureCertDemo">
                        安装证书
                      </button>
                    </div>
                  </div>

                  <!-- 步骤 2：模拟器抓包 -->
                  <div class="bb-cap-row">
                    <div class="bb-cap-step-col">
                      <strong>② 模拟器抓包</strong>
                      <span>点击后重进 FGO 至主界面即可</span>
                    </div>
                    <button
                      v-if="capturePhase === 'listening'"
                      type="button"
                      class="bb-mini-btn danger"
                      @click="stopAccountCaptureDemo"
                    >
                      停止抓包
                    </button>
                    <button
                      v-else
                      type="button"
                      class="bb-mini-btn primary"
                      @click="startAccountCaptureDemo"
                    >
                      开始抓包
                    </button>
                  </div>

                  <!-- 实时状态反馈条 -->
                  <div
                    v-if="captureMessage"
                    class="bb-cap-banner"
                    :class="`tone-${captureBannerMeta.tone}`"
                  >
                    <span class="bb-pill-badge" :class="`tone-${captureBannerMeta.tone}`">
                      {{ captureBannerMeta.badge }}
                    </span>
                    <span>{{ captureMessage }}</span>
                  </div>
                </div>

                <div class="bb-notify-foot">
                  <button type="button" class="bb-mini-btn" @click="importCaptureFileDemo">
                    从文件导入
                  </button>
                  <button
                    type="button"
                    class="bb-notify-done-btn"
                    @click="showCaptureModal = false"
                  >
                    完成
                  </button>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </div>
</template>
