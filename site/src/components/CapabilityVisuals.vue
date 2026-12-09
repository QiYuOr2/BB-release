<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ArrowRight, Check } from 'kubai-icons-vue/line';

const props = defineProps<{
  kind: 'chaldea' | 'branch' | 'verify' | 'migrate';
}>();

const asset = (p: string) => `${import.meta.env.BASE_URL}assets/${p}`;

// 02: 分支变色技能（默认自动轮播，点击可手动锁定）
const BRANCHES = [
  { id: 'B', label: '红卡 Buster', cls: 'tone-b' },
  { id: 'A', label: '蓝卡 Arts', cls: 'tone-a' },
  { id: 'Q', label: '绿卡 Quick', cls: 'tone-q' },
] as const;

const activeBranch = ref(0);
const manualBranch = ref(false);

// 01: Chaldea 链接一键导入
const imported = ref(true);

// 03: 6 槽位进本校验 + 2D 蛇形扫图点位
const scanStep = ref(0);

let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  const reduced =
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  if (props.kind === 'branch') {
    timer = setInterval(() => {
      if (!manualBranch.value) {
        activeBranch.value = (activeBranch.value + 1) % BRANCHES.length;
      }
    }, 1800);
  } else if (props.kind === 'verify') {
    timer = setInterval(() => {
      scanStep.value = (scanStep.value + 1) % 6;
    }, 650);
  }
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

function pickBranch(idx: number) {
  manualBranch.value = true;
  activeBranch.value = idx;
}

const MINI_TEAM = [
  'servant/morgan.png',
  'servant/koyan.png',
  'servant/koyan.png',
  'servant/oberon.png',
  'servant/castoria.png',
  'servant/mash.png',
];
</script>

<template>
  <!-- 01: Chaldea 编队链接 -> 一键展开为 6 槽位 -->
  <div v-if="kind === 'chaldea'" class="cap-vis cap-vis-chaldea">
    <div class="cv-url-row">
      <code class="cv-url">chaldea.center/laplace/...</code>
      <button type="button" class="cv-act-btn" @click="imported = !imported">
        {{ imported ? '已导入 6 槽位' : '一键导入' }}
      </button>
    </div>
    <div class="cv-slot-strip" :class="{ filled: imported }">
      <div
        v-for="(img, i) in MINI_TEAM"
        :key="i"
        class="cv-mini-ava"
        :style="{ transitionDelay: `${i * 45}ms` }"
      >
        <img :src="asset(img)" alt="" loading="lazy" />
      </div>
    </div>
  </div>

  <!-- 02: 分支变色技能（真实技能图标 -> 3 选 1 宝具变色分支） -->
  <div v-else-if="kind === 'branch'" class="cap-vis cap-vis-branch">
    <div class="cv-branch-source">
      <img :src="asset('servant/morgan.png')" alt="" class="cv-src-ava" />
      <img :src="asset('skill/skill_00306.png')" alt="" class="cv-src-sk" />
      <span class="cv-src-label">分支技能</span>
      <ArrowRight :size="13" class="cv-arrow" />
    </div>
    <div class="cv-branch-options" role="group" aria-label="分支变色示例">
      <button
        v-for="(br, idx) in BRANCHES"
        :key="br.id"
        type="button"
        class="cv-branch-chip"
        :class="[br.cls, { active: activeBranch === idx }]"
        @click="pickBranch(idx)"
      >
        <span class="cv-branch-dot" />
        <span>{{ br.label }}</span>
      </button>
    </div>
  </div>

  <!-- 03: 进本前 6 槽位核验逐格点亮 -->
  <div v-else-if="kind === 'verify'" class="cap-vis cap-vis-verify">
    <div class="cv-verify-slots">
      <div
        v-for="(img, i) in MINI_TEAM"
        :key="i"
        class="cv-ver-cell"
        :class="{ ok: i <= scanStep, scanning: i === scanStep }"
      >
        <img :src="asset(img)" alt="" loading="lazy" />
        <span class="cv-ver-mark"><Check :size="9" /></span>
      </div>
    </div>
    <div class="cv-verify-foot">
      <span>进本前 6 槽位核验</span>
      <span class="cv-ver-stat">{{ scanStep + 1 }} / 6 通过</span>
    </div>
  </div>

  <!-- 04: BBchannel 配置无缝映射 -->
  <div v-else class="cap-vis cap-vis-migrate">
    <div class="cv-mig-box">
      <code>scripts_settings.json</code>
      <span class="cv-mig-sub">BBchannel 旧配置</span>
    </div>
    <ArrowRight :size="14" class="cv-arrow" />
    <div class="cv-mig-box target">
      <span>编队 · 礼装 · 回合轴</span>
      <span class="cv-mig-sub">自动映射导入</span>
    </div>
  </div>
</template>
