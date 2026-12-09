export interface ReleaseEntry {
  tag: string;
  date: string;
  headline: string;
  installerName: string;
  installerSizeMB: string;
  hasDelta: boolean;
  highlights: string[];
}

export const LATEST_VERSION = 'v0.3.10';
export const REPO_SLUG = 'QiYuOr2/BB-release';
export const GITHUB_RELEASES_URL = `https://github.com/${REPO_SLUG}/releases`;
export const LATEST_RELEASE_URL = `https://github.com/${REPO_SLUG}/releases/latest`;
export const LATEST_INSTALLER_URL = `https://github.com/${REPO_SLUG}/releases/download/${LATEST_VERSION}/bb-setup-0.3.10-amd64.exe`;
export const INSTALL_PS1_CMD = `irm https://github.com/${REPO_SLUG}/releases/latest/download/install.ps1 | iex`;

export const RELEASES: ReleaseEntry[] = [
  {
    tag: 'v0.3.10',
    date: '2026-12-09',
    headline: '主题扩散动效 GPU 加速与顶栏切换流畅度优化',
    installerName: 'bb-setup-0.3.10-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '主题切换圆形扩散改由 GPU 着色器绘制，动画曲线调整为慢到快（400ms），消除切主题掉帧。',
      '顶栏导航切换改为常驻按钮与零重排滑块动画，跨标签页切换保持顺滑。',
    ],
  },
  {
    tag: 'v0.3.9',
    date: '2026-12-09',
    headline: '主题切换圆形扩散过渡动效',
    installerName: 'bb-setup-0.3.9-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '切换界面风格或深浅色模式时，从点击位置圆形扩散过渡到新主题，并遵循系统减弱动态效果设置。',
    ],
  },
  {
    tag: 'v0.3.8',
    date: '2026-12-09',
    headline: '进本前编队校验稳态等待与失败留图',
    installerName: 'bb-setup-0.3.8-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '进入队伍确认界面增加 350ms 稳态等待，未命中时自动复拍重验 1 次，减少切页误报。',
      '复检仍失败时自动保存现场截图至本地 debug 目录并在日志输出路径。',
    ],
  },
  {
    tag: 'v0.3.7',
    date: '2026-12-09',
    headline: 'EXTRA Record 宝具金高亮与方向性页面过渡',
    installerName: 'bb-setup-0.3.7-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      'EXTRA Record 主题下宝具选中态改为品牌金色，与顶栏指示条和助战标识统一。',
      '新增顶栏指示条平滑滑动与页面方向性过渡。',
    ],
  },
  {
    tag: 'v0.3.6',
    date: '2026-12-09',
    headline: '编队校验诊断日志与从者立绘匹配校准',
    installerName: 'bb-setup-0.3.6-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '优化从者立绘匹配宽幅校准，校验失败时输出目标信息与 1-4 破各阶段得分。',
      '修复运行日志时间戳与标签间距过宽的问题。',
    ],
  },
  {
    tag: 'v0.3.5',
    date: '2026-12-09',
    headline: '1-4 破立绘预缓存与清自由本断点续扫',
    installerName: 'bb-setup-0.3.5-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '启动后台预缓存 1-4 破立绘并增加下载重试；拉取失败时明确提示。',
      '修复清自由本验队中断强制开始后重置扫图位置的问题。',
    ],
  },
  {
    tag: 'v0.3.4',
    date: '2026-12-09',
    headline: '清自由本 2D 地图边界判定优化',
    installerName: 'bb-setup-0.3.4-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: ['升级 2D 地图位移与触边判定，解决局部光效干扰与触边空滑问题。'],
  },
  {
    tag: 'v0.3.0',
    date: '2026-12-09',
    headline: '应用内 Chaldea 编队库、自动编队校验与分支技能',
    installerName: 'bb-setup-0.3.0-amd64.exe',
    installerSizeMB: '11.5 MB',
    hasDelta: true,
    highlights: [
      '内置 Chaldea 国/日服编队库，支持三步浏览及队伍 ID / 分享链接 / Laplace 编码一键导入。',
      '新增自动编队与进本前编队校验、2/3 选 1 分支技能与同回合切换敌方目标。',
    ],
  },
  {
    tag: 'v0.2.1',
    date: '2026-12-08',
    headline: '清自由本模式、助战完善与宝具三同色连携',
    installerName: 'bb-setup-0.2.1-amd64.exe',
    installerSizeMB: '11.2 MB',
    hasDelta: true,
    highlights: [
      '新增清自由本模式，支持普通 2D、奏四竖高与 2.7 分层地图。',
      '补全 448 名国服从者宝具色并纳入三同色连携计算，完善助战职阶切页与刷新冷却。',
    ],
  },
  {
    tag: 'v0.2.0',
    date: '2026-12-08',
    headline: '三套纯平主题与紧凑布局重构',
    installerName: 'bb-setup-0.2.0-amd64.exe',
    installerSizeMB: '11.1 MB',
    hasDelta: true,
    highlights: [
      '重构三套去卡片化主题（默认 / Samurai Remnant / EXTRA Record）与深浅色模式。',
      '宝具支持点击排序，每回合指令卡策略可独立覆盖。',
    ],
  },
];
