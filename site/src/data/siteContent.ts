export interface ShowcaseScreen {
  id: string;
  tabLabel: string;
  title: string;
  caption: string;
  meta: string;
  image: string;
  badge: string;
}

export interface WorkflowStage {
  id: string;
  index: string;
  title: string;
  summary: string;
  detail: string;
  codeTag: string;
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
  title: string;
  lead: string;
  bullets: string[];
  metric: string;
}

export interface ChannelRow {
  name: string;
  capture: string;
  input: string;
  autoRestart: string;
  bestFor: string;
  badge: string;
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
    title: '1×6 出战编队与动态回合编排',
    caption:
      '无遮罩竖版卡面、助战 3 礼装槽位、1–N 动态回合队列、御主礼装 M1–M3 快捷栏与每回合独立出卡策略。',
    meta: '840×640 · 默认简洁纯平',
    image: 'screenshots/tactile-light.png',
    badge: '主工作台',
  },
  {
    id: 'chaldea',
    tabLabel: 'Chaldea 编队库',
    title: '应用内直连 chaldea.center 编队库',
    caption:
      '支持国/日服切换、活动/冠位战/主线/迦勒底之门三步导航，或粘贴队伍 ID / 分享链接 / Laplace v2 编码串一键导入。',
    meta: '全球直连 / 国内镜像 · ui.List 虚拟化',
    image: 'screenshots/chaldea-picker.png',
    badge: 'v0.3.0+',
  },
  {
    id: 'samurai',
    tabLabel: 'Samurai Remnant',
    title: '墨纸朱印 · FSR（深 / 浅）',
    caption: '暖宣纸与松烟墨基底搭配青碧 1px 结构线、0px 锐利直角与朱砂印六边形主操作按钮。',
    meta: 'ui/theme/samurai.go',
    image: 'screenshots/samurai-split.png',
    badge: '和风墨青',
  },
  {
    id: 'extra',
    tabLabel: 'EXTRA Record',
    title: '月海纪要 · FERE（深 / 浅）',
    caption: '午夜海蓝与月白基底搭配哑光月金强调色、斜切主按钮与 "/ " 制图分区标题前缀。',
    meta: 'ui/theme/extra.go',
    image: 'screenshots/extra-split.png',
    badge: '深海蓝金',
  },
  {
    id: 'settings',
    tabLabel: '设置与外观',
    title: '三套纯平主题、防封偏移与自动更新',
    caption:
      '浅色 / 深色 / 跟随系统 380ms 圆形扩散切换、仅限窗口内的 BB 动画指针、卡死超时阈值与 Chaldea 镜像切换。',
    meta: 'v0.3.9 · 增量 Delta 更新',
    image: 'screenshots/settings.png',
    badge: '原生设置',
  },
];

export const WORKFLOW_STAGES: WorkflowStage[] = [
  {
    id: 'import',
    index: '01',
    title: 'Chaldea 导入或 1×6 编排',
    summary: '粘贴队伍 ID / 分享链接，或从 2,525 张图鉴礼装与 448 名从者中快速配置。',
    detail:
      '支持国/日服活动三步浏览、Laplace v2 解码与 BBchannel 旧配置迁移；从者与礼装右键设为常用置顶持久化。',
    codeTag: 'internal/chaldea · internal/config',
    turnLabel: '方案就绪 · 3T 摩根双杀狐奥伯龙',
    actions: [
      { step: '01', actor: '1·摩根', effect: '配置主手 · 宝具顺位 1', tag: 'Buster', tone: 'b' },
      {
        step: '02',
        actor: '助2·光之高扬斯卡娅',
        effect: '冠位 / 常规助战 · 满破校验',
        tag: '助战位',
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
    title: '自动编队与进本前核验',
    summary: '进本前在「队伍确认」界面核验 6 槽位从者、礼装与御主装备。',
    detail:
      '276/286px 双基准宽校准 + 350ms 切页稳态等待；首次未命中自动复拍重验，异常自动留证 BB/debug/ 并支持「强制开始」。',
    codeTag: 'internal/battle/formation_match.go',
    turnLabel: '进本前核验 · 6/6 槽位通过',
    actions: [
      {
        step: '✓',
        actor: '1–4 破立绘预缓存',
        effect: '后台协程预热 · 精确图鉴 ID 匹配',
        tag: '276px',
        tone: 'a',
      },
      {
        step: '✓',
        actor: '助战复合筛选',
        effect: '职阶切页 + 10s 刷新冷却自动处理',
        tag: '5 档筛选',
        tone: 'q',
      },
      {
        step: '✓',
        actor: '异常兜底策略',
        effect: '失败自动落盘截图 · 弹窗可选强制开始',
        tag: 'BB/debug',
        tone: 'gold',
      },
    ],
  },
  {
    id: 'simulate',
    index: '03',
    title: '6 槽位站位推演与动态回合',
    summary: '前后排换人、宝具退场/献祭、分支变色技能与同回合切敌目标全部实时联动。',
    detail:
      '支持连续多次 Order Change 换人、阿拉什/陈宫/哈贝特洛特/泳装克洛伊退场推演、2/3 选 1 分支技能与令咒 NP/HP。',
    codeTag: 'internal/app/lineup.go · internal/flow',
    turnLabel: 'T3 · 换人后前排 [摩根 / 奥伯龙 / 杀狐]',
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
        effect: '宝具 1 优先 + 宝具色卡纳入三同色连携',
        tag: 'B·B·A',
        tone: 'b',
      },
    ],
  },
  {
    id: 'vision',
    index: '04',
    title: '纯 Go 零 CGO 识图与安全闭环',
    summary: '灰度金字塔 NCC 匹配 + 4 核并发上限，仅本地模拟点击与滑动。',
    detail:
      '900ms 技能启动宽限 + 250ms 解锁缓冲防吞键；支持金→银→蓝→铜自动吃苹果、满羁绊停止与卡死自动截图/重启。',
    codeTag: 'internal/vision · internal/device',
    turnLabel: '周回执行中 · CPU 4 核限幅',
    actions: [
      {
        step: 'NCC',
        actor: '2×/4× 粗金字塔',
        effect: 'Top-K 原分辨率精修 · 零 OpenCV 依赖',
        tag: 'CGO=0',
        tone: 'q',
      },
      {
        step: 'HUD',
        actor: '波次 / 回合识别',
        effect: '支持中途接续战斗 · 波次下界纠偏',
        tag: '续关',
        tone: 'a',
      },
      {
        step: 'AP',
        actor: '体力与异常处理',
        effect: '自动吃苹果 · 防封随机偏移 · 看门狗',
        tag: '安全边界',
        tone: 'gold',
      },
    ],
  },
];

