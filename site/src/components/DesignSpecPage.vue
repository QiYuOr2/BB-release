<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  Minus,
  Play,
  Plus,
  Square,
  Sliders,
} from 'kubai-icons-vue/line';
import { useTheme } from '../composables/useTheme';
import { BB_THEMES, type ThemeStyleId } from '../data/themes';
import {
  COLOR_TOKEN_GROUPS,
  LAYOUT_DIMENSIONS,
  THEME_TRAIT_MATRIX,
  TYPOGRAPHY_SCALE,
} from '../data/designSpec';
import RollingNumber from './RollingNumber.vue';

const props = defineProps<{
  homeHref: string;
  latestVersion: string;
}>();

const emit = defineEmits<{
  (e: 'navigateHome', event: MouseEvent): void;
}>();

const { styleId, colorMode, currentTheme, setStyle } = useTheme();

const copiedToken = ref('');
let copyTimer: ReturnType<typeof setTimeout> | undefined;

async function copyHex(key: string, value: string) {
  try {
    await navigator.clipboard.writeText(value);
    copiedToken.value = key;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copiedToken.value = '';
    }, 1500);
  } catch {
    copiedToken.value = '';
  }
}

// 交互式组件标本状态
const demoToggle = ref(true);
const demoToggleSecondary = ref(false);
const demoSegment = ref<'auto' | 'daily' | 'free'>('auto');
const demoTurns = ref(3);
const demoPartyMode = ref<'normal' | 'assist'>('assist');

const activeTrait = computed(
  () => THEME_TRAIT_MATRIX.find((t) => t.id === styleId.value) ?? THEME_TRAIT_MATRIX[0],
);

const rootAsset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

function onSwitchTheme(id: ThemeStyleId, ev: MouseEvent) {
  setStyle(id, ev);
}
</script>

