<script setup lang="ts">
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
  type ReleaseSeries,
} from './data/releases';
import {
  CAPABILITIES,
  CHANNELS,
  FAQS,
  SHOWCASE_SCREENS,
  WORKFLOW_STAGES,
} from './data/siteContent';
import { BB_THEMES } from './data/themes';

const baseUrl = import.meta.env.BASE_URL || '/';
function asset(relPath: string): string {
  return `${baseUrl}${relPath.replace(/^\/+/, '')}`;
}

const { styleId, colorMode, currentTheme, setStyle, toggleMode } = useTheme();

// 最新版本（构建时预渲染 v0.3.9，客户端挂载后静默拉取最新 Release 同步下载链接）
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
    // 离线或限流时保留构建期预渲染的最新版本
  }
});

// Hero 交互式预览窗
const activeScreenId = ref(SHOWCASE_SCREENS[0].id);
const activeScreen = computed(
  () => SHOWCASE_SCREENS.find((s) => s.id === activeScreenId.value) ?? SHOWCASE_SCREENS[0],
);

// 一键复制 PowerShell 安装命令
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

// Section 02: 交互式工作流
const activeStageId = ref(WORKFLOW_STAGES[0].id);
const activeStage = computed(
  () => WORKFLOW_STAGES.find((s) => s.id === activeStageId.value) ?? WORKFLOW_STAGES[0],
);

// Section 03: 当前主题对应的真实截图
const themePreviewSrc = computed(() =>
  colorMode.value === 'dark'
    ? asset(currentTheme.value.previewDark)
    : asset(currentTheme.value.previewLight),
);

// Section 06: 发布历史筛选与展开
const releaseSeries = ref<ReleaseSeries>('all');
const filteredReleases = computed(() =>
  releaseSeries.value === 'all'
    ? RELEASES
    : RELEASES.filter((r) => r.series === releaseSeries.value),
);
const expandedTags = ref<Record<string, boolean>>({
  'v0.3.9': true,
  'v0.3.0': true,
});
function toggleRelease(tag: string) {
  expandedTags.value[tag] = !expandedTags.value[tag];
}

// Section 07: FAQ 折叠
const openFaqIndex = ref<string | null>('01');
function toggleFaq(idx: string) {
  openFaqIndex.value = openFaqIndex.value === idx ? null : idx;
}
</script>

