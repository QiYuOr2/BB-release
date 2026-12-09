export type ThemeStyleId = 'tactile' | 'samurai' | 'extra';
export type ColorMode = 'light' | 'dark';

export interface ThemeDefinition {
  id: ThemeStyleId;
  name: string;
  subtitle: string;
  sourceFile: string;
  radiusLabel: string;
  ctaGeometry: string;
  headingPrefix: string;
  spellAsset: string;
  previewLight: string;
  previewDark: string;
  swatchesLight: [string, string, string];
  swatchesDark: [string, string, string];
  description: string;
}

export const BB_THEMES: ThemeDefinition[] = [
  {
    id: 'tactile',
    name: '默认',
    subtitle: '简洁纯平',
    sourceFile: 'ui/theme/tokens.go',
    radiusLabel: '4px 控件 / 0px 面板',
    ctaGeometry: '圆角实色按钮',
    headingPrefix: '无前缀',
    spellAsset: 'assets/spell/fgo.png',
    previewLight: 'screenshots/tactile-light.png',
    previewDark: 'screenshots/tactile-light.png',
    swatchesLight: ['#ffffff', '#e4e4e6', '#161616'],
    swatchesDark: ['#121212', '#262626', '#ededed'],
    description:
      '原生净面中性纯平桌面风格：纯白 / 哑光炭黑画布、1px 实色灰线与零卡片阴影，突出编队立绘与操作轴本身。',
  },
  {
    id: 'samurai',
    name: 'Samurai Remnant',
    subtitle: '和风墨青',
    sourceFile: 'ui/theme/samurai.go',
    radiusLabel: '0px 全锐角',
    ctaGeometry: '尖端六边形朱印 CTA',
    headingPrefix: '无前缀',
    spellAsset: 'assets/spell/fsr.png',
    previewLight: 'screenshots/samurai-light.png',
    previewDark: 'screenshots/samurai-dark.png',
    swatchesLight: ['#f5f1e8', '#2a6f71', '#b83728'],
    swatchesDark: ['#121110', '#3b8d8e', '#c84333'],
    description:
      '墨纸朱印 · FSR：暖宣纸与松烟墨基底，配合墨青 / 青碧 1px 结构线、0px 锐利直角与朱砂印六边形主操作按钮。',
  },
  {
    id: 'extra',
    name: 'EXTRA Record',
    subtitle: '深海蓝金',
    sourceFile: 'ui/theme/extra.go',
    radiusLabel: '0px 全锐角',
    ctaGeometry: '斜切平行四边形 CTA',
    headingPrefix: '"/ " 制图前缀',
    spellAsset: 'assets/spell/extra.png',
    previewLight: 'screenshots/extra-light.png',
    previewDark: 'screenshots/extra-dark.png',
    swatchesLight: ['#f7f9fc', '#1c4478', '#a8822a'],
    swatchesDark: ['#0e141f', '#4a8fd4', '#d4b262'],
    description:
      '月海纪要 · FERE：静谧午夜海蓝与月白画布，冰蓝结构线、哑光月金强调色、斜切主按钮与分区 "/ " 制图前缀。',
  },
];
