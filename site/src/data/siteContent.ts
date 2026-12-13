export interface ShowcaseScreen {
  id: string;
  tabLabel: string;
  title: string;
  caption: string;
  image: string;
}

export interface WorkflowStage {
  id: string;
  index: string;
  title: string;
  summary: string;
  turnLabel: string;
  actions: {
    step: string;
    actor: string;
    effect: string;
    tag: string;
    tone: 'b' | 'a' | 'q' | 'gold' | 'bb';
  }[];
}

export interface CapabilityItem {
  index: string;
  icon: 'folder' | 'shuffle' | 'sparkles' | 'map' | 'power' | 'sliders';
  title: string;
  lead: string;
  bullets: string[];
}

export interface ChannelRow {
  name: string;
  badge: string;
  capture: string;
  input: string;
  autoRestart: string;
  bestFor: string;
}

export interface FaqItem {
  index: string;
  question: string;
  answer: string;
}

export const SHOWCASE_SCREENS: ShowcaseScreen[] = [
  {
    id: 'battle',
    tabLabel: '自动战斗',
    title: '1×6 编队与动态回合编排',
    caption: '竖版卡面、助战 3 礼装、1-N 动态回合与每回合独立出卡策略。',
    image: 'screenshots/tactile-light.png',
  },
  {
    id: 'chaldea',
    tabLabel: 'Chaldea 编队库',
    title: '内置 chaldea.center 编队库',
    caption: '支持国/日服活动浏览，或粘贴队伍 ID、分享链接一键导入。',
    image: 'screenshots/chaldea-picker.png',
  },
  {
    id: 'samurai',
    tabLabel: 'Samurai Remnant',
    title: '和风墨青主题（深 / 浅）',
    caption: '暖宣纸与松烟墨基底，青碧结构线配六边形主按钮。',
    image: 'screenshots/samurai-split.png',
  },
  {
    id: 'extra',
    tabLabel: 'EXTRA Record',
    title: '深海蓝金主题（深 / 浅）',
    caption: '午夜海蓝与月白基底，哑光月金强调色配斜切主按钮。',
    image: 'screenshots/extra-split.png',
  },
  {
    id: 'settings',
    tabLabel: '设置',
    title: '外观、防封与自动更新',
    caption: '三套主题切换、窗口内动画指针、卡死超时与增量更新。',
    image: 'screenshots/settings.png',
  },
];

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'import',
    index: '01',
    title: '导入编队',
    summary: '在应用内直接浏览 Chaldea 活动编队，或粘贴分享链接、BBchannel 配置导入。',
    turnLabel: '3T 摩根双杀狐奥伯龙',
    actions: [
      { step: '01', actor: '1·摩根', effect: '主手 · 宝具顺位 1', tag: 'Buster', tone: 'b' },
      {
        step: '02',
        actor: '助2·光之高扬斯卡娅',
        effect: '常规 / 冠位助战 · 满破校验',
        tag: '助战',
        tone: 'gold',
      },
      {
        step: '03',
        actor: '决战用迦勒底制服',
        effect: 'Order Change 换人就绪',
        tag: '御主礼装',
        tone: 'bb',
      },
    ],
  },
  {
    id: 'verify',
    index: '02',
    title: '自动上阵与核验',
    summary: '按方案自动换队，进本前核验 6 槽位从者、礼装与御主装备。',
    turnLabel: '6/6 槽位核验通过',
    actions: [
      {
        step: '✓',
        actor: '助战筛选',
        effect: '职阶切页、满破识别与刷新冷却处理',
        tag: '助战',
        tone: 'q',
      },
      {
        step: '✓',
        actor: '进本前核验',
        effect: '未命中自动复拍重验，减少切页误报',
        tag: '复检',
        tone: 'a',
      },
      {
        step: '✓',
        actor: '异常兜底',
        effect: '校验失败自动留图，支持弹窗强制开始',
        tag: '排障',
        tone: 'gold',
      },
    ],
  },
  {
    id: 'simulate',
    index: '03',
    title: '换人推演与回合执行',
    summary: '实时推演前后排换人、宝具退场与分支技能，按序释放技能与指令卡。',
    turnLabel: 'T3 前排 [摩根 / 奥伯龙 / 杀狐]',
    actions: [
      {
        step: '01',
        actor: '御主 M3',
        effect: 'Order Change：2 号位 ⇄ 4 号位奥伯龙',
        tag: '换人',
        tone: 'bb',
      },
      {
        step: '02',
        actor: '2·奥伯龙 S3',
        effect: '指向 1 号位摩根 · 切敌目标：敌 2 中',
        tag: '指向',
        tone: 'a',
      },
      {
        step: '03',
        actor: '指令卡策略',
        effect: '宝具优先，宝具色卡纳入三同色连携',
        tag: 'B·B·A',
        tone: 'b',
      },
    ],
  },
  {
    id: 'loop',
    index: '04',
    title: '连续周回与清自由本',
    summary: '自动吃苹果、满羁绊停止、卡死自动重启，支持一口气清理未首通自由本。',
    turnLabel: '自动周回中',
    actions: [
      {
        step: 'AP',
        actor: '体力补充',
        effect: '按金 / 银 / 蓝 / 铜优先级自动吃苹果',
        tag: '自动吃果',
        tone: 'gold',
      },
      {
        step: 'MAP',
        actor: '清自由本',
        effect: '适配普通 2D、奏四竖高与 2.7 分层地图',
        tag: '扫图',
        tone: 'q',
      },
      {
        step: 'SAFE',
        actor: '防封与看门狗',
        effect: '随机点击偏移与延时，卡死超时自动恢复',
        tag: '稳定',
        tone: 'a',
      },
    ],
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    icon: 'folder',
    title: 'Chaldea 编队库与方案管理',
    lead: '',
    bullets: [
      '内置 chaldea.center 国/日服活动与关卡三级浏览，支持 ID、分享链接与 Laplace 编码一键导入',
      '本地多套刷本方案管理：新增、另存、搜索与原地重命名，隔离本机路径与全局设置',
      '兼容导入 BBchannel 配置，自动映射编队、御主礼装与回合轴，常用从者礼装右键置顶',
    ],
  },
  {
    index: '02',
    icon: 'shuffle',
    title: '动态回合与换人推演',
    lead: '',
    bullets: [
      '1–N 动态回合编排，实时推演多次 Order Change 换人、宝具退场与回合末退场站位',
      '覆盖全 16 位从者 2/3 选 1 分支与宝具变色技能，支持指向性技能、令咒与同回合切敌',
      '自动跳过冷却中技能、已锁定敌人与未出现宝具空槽，超出编排回合自动兜底打完结算',
    ],
  },
  {
    index: '03',
    icon: 'sparkles',
    title: '智能选卡与暴击 / EX 识别',
    lead: '',
    bullets: [
      '纯 Go 实时识别指令卡 0%–100% 暴击率、弱点克制与同从者卡面聚类（单从者 EX 判定）',
      '有序策略引擎：自由编排自定义卡序、三纯色、三色连携、EX、高暴击与 B/A/Q 优先级',
      '支持全局默认与每回合独立出卡策略，宝具色卡纳入三同色连携评分',
    ],
  },
  {
    index: '04',
    icon: 'map',
    title: '助战筛选、自动编队与清自由本',
    lead: '',
    bullets: [
      '5 档助战筛选（常规 / 冠位 3 槽礼装、满破、灵基阶段、宝具等级与好友标识），自动处理刷新冷却',
      '自动换队与进本前 6 槽位核验，异常自动截图留证并支持弹窗强制开始',
      '一键清未首通自由本（适配普通 2D、奏四竖高与 2.7 分层地图），支持战斗中途直接续关',
    ],
  },
  {
    index: '05',
    icon: 'power',
    title: '一键启动、体力管理与全流程托管',
    lead: '',
    bullets: [
      '雷电 / MuMu / ADB 一键启动游戏，连通后自动跳过开屏、标题页、公告/指引与登录奖励直达主界面',
      '按金 / 银 / 蓝 / 铜顺序自动吃苹果，支持满羁绊自动停机与结束后剩余体力合成青铜果实',
      '防系统休眠、防封随机偏移延时、通信重连与维护弹窗停机，完成后支持关游戏、休眠或关机',
    ],
  },
  {
    index: '06',
    icon: 'sliders',
    title: '远程通知、多主题与轻量化原生端',
    lead: '',
    bullets: [
      '内置纯 Go 远程通知（通用 Webhook 及 Server酱 / Bark / PushPlus / 飞书 / 钉钉 / Discord 预设）',
      '纯 Go 无 CGO 原生 Windows 客户端，内置识图模板开箱即用，提供三套深浅主题与动画指针',
      '实时效率统计、相邻重复日志折叠、一键导出脱敏诊断包与客户端内增量自动更新',
    ],
  },
];

