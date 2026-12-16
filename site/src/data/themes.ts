export type ThemeStyleId = 'tactile' | 'samurai' | 'extra' | 'fake';
export type ColorMode = 'light' | 'dark';

export interface ThemeDefinition {
  id: ThemeStyleId;
  name: string;
  shortName: string;
  subtitle: string;
  sourceFile: string;
  radiusLabel: string;
  ctaGeometry: string;
  spellAsset: string;
  swatchesLight: [string, string, string];
  swatchesDark: [string, string, string];
  description: string;
}

export const BB_THEMES: ThemeDefinition[] = [
  {
    id: 'tactile',
    name: '默认',
    shortName: '默认',
    subtitle: '简洁纯平',
    sourceFile: 'ui/theme/tokens.go',
    radiusLabel: '4px 控件圆角 / 0px 面板',
    ctaGeometry: '圆角实色按钮',
    spellAsset: 'assets/spell/fgo.png',
    swatchesLight: ['#ffffff', '#e4e4e6', '#161616'],
    swatchesDark: ['#121212', '#262626', '#ededed'],
    description: '纯白与哑光炭黑画布搭配 1px 细线，突出立绘与操作轴本身。',
  },
  {
    id: 'samurai',
    name: 'Samurai Remnant',
    shortName: 'FSR',
    subtitle: '和风墨青',
    sourceFile: 'ui/theme/samurai.go',
    radiusLabel: '0px 全锐角',
    ctaGeometry: '六边形朱印按钮',
    spellAsset: 'assets/spell/fsr.png',
    swatchesLight: ['#f5f1e8', '#2a6f71', '#b83728'],
    swatchesDark: ['#121110', '#3b8d8e', '#c84333'],
    description: '暖宣纸与松烟墨基底，搭配青碧结构线与朱砂印六边形主按钮。',
  },
  {
    id: 'extra',
    name: 'EXTRA Record',
    shortName: 'FERE',
    subtitle: '深海蓝金',
    sourceFile: 'ui/theme/extra.go',
    radiusLabel: '0px 全锐角',
    ctaGeometry: '斜切平行四边形主按钮',
    spellAsset: 'assets/spell/extra.png',
    swatchesLight: ['#f7f9fc', '#1c4478', '#a8822a'],
    swatchesDark: ['#0e141f', '#4a8fd4', '#d4b262'],
    description: '午夜海蓝与月白画布，搭配冰蓝细线与哑光月金强调色。',
  },
  {
    id: 'fake',
    name: 'strange Fake',
    shortName: 'FSF',
    subtitle: '绯黑伪典',
    sourceFile: 'ui/theme/fake.go',
    radiusLabel: '0px 全锐角',
    ctaGeometry: '对角切角绯红按钮',
    spellAsset: 'assets/spell/fsf.png',
    swatchesLight: ['#faf9f7', '#d6d0c7', '#cc1212'],
    swatchesDark: ['#0f0f11', '#2e2c32', '#dc1414'],
    description: '雪原夜幕与伪典白纸基底，搭配绯红竖标、金片强调与对角切角主按钮。',
  },
];
