export interface AccountBoxApples {
  golden: number;
  silver: number;
  blue: number;
  bronze: number;
  sapling: number;
}

export interface GameDeckSlotDemo {
  name: string;
  shortName: string;
  avatar: string;
  art: string;
  ceName?: string;
  ceIcon?: string;
  npColor: 'B' | 'A' | 'Q';
}

export interface GameDeckDemo {
  deckNo: number;
  name: string;
  assistSlot: number; // 0-5
  mcName: string;
  mcShortName: string;
  mcIcon: string;
  slots: (GameDeckSlotDemo | null)[];
}

export interface AccountBoxDemo {
  imported: boolean;
  masterLv: number;
  updatedAt: string;
  servantsCount: number;
  cesCount: number;
  mlbCeCount: number;
  mysticCodesCount: number;
  apples: AccountBoxApples;
  decks: GameDeckDemo[];
}

export interface ChaldeaMiniSlotDemo {
  name: string;
  avatar: string;
  isAssist?: boolean;
  tdLv?: number;
  ceName?: string;
  ceIcon?: string;
  limitBreak?: boolean;
}

export interface ChaldeaBoxEvalDemo {
  copyable: boolean;
  badgeText: string;
  badgeTone: 'live' | 'brand' | 'gold';
  summary: string;
  missingSlots?: number[];
  autoAssistSlot?: number;
  autoAssistName?: string;
  lowNpSlots?: number[];
}

export interface ChaldeaDemoTeam {
  teamId: number;
  author: string;
  name: string;
  server: string;
  note: string;
  upvotes: number;
  netVotes: number;
  hasSwap: boolean;
  isCritTeam: boolean;
  directRunnable: boolean;
  turnCount: number;
  skillCount: number;
  npCount: number;
  mcName: string;
  mcIcon: string;
  presetId: string;
  slots: (ChaldeaMiniSlotDemo | null)[];
  boxEval: ChaldeaBoxEvalDemo;
}

