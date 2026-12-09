<script setup lang="ts">
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Folder,
  Map as MapIcon,
  Moon,
  Shuffle,
  Sliders,
  Sun,
  Terminal,
} from 'kubai-icons-vue/line';
import { computed, onMounted, ref } from 'vue';
import { useTheme } from './composables/useTheme';
import {
  GITHUB_RELEASES_URL,
  INSTALL_PS1_CMD,
  LATEST_INSTALLER_URL,
  LATEST_RELEASE_URL,
  LATEST_VERSION,
  RELEASES,
  REPO_SLUG,
} from './data/releases';
import {
  CAPABILITIES,
  CHANNELS,
  FAQS,
  SHOWCASE_SCREENS,
  WORKFLOW_STAGES,
  type CapabilityItem,
} from './data/siteContent';
import { BB_THEMES } from './data/themes';

const baseUrl = import.meta.env.BASE_URL || '/';
function asset(relPath: string): string {
  return `${baseUrl}${relPath.replace(/^\/+/, '')}`;
}

const { styleId, colorMode, currentTheme, setStyle, toggleMode } = useTheme();

const liveVersion = ref(LATEST_VERSION);
const liveInstallerUrl = ref(LATEST_INSTALLER_URL);
const liveInstallerName = ref(`bb-setup-${LATEST_VERSION.replace(/^v/, '')}-amd64.exe`);

