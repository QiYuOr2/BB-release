export type ReleaseSeries = 'all' | 'v0.3' | 'v0.2' | 'v0.1';

export interface ReleaseEntry {
  tag: string;
  date: string;
  series: Exclude<ReleaseSeries, 'all'>;
  headline: string;
  installerName: string;
  installerSizeMB: string;
  hasDelta: boolean;
  highlights: string[];
}

export const LATEST_VERSION = 'v0.3.9';
export const REPO_SLUG = 'QiYuOr2/BB-release';
export const GITHUB_RELEASES_URL = `https://github.com/${REPO_SLUG}/releases`;
export const LATEST_RELEASE_URL = `https://github.com/${REPO_SLUG}/releases/latest`;
export const LATEST_INSTALLER_URL = `https://github.com/${REPO_SLUG}/releases/download/${LATEST_VERSION}/bb-setup-0.3.9-amd64.exe`;
export const INSTALL_PS1_CMD = `irm https://github.com/${REPO_SLUG}/releases/latest/download/install.ps1 | iex`;

export const RELEASES: ReleaseEntry[] = [
  {
    tag: 'v0.3.9',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '主题切换圆形扩散过渡动效',
    installerName: 'bb-setup-0.3.9-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '点击界面风格卡片或切换深浅色模式时，从实际点击位置以 380ms 平滑圆形扩散显露新主题（单帧快照 + EvenOdd 镂空裁切）。',
      '不阻塞交互、动画结束自动释放位图，并严格遵循系统「减弱动态效果」设置。',
    ],
  },
  {
    tag: 'v0.3.8',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '进本前编队校验稳态等待与失败截图排障',
    installerName: 'bb-setup-0.3.8-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '进入「队伍确认」界面后增加 350ms 切页稳态等待，单槽从者或通常礼装首次未命中时间隔 450ms 复拍重验 1 次，消除切页过渡帧误报。',
      '复检仍失败时自动保存整屏与失败槽位裁切图至本地 BB/debug/ 目录并在日志输出路径。',
    ],
  },
  {
    tag: 'v0.3.7',
    date: '2026-12-09',
    series: 'v0.3',
    headline: 'EXTRA Record 宝具金高亮与方向性页面过渡',
    installerName: 'bb-setup-0.3.7-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '调整 EXTRA Record 主题下「宝具」选中按钮高亮色为品牌金色（AccentGold + GoldInk），与顶部指示条及助战标识统一。',
      '新增顶栏 Tab 指示条平滑滑动与主内容区纯位移 Pose 方向性页面切换过渡，兼顾流畅度与滚动性能。',
    ],
  },
  {
    tag: 'v0.3.6',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '编队校验诊断日志与 276/286px 双宽校准',
    installerName: 'bb-setup-0.3.6-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '从者立绘匹配优先使用实机更贴合的 276px 基准宽（未命中回退 286px），并在校验失败时于运行日志输出目标 ID/职阶、分辨率与 1–4 破各阶段得分。',
      '修复运行日志页时间戳与标签间距过宽的问题，保持紧凑对齐与长文本自动换行。',
    ],
  },
  {
    tag: 'v0.3.5',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '1–4 破立绘预缓存与清自由本断点续扫',
    installerName: 'bb-setup-0.3.5-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '新增立绘下载退避重试与启动后台预缓存 1–4 破立绘；拉取失败时在日志与弹窗明确提示，绝不静默回落。',
      '修复清自由本因验队中断点击「强制开始」后重置扫图位置的问题，续跑自动恢复原遍历进度与方向。',
    ],
  },
  {
    tag: 'v0.3.4',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '清自由本通用 2D 地图刚体聚类边界判定',
    installerName: 'bb-setup-0.3.4-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      'DetectMapShift 升级为「4×3 零位移网格稳态校验 + 6 锚块多数投票与刚体位移聚类」，消除局部粒子/光环动效引发的误报。',
      '拖动后增加方向一致性校验、850ms 惯性回弹等待及小位移二次复验，彻底解决触边空滑。',
    ],
  },
  {
    tag: 'v0.3.3',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '2.7 分层地图判定收紧与 2D 扫描状态锁',
    installerName: 'bb-setup-0.3.3-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '收紧 2.7 多层地图右侧边栏判定条件，避免蓝海/蓝天背景误触发分层逻辑，并为 2D 扫描增加状态锁。',
    ],
  },
  {
    tag: 'v0.3.2',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '技能启动宽限期与 2D 地图多通道安全拖动',
    installerName: 'bb-setup-0.3.2-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '新增 900ms 技能启动宽限期（150ms 轮询，检测到 attack.png 消失立即退出），消除按钮淡出期误报重试，并将动画结束稳定间隔收紧至 120ms。',
      '2D 地图归位与蛇形扫描全面改用避开底部 HUD 的多通道安全拖动。',
    ],
  },
  {
    tag: 'v0.3.1',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '技能解锁缓冲补点与中途续关回合纠偏',
    installerName: 'bb-setup-0.3.1-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '技能动画结束恢复攻击按钮后增加 250ms 稳定缓冲，首帧未进入动画且无冷却提示时自动补点重试 1 次。',
      '回合与波次数字识别新增亮背景自适应高阈值回退，强制以当前波次作为回合下界纠偏。',
    ],
  },
  {
    tag: 'v0.3.0',
    date: '2026-12-09',
    series: 'v0.3',
    headline: '应用内 Chaldea 编队库、自动编队校验与分支技能',
    installerName: 'bb-setup-0.3.0-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '内置 chaldea.center 国/日服编队库：三步导航、本地持久化缓存、队伍 ID / 分享链接 / Laplace v2 直达解析、6 槽位预览一键导入与全球/国内镜像切换。',
      '新增自动编队与进本前编队校验（支持异常弹窗「强制开始」）、2/3 选 1 分支/变色技能选择与同回合内切换敌方目标。',
      'Chaldea 三级列表接入 ui.List 虚拟化渲染，磁盘图片缓存移入后台协程解码，升级 mygo 至 v1.0.0-beta.9。',
    ],
  },
  {
    tag: 'v0.2.1',
    date: '2026-12-08',
    series: 'v0.2',
    headline: '清自由本模式、助战全流程完善与宝具三同色连携',
    installerName: 'bb-setup-0.2.1-amd64.exe',
    installerSizeMB: '11.2 MB',
    hasDelta: true,
    highlights: [
      '新增「清自由本」模式，适配普通 2D、奏四竖高与 2.7 九层分层地图自动扫图清未首通自由本。',
      '完善助战职阶切换、列表更新 10 秒冷却处理；补全 448 名国服从者权威宝具色并纳入三同色连携计算。',
      '运行日志补齐全部 12 类标签并支持相邻重复自动折叠为 × N；全仓改为精确图鉴 ID 匹配杜绝同名异职阶串图。',
    ],
  },
  {
    tag: 'v0.2.0',
    date: '2026-12-08',
    series: 'v0.2',
    headline: '三套零荧光纯平主题与 840×640 紧凑布局重构',
    installerName: 'bb-setup-0.2.0-amd64.exe',
    installerSizeMB: '11.1 MB',
    hasDelta: true,
    highlights: [
      '重构三套去卡片化纯平主题（默认 / Samurai Remnant / EXTRA Record），内嵌三套官方主人公令咒图标与背景暗纹。',
      '御主礼装切换移至回合编排左下角并与 M1/M2/M3 合并交互；宝具支持按点击顺序排序，每回合出卡策略支持独立覆盖与一键重置。',
    ],
  },
  {
    tag: 'v0.1.5',
    date: '2026-12-08',
    series: 'v0.1',
    headline: '统一 6 槽位换人与宝具/技能退场实时站位推演',
    installerName: 'bb-setup-0.1.5-amd64.exe',
    installerSizeMB: '11.0 MB',
    hasDelta: true,
    highlights: [
      '实现 6 槽位实时站位推演，支持连续多次御主 Order Change 换人，完整覆盖阿拉什、陈宫、哈贝特洛特、泳装克洛伊等退场/献祭机制。',
      '支持动作队列行内切换「退场 / 不退场」及右键任意前排从者手动设置回合末退场。',
    ],
  },
  {
    tag: 'v0.1.4',
    date: '2026-12-08',
    series: 'v0.1',
    headline: '常用从者/礼装置顶、内联御主礼装抽屉与 BB 主题动画指针',
    installerName: 'bb-setup-0.1.4-amd64.exe',
    installerSizeMB: '11.0 MB',
    hasDelta: true,
    highlights: [
      '从者与礼装抽屉支持右键设为常用置顶持久化；御主礼装改为 2×2 内联抽屉展示全量 26 套礼装与 3 技能搜索。',
      '内置 13 枚 BB 主题动画鼠标指针（作者：乱涂乱画ben），仅在 BB 窗口内生效且可随时开关。',
    ],
  },
  {
    tag: 'v0.1.0',
    date: '2026-12-08',
    series: 'v0.1',
    headline: '首个公开发布版本：纯 Go 零 CGO 识图与四条独立设备通道',
    installerName: 'bb-setup-0.1.0-amd64.exe',
    installerSizeMB: '10.9 MB',
    hasDelta: false,
    highlights: [
      '四条独立 Windows 设备通道（雷电高速、ADB、MuMu 高速、Win32 窗口）、纯 Go 金字塔 NCC 识图与内置离线模板。',
      '1×6 编队与动态 1–N 回合编排、BBchannel 配置兼容导入、自动吃苹果、满羁绊停止与签名自动更新。',
    ],
  },
];
