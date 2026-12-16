import type { ColorMode, ThemeStyleId } from './themes';

export interface ColorTokenSpec {
  cssVar: string;
  goField: string;
  role: string;
  usage: string;
  values: Record<ThemeStyleId, Record<ColorMode, string>>;
}

export interface ColorGroupSpec {
  id: string;
  title: string;
  subtitle: string;
  tokens: ColorTokenSpec[];
}

export const COLOR_TOKEN_GROUPS: ColorGroupSpec[] = [
  {
    id: 'surface',
    title: '画布与表面层级 · Surfaces',
    subtitle: '纯平哑光基底，零径向发光与卡片投影',
    tokens: [
      {
        cssVar: '--bg-canvas',
        goField: 'BgSurface',
        role: '主画布',
        usage: '主内容区、设置双栏、弹窗主体背景',
        values: {
          tactile: { light: '#ffffff', dark: '#121212' },
          samurai: { light: '#f5f1e8', dark: '#121110' },
          extra: { light: '#f7f9fc', dark: '#0e141f' },
          fake: { light: '#faf9f7', dark: '#0f0f11' },
        },
      },
      {
        cssVar: '--bg-chrome',
        goField: 'BgSurfaceSub',
        role: '副栏 / 顶栏',
        usage: 'TopBar、任务编排侧栏、队列容器底色',
        values: {
          tactile: { light: '#f7f7f7', dark: '#181818' },
          samurai: { light: '#ece6da', dark: '#181715' },
          extra: { light: '#edf1f7', dark: '#131b29' },
          fake: { light: '#f2f0ec', dark: '#161619' },
        },
      },
      {
        cssVar: '--bg-subtle',
        goField: 'BgControl',
        role: '控件默认底',
        usage: '次级按钮、分段器轨道、徽章浅底',
        values: {
          tactile: { light: '#f0f0f2', dark: '#1d1d1d' },
          samurai: { light: '#e5dfd1', dark: '#201e1b' },
          extra: { light: '#e4eaf3', dark: '#192334' },
          fake: { light: '#eae7e1', dark: '#1e1e22' },
        },
      },
      {
        cssVar: '--bg-hover',
        goField: 'BgControlHover',
        role: '控件悬停态',
        usage: 'Hover 反馈、列表行高亮、菜单选中项',
        values: {
          tactile: { light: '#e8e8eb', dark: '#262626' },
          samurai: { light: '#dcd4c3', dark: '#2a2723' },
          extra: { light: '#d8e1ee', dark: '#212e44' },
          fake: { light: '#e0dcd4', dark: '#28282e' },
        },
      },
    ],
  },
  {
    id: 'border',
    title: '结构线与边框 · Hairlines',
    subtitle: '以 1px 实色细线替代阴影与嵌套圆角卡片',
    tokens: [
      {
        cssVar: '--line',
        goField: 'BorderCard',
        role: '主结构分割线',
        usage: 'SectionHeading 顶部 1px 线、栏位分隔',
        values: {
          tactile: { light: '#e4e4e6', dark: '#262626' },
          samurai: { light: '#2a6f71', dark: '#3b8d8e' },
          extra: { light: '#d4dce8', dark: '#212e43' },
          fake: { light: '#d6d0c7', dark: '#2e2c32' },
        },
      },
      {
        cssVar: '--line-soft',
        goField: 'BorderHairline',
        role: '行内细分隔线',
        usage: '表单行间距线（末行省略防重线）',
        values: {
          tactile: { light: '#efefef', dark: '#1f1f1f' },
          samurai: { light: '#dfd7c6', dark: '#26231e' },
          extra: { light: '#e3e8f0', dark: '#1a2536' },
          fake: { light: '#e9e5de', dark: '#1e1d21' },
        },
      },
      {
        cssVar: '--line-ctrl',
        goField: 'BorderControl',
        role: '控件轮廓线',
        usage: '输入框、次级按钮、下拉框 1px 边框',
        values: {
          tactile: { light: '#d4d4d8', dark: '#343434' },
          samurai: { light: '#c4baa6', dark: '#3a3630' },
          extra: { light: '#bec9da', dark: '#2e3f5b' },
          fake: { light: '#c6c0b6', dark: '#3a3840' },
        },
      },
      {
        cssVar: '--line-strong',
        goField: 'BorderControlHover',
        role: '聚焦 / 强调框',
        usage: 'Active 控件描边、助战槽位高对比框',
        values: {
          tactile: { light: '#18181b', dark: '#525252' },
          samurai: { light: '#b83728', dark: '#c84333' },
          extra: { light: '#1c4478', dark: '#d4b262' },
          fake: { light: '#cc1212', dark: '#dc1414' },
        },
      },
    ],
  },
  {
    id: 'text',
    title: '文字层级 · Typography Colors',
    subtitle: '三级对比度梯度，确保长时间挂机状态一眼可读',
    tokens: [
      {
        cssVar: '--text-primary',
        goField: 'TextPrimary',
        role: '主文本',
        usage: '标题、操作名、关键参数值',
        values: {
          tactile: { light: '#141414', dark: '#efefef' },
          samurai: { light: '#1c1916', dark: '#f0ebe1' },
          extra: { light: '#111e32', dark: '#edf2f8' },
          fake: { light: '#121214', dark: '#f4f2f0' },
        },
      },
      {
        cssVar: '--text-secondary',
        goField: 'TextSecondary',
        role: '次级文本',
        usage: '表单标签、Tab 未选中项、辅助说明',
        values: {
          tactile: { light: '#606066', dark: '#9a9a9a' },
          samurai: { light: '#5d564b', dark: '#9b9488' },
          extra: { light: '#536580', dark: '#8a9db8' },
          fake: { light: '#5a575e', dark: '#9f9ca4' },
        },
      },
      {
        cssVar: '--text-muted',
        goField: 'TextMuted',
        role: '弱化提示',
        usage: '占位符、版本注记、次要元数据',
        values: {
          tactile: { light: '#9a9aa2', dark: '#636363' },
          samurai: { light: '#8a8274', dark: '#6e675d' },
          extra: { light: '#7c8ea8', dark: '#617694' },
          fake: { light: '#8c8890', dark: '#68666e' },
        },
      },
    ],
  },
  {
    id: 'semantic',
    title: '品牌与语义强调 · Brand & Semantics',
    subtitle: '主操作 CTA 与运行态、助战焦点的严格角色划分',
    tokens: [
      {
        cssVar: '--cta-bg',
        goField: 'CTATop / CTABot',
        role: '主操作 CTA',
        usage: '顶栏「开始」主按钮、弹窗确认动作',
        values: {
          tactile: { light: '#161616', dark: '#ededed' },
          samurai: { light: '#b83728', dark: '#c84333' },
          extra: { light: '#1c4478', dark: '#d4b262' },
          fake: { light: '#cc1212', dark: '#dc1414' },
        },
      },
      {
        cssVar: '--accent-brand',
        goField: 'AccentBrand',
        role: '品牌强调色',
        usage: 'Tab 下划线、侧栏左竖条、选中高亮',
        values: {
          tactile: { light: '#161616', dark: '#ededed' },
          samurai: { light: '#b83728', dark: '#c84333' },
          extra: { light: '#1c4478', dark: '#4a8fd4' },
          fake: { light: '#cc1212', dark: '#dc1414' },
        },
      },
      {
        cssVar: '--accent-gold',
        goField: 'AccentGold',
        role: '焦点 / 助战强调',
        usage: '助战标识、关键提醒与高对比焦点',
        values: {
          tactile: { light: '#c8372a', dark: '#c83e31' },
          samurai: { light: '#b83728', dark: '#c84333' },
          extra: { light: '#a8822a', dark: '#d4b262' },
          fake: { light: '#b88400', dark: '#e8bc1a' },
        },
      },
      {
        cssVar: '--accent-bb',
        goField: 'AccentBB',
        role: 'BB 专属标识',
        usage: 'BB 特色能力标签、魔术礼装高亮',
        values: {
          tactile: { light: '#7d4685', dark: '#c488cc' },
          samurai: { light: '#8f4062', dark: '#d48aa0' },
          extra: { light: '#8f446b', dark: '#d88ab4' },
          fake: { light: '#8f4062', dark: '#d88aa4' },
        },
      },
      {
        cssVar: '--accent-live',
        goField: 'AccentLive',
        role: '就绪 / 运行中',
        usage: '设备已连接圆点、刷本运行状态',
        values: {
          tactile: { light: '#1f874c', dark: '#3fa66c' },
          samurai: { light: '#2a7866', dark: '#4aa38b' },
          extra: { light: '#1f875c', dark: '#4aa886' },
          fake: { light: '#1f874c', dark: '#3fa66c' },
        },
      },
    ],
  },
  {
    id: 'cards',
    title: '指令卡系统 · Command Cards',
    subtitle: 'Buster / Arts / Quick 三色语义固定，随主题微调明度',
    tokens: [
      {
        cssVar: '--card-b',
        goField: 'CardB',
        role: 'Buster 红卡',
        usage: '红卡优先级徽章、宝具/选卡标识',
        values: {
          tactile: { light: '#c8372a', dark: '#e05548' },
          samurai: { light: '#b83728', dark: '#d64937' },
          extra: { light: '#c4392f', dark: '#d95b52' },
          fake: { light: '#cc1212', dark: '#e63e34' },
        },
      },
      {
        cssVar: '--card-a',
        goField: 'CardA',
        role: 'Arts 蓝卡',
        usage: '蓝卡优先级徽章、NP 连发标识',
        values: {
          tactile: { light: '#1d5bb8', dark: '#5c98e8' },
          samurai: { light: '#2a6f71', dark: '#4ea2a4' },
          extra: { light: '#1c4478', dark: '#4a8fd4' },
          fake: { light: '#1d5bb8', dark: '#5492e0' },
        },
      },
      {
        cssVar: '--card-q',
        goField: 'CardQ',
        role: 'Quick 绿卡',
        usage: '绿卡优先级徽章、暴击星标识',
        values: {
          tactile: { light: '#1f874c', dark: '#3fa66c' },
          samurai: { light: '#2a7866', dark: '#4aa38b' },
          extra: { light: '#1f875c', dark: '#4aa886' },
          fake: { light: '#1f874c', dark: '#3fa66c' },
        },
      },
    ],
  },
];