export const CHANNELS: ChannelRow[] = [
  {
    name: 'MuMu 高速接口',
    badge: '推荐',
    capture: 'nemu IPC 直抓',
    input: 'nemu 原生输入',
    autoRestart: '支持',
    bestFor: 'MuMu 模拟器长时间挂机，兼顾高速与卡死重启',
  },
  {
    name: '雷电高速接口',
    badge: '低延迟',
    capture: 'ldopengl64 直抓',
    input: 'Win32 窗口消息',
    autoRestart: '不支持',
    bestFor: '雷电模拟器日常高速周回，自动识别多开实例',
  },
  {
    name: 'ADB 方式',
    badge: '通用',
    capture: 'adb screencap',
    input: 'adb shell input',
    autoRestart: '支持',
    bestFor: '自定义端口、其他模拟器或需要通用重启的环境',
  },
  {
    name: 'Win32 窗口',
    badge: '兜底',
    capture: 'BitBlt / PrintWindow',
    input: 'SendMessage 输入',
    autoRestart: '不支持',
    bestFor: '不依赖模拟器专用接口的普通 Windows 窗口',
  },
];

export const FAQS: FaqItem[] = [
  {
    index: '01',
    question: '首次运行弹出 Windows SmartScreen 提示怎么办？',
    answer:
      '个人免费项目未购买商业代码签名证书，Windows 首次运行可能弹窗拦截。确认安装包来自 GitHub 官方 Releases（可核对 SHA256SUMS）后，点击「更多信息」→「仍要运行」即可。',
  },
  {
    index: '02',
    question: '四种设备通道怎么选？',
    answer:
      'MuMu 与雷电用户优先选对应高速接口（其中 MuMu 高速与 ADB 支持卡死自动重启）。各通道独立运行，连接失败会在日志直接报错，不会静默切换。',
  },
  {
    index: '03',
    question: '之前的 BBchannel 配置能直接用吗？',
    answer:
      '可以。在自动战斗页顶部点击「导入」，选择 scripts_settings.json 或 settings/*.json 即可自动转换编队、礼装与回合动作。',
  },
  {
    index: '04',
    question: '客户端如何更新？',
    answer:
      '在「设置 → 关于 BB」点击「检查更新」即可原地升级，相邻版本间通过约 400-650 KB 的增量包完成更新。',
  },
  {
    index: '05',
    question: '免责声明',
    answer:
      '本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。',
  },
];
