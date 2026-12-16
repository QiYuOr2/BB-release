<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import {
  Download,
  ArrowUpRight,
  Copy,
  Check,
  Sun,
  Moon,
  ChevronDown,
  Terminal,
  Info,
  ShieldAlert,
  X,
} from 'kubai-icons-vue/line';
import BBWindowPreview from './components/BBWindowPreview.vue';
import DesignSpecPage from './components/DesignSpecPage.vue';
import { useTheme } from './composables/useTheme';
import { useReleases } from './composables/useReleases';
import { useAnnouncement } from './composables/useAnnouncement';
import { BB_THEMES, type ThemeStyleId } from './data/themes';
import { CAPABILITIES, CHANNELS, FAQS } from './data/siteContent';
import { GITHUB_RELEASES_URL } from './data/releases';

type PageRoute = 'home' | 'design';

const props = defineProps<{
  initialRoute?: PageRoute;
}>();

const { styleId, colorMode, setStyle, toggleMode } = useTheme();
const {
  releases,
  latestVersion,
  latestInstallerUrl,
  latestInstallerName,
  latestInstallerSizeMB,
  latestInstallPs1Url,
  latestInstallPs1Cmd,
} = useReleases();
const { activeAnnouncement, dismissAnnouncement } = useAnnouncement(latestVersion, styleId);

const rootAsset = (p: string) => `${import.meta.env.BASE_URL}${p}`;
const basePath = import.meta.env.BASE_URL.replace(/\/+$/, '');
const homeHref = import.meta.env.BASE_URL;
const designHref = `${import.meta.env.BASE_URL}design/`;

function detectRouteFromLocation(): PageRoute {
  if (typeof window === 'undefined') {
    return props.initialRoute ?? 'home';
  }
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const designPath = `${basePath}/design`;
  if (path === designPath || path.endsWith('/design')) {
    return 'design';
  }
  return 'home';
}

const currentPage = ref<PageRoute>(props.initialRoute ?? detectRouteFromLocation());

function syncPageFromHistory() {
  currentPage.value = detectRouteFromLocation();
}

onMounted(() => {
  syncPageFromHistory();
  window.addEventListener('popstate', syncPageFromHistory);
});

onBeforeUnmount(() => {
  window.removeEventListener('popstate', syncPageFromHistory);
});

