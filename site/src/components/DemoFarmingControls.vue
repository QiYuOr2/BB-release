<script setup lang="ts">
import { computed, ref } from 'vue';

interface LogEntry {
  time: string;
  cat: '战斗' | '助战' | '校验' | '自由本';
  msg: string;
  count?: number;
}

const baseUrl = import.meta.env.BASE_URL || '/';
const asset = (p: string) => `${baseUrl}${p.replace(/^\/+/, '')}`;

const runMode = ref<'loop' | 'freequest'>('loop');
const targetRuns = ref(30);
const apples = ref<Record<string, boolean>>({
  gold: true,
  silver: false,
  blue: true,
  copper: false,
});

const appleDefs = [
  { key: 'gold', label: '金', icon: 'assets/apple/gold.png' },
  { key: 'silver', label: '银', icon: 'assets/apple/silver.png' },
  { key: 'blue', label: '蓝', icon: 'assets/apple/blue.png' },
  { key: 'copper', label: '铜', icon: 'assets/apple/copper.png' },
];

const logFilter = ref<'全部' | '战斗' | '助战' | '校验' | '自由本'>('全部');

const logs: LogEntry[] = [
  {
    time: '22:14:02',
    cat: '校验',
    msg: '队伍确认 350ms 稳态完成，6/6 槽位匹配通过（276px 基准宽）',
  },
  {
    time: '22:14:08',
    cat: '助战',
    msg: '职阶切页 → 杀阶，命中「光之高扬斯卡娅」满破午茶',
    count: 3,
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
    msg: '若单槽复检仍异常：自动保存截图至 BB/debug/ 并弹窗允许强制开始',
  },
];

const filteredLogs = computed(() =>
  logFilter.value === '全部' ? logs : logs.filter((l) => l.cat === logFilter.value),
);

function adjustRuns(delta: number) {
  targetRuns.value = Math.max(1, Math.min(999, targetRuns.value + delta));
}
</script>

<template>
  <div class="replica-shell">
    <div class="farming-split">
      <!-- 左侧：复刻 BB 右上角刷本参数与吃苹果面板 -->
      <div class="farming-left">
        <div class="panel-mini-row">
          <span class="panel-mini-label">刷本类型</span>
          <div class="seg-group">
            <button
              type="button"
              class="seg-btn"
              :class="{ active: runMode === 'loop' }"
              @click="runMode = 'loop'"
            >
              连续战斗
            </button>
            <button
              type="button"
              class="seg-btn"
              :class="{ active: runMode === 'freequest' }"
              @click="runMode = 'freequest'"
            >
              清自由本
            </button>
          </div>
        </div>

        <div class="panel-mini-row" :class="{ disabled: runMode === 'freequest' }">
          <span class="panel-mini-label">
            目标次数
            <small v-if="runMode === 'freequest'" class="muted-note">（清自由本自动置灰）</small>
          </span>
          <div class="stepper">
            <button type="button" :disabled="runMode === 'freequest'" @click="adjustRuns(-5)">
              −
            </button>
            <span class="mono">{{ targetRuns }}</span>
            <button type="button" :disabled="runMode === 'freequest'" @click="adjustRuns(5)">
              +
            </button>
          </div>
        </div>

        <div class="apple-block">
          <div class="panel-mini-label" style="margin-bottom: 8px">
            体力补充（按金→银→蓝→铜顺序）
          </div>
          <div class="apple-grid">
            <button
              v-for="ap in appleDefs"
              :key="ap.key"
              type="button"
              class="apple-btn"
              :class="{ active: apples[ap.key] }"
              @click="apples[ap.key] = !apples[ap.key]"
            >
              <img :src="asset(ap.icon)" :alt="ap.label" />
              <span>{{ ap.label }}</span>
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：复刻 BB 运行日志分类筛选与相邻重复折叠 -->
      <div class="farming-right">
        <div class="log-filter-bar">
          <span class="replica-heading">运行日志</span>
          <div class="log-pills">
            <button
              v-for="cat in ['全部', '战斗', '助战', '校验', '自由本'] as const"
              :key="cat"
              type="button"
              class="log-pill"
              :class="{ active: logFilter === cat }"
              @click="logFilter = cat"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <div class="log-rows">
          <div v-for="(l, idx) in filteredLogs" :key="idx" class="log-row">
            <span class="log-time mono">{{ l.time }}</span>
            <span class="mini-badge tone-a">{{ l.cat }}</span>
            <span class="log-msg">{{ l.msg }}</span>
            <span v-if="l.count" class="mini-badge tone-gold mono">× {{ l.count }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
