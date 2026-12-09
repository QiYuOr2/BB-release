<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  Download,
  ArrowUpRight,
  Copy,
  Check,
  Sun,
  Moon,
  ChevronDown,
  Terminal,
} from 'kubai-icons-vue/line';
import BBWindowPreview from './components/BBWindowPreview.vue';
import { useTheme } from './composables/useTheme';
import { useReleases } from './composables/useReleases';
import { BB_THEMES, type ThemeStyleId } from './data/themes';
import { CAPABILITIES, CHANNELS, FAQS } from './data/siteContent';
import { GITHUB_RELEASES_URL, INSTALL_PS1_CMD, type ReleaseSeries } from './data/releases';

const { styleId, colorMode, setStyle, toggleMode } = useTheme();
const { releases, latestVersion, latestInstallerUrl, latestInstallerName, latestInstallerSizeMB } =
  useReleases();

const rootAsset = (p: string) => `${import.meta.env.BASE_URL}${p}`;

const copied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

async function copyInstallCmd() {
  try {
    await navigator.clipboard.writeText(INSTALL_PS1_CMD);
    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
  }
}

// Releases filter + collapse
const releaseFilter = ref<ReleaseSeries>('all');
const showAllReleases = ref(false);

const filteredReleases = computed(() => {
  if (releaseFilter.value === 'all') return releases.value;
  return releases.value.filter((r) => r.series === releaseFilter.value);
});

const visibleReleases = computed(() =>
  showAllReleases.value ? filteredReleases.value : filteredReleases.value.slice(0, 5),
);

// FAQ accordion
const openFaq = ref<string>('01');
function toggleFaq(idx: string) {
  openFaq.value = openFaq.value === idx ? '' : idx;
}

function onSwitchStyle(id: ThemeStyleId, ev: MouseEvent) {
  setStyle(id, ev);
}
</script>