export function createDefaultAccountBox(): AccountBoxDemo {
  return {
    imported: true,
    masterLv: 162,
    updatedAt: '2026-12-16 11:30',
    servantsCount: 286,
    cesCount: 412,
    mlbCeCount: 138,
    mysticCodesCount: 24,
    apples: {
      golden: 142,
      silver: 86,
      blue: 310,
      bronze: 48,
      sapling: 64,
    },
    decks: [
      {
        deckNo: 1,
        name: '90++ 摩根双杀狐',
        assistSlot: 1,
        mcName: '决战用迦勒底制服',
        mcShortName: '决战服',
        mcIcon: 'master/decisive.png',
        slots: [
          {
            name: '摩根',
            shortName: '摩根',
            avatar: 'servant/morgan.png',
            art: 'art/morgan.png',
            ceName: '黑之圣杯',
            ceIcon: 'ce/black_grail.png',
            npColor: 'B',
          },
          null,
          {
            name: '光之高扬斯卡娅',
            shortName: '光之高扬斯卡娅',
            avatar: 'servant/koyan.png',
            art: 'art/koyan.png',
            ceName: '迦勒底午餐时光',
            ceIcon: 'ce/lunchtime.png',
            npColor: 'B',
          },
          {
            name: '奥伯龙',
            shortName: '奥伯龙',
            avatar: 'servant/oberon.png',
            art: 'art/oberon.png',
            ceName: '迦勒底午茶时光',
            ceIcon: 'ce/teatime.png',
            npColor: 'B',
          },
          {
            name: '阿尔托莉雅·卡斯特',
            shortName: '阿尔托莉雅·卡...',
            avatar: 'servant/castoria.png',
            art: 'art/castoria.png',
            ceName: '万华镜',
            ceIcon: 'ce/kscope.png',
            npColor: 'A',
          },
          {
            name: '玛修·基列莱特',
            shortName: '玛修·基列莱特',
            avatar: 'servant/mash.png',
            art: 'art/mash.png',
            npColor: 'A',
          },
        ],
      },
      {
        deckNo: 2,
        name: '90+ 双术呆蓝卡',
        assistSlot: 1,
        mcName: '阿特拉斯院制服',
        mcShortName: '阿特拉斯',
        mcIcon: 'master/atlas.png',
        slots: [
          {
            name: '阿尔托莉雅',
            shortName: '阿尔托莉雅',
            avatar: 'servant/artoria.png',
            art: 'art/artoria.png',
            ceName: '黑之圣杯',
            ceIcon: 'ce/black_grail.png',
            npColor: 'B',
          },
          null,
          {
            name: '阿尔托莉雅·卡斯特',
            shortName: '阿尔托莉雅·卡...',
            avatar: 'servant/castoria.png',
            art: 'art/castoria.png',
            ceName: '迦勒底午餐时光',
            ceIcon: 'ce/lunchtime.png',
            npColor: 'A',
          },
          {
            name: '奥伯龙',
            shortName: '奥伯龙',
            avatar: 'servant/oberon.png',
            art: 'art/oberon.png',
            ceName: '迦勒底午茶时光',
            ceIcon: 'ce/teatime.png',
            npColor: 'B',
          },
          {
            name: '摩根',
            shortName: '摩根',
            avatar: 'servant/morgan.png',
            art: 'art/morgan.png',
            ceName: '万华镜',
            ceIcon: 'ce/kscope.png',
            npColor: 'B',
          },
          {
            name: '玛修·基列莱特',
            shortName: '玛修·基列莱特',
            avatar: 'servant/mash.png',
            art: 'art/mash.png',
            npColor: 'A',
          },
        ],
      },
      {
        deckNo: 3,
        name: '宝物库极级 3T',
        assistSlot: 2,
        mcName: '迦勒底战斗服',
        mcShortName: '战斗服',
        mcIcon: 'master/plugsuit.png',
        slots: [
          {
            name: '摩根',
            shortName: '摩根',
            avatar: 'servant/morgan.png',
            art: 'art/morgan.png',
            ceName: '万华镜',
            ceIcon: 'ce/kscope.png',
            npColor: 'B',
          },
          {
            name: '阿尔托莉雅',
            shortName: '阿尔托莉雅',
            avatar: 'servant/artoria.png',
            art: 'art/artoria.png',
            ceName: '万华镜',
            ceIcon: 'ce/kscope.png',
            npColor: 'B',
          },
          null,
          {
            name: '光之高扬斯卡娅',
            shortName: '光之高扬斯卡娅',
            avatar: 'servant/koyan.png',
            art: 'art/koyan.png',
            ceName: '迦勒底午茶时光',
            ceIcon: 'ce/teatime.png',
            npColor: 'B',
          },
          null,
          null,
        ],
      },
    ],
  };
}

