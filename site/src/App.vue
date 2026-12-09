<script setup lang="ts">
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Download,
  Moon,
  Sun,
  Terminal,
} from 'kubai-icons-vue/line';
import { computed, onMounted, ref } from 'vue';
import DemoChaldeaPicker from './components/DemoChaldeaPicker.vue';
import DemoFarmingControls from './components/DemoFarmingControls.vue';
import DemoLineupComposer from './components/DemoLineupComposer.vue';
import DemoThemePlayground from './components/DemoThemePlayground.vue';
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
import { CHANNELS, FAQS } from './data/siteContent';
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
    if (data.tag_name) liveVersion.value = data.tag_name;
    const exe = data.assets?.find((a) => a.name.startsWith('bb-setup-') && a.name.endsWith('.exe'));
    if (exe) {
      liveInstallerUrl.value = exe.browser_download_url;
      liveInstallerName.value = exe.name;
    }
  } catch {
    // 保留构建期预渲染的最新版本
  }
});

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

type CapabilityKind = 'chaldea' | 'farming' | 'themes';
const activeKind = ref<CapabilityKind>('chaldea');
const kindTabs: { id: CapabilityKind; label: string; desc: string; tag: string; status: string }[] =
  [
    {
      id: 'chaldea',
      label: 'Chaldea 编队库',
      desc: '国/日服切换、关键词筛选、全球直连/国内镜像切换与一键导入 6 槽位及回合操作轴。',
      tag: 'internal/chaldea',
      status: 'Agent › 已加载 chaldea.center 编队库 · 支持 Laplace v2 直达解析',
    },
    {
      id: 'farming',
      label: '刷本参数与运行日志',
      desc: '切换「清自由本」自动置灰目标次数；12 类日志标签筛选与相邻重复自动折叠为 × N。',
      tag: 'internal/flow',
      status: 'Runner › 纯 Go 金字塔 NCC 识图 · 4 核并发限幅 · 失败留证 BB/debug/',
    },
    {
      id: 'themes',
      label: '三套纯平主题样本',
      desc: '同步自 ui/theme/*.go，点击切换全站与实时控件样本，体验 v0.3.10 同款 400ms 圆形扩散过渡。',
      tag: 'ui/theme/*.go',
      status: 'Theme › GPU 片段着色器 400ms 圆形扩散 · 零卡片 1px 细线规范',
    },
  ];
const currentKindMeta = computed(
  () => kindTabs.find((k) => k.id === activeKind.value) ?? kindTabs[0],
);

const releaseSeries = ref<ReleaseSeries>('all');
const filteredReleases = computed(() =>
  releaseSeries.value === 'all'
    ? RELEASES
    : RELEASES.filter((r) => r.series === releaseSeries.value),
);
const expandedTags = ref<Record<string, boolean>>({
  'v0.3.10': true,
  'v0.3.0': true,
});
function toggleRelease(tag: string) {
  expandedTags.value[tag] = !expandedTags.value[tag];
}

const openFaqIndex = ref<string | null>('01');
function toggleFaq(idx: string) {
  openFaqIndex.value = openFaqIndex.value === idx ? null : idx;
}
</script>