export const CAPABILITIES: CapabilityItem[] = [
  {
    index: '01',
    title: '应用内 Chaldea 编队库与直达解析',
    lead: '不用在浏览器和工具之间来回复制抄轴，直接在 BB 内浏览、预览并一键套用。',
    bullets: [
      '支持国服 / 日服切换，「活动/主线 → 关卡 → 编队」三步导航与本地持久化缓存。',
      '直接粘贴队伍 ID、分享链接或 Laplace v2 编码串，自动映射 6 槽位、冠位 3 礼装、御主礼装与动态回合。',
      '内置「全球直连 / 国内镜像」数据源切换与 ui.List 虚拟化滚动。',
    ],
    metric: '国/日服全量活动 · 一键导入',
  },
  {
    index: '02',
    title: '6 槽位实时站位推演与复杂机制支持',
    lead: '面向真实高难与 90++ 场景的动态 1–N 回合编排，不再受限于固定 3T 模板。',
    bullets: [
      '完整推演多次 Order Change 换人、宝具退场/献祭（阿拉什、陈宫、静希草十郎等）及技能回合末退场。',
      '支持 2 选 1 / 3 选 1 分支变色技能（仇凛、库库尔坎、托勒密等）及同回合内穿插切换敌方目标。',
      '已选宝具色卡等效纳入三同色连携计算，每回合指令卡策略可独立覆盖并支持暴击星插队。',
    ],
    metric: '1–N 动态回合 · 448 从者权威宝具色',
  },
  {
    index: '03',
    title: '自动编队、进本前校验与清自由本',
    lead: '既能稳定连续周回，也能一口气清理未首通自由本。',
    bullets: [
      '支持按方案自动上阵并在进本前核验 6 槽位；异常时保存 BB/debug/ 现场截图并允许弹窗「强制开始」。',
      '「清自由本」模式覆盖普通 2D 地图、奏四竖高地图与 2.7 九层分层地图，采用 6 锚块刚体聚类判定边界。',
      '验队中断后保留清自由本扫图进度快照，续跑无缝恢复原方向。',
    ],
    metric: '2D / 竖高 / 2.7 分层全适配',
  },
  {
    index: '04',
    title: '纯 Go 零 CGO 金字塔 NCC 图像识别',
    lead: '单文件轻量分发，无 OpenCV 运行库依赖，刷本期间低 CPU 占用。',
    bullets: [
      '灰度归一化互相关（等效 TM_CCOEFF_NORMED）结合 2×/4× 粗金字塔预筛与 4 路整数内积，并发上限锁 4 核。',
      '核心战斗/助战/回合/满破/宝具等级模板通过 go:embed 内置开箱即用，2,525 张图鉴礼装按需拉取缓存。',
      '严格外部 UI 自动化边界：不注入进程、不读内存、不拦截网络。',
    ],
    metric: 'CGO_ENABLED=0 · 安装包 ~11.5 MB',
  },
  {
    index: '05',
    title: 'BBchannel 配置兼容与原生桌面打磨',
    lead: '基于 mygo 原生渲染的 840×640 桌面客户端，兼顾老用户迁移与日常顺手度。',
    bullets: [
      '直接导入 BBchannel scripts_settings.json / settings/*.json，自动完成御主礼装与站位映射。',
      '三套纯平主题 + 380ms 圆形扩散切换、12 类日志筛选与相邻重复 × N 折叠、系统托盘与任务通知。',
      '仅在 BB 窗口内生效的 BB 主题动画指针（可开关），以及内置签名校验与增量 Delta 自动更新。',
    ],
    metric: '增量更新 ~400–650 KB',
  },
];

