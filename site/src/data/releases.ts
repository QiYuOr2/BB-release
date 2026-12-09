export type ReleaseSeries = 'all' | 'v0.3' | 'v0.2' | 'v0.1';

export interface ReleaseEntry {
  tag: string;
  date: string;
  series: Exclude<ReleaseSeries, 'all'>;
  headline: string;
  installerName: string;
  installerUrl: string;
  installerSizeMB: string;
  hasDelta: boolean;
  highlights: string[];
}

export const REPO_SLUG = 'QiYuOr2/BB-release';
export const GITHUB_RELEASES_URL = `https://github.com/${REPO_SLUG}/releases`;
export const LATEST_RELEASE_URL = `https://github.com/${REPO_SLUG}/releases/latest`;
export const INSTALL_PS1_CMD = `irm https://github.com/${REPO_SLUG}/releases/latest/download/install.ps1 | iex`;

const dlUrl = (tag: string, file: string) =>
  `https://github.com/${REPO_SLUG}/releases/download/${tag}/${file}`;

export const FALLBACK_RELEASES: ReleaseEntry[] = [
  {
    tag: 'v0.3.11',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '顶栏 Tab 零重建切换、离屏图层缓存与日志虚拟列表',
    installerName: 'bb-setup-0.3.11-amd64.exe',
    installerUrl: dlUrl('v0.3.11', 'bb-setup-0.3.11-amd64.exe'),
    installerSizeMB: '11.9 MB',
    hasDelta: true,
    highlights: [
      '4 个主页面改为首次访问懒挂载 + Hidden 保活，切换改用离屏图层缓存与 150ms ±12px 平滑微位移淡入。',
      '修复 TopNavTabsReactive 指示条重绘订阅并消除顶栏重排；运行日志列表接入 ui.List 虚拟化渲染，「关于 BB」更新状态独立局部刷新。',
    ],
  },
  {
    tag: 'v0.3.10',
    date: '2026-12-09',
    series: 'v0.3',
    headline: 'GPU 片段着色器圆形扩散切换与持久化顶栏导航',
    installerName: 'bb-setup-0.3.10-amd64.exe',
    installerUrl: dlUrl('v0.3.10', 'bb-setup-0.3.10-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '主题切换圆形扩散动效改用预编译 GPU 片段着色器（smoothstep 抗锯齿）与 400ms 由慢到快缓动曲线，消除切换掉帧。',
      '新增 TopNavTabsReactive 持久化导航栏，指示条改为纯绘制驱动（零逐帧重排），显著提升跨 Tab 切换跟手度。',
    ],
  },
  {
    tag: 'v0.3.9',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '主题切换圆形扩散过渡动效',
    installerName: 'bb-setup-0.3.9-amd64.exe',
    installerUrl: dlUrl('v0.3.9', 'bb-setup-0.3.9-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '点击界面风格卡片或切换深浅色模式时，从实际点击位置平滑圆形扩散显露新主题，并遵循系统「减弱动态效果」设置。',
    ],
  },
  {
    tag: 'v0.3.8',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '进本前编队校验稳态等待与失败截图排障',
    installerName: 'bb-setup-0.3.8-amd64.exe',
    installerUrl: dlUrl('v0.3.8', 'bb-setup-0.3.8-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '进入「队伍确认」后增加 350ms 稳态等待与 450ms 单次复拍重验，失败时自动保存整屏与失败槽位至 BB/debug/。',
    ],
  },
  {
    tag: 'v0.3.7',
    date: '2026-12-09',
    series: 'v0.3',
    headline: 'EXTRA Record 宝具金高亮与方向性页面过渡',
    installerName: 'bb-setup-0.3.7-amd64.exe',
    installerUrl: dlUrl('v0.3.7', 'bb-setup-0.3.7-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      'EXTRA Record 主题宝具选中高亮统一为品牌金色；新增顶栏指示条平滑滑动与纯位移方向性页面切换过渡。',
    ],
  },
  {
    tag: 'v0.3.6',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '编队校验诊断日志与 276/286px 双宽校准',
    installerName: 'bb-setup-0.3.6-amd64.exe',
    installerUrl: dlUrl('v0.3.6', 'bb-setup-0.3.6-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '从者立绘匹配优先 276px（回退 286px），校验失败输出完整阶段得分与诊断信息；修复运行日志时间戳间距过宽。',
    ],
  },
  {
    tag: 'v0.3.5',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '1–4 破立绘预缓存与清自由本断点续扫',
    installerName: 'bb-setup-0.3.5-amd64.exe',
    installerUrl: dlUrl('v0.3.5', 'bb-setup-0.3.5-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '启动后台预缓存 1–4 破立绘并支持下载退避重试；清自由本验队中断「强制开始」后保留原扫图进度与方向。',
    ],
  },
  {
    tag: 'v0.3.4',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '清自由本通用 2D 地图刚体聚类边界判定',
    installerName: 'bb-setup-0.3.4-amd64.exe',
    installerUrl: dlUrl('v0.3.4', 'bb-setup-0.3.4-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      'DetectMapShift 升级为 4×3 零位移网格 + 6 锚块刚体位移聚类，配合 850ms 回弹等待与二次复验，消除触边空滑。',
    ],
  },
  {
    tag: 'v0.3.0',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '应用内 Chaldea 编队库、自动编队校验与分支技能',
    installerName: 'bb-setup-0.3.0-amd64.exe',
    installerUrl: dlUrl('v0.3.0', 'bb-setup-0.3.0-amd64.exe'),
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '内置 chaldea.center 国/日服编队库：三步导航、Laplace v2 直达解析、全球直连/国内镜像切换与一键导入。',
      '新增自动编队与进本前编队校验、2/3 选 1 分支变色技能选择、同回合内切换敌方目标，列表全面接入 ui.List 虚拟化。',
    ],
  },
  {
    tag: 'v0.2.1',
    date: '2026-12-08',
    series: 'v0.2',
    headline: '清自由本模式、助战全流程完善与宝具三同色连携',
    installerName: 'bb-setup-0.2.1-amd64.exe',
    installerUrl: dlUrl('v0.2.1', 'bb-setup-0.2.1-amd64.exe'),
    installerSizeMB: '11.2 MB',
    hasDelta: true,
    highlights: [
      '新增「清自由本」模式（2D / 奏四竖高 / 2.7 九层分层地图），补全 448 名国服从者权威宝具色并纳入三同色连携计算。',
      '运行日志补齐全部 12 类标签并支持相邻重复折叠为 × N；全仓改为精确图鉴 ID 匹配杜绝同名异职阶串图。',
    ],
  },
  {
    tag: 'v0.2.0',
    date: '2026-12-08',
    series: 'v0.2',
    headline: '三套零荧光纯平主题与 840×640 紧凑布局重构',
    installerName: 'bb-setup-0.2.0-amd64.exe',
    installerUrl: dlUrl('v0.2.0', 'bb-setup-0.2.0-amd64.exe'),
    installerSizeMB: '11.1 MB',
    hasDelta: true,
    highlights: [
      '重构三套去卡片化纯平主题（默认 / Samurai Remnant / EXTRA Record），内嵌三套官方主人公令咒图标与背景暗纹。',
      '御主礼装与 M1/M2/M3 合并至左下角；宝具支持按点击排序，每回合出卡策略支持独立覆盖与一键重置。',
    ],
  },
  {
    tag: 'v0.1.5',
    date: '2026-12-08',
    series: 'v0.1',
    headline: '统一 6 槽位换人与宝具/技能退场实时站位推演',
    installerName: 'bb-setup-0.1.5-amd64.exe',
    installerUrl: dlUrl('v0.1.5', 'bb-setup-0.1.5-amd64.exe'),
    installerSizeMB: '11.0 MB',
    hasDelta: true,
    highlights: [
      '实现 6 槽位实时站位推演，支持连续多次 Order Change 换人及阿拉什、陈宫、哈贝特洛特等宝具/技能退场机制。',
    ],
  },
  {
    tag: 'v0.1.4',
    date: '2026-12-08',
    series: 'v0.1',
    headline: '常用从者/礼装置顶、内联御主礼装抽屉与 BB 动画指针',
    installerName: 'bb-setup-0.1.4-amd64.exe',
    installerUrl: dlUrl('v0.1.4', 'bb-setup-0.1.4-amd64.exe'),
    installerSizeMB: '11.0 MB',
    hasDelta: true,
    highlights: [
      '从者/礼装支持右键常用置顶持久化；御主礼装改为 2×2 内联抽屉；内置 13 枚仅在窗口内生效的 BB 动画指针（乱涂乱画ben）。',
    ],
  },
  {
    tag: 'v0.1.0',
    date: '2026-12-08',
    series: 'v0.1',
    headline: '首个公开发布版本：纯 Go 零 CGO 识图与四条独立设备通道',
    installerName: 'bb-setup-0.1.0-amd64.exe',
    installerUrl: dlUrl('v0.1.0', 'bb-setup-0.1.0-amd64.exe'),
    installerSizeMB: '10.9 MB',
    hasDelta: false,
    highlights: [
      '四条独立 Windows 设备通道（雷电高速 / ADB / MuMu 高速 / Win32）、纯 Go 金字塔 NCC 识图、BBchannel 配置导入与自动更新。',
    ],
  },
];

export const LATEST_VERSION = FALLBACK_RELEASES[0].tag;
export const LATEST_INSTALLER_URL = FALLBACK_RELEASES[0].installerUrl;
export const RELEASES = FALLBACK_RELEASES;