<template>
  <div class="site-shell">
    <!-- 顶部导航栏 -->
    <header class="topbar">
      <div class="container topbar-inner">
        <a class="brand" href="#top" aria-label="BB 首页">
          <img class="brand-logo" :src="asset('logo.svg')" alt="BB Logo" width="26" height="26" />
          <span class="brand-name">BB</span>
          <span class="version-pill mono">
            <span class="live-dot" aria-hidden="true"></span>
            {{ liveVersion }}
          </span>
        </a>

        <nav class="nav-links" aria-label="主导航">
          <a href="#workflow">工作流</a>
          <a href="#themes">主题与界面</a>
          <a href="#capabilities">核心能力</a>
          <a href="#channels">设备通道</a>
          <a href="#changelog">更新历史</a>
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
              {{ t.id === 'tactile' ? '默认' : t.id === 'samurai' ? 'FSR' : 'FERE' }}
            </button>
          </div>
          <button
            type="button"
            class="mode-btn"
            :aria-label="colorMode === 'light' ? '切换为深色模式' : '切换为浅色模式'"
            @click="toggleMode($event)"
          >
            {{ colorMode === 'light' ? '深色' : '浅色' }}
          </button>
          <a class="btn-cta compact" :href="liveInstallerUrl" rel="noopener">下载</a>
        </div>
      </div>
    </header>

    <main id="top">
      <!-- 01 · HERO -->
      <section class="hero">
        <img
          class="hero-spell-watermark"
          :src="asset(currentTheme.spellAsset)"
          alt=""
          aria-hidden="true"
        />
        <div class="container hero-inner">
          <div class="hero-index-strip mono">
            <span><strong>01</strong> OVERVIEW</span>
            <span>WINDOWS 10/11 X64</span>
            <span>GO 1.27 + MYGO</span>
            <span>CGO_ENABLED=0</span>
            <span>FREE &amp; LOCAL-FIRST</span>
          </div>

          <div class="hero-grid">
            <div>
              <h1 class="hero-title">为 Windows 打造的纯 Go FGO 自动刷本工具。</h1>
              <p class="hero-desc">
                外部截屏识图、内置 Chaldea 编队库、1–N 动态回合与 6
                槽位换人推演、清自由本与四条独立设备通道。仅本地模拟点击与滑动，不注入进程、不修改内存。
              </p>

              <div class="hero-cta-row">
                <a class="btn-cta" :href="liveInstallerUrl" rel="noopener">
                  下载安装包 {{ liveVersion }}
                </a>
                <a
                  class="btn-secondary"
                  :href="LATEST_RELEASE_URL"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub Releases ↗
                </a>
              </div>

              <div class="cmd-bar">
                <code class="cmd-text">
                  <span class="cmd-prompt">PS&gt;</span>{{ INSTALL_PS1_CMD }}
                </code>
                <button type="button" class="cmd-copy mono" @click="copyInstallCmd">
                  {{ copiedCmd ? '已复制' : '复制' }}
                </button>
              </div>

              <div class="hero-specs mono">
                <span>{{ liveInstallerName }} · ~11.5 MB</span>
                <span>·</span>
                <span>支持增量 Delta 自动更新</span>
                <span>·</span>
                <span>兼容 BBchannel 配置导入</span>
              </div>
            </div>

            <!-- 交互式真实界面预览窗 -->
            <div class="showcase-frame">
              <div class="showcase-tabs" role="tablist" aria-label="BB 真实界面预览">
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
                <div>
                  <div class="showcase-meta-title">{{ activeScreen.title }}</div>
                  <div class="showcase-meta-caption">{{ activeScreen.caption }}</div>
                </div>
                <span class="pill-tag mono">{{ activeScreen.meta }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 02 · WORKFLOW -->
      <section id="workflow" class="section alt">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">02</span>
            <span>WORKFLOW · 本地执行闭环</span>
          </div>
          <h2 class="section-title">从 Chaldea 抄轴到周回结算，一步到位。</h2>
          <p class="section-lead">
            每一步都在本机透明运行：导入编队、进本前核验 6 槽位、实时推演换人与退场站位，再由纯 Go
            金字塔 NCC 识图引擎驱动执行。
          </p>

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
              <div>
                <div class="inspector-bar mono">
                  <span>{{ activeStage.turnLabel }}</span>
                  <span>{{ activeStage.codeTag }}</span>
                </div>
                <p class="inspector-detail">{{ activeStage.detail }}</p>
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

      <!-- 03 · THEMES & INTERFACE -->
      <section id="themes" class="section">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">03</span>
            <span>DESIGN SYSTEM · 读取自 ui/theme/*.go</span>
          </div>
          <h2 class="section-title">三套去卡片化主题，点击即刻圆形扩散切换。</h2>
          <p class="section-lead">
            官网直接复用 BB 源码中的六套完整深浅色令牌与 v0.3.9
            圆形扩散过渡动效。点击下方任意主题卡片，直接在本页体验界面结构线、按钮几何形态与深浅色板变化。
          </p>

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
                    <span>源码定义</span>
                    <span class="mono">{{ currentTheme.sourceFile }}</span>
                  </li>
                  <li class="token-kv-row">
                    <span>几何度量</span>
                    <span>{{ currentTheme.radiusLabel }}</span>
                  </li>
                  <li class="token-kv-row">
                    <span>主按钮形态</span>
                    <span>{{ currentTheme.ctaGeometry }}</span>
                  </li>
                  <li class="token-kv-row">
                    <span>分区标题特征</span>
                    <span class="mono">{{ currentTheme.headingPrefix }}</span>
                  </li>
                  <li class="token-kv-row">
                    <span>当前色彩模式</span>
                    <span>{{ colorMode === 'light' ? '浅色（Light）' : '深色（Dark）' }}</span>
                  </li>
                </ul>
              </div>

              <div class="hero-cta-row" style="margin-bottom: 0">
                <button type="button" class="btn-cta compact" @click="toggleMode($event)">
                  切换为{{ colorMode === 'light' ? '深色' : '浅色' }}模式
                </button>
                <span class="mono" style="font-size: 12px; color: var(--text-muted)">
                  380ms 圆形扩散过渡
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 04 · CAPABILITIES -->
      <section id="capabilities" class="section alt">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">04</span>
            <span>CAPABILITIES · 核心工程能力</span>
          </div>
          <h2 class="section-title">面向真实周回与清本场景打磨的五项能力。</h2>
          <p class="section-lead">
            基于实际刷本痛点持续迭代：从 Chaldea 编队导入、换人退场推演到清自由本
            2D/分层地图边界判定，每一处细节都可验证。
          </p>

          <div class="cap-list">
            <article v-for="cap in CAPABILITIES" :key="cap.index" class="cap-row">
              <div class="cap-index mono">{{ cap.index }}</div>
              <div>
                <h3 class="cap-title">{{ cap.title }}</h3>
                <p class="cap-lead">{{ cap.lead }}</p>
                <span class="pill-tag mono">{{ cap.metric }}</span>
              </div>
              <ul class="cap-bullets">
                <li v-for="b in cap.bullets" :key="b">{{ b }}</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <!-- 05 · CHANNELS -->
      <section id="channels" class="section">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">05</span>
            <span>DEVICE BACKENDS · 四条独立通道</span>
          </div>
          <h2 class="section-title">同一套战斗引擎，四条独立 Windows 设备通道。</h2>
          <p class="section-lead">
            所有通道相互独立，连接或截屏失败时显式报错并输出诊断信息，绝不静默降级或偷偷切换后端。
          </p>

          <div class="table-wrap">
            <table class="spec-table">
              <thead>
                <tr>
                  <th>设备通道</th>
                  <th>截屏实现</th>
                  <th>输入实现</th>
                  <th>卡死自动重启</th>
                  <th>适用场景</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="ch in CHANNELS" :key="ch.name">
                  <td>
                    <div class="channel-name-cell">
                      <span>{{ ch.name }}</span>
                      <span class="pill-tag mono" style="width: fit-content">{{ ch.badge }}</span>
                    </div>
                  </td>
                  <td class="mono">{{ ch.capture }}</td>
                  <td>{{ ch.input }}</td>
                  <td>{{ ch.autoRestart }}</td>
                  <td>{{ ch.bestFor }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- 06 · CHANGELOG -->
      <section id="changelog" class="section alt">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">06</span>
            <span>RELEASES · 发布历史与更新声明</span>
          </div>
          <h2 class="section-title">持续演进的更新记录。</h2>
          <p class="section-lead">
            同步自
            <span class="mono">QiYuOr2/BB-release</span> 发布历史与客户端更新声明，所有版本均附带
            <span class="mono">SHA256SUMS</span> 与客户端增量 Delta 更新包。
          </p>

          <div class="filter-row">
            <div class="filter-tabs" role="tablist" aria-label="按版本系列筛选">
              <button
                type="button"
                class="filter-tab"
                :class="{ active: releaseSeries === 'all' }"
                @click="releaseSeries = 'all'"
              >
                全部 ({{ RELEASES.length }})
              </button>
              <button
                type="button"
                class="filter-tab"
                :class="{ active: releaseSeries === 'v0.3' }"
                @click="releaseSeries = 'v0.3'"
              >
                v0.3.x 编队库与稳定化
              </button>
              <button
                type="button"
                class="filter-tab"
                :class="{ active: releaseSeries === 'v0.2' }"
                @click="releaseSeries = 'v0.2'"
              >
                v0.2.x 纯平重构与清自由本
              </button>
              <button
                type="button"
                class="filter-tab"
                :class="{ active: releaseSeries === 'v0.1' }"
                @click="releaseSeries = 'v0.1'"
              >
                v0.1.x 初始架构与推演
              </button>
            </div>

            <a
              class="text-link mono"
              :href="GITHUB_RELEASES_URL"
              target="_blank"
              rel="noopener noreferrer"
            >
              查看全部 GitHub Releases ↗
            </a>
          </div>

          <div class="release-list">
            <article v-for="rel in filteredReleases" :key="rel.tag" class="release-item">
              <button
                type="button"
                class="release-header"
                :aria-expanded="Boolean(expandedTags[rel.tag])"
                @click="toggleRelease(rel.tag)"
              >
                <span class="release-tag mono">{{ rel.tag }}</span>
                <span class="release-headline">{{ rel.headline }}</span>
                <span class="release-meta mono">
                  <span>{{ rel.date }}</span>
                  <span>{{ rel.installerSizeMB }}</span>
                  <span>{{ expandedTags[rel.tag] ? '−' : '+' }}</span>
                </span>
              </button>

              <div v-if="expandedTags[rel.tag]" class="release-body">
                <ul>
                  <li v-for="item in rel.highlights" :key="item">{{ item }}</li>
                </ul>
                <div class="release-links mono">
                  <a
                    class="text-link"
                    :href="`https://github.com/${REPO_SLUG}/releases/tag/${rel.tag}`"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Release 说明 ↗
                  </a>
                  <a
                    class="text-link"
                    :href="`https://github.com/${REPO_SLUG}/releases/download/${rel.tag}/${rel.installerName}`"
                    rel="noopener"
                  >
                    下载 {{ rel.installerName }}
                  </a>
                  <span v-if="rel.hasDelta" style="color: var(--text-muted)">
                    含客户端增量 .delta 更新包
                  </span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 07 · FAQ -->
      <section id="faq" class="section">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">07</span>
            <span>FAQ &amp; BOUNDARIES · 使用前常见疑问</span>
          </div>
          <h2 class="section-title">安装与使用前的关键说明。</h2>

          <div class="faq-list">
            <div v-for="item in FAQS" :key="item.index" class="faq-item">
              <button
                type="button"
                class="faq-trigger"
                :aria-expanded="openFaqIndex === item.index"
                @click="toggleFaq(item.index)"
              >
                <span class="faq-num mono">{{ item.index }}</span>
                <span class="faq-q">{{ item.question }}</span>
                <span class="faq-plus mono">{{ openFaqIndex === item.index ? '−' : '+' }}</span>
              </button>
              <p v-if="openFaqIndex === item.index" class="faq-a">{{ item.answer }}</p>
            </div>
          </div>
        </div>
      </section>

      <!-- 底部 CTA -->
      <section class="section alt">
        <div class="container closing-cta">
          <div>
            <h2 class="section-title" style="margin-bottom: 6px">立即获取 BB {{ liveVersion }}</h2>
            <p style="margin: 0; color: var(--text-secondary)">
              Windows 10/11 (x64) 单安装包开箱即用，客户端内置检查更新与增量升级。
            </p>
          </div>
          <div class="hero-cta-row" style="margin-bottom: 0">
            <a class="btn-cta" :href="liveInstallerUrl" rel="noopener">
              下载 {{ liveInstallerName }}
            </a>
            <a
              class="btn-secondary"
              :href="GITHUB_RELEASES_URL"
              target="_blank"
              rel="noopener noreferrer"
            >
              全部版本与校验和 ↗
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
            <p style="margin: 0; max-width: 420px; line-height: 1.65">
              本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。
            </p>
          </div>

          <div>
            <h3 class="footer-col-title mono">分发与源码</h3>
            <ul class="footer-links">
              <li>
                <a :href="LATEST_RELEASE_URL" target="_blank" rel="noopener noreferrer"
                  >最新版本下载</a
                >
              </li>
              <li>
                <a :href="GITHUB_RELEASES_URL" target="_blank" rel="noopener noreferrer"
                  >BB-release 发布仓库</a
                >
              </li>
              <li>
                <a href="https://github.com/QiYuOr2" target="_blank" rel="noopener noreferrer"
                  >作者主页 · QiYuOr2</a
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
                  >BBchannel（功能与配置参考）</a
                >
              </li>
              <li>
                <a href="http://www.chaldea.center/zh/" target="_blank" rel="noopener noreferrer"
                  >Chaldea Center</a
                >
                ·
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
                · 乱涂乱画ben（动画指针）
              </li>
            </ul>
          </div>
        </div>

        <div class="footer-bottom mono">
          <span>BB · PURE GO FGO AUTO-FARMING WORKBENCH</span>
          <span>VUE 3 + VITE-PLUS SSG · © 2026 QIYUOR2</span>
        </div>
      </div>
    </footer>
  </div>
</template>