export interface TypographySpec {
  token: string;
  size: string;
  weight: string;
  lineHeight: string;
  usage: string;
  sample: string;
  mono?: boolean;
}

export const TYPOGRAPHY_SCALE: TypographySpec[] = [
  {
    token: 'SectionHeading',
    size: '12.5px',
    weight: '600 (Semibold)',
    lineHeight: '1.35',
    usage: '区块主标题；FERE 自动加 "/ " 前缀，FSF 左侧绘 3px 绯红竖标',
    sample: '出战编队与助战核验',
  },
  {
    token: 'TopNavTab',
    size: '12px',
    weight: '600 (Semibold)',
    lineHeight: '1.2',
    usage: '44px 顶栏五项主导航标签，底部配 2px Snappy 滑动指示条',
    sample: '自动战斗 · 任务编排 · 设备连接 · 运行日志 · 设置',
  },
  {
    token: 'Control / Field',
    size: '11.5px',
    weight: '500 / 600',
    lineHeight: '1.4',
    usage: 'ActionButton 文本、表单行左侧标签、编队从者名牌',
    sample: '使用令咒复活 · 结束后自动关模拟器',
  },
  {
    token: 'Stepper / SubTab',
    size: '11px',
    weight: '600 / 700',
    lineHeight: '1.3',
    usage: 'RollingStepper 数值、次级分段选项、日志级别标识',
    sample: '3 / 3 回合 · 180 ms',
    mono: true,
  },
  {
    token: 'Badge / Hint',
    size: '10.5px',
    weight: '500 / 600',
    lineHeight: '1.35',
    usage: 'StatusBadge 语义徽章、行内提示、输入框占位提示',
    sample: 'LDPlayer 高速通道已就绪',
  },
  {
    token: 'Micro Tag',
    size: '10px / 9.5px',
    weight: '600 (Semibold)',
    lineHeight: '1.2',
    usage: '紧凑徽章、技能角标、礼装满破标记',
    sample: 'ASSIST · MAX · B / A / Q',
    mono: true,
  },
];

