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
  icon: 'folder' | 'shuffle' | 'power' | 'sliders';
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
    title: '编队导入与方案管理',
    lead: '',
    bullets: [
      '内置 Chaldea 编队库，支持活动浏览、分享链接与 Laplace 编码导入',
      '本地多方案管理，兼容导入 BBchannel 配置并自动映射回合轴',
      '5 档常规 / 冠位助战筛选，自动换队并在进本前核验 6 槽位',
    ],
  },
  {
    index: '02',
    icon: 'shuffle',
    title: '动态回合与智能选卡',
    lead: '',
    bullets: [
      '1–N 动态回合，实时推演多次换人、退场与全从者分支变色技能',
      '实时识别指令卡暴击率、弱点克制与同从者 EX 连携',
      '有序出卡策略引擎，支持全局默认与每回合独立策略组合',
    ],
  },
  {
    index: '03',
    icon: 'power',
    title: '一键启动与全流程托管',
    lead: '',
    bullets: [
      '雷电 / MuMu / ADB 一键启动游戏，自动跳过开屏、公告与登录弹窗',
      '自动吃苹果、满羁绊停止、清未首通自由本，日常支持合青铜果实与剧情池免费抽',
      '防封随机偏移、断线重连与防休眠，刷完后可自动关游戏、关模拟器、休眠或关机',
    ],
  },
  {
    index: '04',
    icon: 'sliders',
    title: '远程通知与原生体验',
    lead: '',
    bullets: [
      '支持 Webhook 及 Server酱、Bark、飞书、钉钉等远程推送',
      '轻量原生 Windows 客户端，内置识图模板开箱即用',
      '三套深浅主题、窗口动画指针、刷本效率统计与增量自动更新',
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
    question: 'BB 这款 FGO 脚本支持哪些服务器和模拟器？',
    answer:
      '支持在 Windows 电脑上通过雷电模拟器、MuMu 模拟器、ADB 或普通窗口运行，覆盖 FGO 国服（BGO）和日服。日常周回、自动吃苹果、清未首通自由本、合成青铜果实和剧情池每日免费抽都能用。',
  },
  {
    index: '02',
    question: '和手机端 FGA 或以前的 BBchannel 有什么区别？',
    answer:
      'BB 是直接在 Windows 电脑上跑的原生 FGO 脚本，不依赖手机无障碍权限，连雷电或 MuMu 模拟器高速接口截屏更稳也更快。如果你以前用过 BBchannel，在自动战斗页点「导入」选择 scripts_settings.json 或 settings/*.json 就能直接把编队、礼装和回合动作转过来。',
  },
  {
    index: '03',
    question: '首次运行弹出 Windows SmartScreen 提示怎么办？',
    answer:
      '个人免费项目没有买商业代码签名证书，Windows 第一次打开可能会弹窗拦一下。确认安装包是从 GitHub 官方 Releases 下的（可以核对 SHA256SUMS），点「更多信息」→「仍要运行」就行。',
  },
  {
    index: '04',
    question: '四种设备通道怎么选？',
    answer:
      '用 MuMu 或雷电模拟器的直接选对应高速接口就行，其中 MuMu 高速和 ADB 支持卡死自动重启。各通道相互独立，连不上会在日志里直接报错，不会偷偷切通道。',
  },
  {
    index: '05',
    question: '客户端怎么更新？',
    answer:
      '在「设置 → 关于 BB」点「检查更新」就能原地升级，相邻版本会走大约 400-650 KB 的增量包，不用每次重新下完整安装包。',
  },
  {
    index: '06',
    question: '免责声明',
    answer:
      '本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。',
  },
];