<template>
  <div class="site-root">
    <!-- 简洁纯平顶栏 -->
    <header class="site-header">
      <div class="container header-inner">
        <a href="#top" class="brand-link">
          <img :src="rootAsset('logo.svg')" alt="BB" width="22" height="22" />
          <span class="brand-name">BB</span>
          <span class="brand-ver">{{ latestVersion }}</span>
        </a>

        <nav class="site-nav" aria-label="主导航">
          <a href="#features">特性</a>
          <a href="#releases">更新记录</a>
          <a href="#faq">常见问题</a>
        </nav>

        <div class="header-actions">
          <div class="style-switcher" role="group" aria-label="界面风格">
            <button
              v-for="t in BB_THEMES"
              :key="t.id"
              type="button"
              class="style-pill"
              :class="{ active: styleId === t.id }"
              @click="onSwitchStyle(t.id, $event)"
            >
              {{ t.shortName }}
            </button>
          </div>
          <button
            type="button"
            class="icon-btn"
            :aria-label="colorMode === 'dark' ? '切换浅色模式' : '切换深色模式'"
            @click="toggleMode($event)"
          >
            <Sun v-if="colorMode === 'dark'" :size="15" />
            <Moon v-else :size="15" />
          </button>
          <a :href="latestInstallerUrl" class="btn-primary btn-sm">
            <Download :size="14" />
            <span>下载</span>
          </a>
        </div>
      </div>
    </header>

    <main id="top">
      <!-- 首屏：简洁介绍 + BB 主界面 Web 交互复刻 -->
      <section class="hero-section">
        <div class="container">
          <div class="hero-copy">
            <h1 class="hero-title">FGO 自动刷本工具</h1>
            <p class="hero-desc">
              Windows 本地纯 Go 桌面端。内置 Chaldea 编队库，支持 1–N
              动态回合换人推演、进本校验、清自由本与多模拟器高速接入。
            </p>

            <div class="hero-cta-row">
              <a :href="latestInstallerUrl" class="btn-primary">
                <Download :size="15" />
                <span>下载安装包 {{ latestVersion }}</span>
              </a>
              <a
                :href="GITHUB_RELEASES_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-secondary"
              >
                <span>GitHub Releases</span>
                <ArrowUpRight :size="15" />
              </a>
            </div>

            <div class="install-bar">
              <Terminal :size="14" class="install-ico" />
              <code class="install-code">{{ INSTALL_PS1_CMD }}</code>
              <button type="button" class="install-copy" @click="copyInstallCmd">
                <Check v-if="copied" :size="13" />
                <Copy v-else :size="13" />
                <span>{{ copied ? '已复制' : '复制' }}</span>
              </button>
            </div>

            <p class="hero-meta">
              Windows 10/11 (x64) · {{ latestInstallerName }} ({{ latestInstallerSizeMB }}) · 兼容
              BBchannel 配置
            </p>
          </div>

          <!-- BB 完整主界面 Web 复刻 -->
          <div class="hero-preview-wrap">
            <BBWindowPreview :latest-version="latestVersion" />
            <p class="preview-caption">
              界面可直接点击体验：切换顶栏标签、编排技能与宝具、点 M3 换人、导入 Chaldea
              编队，或在「设置」中切换三套主题。
            </p>
          </div>
        </div>
      </section>

      <!-- 核心特性 + 设备通道 -->
      <section id="features" class="section">
        <div class="container">
          <div class="section-head">
            <h2 class="section-title">核心能力</h2>
            <p class="section-sub">围绕日常周回、90++ 换人与批量清自由本构建，无额外依赖。</p>
          </div>

          <div class="cap-grid">
            <article v-for="cap in CAPABILITIES" :key="cap.index" class="cap-card">
              <div class="cap-head">
                <span class="cap-idx">{{ cap.index }}</span>
                <h3 class="cap-title">{{ cap.title }}</h3>
              </div>
              <p class="cap-lead">{{ cap.lead }}</p>
              <ul class="cap-list">
                <li v-for="(b, bi) in cap.bullets" :key="bi">{{ b }}</li>
              </ul>
            </article>
          </div>

          <div class="channels-block">
            <div class="channels-head">
              <h3 class="sub-title">四条独立设备通道</h3>
              <span class="sub-note">连接失败直接报错，不静默回退</span>
            </div>
            <div class="table-wrap">
              <table class="channel-table">
                <thead>
                  <tr>
                    <th>通道</th>
                    <th>截屏方式</th>
                    <th>输入方式</th>
                    <th>卡死重启</th>
                    <th>适用场景</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="ch in CHANNELS" :key="ch.name">
                    <td class="ch-name">
                      <span>{{ ch.name }}</span>
                      <span class="ch-badge">{{ ch.badge }}</span>
                    </td>
                    <td><code>{{ ch.capture }}</code></td>
                    <td><code>{{ ch.input }}</code></td>
                    <td>{{ ch.autoRestart }}</td>
                    <td class="ch-desc">{{ ch.bestFor }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <!-- 更新记录 -->
      <section id="releases" class="section">
        <div class="container">
          <div class="section-head row">
            <div>
              <h2 class="section-title">更新记录</h2>
              <p class="section-sub">自动同步 GitHub Releases，客户端内支持增量原地升级。</p>
            </div>
            <div class="filter-pills" role="group" aria-label="版本筛选">
              <button
                v-for="s in ['all', 'v0.3', 'v0.2', 'v0.1'] as ReleaseSeries[]"
                :key="s"
                type="button"
                class="filter-pill"
                :class="{ active: releaseFilter === s }"
                @click="
                  releaseFilter = s;
                  showAllReleases = false;
                "
              >
                {{ s === 'all' ? '全部' : s }}
              </button>
            </div>
          </div>

          <div class="release-list">
            <article v-for="rel in visibleReleases" :key="rel.tag" class="release-row">
              <div class="release-meta">
                <a
                  :href="`https://github.com/QiYuOr2/BB-release/releases/tag/${rel.tag}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="release-tag"
                >
                  {{ rel.tag }}
                </a>
                <time class="release-date">{{ rel.date }}</time>
                <span v-if="rel.hasDelta" class="release-delta">增量包</span>
              </div>
              <div class="release-body">
                <h3 class="release-headline">{{ rel.headline }}</h3>
                <ul class="release-highlights">
                  <li v-for="(h, hi) in rel.highlights" :key="hi">{{ h }}</li>
                </ul>
              </div>
            </article>
          </div>

          <div v-if="filteredReleases.length > 5" class="release-more">
            <button
              type="button"
              class="btn-secondary btn-sm"
              @click="showAllReleases = !showAllReleases"
            >
              {{ showAllReleases ? '收起早期版本' : `展开全部 ${filteredReleases.length} 个版本` }}
            </button>
          </div>
        </div>
      </section>

      <!-- 常见问题 -->
      <section id="faq" class="section">
        <div class="container">
          <div class="section-head">
            <h2 class="section-title">常见问题</h2>
          </div>

          <div class="faq-list">
            <div
              v-for="item in FAQS"
              :key="item.index"
              class="faq-item"
              :class="{ open: openFaq === item.index }"
            >
              <button
                type="button"
                class="faq-trigger"
                :aria-expanded="openFaq === item.index"
                @click="toggleFaq(item.index)"
              >
                <span>{{ item.question }}</span>
                <ChevronDown :size="16" class="faq-chev" />
              </button>
              <div v-show="openFaq === item.index" class="faq-answer">
                <p>{{ item.answer }}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- 极简页脚 -->
    <footer class="site-footer">
      <div class="container footer-inner">
        <div class="footer-left">
          <img :src="rootAsset('logo.svg')" alt="BB" width="16" height="16" />
          <span>BB · © 2026 QiYuOr2</span>
        </div>
        <div class="footer-links">
          <a href="https://github.com/QiYuOr2/BB-release" target="_blank" rel="noopener noreferrer">
            GitHub
          </a>
          <a :href="GITHUB_RELEASES_URL" target="_blank" rel="noopener noreferrer">Releases</a>
          <a
            href="https://github.com/QiYuOr2/BB-release/releases/latest/download/install.ps1"
            target="_blank"
            rel="noopener noreferrer"
          >
            install.ps1
          </a>
        </div>
      </div>
    </footer>
  </div>
</template>