export interface ThemeTraitRow {
  id: ThemeStyleId;
  name: string;
  shortName: string;
  sourceFile: string;
  radius: string;
  ctaShape: string;
  headingDecor: string;
  slotStyle: string;
}

export const THEME_TRAIT_MATRIX: ThemeTraitRow[] = [
  {
    id: 'tactile',
    name: '默认 · 简洁纯平',
    shortName: '默认',
    sourceFile: 'ui/theme/tokens.go',
    radius: 'btn 4px · pill 3px · slot 5px · modal 6px',
    ctaShape: '圆角实色按钮',
    headingDecor: '无额外前缀，仅顶部 1px BorderCard 分割线',
    slotStyle: 'SlotStyleCard · 5px 圆角竖版立绘 + 底部实色名牌',
  },
  {
    id: 'samurai',
    name: 'Samurai Remnant · 和风墨青',
    shortName: 'FSR',
    sourceFile: 'ui/theme/samurai.go',
    radius: '0px 全锐角',
    ctaShape: '六边形朱印按钮 (HexagonalCTA)',
    headingDecor: '无前缀，青碧 1px 结构线',
    slotStyle: 'SlotStyleChamfered · 0px 直角 + 青碧顶边 + 朱砂助战线',
  },
  {
    id: 'extra',
    name: 'EXTRA Record · 深海蓝金',
    shortName: 'FERE',
    sourceFile: 'ui/theme/extra.go',
    radius: '0px 全锐角',
    ctaShape: '斜切平行四边形主按钮 (SlantedCTA)',
    headingDecor: '左侧自动加 "/ " 制图前缀 (HeadingSlashPrefix)',
    slotStyle: 'SlotStyleSlanted · 0px 直角 + 助战月金底边',
  },
  {
    id: 'fake',
    name: 'strange Fake · 绯黑伪典',
    shortName: 'FSF',
    sourceFile: 'ui/theme/fake.go',
    radius: '0px 全锐角',
    ctaShape: '右上/左下对角切角按钮 (NotchedCTA)',
    headingDecor: '左侧 3px 绯红竖标 (HeadingBarPrefix)',
    slotStyle: 'SlotStyleDossier · 0px 直角 + 铭牌左竖标 + 右下三角折角',
  },
];