export const CHALDEA_DEMO_TEAMS: ChaldeaDemoTeam[] = [
  {
    teamId: 48291,
    author: '迦勒底攻略组',
    name: '摩根双杀狐奥伯龙 3T',
    server: '国服 · 90++ 通用',
    note: '决战服换人 · 6 加成 / 黑杯',
    upvotes: 128,
    netVotes: 124,
    hasSwap: true,
    isCritTeam: false,
    directRunnable: true,
    turnCount: 3,
    skillCount: 13,
    npCount: 3,
    mcName: '决战服',
    mcIcon: 'master/decisive.png',
    presetId: 'morgan-koyan',
    slots: [
      {
        name: '摩根',
        avatar: 'servant/morgan.png',
        tdLv: 2,
        ceName: '黑之圣杯',
        ceIcon: 'ce/black_grail.png',
        limitBreak: true,
      },
      {
        name: '光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        isAssist: true,
        ceName: '迦勒底午茶时光',
        ceIcon: 'ce/teatime.png',
        limitBreak: true,
      },
      {
        name: '光之高扬斯卡娅',
        avatar: 'servant/koyan.png',
        ceName: '迦勒底午餐时光',
        ceIcon: 'ce/lunchtime.png',
      },
      {
        name: '奥伯龙',
        avatar: 'servant/oberon.png',
        ceName: '迦勒底午茶时光',
        ceIcon: 'ce/teatime.png',
      },
      {
        name: '阿尔托莉雅·卡斯特',
        avatar: 'servant/castoria.png',
        ceName: '万华镜',
        ceIcon: 'ce/kscope.png',
      },
      {
        name: '玛修·基列莱特',
        avatar: 'servant/mash.png',
      },
    ],
    boxEval: {
      copyable: true,
      badgeText: '可抄',
      badgeTone: 'live',
      summary: 'Box 匹配完整',
    },
  },
  {
    teamId: 47910,
    author: '咕哒子周回',
    name: '双术呆蓝卡不换人 3T',
    server: '国服 · 90+ 周回',
    note: '阿特拉斯院 · 稳定回转',
    upvotes: 96,
    netVotes: 95,
    hasSwap: false,
    isCritTeam: false,
    directRunnable: true,
    turnCount: 3,
    skillCount: 10,
    npCount: 3,
    mcName: '阿特拉斯',
    mcIcon: 'master/atlas.png',
    presetId: 'arts-castoria',
    slots: [
      {
        name: '阿尔托莉雅',
        avatar: 'servant/artoria.png',
        tdLv: 3,
        ceName: '黑之圣杯',
        ceIcon: 'ce/black_grail.png',
        limitBreak: true,
      },
      {
        name: '阿尔托莉雅·卡斯特',
        avatar: 'servant/castoria.png',
        isAssist: true,
        ceName: '迦勒底午茶时光',
        ceIcon: 'ce/teatime.png',
      },
      {
        name: '阿尔托莉雅·卡斯特',
        avatar: 'servant/castoria.png',
        ceName: '迦勒底午餐时光',
        ceIcon: 'ce/lunchtime.png',
      },
      {
        name: '奥伯龙',
        avatar: 'servant/oberon.png',
        ceName: '迦勒底午茶时光',
        ceIcon: 'ce/teatime.png',
      },
      {
        name: '摩根',
        avatar: 'servant/morgan.png',
        ceName: '万华镜',
        ceIcon: 'ce/kscope.png',
      },
      {
        name: '玛修·基列莱特',
        avatar: 'servant/mash.png',
      },
    ],
    boxEval: {
      copyable: true,
      autoAssistSlot: 0,
      autoAssistName: '阿尔托莉雅',
      badgeText: '可借位',
      badgeTone: 'brand',
      summary: '应用时自动借 1 号位',
    },
  },
  {
    teamId: 48504,
    author: '雪山樱',
    name: '水伊吹双术呆 90++ 暴击补刀',
    server: '国服 · 90++ 高难',
    note: '决战服换人 · T3 暴击补刀',
    upvotes: 142,
    netVotes: 118,
    hasSwap: true,
    isCritTeam: true,
    directRunnable: false,
    turnCount: 3,
    skillCount: 12,
    npCount: 3,
    mcName: '决战服',
    mcIcon: 'master/decisive.png',
    presetId: 'arts-castoria',
    slots: [
      {
        name: '伊吹童子',
        avatar: 'servant/ibuki.png',
        tdLv: 2,
        ceName: '黑之圣杯',
        ceIcon: 'ce/black_grail.png',
        limitBreak: true,
      },
      {
        name: '阿尔托莉雅·卡斯特',
        avatar: 'servant/castoria.png',
        isAssist: true,
        ceName: '迦勒底午茶时光',
        ceIcon: 'ce/teatime.png',
      },
      {
        name: '阿尔托莉雅·卡斯特',
        avatar: 'servant/castoria.png',
        ceName: '迦勒底午餐时光',
        ceIcon: 'ce/lunchtime.png',
      },
      {
        name: '奥伯龙',
        avatar: 'servant/oberon.png',
        ceName: '迦勒底午茶时光',
        ceIcon: 'ce/teatime.png',
      },
      {
        name: '摩根',
        avatar: 'servant/morgan.png',
        ceName: '万华镜',
        ceIcon: 'ce/kscope.png',
      },
      {
        name: '玛修·基列莱特',
        avatar: 'servant/mash.png',
      },
    ],
    boxEval: {
      copyable: false,
      missingSlots: [0],
      badgeText: '缺1人',
      badgeTone: 'gold',
      summary: '缺伊吹童子',
    },
  },
];