<template>
  <div class="site-shell">
    <!-- 顶部吸顶栏（复刻 artideck 极简 1px 底线 + / 分隔导航） -->
    <header class="topbar">
      <div class="container topbar-inner">
        <div class="topbar-left">
          <a class="brand" href="#top" aria-label="BB 首页">
            <img class="brand-logo" :src="asset('logo.svg')" alt="BB Logo" width="22" height="22" />
            <span class="brand-name">BB</span>
            <span class="version-pill mono">
              <span class="live-dot" aria-hidden="true"></span>
              {{ liveVersion }}
            </span>
          </a>
          <span class="nav-slash mono" aria-hidden="true">/</span>
          <nav class="nav-links" aria-label="主导航">
            <a href="#composer">回合推演</a>
            <a href="#capabilities">能力演示</a>
            <a href="#channels">设备通道</a>
            <a href="#changelog">更新日志</a>
            <a href="#faq">常见问题</a>
          </nav>
        </div>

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
            :aria-label="colorMode === 'light' ? '切换为深色模式' : '切换为浅色模式'"
            @click="toggleMode($event)"
          >
            <Moon v-if="colorMode === 'light'" :size="15" />
            <Sun v-else :size="15" />
          </button>
          <a class="btn-cta compact" :href="liveInstallerUrl" rel="noopener">
            <Download :size="14" />
            <span>下载</span>
          </a>
        </div>
      </div>
    </header>

    <main id="top">
      <!-- HERO：居中排版 + 64px 制图网格 & 刻度尺 + 深色命令行胶囊 + 单张宣传总览图 -->
      <section class="hero drafting-grid">
        <div class="ruler-ticks" aria-hidden="true"></div>
        <img
          class="hero-spell-watermark"
          :src="asset(currentTheme.spellAsset)"
          alt=""
          aria-hidden="true"
        />
        <div class="container hero-inner">
          <div class="hero-center">
            <div class="hero-kicker mono">
              <span>WINDOWS 10/11 X64</span>
              <span>·</span>
              <span>GO 1.27 + MYGO</span>
              <span>·</span>
              <span>CGO_ENABLED=0</span>
            </div>

            <h1 class="hero-title">FGO 自动刷本工具</h1>

            <p class="hero-desc">
              纯 Go 外部识图、内置 Chaldea 编队库、1–N 动态回合与 6
              槽位换人推演、清自由本与四条独立设备通道。仅本地模拟点击与滑动，不注入进程，不改内存。
            </p>

            <div class="hero-cta-row">
              <a class="btn-cta" :href="liveInstallerUrl" rel="noopener">
                <Download :size="15" />
                <span>下载安装包 {{ liveVersion }}</span>
              </a>
              <a
                class="btn-secondary"
                :href="LATEST_RELEASE_URL"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>GitHub Releases</span>
                <ArrowUpRight :size="15" />
              </a>
            </div>

            <div class="cmd-bar cmd-bar-dark">
              <Terminal :size="14" class="cmd-icon" />
              <code class="cmd-text">{{ INSTALL_PS1_CMD }}</code>
              <button type="button" class="cmd-copy" @click="copyInstallCmd">
                <Check v-if="copiedCmd" :size="13" />
                <Copy v-else :size="13" />
                <span>{{ copiedCmd ? '已复制' : '复制' }}</span>
              </button>
            </div>

            <div class="hero-specs mono">
              <span>{{ liveInstallerName }} (~11.5 MB)</span>
              <span>·</span>
              <span>增量 Delta 自动更新</span>
              <span>·</span>
              <span>兼容 BBchannel 配置</span>
            </div>
          </div>

          <!-- 全站唯一一张整体宣传截图（四角带制图对位角标） -->
          <div class="reg-frame hero-overview-wrap">
            <span class="reg-corner tl" aria-hidden="true"></span>
            <span class="reg-corner tr" aria-hidden="true"></span>
            <span class="reg-corner bl" aria-hidden="true"></span>
            <span class="reg-corner br" aria-hidden="true"></span>
            <figure class="hero-overview-shot">
              <img
                :src="asset('screenshots/tactile-light.png')"
                alt="BB Windows 桌面客户端主界面总览"
                width="840"
                height="640"
              />
            </figure>
          </div>
        </div>
      </section>

      <!-- 01 · 深色高反差斜切交互带（复刻 artideck Round trip 明暗节奏） -->
      <section id="composer" class="rift-section">
        <div class="rift-band">
          <div class="container">
            <div class="rift-header">
              <div>
                <div class="section-kicker mono rift-kicker">
                  <span class="rift-num">01</span>
                  <span>LIVE COMPOSER · 6 槽位实时换人推演</span>
                </div>
                <h2 class="rift-title">点一下换人，前后排与操作轴实时联动。</h2>
              </div>
              <p class="rift-lead">
                直接复刻 BB 桌面端回合编排器：点击「触发 Order Change」观察前排 2 号位与后排 4
                号位实时对调，点击任意技能、宝具顺位、分支选项或底部色卡策略修改当回合队列。
              </p>
            </div>

            <DemoLineupComposer />

            <div class="rift-steps mono">
              <span><strong>01</strong> 编排技能与宝具</span>
              <span><strong>02</strong> Order Change 换人</span>
              <span><strong>03</strong> 6 槽位站位实时推演</span>
              <span><strong>04</strong> 本地纯 Go NCC 执行</span>
            </div>
          </div>
        </div>
      </section>

      <!-- 02 · 3D 景深切换交互舞台（复刻 artideck Eight live formats：分段胶囊 + 四角对位角标 + 底部终端条） -->
      <section id="capabilities" class="section">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">02</span>
            <span>INTERACTIVE MODULES · Web 复刻核心界面</span>
          </div>
          <h2 class="section-title">细节能力，直接上手体验。</h2>
          <p class="section-lead">{{ currentKindMeta.desc }}</p>

          <div class="kind-bar">
            <div class="kind-pill-tray" role="tablist" aria-label="核心能力交互演示">
              <button
                v-for="tab in kindTabs"
                :key="tab.id"
                type="button"
                role="tab"
                class="kind-pill-btn"
                :class="{ active: activeKind === tab.id }"
                :aria-selected="activeKind === tab.id"
                @click="activeKind = tab.id"
              >
                {{ tab.label }}
              </button>
            </div>
            <span class="pill-tag mono">{{ currentKindMeta.tag }}</span>
          </div>

          <div class="reg-frame">
            <span class="reg-corner tl" aria-hidden="true"></span>
            <span class="reg-corner tr" aria-hidden="true"></span>
            <span class="reg-corner bl" aria-hidden="true"></span>
            <span class="reg-corner br" aria-hidden="true"></span>
            <div :key="activeKind" class="kind-stage">
              <DemoChaldeaPicker v-if="activeKind === 'chaldea'" />
              <DemoFarmingControls v-else-if="activeKind === 'farming'" />
              <DemoThemePlayground v-else />
            </div>
          </div>

          <div class="stage-terminal-bar mono">
            <span class="live-dot" aria-hidden="true"></span>
            <span>{{ currentKindMeta.status }}</span>
          </div>
        </div>
      </section>

      <!-- 03 · 四条独立设备通道 -->
      <section id="channels" class="section alt">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">03</span>
            <span>DEVICE BACKENDS · 四条独立通道</span>
          </div>
          <h2 class="section-title">四条独立 Windows 设备通道。</h2>
          <p class="section-lead">
            各通道完全独立，连接或截屏失败时显式报错，绝不静默降级或自动切换。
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
                  <td style="white-space: nowrap">{{ ch.autoRestart }}</td>
                  <td>{{ ch.bestFor }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- 04 · 发布历史 -->
      <section id="changelog" class="section">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">04</span>
            <span>RELEASES · 发布历史与更新声明</span>
          </div>
          <h2 class="section-title">更新记录</h2>
          <p class="section-lead">
            同步自 <span class="mono">QiYuOr2/BB-release</span>，所有版本均附带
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
                v0.3.x
              </button>
              <button
                type="button"
                class="filter-tab"
                :class="{ active: releaseSeries === 'v0.2' }"
                @click="releaseSeries = 'v0.2'"
              >
                v0.2.x
              </button>
              <button
                type="button"
                class="filter-tab"
                :class="{ active: releaseSeries === 'v0.1' }"
                @click="releaseSeries = 'v0.1'"
              >
                v0.1.x
              </button>
            </div>

            <a
              class="text-link mono"
              :href="GITHUB_RELEASES_URL"
              target="_blank"
              rel="noopener noreferrer"
            >
              全部 GitHub Releases ↗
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
                  <ChevronDown
                    :size="15"
                    class="chevron"
                    :class="{ open: expandedTags[rel.tag] }"
                  />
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
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- 05 · 常见问题 + 深色底部 CTA 卡片 -->
      <section id="faq" class="section alt">
        <div class="container section-inner">
          <div class="section-kicker mono">
            <span class="section-num">05</span>
            <span>FAQ · 常见问题</span>
          </div>
          <h2 class="section-title">使用前说明</h2>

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
                <ChevronDown
                  :size="16"
                  class="chevron"
                  :class="{ open: openFaqIndex === item.index }"
                />
              </button>
              <p v-if="openFaqIndex === item.index" class="faq-a">{{ item.answer }}</p>
            </div>
          </div>

          <!-- 复刻 artideck 深色收尾 CTA 卡片 -->
          <div class="closing-dark-card">
            <div>
              <h2 class="closing-dark-title">立即开始使用 BB {{ liveVersion }}</h2>
              <p class="closing-dark-desc">
                Windows 10/11 (x64) 单安装包开箱即用，支持客户端内一键增量升级。
              </p>
            </div>
            <div class="closing-dark-actions">
              <a class="closing-btn-light" :href="liveInstallerUrl" rel="noopener">
                <Download :size="15" />
                <span>下载 {{ liveInstallerName }}</span>
              </a>
              <a
                class="closing-btn-ghost"
                :href="GITHUB_RELEASES_URL"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Releases</span>
                <ArrowUpRight :size="15" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- Footer + 建筑感水印底带 -->
    <footer class="footer">
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="brand" style="margin-bottom: 10px">
              <img class="brand-logo" :src="asset('logo.svg')" alt="BB" width="22" height="22" />
              <span class="brand-name">BB</span>
            </div>
            <p style="margin: 0 0 12px; max-width: 420px; line-height: 1.65">
              本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。
            </p>
            <span class="version-pill mono">
              <span class="live-dot" aria-hidden="true"></span>
              Local-first · 纯 Go 零 CGO
            </span>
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
      </div>

      <div class="footer-watermark-band drafting-grid">
        <div class="container footer-watermark-inner">
          <span class="footer-watermark-tag mono">BB · MOONCELL WORKBENCH · {{ liveVersion }}</span>
          <div class="footer-watermark-word" aria-hidden="true">BB</div>
          <div class="footer-bottom mono">
            <span>© 2026 QIYUOR2</span>
            <span>VUE 3 + VITE-PLUS SSG</span>
          </div>
        </div>
      </div>
    </footer>
  </div>
</template>