export interface LayoutDimensionSpec {
  target: string;
  size: string;
  note: string;
}

export const LAYOUT_DIMENSIONS: LayoutDimensionSpec[] = [
  {
    target: '主窗口尺寸',
    size: '840 × 760 px',
    note: '最小尺寸 840 × 640 px，无系统原生标题栏',
  },
  {
    target: 'TopBar 顶栏',
    size: 'H 44 px · Pad 0 10 0 14',
    note: '左右槽位 Basis(0)+Grow(1) 等权 flex，保障中央 5 Tab 绝对居中零抖动',
  },
  {
    target: '主内容区留白',
    size: 'Pad-X 18 px',
    note: '设置页零滚动双栏；自动战斗页左右分区平铺',
  },
  {
    target: '任务编排侧栏',
    size: 'W 220 px',
    note: 'BgSurfaceSub 底色 + 2.5px 左侧品牌条 + 30px 底栏收口',
  },
  {
    target: '弹窗宽度梯度',
    size: '460 / 480 / 540 px',
    note: '账号抓包导入 460px · 远程通知 480px · 游戏内编队 540px',
  },
  {
    target: 'SectionHeading 规则',
    size: '1px Top Divider',
    note: '仅顶部绘 1px BorderCard，上一组末行 fieldRowLast 省略底线防重线',
  },
];