onMounted(async () => {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO_SLUG}/releases/latest`, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return;
    const data = (await res.json()) as {
      tag_name?: string;
      assets?: { name: string; browser_download_url: string }[];
    };
    if (data.tag_name) {
      liveVersion.value = data.tag_name;
    }
    const exe = data.assets?.find((a) => a.name.startsWith('bb-setup-') && a.name.endsWith('.exe'));
    if (exe) {
      liveInstallerUrl.value = exe.browser_download_url;
      liveInstallerName.value = exe.name;
    }
  } catch {
    // 离线或限流时保留构建期版本
  }
});

// Hero 界面预览
const activeScreenId = ref(SHOWCASE_SCREENS[0].id);
const activeScreen = computed(
  () => SHOWCASE_SCREENS.find((s) => s.id === activeScreenId.value) ?? SHOWCASE_SCREENS[0],
);

// 一键复制 PowerShell 命令
const copiedCmd = ref(false);
async function copyInstallCmd() {
  try {
    await navigator.clipboard.writeText(INSTALL_PS1_CMD);
    copiedCmd.value = true;
    window.setTimeout(() => {
      copiedCmd.value = false;
    }, 1800);
  } catch {
    copiedCmd.value = false;
  }
}

// 工作流
const activeStageId = ref(WORKFLOW_STAGES[0].id);
const activeStage = computed(
  () => WORKFLOW_STAGES.find((s) => s.id === activeStageId.value) ?? WORKFLOW_STAGES[0],
);

// 主题截图
const themePreviewSrc = computed(() =>
  colorMode.value === 'dark'
    ? asset(currentTheme.value.previewDark)
    : asset(currentTheme.value.previewLight),
);

// 核心功能图标映射
const capIcons: Record<CapabilityItem['icon'], typeof Folder> = {
  folder: Folder,
  shuffle: Shuffle,
  map: MapIcon,
  sliders: Sliders,
};

// 更新记录（默认展示最近 5 条）
const showAllReleases = ref(false);
const visibleReleases = computed(() => (showAllReleases.value ? RELEASES : RELEASES.slice(0, 5)));
const expandedTags = ref<Record<string, boolean>>({
  [LATEST_VERSION]: true,
});
function toggleRelease(tag: string) {
  expandedTags.value[tag] = !expandedTags.value[tag];
}

// 常见问题
const openFaqIndex = ref<string | null>('01');
function toggleFaq(idx: string) {
  openFaqIndex.value = openFaqIndex.value === idx ? null : idx;
}
</script>

<template>
  <div class="site-shell">
    <!-- 顶部导航 -->
    <header class="topbar">
      <div class="container topbar-inner">
        <a class="brand" href="#top" aria-label="BB 首页">
          <img class="brand-logo" :src="asset('logo.svg')" alt="BB" width="24" height="24" />
          <span class="brand-name">BB</span>
          <span class="version-pill mono">
            <span class="live-dot" aria-hidden="true"></span>
            {{ liveVersion }}
          </span>
        </a>

        <nav class="nav-links" aria-label="主导航">
          <a href="#workflow">工作流</a>
          <a href="#themes">主题</a>
          <a href="#capabilities">功能</a>
          <a href="#channels">设备通道</a>
          <a href="#changelog">更新记录</a>
          <a href="#faq">常见问题</a>
        </nav>

        <div class="topbar-actions">
          <div class="theme-mini-group" role="group" aria-label="界面风格">
            <button
              v-for="t in BB_THEMES"
              :key="t.id"
              type="button"
              class="theme-mini-btn"
              :class="{ active: styleId === t.id }"
              :aria-pressed="styleId === t.id"
              @click="setStyle(t.id, $event)"
            >
              {{ t.shortName }}
            </button>
          </div>

          <button
            type="button"
            class="mode-btn"
            data-kubai-trigger
            :aria-label="colorMode === 'light' ? '切换为深色模式' : '切换为浅色模式'"
            @click="toggleMode($event)"
          >
            <Moon v-if="colorMode === 'light'" :size="14" :stroke-width="1.8" trigger="parent" />
            <Sun v-else :size="14" :stroke-width="1.8" trigger="parent" />
            <span>{{ colorMode === 'light' ? '深色' : '浅色' }}</span>
          </button>

          <a class="btn-cta compact" data-kubai-trigger :href="liveInstallerUrl" rel="noopener">
            <Download :size="14" :stroke-width="1.9" trigger="parent" />
            <span>下载</span>
          </a>
        </div>
      </div>
    </header>

    <main id="top">
      <!-- HERO -->
      <section class="hero">
        <img
          class="hero-spell-watermark"
          :src="asset(currentTheme.spellAsset)"
          alt=""
          aria-hidden="true"
        />
        <div class="container hero-inner">
          <div class="hero-grid">
            <div class="hero-copy">
              <h1 class="hero-title">FGO 自动刷本工具</h1>
              <p class="hero-desc">
                内置 Chaldea 编队库，支持 1-N 动态回合与 6
                槽位换人推演、进本前编队校验、清自由本与多模拟器接入。
              </p>

              <div class="hero-cta-row">
                <a class="btn-cta" data-kubai-trigger :href="liveInstallerUrl" rel="noopener">
                  <Download :size="16" :stroke-width="1.9" trigger="parent" />
                  <span>下载安装包 {{ liveVersion }}</span>
                </a>
                <a
                  class="btn-secondary"
                  data-kubai-trigger
                  :href="LATEST_RELEASE_URL"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>GitHub Releases</span>
                  <ArrowUpRight :size="15" :stroke-width="1.8" trigger="parent" />
                </a>
              </div>

              <div class="cmd-bar">
                <span class="cmd-icon" aria-hidden="true">
                  <Terminal :size="15" :stroke-width="1.75" trigger="none" />
                </span>
                <code class="cmd-text">{{ INSTALL_PS1_CMD }}</code>
                <button
                  type="button"
                  class="cmd-copy mono"
                  data-kubai-trigger
                  @click="copyInstallCmd"
                >
                  <Check v-if="copiedCmd" :size="13" :stroke-width="2" trigger="parent" />
                  <Copy v-else :size="13" :stroke-width="1.8" trigger="parent" />
                  <span>{{ copiedCmd ? '已复制' : '复制' }}</span>
                </button>
              </div>

              <div class="hero-specs mono">
                <span>Windows 10/11 (x64)</span>
                <span>·</span>
                <span>{{ liveInstallerName }} (~11.5 MB)</span>
                <span>·</span>
                <span>兼容 BBchannel 配置</span>
              </div>
            </div>

            <!-- 界面预览 -->
            <div class="showcase-frame">
              <div class="showcase-tabs" role="tablist" aria-label="界面预览">
                <button
                  v-for="s in SHOWCASE_SCREENS"
                  :key="s.id"
                  type="button"
                  role="tab"
                  class="showcase-tab"
                  :class="{ active: activeScreenId === s.id }"
                  :aria-selected="activeScreenId === s.id"
                  @click="activeScreenId = s.id"
                >
                  {{ s.tabLabel }}
                </button>
              </div>
              <div class="showcase-stage">
                <img
                  class="showcase-img"
                  :src="asset(activeScreen.image)"
                  :alt="activeScreen.title"
                  width="840"
                  height="640"
                />
              </div>
              <div class="showcase-meta">
                <div class="showcase-meta-title">{{ activeScreen.title }}</div>
                <div class="showcase-meta-caption">{{ activeScreen.caption }}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 工作流 -->
      <section id="workflow" class="section alt">
        <div class="container section-inner">
          <div class="section-head">
            <h2 class="section-title">工作流</h2>
            <p class="section-lead">导入编队、进本核验、动态换人推演到连续周回。</p>
          </div>

          <div class="workflow-grid">
            <div class="workflow-steps" role="tablist" aria-label="工作流阶段">
              <button
                v-for="stage in WORKFLOW_STAGES"
                :key="stage.id"
                type="button"
                role="tab"
                class="workflow-step"
                :class="{ active: activeStageId === stage.id }"
                :aria-selected="activeStageId === stage.id"
                @click="activeStageId = stage.id"
              >
                <div class="workflow-step-head">
                  <span class="section-num mono">{{ stage.index }}</span>
                  <span class="workflow-step-title">{{ stage.title }}</span>
                </div>
                <p class="workflow-step-desc">{{ stage.summary }}</p>
              </button>
            </div>

            <div class="workflow-inspector">
              <div class="inspector-bar mono">
                <span>{{ activeStage.turnLabel }}</span>
                <span>{{ activeStage.index }} / 04</span>
              </div>

              <div class="action-queue">
                <div v-for="act in activeStage.actions" :key="act.actor" class="action-row">
                  <span class="action-step-idx mono">{{ act.step }}</span>
                  <div>
                    <div class="action-actor">{{ act.actor }}</div>
                    <div class="action-effect">{{ act.effect }}</div>
                  </div>
                  <span class="tone-pill mono" :class="`tone-${act.tone}`">{{ act.tag }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 主题与界面 -->
      <section id="themes" class="section">
        <div class="container section-inner">
          <div class="section-head">
            <h2 class="section-title">三套界面主题</h2>
            <p class="section-lead">点击下方主题卡片，可直接在本页切换深浅色与界面风格。</p>
          </div>

          <div class="theme-cards-grid">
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
                <div class="theme-card-sub">{{ t.subtitle }} · {{ t.radiusLabel }}</div>
              </div>
            </button>
          </div>

          <div class="theme-workbench">
            <div class="theme-preview-pane">
              <img
                class="showcase-img"
                :src="themePreviewSrc"
                :alt="`${currentTheme.name} 界面截图`"
                width="840"
                height="640"
              />
            </div>

            <div class="theme-tokens-pane">
              <div>
                <h3 class="panel-heading">{{ currentTheme.name }} · {{ currentTheme.subtitle }}</h3>
                <p class="inspector-detail">{{ currentTheme.description }}</p>

                <ul class="token-kv-list">
                  <li class="token-kv-row">
                    <span>圆角规格</span>
                    <span>{{ currentTheme.radiusLabel }}</span>
                  </li>
                  <li class="token-kv-row">
                    <span>主按钮形态</span>
                    <span>{{ currentTheme.ctaGeometry }}</span>
                  </li>
                  <li class="token-kv-row">
                    <span>当前模式</span>
                    <span>{{ colorMode === 'light' ? '浅色' : '深色' }}</span>
                  </li>
                </ul>
              </div>

              <div>
                <button
                  type="button"
                  class="btn-cta compact"
                  data-kubai-trigger
                  @click="toggleMode($event)"
                >
                  <Moon
                    v-if="colorMode === 'light'"
                    :size="14"
                    :stroke-width="1.8"
                    trigger="parent"
                  />
                  <Sun v-else :size="14" :stroke-width="1.8" trigger="parent" />
                  <span>切换为{{ colorMode === 'light' ? '深色' : '浅色' }}模式</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 核心功能 -->
      <section id="capabilities" class="section alt">
        <div class="container section-inner">
          <div class="section-head">
            <h2 class="section-title">核心功能</h2>
          </div>

          <div class="cap-grid">
            <article
              v-for="cap in CAPABILITIES"
              :key="cap.index"
              class="cap-card"
              data-kubai-trigger
            >
              <div class="cap-card-head">
                <span class="cap-icon-box">
                  <component
                    :is="capIcons[cap.icon]"
                    :size="18"
                    :stroke-width="1.75"
                    trigger="parent"
                  />
                </span>
                <div>
                  <h3 class="cap-title">{{ cap.title }}</h3>
                  <p class="cap-lead">{{ cap.lead }}</p>
                </div>
              </div>
              <ul class="cap-bullets">
                <li v-for="b in cap.bullets" :key="b">{{ b }}</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <!-- 设备通道 -->
      <section id="channels" class="section">
        <div class="container section-inner">
          <div class="section-head">
            <h2 class="section-title">设备通道</h2>
            <p class="section-lead">四条通道独立运行，连接失败直接报错，不静默切换。</p>
          </div>

          <div class="table-wrap">
            <table class="spec-table">
              <thead>
                <tr>
                  <th>设备通道</th>
                  <th>截屏方式</th>
                  <th>输入方式</th>
                  <th>卡死重启</th>
                  <th>适用场景</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ch in CHANNELS" :key="ch.name">
                  <td class="col-channel">
                    <div class="channel-name-cell">
                      <span>{{ ch.name }}</span>
                      <span class="pill-tag mono">{{ ch.badge }}</span>
                    </div>
                  </td>
                  <td class="mono col-nowrap">{{ ch.capture }}</td>
                  <td class="col-nowrap">{{ ch.input }}</td>
                  <td class="col-nowrap">{{ ch.autoRestart }}</td>
                  <td>{{ ch.bestFor }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- 更新记录 -->
      <section id="changelog" class="section alt">
        <div class="container section-inner">
          <div class="section-head-row">
            <h2 class="section-title">更新记录</h2>
            <a
              class="text-link-icon mono"
              data-kubai-trigger
              :href="GITHUB_RELEASES_URL"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>全部 Releases</span>
              <ArrowUpRight :size="14" :stroke-width="1.8" trigger="parent" />
            </a>
          </div>

          <div class="release-list">
            <article v-for="rel in visibleReleases" :key="rel.tag" class="release-item">
              <button
                type="button"
                class="release-header"
                data-kubai-trigger
                :aria-expanded="Boolean(expandedTags[rel.tag])"
                @click="toggleRelease(rel.tag)"
              >
                <span class="release-tag mono">{{ rel.tag }}</span>
                <span class="release-headline">{{ rel.headline }}</span>
                <span class="release-meta mono">
                  <span>{{ rel.date }}</span>
                  <span class="chevron-wrap" :class="{ open: expandedTags[rel.tag] }">
                    <ChevronDown :size="15" :stroke-width="1.8" trigger="parent" />
                  </span>
                </span>
              </button>

              <div v-if="expandedTags[rel.tag]" class="release-body">
                <ul>
                  <li v-for="item in rel.highlights" :key="item">{{ item }}</li>
                </ul>
                <div class="release-links mono">
                  <a
                    class="text-link-icon"
                    data-kubai-trigger
                    :href="`https://github.com/${REPO_SLUG}/releases/download/${rel.tag}/${rel.installerName}`"
                    rel="noopener"
                  >
                    <Download :size="13" :stroke-width="1.8" trigger="parent" />
                    <span>{{ rel.installerName }}</span>
                  </a>
                  <a
                    class="text-link-icon"
                    data-kubai-trigger
                    :href="`https://github.com/${REPO_SLUG}/releases/tag/${rel.tag}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>Release 页面</span>
                    <ArrowUpRight :size="13" :stroke-width="1.8" trigger="parent" />
                  </a>
                </div>
              </div>
            </article>
          </div>

          <div v-if="RELEASES.length > 5" class="release-more-row">
            <button
              type="button"
              class="btn-secondary compact"
              @click="showAllReleases = !showAllReleases"
            >
              {{ showAllReleases ? '收起更早版本' : `查看更早的 ${RELEASES.length - 5} 个版本` }}
            </button>
          </div>
        </div>
      </section>

      <!-- 常见问题 -->
      <section id="faq" class="section">
        <div class="container section-inner">
          <div class="section-head">
            <h2 class="section-title">常见问题</h2>
          </div>

          <div class="faq-list">
            <div v-for="item in FAQS" :key="item.index" class="faq-item">
              <button
                type="button"
                class="faq-trigger"
                data-kubai-trigger
                :aria-expanded="openFaqIndex === item.index"
                @click="toggleFaq(item.index)"
              >
                <span class="faq-num mono">{{ item.index }}</span>
                <span class="faq-q">{{ item.question }}</span>
                <span class="chevron-wrap" :class="{ open: openFaqIndex === item.index }">
                  <ChevronDown :size="16" :stroke-width="1.8" trigger="parent" />
                </span>
              </button>
              <p v-if="openFaqIndex === item.index" class="faq-a">{{ item.answer }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 底部下载 -->
      <section class="section alt">
        <div class="container closing-cta">
          <div>
            <h2 class="section-title" style="margin-bottom: 4px">下载 BB {{ liveVersion }}</h2>
            <p class="closing-sub">Windows 10/11 (x64) 安装包，内置增量检查更新。</p>
          </div>
          <div class="hero-cta-row" style="margin-bottom: 0">
            <a class="btn-cta" data-kubai-trigger :href="liveInstallerUrl" rel="noopener">
              <Download :size="16" :stroke-width="1.9" trigger="parent" />
              <span>下载 {{ liveInstallerName }}</span>
            </a>
            <a
              class="btn-secondary"
              data-kubai-trigger
              :href="GITHUB_RELEASES_URL"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>全部版本</span>
              <ArrowUpRight :size="15" :stroke-width="1.8" trigger="parent" />
            </a>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="margin-bottom: 10px">
              <img class="brand-logo" :src="asset('logo.svg')" alt="BB" width="22" height="22" />
              <span class="brand-name">BB</span>
            </div>
            <p class="footer-disclaimer">
              本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。
            </p>
          </div>

          <div>
            <h3 class="footer-col-title mono">链接</h3>
            <ul class="footer-links">
              <li>
                <a :href="LATEST_RELEASE_URL" target="_blank" rel="noopener noreferrer"
                  >最新版本下载</a
                >
              </li>
              <li>
                <a :href="GITHUB_RELEASES_URL" target="_blank" rel="noopener noreferrer"
                  >GitHub Releases</a
                >
              </li>
              <li>
                <a href="https://github.com/QiYuOr2" target="_blank" rel="noopener noreferrer"
                  >QiYuOr2</a
                >
              </li>
            </ul>
          </div>

          <div>
            <h3 class="footer-col-title mono">致谢</h3>
            <ul class="footer-links">
              <li>
                <a
                  href="https://space.bilibili.com/36142005"
                  target="_blank"
                  rel="noopener noreferrer"
                  >BBchannel</a
                >
                ·
                <a href="http://www.chaldea.center/zh/" target="_blank" rel="noopener noreferrer"
                  >Chaldea Center</a
                >
              </li>
              <li>
                <a href="https://atlasacademy.io/" target="_blank" rel="noopener noreferrer"
                  >Atlas Academy</a
                >
                ·
                <a href="https://fgo.wiki/" target="_blank" rel="noopener noreferrer">Mooncell</a>
              </li>
              <li>
                <a href="https://github.com/egoist/mygo" target="_blank" rel="noopener noreferrer"
                  >mygo</a
                >
                ·
                <a
                  href="https://github.com/kubai087/kubai-icons"
                  target="_blank"
                  rel="noopener noreferrer"
                  >kubai-icons</a
                >
                · 乱涂乱画ben
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom mono">
          <span>BB</span>
          <span>© 2026 QiYuOr2</span>
        </div>
      </div>
    </footer>
  </div>
</template>