export const CHANNELS: ChannelRow[] = [
  {
    name: '雷电高速接口',
    badge: '低延迟',
    capture: 'ldopengl64.dll 虚函数直抓',
    input: 'Win32 窗口消息点击 / 滑动',
    autoRestart: '不支持',
    bestFor: '雷电模拟器日常高速周回，多开自动枚举实例',
  },
  {
    name: 'MuMu 高速接口',
    badge: '推荐 · 全功能',
    capture: 'external_renderer_ipc.dll (nemu_*)',
    input: 'nemu 原生 IPC 输入（含版本坐标适配）',
    autoRestart: '支持（经 MuMuManager.exe）',
    bestFor: 'MuMu 模拟器长时间挂机，兼顾高速截屏与卡死自动重启',
  },
  {
    name: 'ADB 方式',
    badge: '通用',
    capture: 'adb.exe screencap',
    input: 'adb shell input',
    autoRestart: '支持（am start / force-stop）',
    bestFor: '多开端口、自定义模拟器或需要通用重启能力的环境',
  },
  {
    name: 'Win32 窗口方式',
    badge: '轻量兜底',
    capture: 'BitBlt / PrintWindow 抓图',
    input: 'SendMessage 窗口输入',
    autoRestart: '不支持',
    bestFor: '不依赖模拟器专用接口的普通 Windows 渲染窗口',
  },
];

export const FAQS: FaqItem[] = [
  {
    index: '01',
    question: 'BB 的工作原理是什么？会不会修改游戏内存或注入进程？',
    answer:
      '不会。BB 严格遵循外部 UI 自动化边界：仅通过本地截屏 → 纯 Go 模板匹配识图 → 规则决策 → 向模拟器或窗口发送点击与滑动事件。不注入游戏进程、不读取或修改内存，也不拦截任何网络通信。',
  },
  {
    index: '02',
    question: '首次安装运行时弹出 Windows SmartScreen 提示怎么办？',
    answer:
      '由于个人开源/免费项目未购买商业 EV 代码签名证书，Windows 首次运行安装包可能触发 SmartScreen 保护提示。请确认安装包来自 GitHub QiYuOr2/BB-release 官方 Releases（可核对 SHA256SUMS），点击「更多信息」→「仍要运行」即可。',
  },
  {
    index: '03',
    question: '四条设备连接通道该如何选择？连接失败会自动切换吗？',
    answer:
      '如果你使用 MuMu 或雷电模拟器，优先选择对应的高速接口（其中 MuMu 高速与 ADB 支持卡死自动重启游戏）。BB 的四条通道完全独立，任意通道连接或截屏失败都会在日志中显式报错，绝不静默降级或偷偷切换，方便第一时间定位环境问题。',
  },
  {
    index: '04',
    question: '之前使用 BBchannel 的配置方案可以直接迁过来吗？',
    answer:
      '可以。点击自动战斗页顶部「导入」，直接选择 BBchannel 的 scripts_settings.json 或 settings/*.json 即可自动完成 1×6 编队、御主礼装与多回合动作映射，并自动持久化到本机。',
  },
  {
    index: '05',
    question: '客户端如何更新？每次都要重新下载完整安装包吗？',
    answer:
      '不需要。在「设置 → 关于 BB」点击「检查更新」即可检测最新版本；近期相邻版本间提供体积仅约 300–650 KB 的增量 Delta 更新包，带校验一键原地升级。',
  },
  {
    index: '06',
    question: '免责声明与致谢说明',
    answer:
      '本软件完全免费，仅作自动化测试与编程交流学习之用，切勿用作商业用途；请在学习完成后自行删除，若有违犯，后果自负。功能与配置兼容参考 BBchannel，图鉴与立绘源自 Atlas Academy、Chaldea Center 与 Mooncell，界面基于 mygo 与 kubai-icons，窗口动画指针作者为 乱涂乱画ben。',
  },
];
