<script setup lang="ts">
import { useTheme } from '../composables/useTheme';
import { BB_THEMES } from '../data/themes';

const baseUrl = import.meta.env.BASE_URL || '/';
const asset = (p: string) => `${baseUrl}${p.replace(/^\/+/, '')}`;

const { styleId, colorMode, currentTheme, setStyle, setMode } = useTheme();

const specimenSlots = [
  {
    num: '01',
    name: '摩根',
    art: 'assets/art/morgan.png',
    ce: 'assets/ce/black_grail.png',
    assist: false,
  },
  {
    num: '助2',
    name: '光之高扬斯卡娅',
    art: 'assets/art/koyan.png',
    ce: 'assets/ce/teatime.png',
    assist: true,
  },
  {
    num: '03',
    name: '奥伯龙',
    art: 'assets/art/oberon.png',
    ce: 'assets/ce/lunchtime.png',
    assist: false,
  },
];
</script>

<template>
  <div class="theme-playground">
    <!-- 顶部：完全复刻 BB 设置页三主题选择卡 + 色彩模式 -->
    <div class="theme-picker-row">
      <button
        v-for="t in BB_THEMES"
        :key="t.id"
        type="button"
        class="theme-card"
        :class="{ active: styleId === t.id }"
        :aria-pressed="styleId === t.id"
        @click="setStyle(t.id, $event)"
      >
        <div class="theme-card-top">
          <img class="theme-spell-icon" :src="asset(t.spellAsset)" :alt="t.name" />
          <div class="swatch-row">
            <span
              v-for="hex in colorMode === 'dark' ? t.swatchesDark : t.swatchesLight"
              :key="hex"
              class="swatch"
              :style="{ backgroundColor: hex }"
              :title="hex"
            ></span>
          </div>
        </div>
        <div>
          <div class="theme-card-name">{{ t.name }}</div>
          <div class="theme-card-sub">{{ t.subtitle }}</div>
        </div>
      </button>
    </div>

    <!-- 下方：实时渲染的纯 HTML BB 控件样本（零截图，随点击主题实时变形） -->
    <div class="specimen-box">
      <div class="specimen-left">
        <div class="specimen-bar">
          <span class="panel-heading" style="margin: 0">出战编队 · 实时渲染样本</span>
          <div class="seg-group">
            <button
              type="button"
              class="seg-btn"
              :class="{ active: colorMode === 'light' }"
              @click="setMode('light', $event)"
            >
              浅色
            </button>
            <button
              type="button"
              class="seg-btn"
              :class="{ active: colorMode === 'dark' }"
              @click="setMode('dark', $event)"
            >
              深色
            </button>
          </div>
        </div>

        <div class="specimen-slots">
          <div
            v-for="slot in specimenSlots"
            :key="slot.num"
            class="portrait-card"
            :class="{ assist: slot.assist }"
          >
            <div class="portrait-art-wrap">
              <img class="portrait-art" :src="asset(slot.art)" :alt="slot.name" />
              <span class="portrait-num mono" :class="{ assist: slot.assist }">{{ slot.num }}</span>
              <img class="portrait-ce" :src="asset(slot.ce)" alt="" />
            </div>
            <div class="portrait-nameplate">{{ slot.name }}</div>
          </div>
        </div>
      </div>

      <div class="specimen-right">
        <div>
          <h3 class="panel-heading">{{ currentTheme.name }} · {{ currentTheme.subtitle }}</h3>
          <p class="specimen-desc">{{ currentTheme.description }}</p>

          <ul class="token-kv-list">
            <li class="token-kv-row">
              <span>源码定义</span>
              <span class="mono">{{ currentTheme.sourceFile }}</span>
            </li>
            <li class="token-kv-row">
              <span>圆角度量</span>
              <span>{{ currentTheme.radiusLabel }}</span>
            </li>
            <li class="token-kv-row">
              <span>主按钮形态</span>
              <span>{{ currentTheme.ctaGeometry }}</span>
            </li>
            <li class="token-kv-row">
              <span>切换过渡</span>
              <span class="mono">400ms 圆形扩散（v0.3.10）</span>
            </li>
          </ul>
        </div>

        <div class="specimen-cta-preview">
          <button
            type="button"
            class="btn-cta compact"
            @click="setMode(colorMode === 'light' ? 'dark' : 'light', $event)"
          >
            ▷ 开始（点击体验圆形扩散）
          </button>
          <div class="baq-chips mono">
            <span class="card-chip card-b">Buster</span>
            <span class="card-chip card-a">Arts</span>
            <span class="card-chip card-q">Quick</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