<template>
  <main class="spec-page">
    <!-- 顶部规范导航条（Figma Canvas Toolbar 风格） -->
    <div class="spec-toolbar">
      <div class="container spec-toolbar-inner">
        <div class="spec-toolbar-left">
          <a :href="props.homeHref" class="spec-back-link" @click="emit('navigateHome', $event)">
            <ArrowLeft :size="14" />
            <span>返回官网</span>
          </a>
          <span class="spec-crumb-sep">/</span>
          <span class="spec-crumb-title">FBB Design System</span>
          <span class="spec-badge-mono">{{ props.latestVersion }}</span>
        </div>

        <nav class="spec-anchor-nav" aria-label="设计规范目录">
          <a href="#spec-layout">00 骨架</a>
          <a href="#spec-colors">01 色彩</a>
          <a href="#spec-type">02 排版</a>
          <a href="#spec-geometry">03 几何</a>
          <a href="#spec-components">04 组件</a>
          <a href="#spec-motion">05 动效</a>
        </nav>

        <div class="spec-toolbar-meta">
          <span class="spec-meta-chip">
            {{ currentTheme.name }} · {{ colorMode === 'dark' ? 'Dark' : 'Light' }}
          </span>
        </div>
      </div>
    </div>

    <!-- Figma 画板主区域（点阵规格底纹） -->
    <div class="spec-canvas">
      <div class="container spec-artboard-stack">
        <!-- Cover / Artboard Title -->
        <section class="spec-cover">
          <div class="spec-cover-head">
            <div class="spec-cover-kicker">
              <span>FIGMA SPEC SHEET</span>
              <span>·</span>
              <span>UI/THEME &amp; WIDGETS</span>
              <span>·</span>
              <span>4 THEMES × 2 MODES</span>
            </div>
            <h1 class="spec-cover-title">FBB 桌面端视觉设计规范</h1>
            <p class="spec-cover-desc">
              直接提取自 <code>QiYuOr2/FBB</code> 的 <code>ui/theme</code> 与
              <code>ui/widgets</code>
              源码令牌。以「去卡片化纯平哑光、1px 实色结构线、数据驱动主题特征」为核心准则，支持
              默认、Samurai Remnant、EXTRA Record、strange Fake 四套视觉体系即时切换。
            </p>
          </div>

          <div class="spec-cover-stats">
            <div class="spec-stat-cell">
              <span class="spec-stat-label">主窗口基线</span>
              <strong class="spec-stat-val">840 × 760 px</strong>
              <span class="spec-stat-sub">最小 840 × 640 · 无原生框</span>
            </div>
            <div class="spec-stat-cell">
              <span class="spec-stat-label">结构线原则</span>
              <strong class="spec-stat-val">1px Hairline</strong>
              <span class="spec-stat-sub">零卡片阴影 · 零光污染</span>
            </div>
            <div class="spec-stat-cell">
              <span class="spec-stat-label">主题矩阵</span>
              <strong class="spec-stat-val">4 × 2 = 8 套</strong>
              <span class="spec-stat-sub">点击右上角风格实时预览</span>
            </div>
            <div class="spec-stat-cell">
              <span class="spec-stat-label">图标体系</span>
              <strong class="spec-stat-val">kubai-icons</strong>
              <span class="spec-stat-sub">1.5px 统一线性描边</span>
            </div>
          </div>
        </section>

        <!-- Frame 00: 窗口骨架与尺寸标注 -->
        <section id="spec-layout" class="spec-frame">
          <header class="spec-frame-head">
            <div class="spec-frame-title-group">
              <span class="spec-frame-idx">00</span>
              <div>
                <h2 class="spec-frame-title">窗口骨架与红线标注 · Window Frame &amp; Redlines</h2>
                <p class="spec-frame-sub">
                  等权三槽顶栏确保五项导航绝对居中；内容区以 1px 分割线替代嵌套卡片。
                </p>
              </div>
            </div>
            <span class="spec-frame-meta">Frame 840 × 760</span>
          </header>

          <div class="spec-frame-body">
            <!-- Figma Redline Blueprint -->
            <div class="spec-blueprint">
              <div class="spec-bp-dim-top">
                <span class="spec-bp-tick"></span>
                <span class="spec-bp-label">W: 840px (Fixed Desktop Baseline)</span>
                <span class="spec-bp-tick"></span>
              </div>

              <div class="spec-bp-window">
                <!-- TopBar 44px -->
                <div class="spec-bp-topbar">
                  <div class="spec-bp-slot spec-bp-slot-side">
                    <span class="spec-bp-tag">Basis(0) + Grow(1)</span>
                    <span class="spec-bp-dot-chip">
                      <i class="spec-live-dot"></i>
                      <span>已连接</span>
                    </span>
                  </div>
                  <div class="spec-bp-slot spec-bp-slot-center">
                    <span class="spec-bp-tab active">自动战斗</span>
                    <span class="spec-bp-tab">任务编排</span>
                    <span class="spec-bp-tab">设备连接</span>
                    <span class="spec-bp-tab">运行日志</span>
                    <span class="spec-bp-tab">设置</span>
                  </div>
                  <div class="spec-bp-slot spec-bp-slot-side spec-bp-slot-end">
                    <span class="spec-bp-tag">Basis(0) + Grow(1)</span>
                    <span class="spec-bp-mini-cta">开始</span>
                  </div>
                  <span class="spec-bp-height-badge">H: 44px · 1px Bottom Border</span>
                </div>

                <!-- Main Body -->
                <div class="spec-bp-body">
                  <div class="spec-bp-sidebar">
                    <div class="spec-bp-measure">W: 220px (编排侧栏)</div>
                    <div class="spec-bp-sidebar-item active">
                      <span class="spec-bp-brand-bar"></span>
                      <span>2.5px 品牌左标</span>
                    </div>
                    <div class="spec-bp-sidebar-item">
                      <span>BgSurfaceSub 底色</span>
                    </div>
                  </div>
                  <div class="spec-bp-content">
                    <div class="spec-bp-pad-guide">
                      <span>Pad-X: 18px</span>
                      <span>双栏 / 线性流布局</span>
                    </div>
                    <div class="spec-bp-section-demo">
                      <div class="spec-bp-rule-line">1px BorderCard（仅顶部）</div>
                      <div class="spec-bp-heading">
                        <span v-if="styleId === 'extra'" class="spec-slash">/ </span>
                        <span v-if="styleId === 'fake'" class="spec-bar"></span>
                        <span>SectionHeading · 12.5px Semibold</span>
                      </div>
                      <div class="spec-bp-row">
                        <span>表单行 · 1px BorderHairline 底线</span>
                        <span class="spec-bp-pill">11.5px</span>
                      </div>
                      <div class="spec-bp-row is-last">
                        <span>末行 fieldRowLast · 省略底线防双线叠加</span>
                        <span class="spec-bp-pill">0px bottom</span>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Footer 30px -->
                <div class="spec-bp-footer">
                  <span>H: 30px · 状态收口 / 版本提示</span>
                  <span>v{{ props.latestVersion.replace(/^v/, '') }}</span>
                </div>
              </div>
            </div>

            <!-- Dimension Spec Table -->
            <div class="spec-dim-grid">
              <div v-for="dim in LAYOUT_DIMENSIONS" :key="dim.target" class="spec-dim-card">
                <div class="spec-dim-top">
                  <span class="spec-dim-name">{{ dim.target }}</span>
                  <code class="spec-dim-size">{{ dim.size }}</code>
                </div>
                <p class="spec-dim-note">{{ dim.note }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Frame 01: 色彩系统与语义令牌 -->
        <section id="spec-colors" class="spec-frame">
          <header class="spec-frame-head">
            <div class="spec-frame-title-group">
              <span class="spec-frame-idx">01</span>
              <div>
                <h2 class="spec-frame-title">色彩系统与语义令牌 · Color Tokens</h2>
                <p class="spec-frame-sub">
                  当前展示 <strong>{{ currentTheme.name }}</strong>（{{
                    colorMode === 'dark' ? '深色' : '浅色'
                  }}），点击任意色卡可复制 Hex 色值。
                </p>
              </div>
            </div>
            <div class="spec-frame-actions">
              <button
                v-for="t in BB_THEMES"
                :key="t.id"
                type="button"
                class="spec-mini-pill"
                :class="{ active: styleId === t.id }"
                @click="onSwitchTheme(t.id, $event)"
              >
                {{ t.shortName }}
              </button>
            </div>
          </header>

          <div class="spec-frame-body">
            <div v-for="group in COLOR_TOKEN_GROUPS" :key="group.id" class="spec-color-group">
              <div class="spec-group-head">
                <h3 class="spec-group-title">{{ group.title }}</h3>
                <span class="spec-group-sub">{{ group.subtitle }}</span>
              </div>

              <div class="spec-swatch-grid">
                <button
                  v-for="tok in group.tokens"
                  :key="tok.cssVar"
                  type="button"
                  class="spec-swatch-card"
                  @click="copyHex(tok.cssVar, tok.values[styleId][colorMode])"
                >
                  <div
                    class="spec-swatch-chip"
                    :style="{ background: tok.values[styleId][colorMode] }"
                  >
                    <span class="spec-swatch-copy-badge">
                      <Check v-if="copiedToken === tok.cssVar" :size="12" />
                      <Copy v-else :size="12" />
                    </span>
                  </div>
                  <div class="spec-swatch-info">
                    <div class="spec-swatch-top">
                      <span class="spec-swatch-role">{{ tok.role }}</span>
                      <code class="spec-swatch-hex">
                        {{ copiedToken === tok.cssVar ? '已复制' : tok.values[styleId][colorMode] }}
                      </code>
                    </div>
                    <div class="spec-swatch-tokens">
                      <code>{{ tok.cssVar }}</code>
                      <span class="spec-go-field">{{ tok.goField }}</span>
                    </div>
                    <p class="spec-swatch-usage">{{ tok.usage }}</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </section>

        <!-- Frame 02: 字体排印与层级 -->
        <section id="spec-type" class="spec-frame">
          <header class="spec-frame-head">
            <div class="spec-frame-title-group">
              <span class="spec-frame-idx">02</span>
              <div>
                <h2 class="spec-frame-title">字体排印与层级 · Typography Scale</h2>
                <p class="spec-frame-sub">
                  高信息密度桌面工具字阶：正文核心控制在 10.5px–12.5px，等宽数字对齐数值与日志。
                </p>
              </div>
            </div>
            <span class="spec-frame-meta">Inter · PingFang SC · JetBrains Mono</span>
          </header>

          <div class="spec-frame-body">
            <div class="spec-font-stacks">
              <div class="spec-font-box">
                <span class="spec-font-tag">UI Sans</span>
                <div class="spec-font-preview-sans">Aa Bb 自动化周回编队 0123456789</div>
                <code>'Inter', 'PingFang SC', 'Microsoft YaHei UI', 'Segoe UI', system-ui</code>
              </div>
              <div class="spec-font-box">
                <span class="spec-font-tag">Monospace / Tabular</span>
                <div class="spec-font-preview-mono">00:14.82 · #161616 · 1920×1080</div>
                <code>'JetBrains Mono', 'Cascadia Code', ui-monospace, Menlo, monospace</code>
              </div>
            </div>

            <div class="spec-type-table">
              <div v-for="row in TYPOGRAPHY_SCALE" :key="row.token" class="spec-type-row">
                <div class="spec-type-meta">
                  <strong class="spec-type-token">{{ row.token }}</strong>
                  <div class="spec-type-specs">
                    <code>{{ row.size }}</code>
                    <span>·</span>
                    <span>{{ row.weight }}</span>
                    <span>·</span>
                    <span>LH {{ row.lineHeight }}</span>
                  </div>
                </div>
                <div
                  class="spec-type-sample"
                  :class="{ 'is-mono': row.mono }"
                  :style="{ fontSize: row.size }"
                >
                  {{ row.sample }}
                </div>
                <div class="spec-type-usage">{{ row.usage }}</div>
              </div>
            </div>
          </div>
        </section>

        <!-- Frame 03: 几何圆角与主题特征矩阵 -->
        <section id="spec-geometry" class="spec-frame">
          <header class="spec-frame-head">
            <div class="spec-frame-title-group">
              <span class="spec-frame-idx">03</span>
              <div>
                <h2 class="spec-frame-title">几何圆角与主题特征 · Geometry &amp; Traits</h2>
                <p class="spec-frame-sub">
                  通过 <code>Metrics</code> 与
                  <code>Traits</code> 结构体驱动不同主题的圆角、主按钮几何与标题装饰。
                </p>
              </div>
            </div>
            <span class="spec-frame-meta">Active: {{ activeTrait.sourceFile }}</span>
          </header>

          <div class="spec-frame-body">
            <div class="spec-table-wrap">
              <table class="spec-matrix-table">
                <thead>
                  <tr>
                    <th>主题风格</th>
                    <th>圆角度量 (Metrics)</th>
                    <th>主操作 CTA 几何</th>
                    <th>SectionHeading 修饰</th>
                    <th>1×6 编队卡形态</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="tr in THEME_TRAIT_MATRIX"
                    :key="tr.id"
                    :class="{ 'is-active': styleId === tr.id }"
                    @click="onSwitchTheme(tr.id, $event)"
                  >
                    <td>
                      <div class="spec-theme-cell">
                        <strong>{{ tr.name }}</strong>
                        <code>{{ tr.sourceFile }}</code>
                      </div>
                    </td>
                    <td>
                      <code>{{ tr.radius }}</code>
                    </td>
                    <td>{{ tr.ctaShape }}</td>
                    <td>{{ tr.headingDecor }}</td>
                    <td>{{ tr.slotStyle }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- Frame 04: 核心组件标本与交互态 -->
        <section id="spec-components" class="spec-frame">
          <header class="spec-frame-head">
            <div class="spec-frame-title-group">
              <span class="spec-frame-idx">04</span>
              <div>
                <h2 class="spec-frame-title">核心组件标本与交互态 · Component Anatomy</h2>
                <p class="spec-frame-sub">
                  真实可交互的控件画板，随上方主题与深浅模式同步切换形态。
                </p>
              </div>
            </div>
            <span class="spec-frame-meta">Interactive Specimens</span>
          </header>

          <div class="spec-frame-body spec-comp-grid">
            <!-- 1. 四主题 CTA 几何对比 -->
            <div class="spec-comp-card">
              <div class="spec-comp-head">
                <span class="spec-comp-label">PRIMARY CTA GEOMETRY</span>
                <span class="spec-comp-token">ActionButton / SplitButton</span>
              </div>
              <div class="spec-cta-showcase">
                <div class="spec-cta-item">
                  <button type="button" class="spec-cta-btn shape-tactile">
                    <Play :size="13" />
                    <span>开始</span>
                  </button>
                  <span class="spec-cta-caption">默认 · 4px 圆角</span>
                </div>
                <div class="spec-cta-item">
                  <button type="button" class="spec-cta-btn shape-samurai">
                    <Play :size="13" />
                    <span>开始</span>
                  </button>
                  <span class="spec-cta-caption">FSR · 六边形朱印</span>
                </div>
                <div class="spec-cta-item">
                  <button type="button" class="spec-cta-btn shape-extra">
                    <Play :size="13" />
                    <span>开始</span>
                  </button>
                  <span class="spec-cta-caption">FERE · 斜切平行</span>
                </div>
                <div class="spec-cta-item">
                  <button type="button" class="spec-cta-btn shape-fake">
                    <Play :size="13" />
                    <span>开始</span>
                  </button>
                  <span class="spec-cta-caption">FSF · 对角切角</span>
                </div>
              </div>
              <div class="spec-cta-states">
                <div class="spec-split-demo">
                  <span class="spec-split-main">
                    <Play :size="12" />
                    <span>开始</span>
                  </span>
                  <span class="spec-split-sep"></span>
                  <span class="spec-split-drop">
                    <ChevronDown :size="12" />
                  </span>
                </div>
                <button type="button" class="spec-stop-demo">
                  <Square :size="11" />
                  <span>停止</span>
                </button>
                <button type="button" class="spec-ghost-demo">
                  <Sliders :size="12" />
                  <span>管理任务编排</span>
                </button>
              </div>
            </div>

            <!-- 2. 基础交互控件 -->
            <div class="spec-comp-card">
              <div class="spec-comp-head">
                <span class="spec-comp-label">FORM &amp; NAVIGATION CONTROLS</span>
                <span class="spec-comp-token">Toggle · Segment · Stepper</span>
              </div>
              <div class="spec-ctrl-list">
                <div class="spec-ctrl-row">
                  <span>平铺开关 (ToggleStyleFlat)</span>
                  <div class="spec-ctrl-pair">
                    <button
                      type="button"
                      class="spec-toggle"
                      :class="{ on: demoToggle }"
                      :aria-pressed="demoToggle"
                      @click="demoToggle = !demoToggle"
                    >
                      <span class="spec-toggle-thumb"></span>
                    </button>
                    <button
                      type="button"
                      class="spec-toggle"
                      :class="{ on: demoToggleSecondary }"
                      :aria-pressed="demoToggleSecondary"
                      @click="demoToggleSecondary = !demoToggleSecondary"
                    >
                      <span class="spec-toggle-thumb"></span>
                    </button>
                  </div>
                </div>

                <div class="spec-ctrl-row">
                  <span>分段选择器 (SegmentStyleSoft)</span>
                  <div class="spec-seg">
                    <button
                      v-for="opt in [
                        { id: 'auto', label: '自动' },
                        { id: 'daily', label: '每日' },
                        { id: 'free', label: '自由本' },
                      ] as const"
                      :key="opt.id"
                      type="button"
                      class="spec-seg-item"
                      :class="{ active: demoSegment === opt.id }"
                      @click="demoSegment = opt.id"
                    >
                      {{ opt.label }}
                    </button>
                  </div>
                </div>

                <div class="spec-ctrl-row">
                  <span>滚动数字步进器 (RollingStepper)</span>
                  <div class="spec-stepper">
                    <button
                      type="button"
                      class="spec-step-btn"
                      @click="demoTurns = Math.max(1, demoTurns - 1)"
                    >
                      <Minus :size="12" />
                    </button>
                    <span class="spec-step-val">
                      <RollingNumber :value="demoTurns" />
                      <span>回合</span>
                    </span>
                    <button
                      type="button"
                      class="spec-step-btn"
                      @click="demoTurns = Math.min(9, demoTurns + 1)"
                    >
                      <Plus :size="12" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- 3. 语义徽章与指令卡 -->
            <div class="spec-comp-card">
              <div class="spec-comp-head">
                <span class="spec-comp-label">BADGES &amp; COMMAND CARDS</span>
                <span class="spec-comp-token">StatusBadge · B/A/Q</span>
              </div>
              <div class="spec-badge-row">
                <span class="spec-pill-badge is-live">已连接 · 12ms</span>
                <span class="spec-pill-badge is-brand">自动编队</span>
                <span class="spec-pill-badge is-gold">助战位</span>
                <span class="spec-pill-badge is-bb">FBB 抓包</span>
              </div>
              <div class="spec-cmd-row">
                <div class="spec-cmd-card is-b">
                  <span class="spec-cmd-key">B</span>
                  <span class="spec-cmd-name">Buster · 红卡</span>
                </div>
                <div class="spec-cmd-card is-a">
                  <span class="spec-cmd-key">A</span>
                  <span class="spec-cmd-name">Arts · 蓝卡</span>
                </div>
                <div class="spec-cmd-card is-q">
                  <span class="spec-cmd-key">Q</span>
                  <span class="spec-cmd-name">Quick · 绿卡</span>
                </div>
              </div>
            </div>

            <!-- 4. 1×6 编队槽位结构标注 -->
            <div class="spec-comp-card">
              <div class="spec-comp-head">
                <span class="spec-comp-label">1×6 PARTY SLOT ANATOMY</span>
                <span class="spec-comp-token">{{
                  activeTrait.slotStyle.split('·')[0].trim()
                }}</span>
              </div>
              <div class="spec-slot-anatomy">
                <div
                  class="spec-slot-preview"
                  :class="[`style-${styleId}`, { 'is-assist': demoPartyMode === 'assist' }]"
                >
                  <span v-if="demoPartyMode === 'assist'" class="spec-slot-assist-tag">助战</span>
                  <img
                    :src="rootAsset('assets/servant/castoria.png')"
                    alt="阿尔托莉雅·卡斯特"
                    class="spec-slot-img"
                  />
                  <img
                    :src="rootAsset('assets/ce/lunchtime.png')"
                    alt="迦勒底午餐时光"
                    class="spec-slot-ce"
                  />
                  <div class="spec-slot-nameplate">
                    <span v-if="styleId === 'fake'" class="spec-slot-fake-bar"></span>
                    <span class="spec-slot-name">C呆</span>
                    <span class="spec-slot-role">{{
                      demoPartyMode === 'assist' ? '3号位 · 助战' : '1号位 · 自出'
                    }}</span>
                  </div>
                </div>

                <div class="spec-slot-notes">
                  <div class="spec-seg">
                    <button
                      type="button"
                      class="spec-seg-item"
                      :class="{ active: demoPartyMode === 'assist' }"
                      @click="demoPartyMode = 'assist'"
                    >
                      助战槽位
                    </button>
                    <button
                      type="button"
                      class="spec-seg-item"
                      :class="{ active: demoPartyMode === 'normal' }"
                      @click="demoPartyMode = 'normal'"
                    >
                      自出槽位
                    </button>
                  </div>
                  <ul class="spec-anatomy-list">
                    <li><code>1px</code> 线框描边（助战切换为 <code>SlotWireAssist</code>）</li>
                    <li>右下角内嵌 <code>24×24</code> 礼装图标与满破角标</li>
                    <li>底部 <code>NameplateBg</code> 实色名牌条（FSF 附加左竖标与折角）</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>

        <!-- Frame 05: 动效与物理曲线 -->
        <section id="spec-motion" class="spec-frame">
          <header class="spec-frame-head">
            <div class="spec-frame-title-group">
              <span class="spec-frame-idx">05</span>
              <div>
                <h2 class="spec-frame-title">动效与物理曲线 · Motion &amp; Transitions</h2>
                <p class="spec-frame-sub">
                  克制的瞬态反馈，只在主题切换与状态过渡时提供明确的空间锚点。
                </p>
              </div>
            </div>
            <span class="spec-frame-meta">60fps · Reduced Motion Safe</span>
          </header>

          <div class="spec-frame-body">
            <div class="spec-motion-grid">
              <div class="spec-motion-card">
                <div class="spec-motion-top">
                  <strong>圆形扩散主题切换</strong>
                  <code>400ms · cubic-bezier(0.42, 0, 1, 1)</code>
                </div>
                <p>
                  基于 View Transitions API，以点击坐标
                  <code>(--vt-x, --vt-y)</code> 为圆心扩散至视口最大半径
                  <code>--vt-r</code>；系统开启减少动态效果时自动降级为 <code>1ms</code>。
                </p>
              </div>

              <div class="spec-motion-card">
                <div class="spec-motion-top">
                  <strong>顶栏 Tab 滑动指示条</strong>
                  <code>ui.Snappy · 弹簧阻尼</code>
                </div>
                <p>
                  切换顶部五项导航时不重建按钮树，仅由 <code>DrawOver</code> 驱动水平位置
                  <code>animX</code> 与宽度 <code>animW</code> 连续插值。
                </p>
              </div>

              <div class="spec-motion-card">
                <div class="spec-motion-top">
                  <strong>控件按压与悬浮态</strong>
                  <code>120ms · scale(0.96)</code>
                </div>
                <p>
                  按钮按下瞬间微缩至 <code>0.96</code>，悬停切换纯平底色
                  <code>BgControlHover</code>，不额外叠加强发光或位移跳动。
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  </main>
</template>