function navigateTo(page: PageRoute, ev?: MouseEvent, hash?: string) {
  if (ev && (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0)) {
    return;
  }
  ev?.preventDefault();
  const targetUrl = page === 'design' ? designHref : `${homeHref}${hash ?? ''}`;
  if (typeof window !== 'undefined') {
    window.history.pushState({}, '', targetUrl);
  }
  currentPage.value = page;
  if (typeof window !== 'undefined') {
    if (hash && page === 'home') {
      nextTick(() => {
        const el = document.querySelector(hash);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
}

const copied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

async function copyInstallCmd() {
  try {
    await navigator.clipboard.writeText(latestInstallPs1Cmd.value);
    copied.value = true;
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch {
    copied.value = false;
  }
}

const showAllReleases = ref(false);
const visibleReleases = computed(() =>
  showAllReleases.value ? releases.value : releases.value.slice(0, 5),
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
      <div
        v-if="activeAnnouncement"
        class="site-announcement"
        :data-level="activeAnnouncement.level"
        role="status"
      >
        <div class="container site-announcement-inner">
          <div class="site-announcement-main">
            <ShieldAlert
              v-if="activeAnnouncement.level === 'warn' || activeAnnouncement.level === 'danger'"
              :size="13"
              class="site-announcement-ico"
              aria-hidden="true"
            />
            <Info v-else :size="13" class="site-announcement-ico" aria-hidden="true" />
            <span class="site-announcement-text">{{ activeAnnouncement.text }}</span>
            <a
              v-if="activeAnnouncement.linkHref && activeAnnouncement.isExternalLink"
              :href="activeAnnouncement.linkHref"
              target="_blank"
              rel="noopener noreferrer"
              class="site-announcement-link"
            >
              <span>查看详情</span>
              <ArrowUpRight :size="12" aria-hidden="true" />
            </a>
            <a
              v-else-if="activeAnnouncement.linkHref"
              :href="activeAnnouncement.linkHref"
              class="site-announcement-link"
              @click="navigateTo('home', $event, activeAnnouncement.linkHref)"
            >
              <span>查看详情</span>
              <ArrowUpRight :size="12" aria-hidden="true" />
            </a>
          </div>
          <button
            v-if="activeAnnouncement.dismissible && activeAnnouncement.id"
            type="button"
            class="site-announcement-close"
            aria-label="关闭公告"
            title="关闭此公告"
            @click="dismissAnnouncement(activeAnnouncement.id)"
          >
            <X :size="13" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div class="container header-inner">
        <a :href="homeHref" class="brand-link" @click="navigateTo('home', $event)">
          <img :src="rootAsset('logo.svg')" alt="FBB" width="22" height="22" />
          <span class="brand-name">FBB</span>
          <span class="brand-ver">{{ latestVersion }}</span>
        </a>

        <nav class="site-nav" aria-label="主导航">
          <a :href="`${homeHref}#features`" @click="navigateTo('home', $event, '#features')"
            >特性</a
          >
          <a :href="`${homeHref}#releases`" @click="navigateTo('home', $event, '#releases')">
            更新记录
          </a>
          <a :href="`${homeHref}#faq`" @click="navigateTo('home', $event, '#faq')">常见问题</a>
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

    <DesignSpecPage
      v-if="currentPage === 'design'"
      :home-href="homeHref"
      :latest-version="latestVersion"
      @navigate-home="navigateTo('home', $event)"
    />

    <main v-else id="top">
      <!-- 首屏：简洁介绍 + BB 主界面 Web 交互复刻 -->
      <section class="hero-section">
        <div class="container">
          <div class="hero-copy">
            <h1 class="hero-title">FGO 自动刷本脚本</h1>
            <p class="hero-subtitle">
              <span class="hero-subtitle-code">F.B.B.</span>
              <span class="hero-subtitle-sep" aria-hidden="true">·</span>
              <span class="hero-subtitle-full">FGO Battle Butler</span>
            </p>
            <p class="hero-desc">
              免费开源的 Windows 电脑端 FGO 脚本，连上雷电或 MuMu
              模拟器就能挂机周回。支持一键抓包导入账号数据与内置 Chaldea
              编队库，覆盖任务编排、自动选关、多回合换人与日常托管。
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
              <code class="install-code">{{ latestInstallPs1Cmd }}</code>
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
            <div class="preview-notice">
              <span class="preview-badge">DEMO</span>
              <span>网页交互预览，与实机界面细节存在差异</span>
            </div>
            <BBWindowPreview :latest-version="latestVersion" />
          </div>
        </div>
      </section>

      <!-- 核心特性 + 设备通道 -->
      <section id="features" class="section section-alt">
        <div class="container">
          <div class="section-head">
            <h2 class="section-title">特性</h2>
          </div>

          <div class="cap-grid">
            <article v-for="cap in CAPABILITIES" :key="cap.index" class="cap-card">
              <div class="cap-head">
                <span class="cap-idx">{{ cap.index }}</span>
                <h3 class="cap-title">{{ cap.title }}</h3>
              </div>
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
                    <td class="ch-name">{{ ch.name }}</td>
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
          <div class="section-head">
            <h2 class="section-title">更新记录</h2>
          </div>

          <div class="release-list">
            <article v-for="rel in visibleReleases" :key="rel.tag" class="release-row">
              <div class="release-meta">
                <a
                  :href="`https://github.com/QiYuOr2/FBB-release/releases/tag/${rel.tag}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="release-tag"
                >
                  {{ rel.tag }}
                </a>
                <time class="release-date">{{ rel.date }}</time>
              </div>
              <div class="release-body">
                <h3 class="release-headline">{{ rel.headline }}</h3>
                <ul class="release-highlights">
                  <li v-for="(h, hi) in rel.highlights" :key="hi">{{ h }}</li>
                </ul>
              </div>
            </article>
          </div>

          <div v-if="releases.length > 5" class="release-more">
            <button
              type="button"
              class="btn-secondary btn-sm"
              @click="showAllReleases = !showAllReleases"
            >
              {{ showAllReleases ? '收起早期版本' : `展开全部 ${releases.length} 个版本` }}
            </button>
          </div>
        </div>
      </section>

      <!-- 常见问题 -->
      <section id="faq" class="section section-alt">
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
              <div class="faq-panel" :aria-hidden="openFaq !== item.index">
                <div class="faq-answer">
                  <p>{{ item.answer }}</p>
                </div>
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
          <img :src="rootAsset('logo.svg')" alt="FBB" width="16" height="16" />
          <span>FBB © 2026 QiYuOr2</span>
        </div>
        <div class="footer-links">
          <a
            :href="designHref"
            :class="{ 'is-active': currentPage === 'design' }"
            @click="navigateTo('design', $event)"
          >
            设计规范
          </a>
          <a
            href="https://github.com/QiYuOr2/FBB-release"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          <a :href="GITHUB_RELEASES_URL" target="_blank" rel="noopener noreferrer">Releases</a>
          <a
            :href="latestInstallPs1Url"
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
