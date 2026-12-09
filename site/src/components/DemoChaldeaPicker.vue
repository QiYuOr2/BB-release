<script setup lang="ts">
import { computed, ref } from 'vue';

interface ChaldeaTeam {
  id: string;
  author: string;
  quest: string;
  server: 'CN' | 'JP';
  tags: string[];
  summary: string;
  votes: number;
  servants: { avatar: string; np: string; assist?: boolean }[];
}

const baseUrl = import.meta.env.BASE_URL || '/';
const asset = (p: string) => `${baseUrl}${p.replace(/^\/+/, '')}`;

const server = ref<'CN' | 'JP'>('CN');
const mirror = ref<'global' | 'cn'>('cn');
const query = ref('');
const importedId = ref<string | null>(null);

const teams: ChaldeaTeam[] = [
  {
    id: '#96332',
    author: 'ChaldeaMaster',
    quest: '冠位钻研战（魔术师）VII · 90++',
    server: 'CN',
    tags: ['可运行', '需换人'],
    summary: '3T · 14 技能 · 3 宝具 · 决战用迦勒底制服',
    votes: 186,
    servants: [
      { avatar: 'assets/servant/morgan.png', np: '宝3' },
      { avatar: 'assets/servant/koyan.png', np: '宝1', assist: true },
      { avatar: 'assets/servant/koyan.png', np: '宝1' },
      { avatar: 'assets/servant/oberon.png', np: '宝1' },
      { avatar: 'assets/servant/castoria.png', np: '宝1' },
      { avatar: 'assets/servant/mash.png', np: '宝5' },
    ],
  },
  {
    id: '#95810',
    author: 'FGO_Speedrun',
    quest: '白纸化地球 · 自由关卡 90★★',
    server: 'CN',
    tags: ['可运行', '不换人', '分支', '切目标'],
    summary: '2T · 9 技能 · 2 宝具 · 阿特拉斯院制服',
    votes: 94,
    servants: [
      { avatar: 'assets/servant/castoria.png', np: '宝2' },
      { avatar: 'assets/servant/morgan.png', np: '宝5', assist: true },
      { avatar: 'assets/servant/oberon.png', np: '宝1' },
    ],
  },
  {
    id: '#104218',
    author: 'JP_Lotto90pp',
    quest: '奏章IV 人類裁決法廷 · 90++',
    server: 'JP',
    tags: ['可运行', '需换人', '冠位3礼装'],
    summary: '3T · 12 技能 · 3 宝具 · 决战用迦勒底制服',
    votes: 241,
    servants: [
      { avatar: 'assets/servant/ibuki.png', np: '宝3' },
      { avatar: 'assets/servant/castoria.png', np: '宝1', assist: true },
      { avatar: 'assets/servant/castoria.png', np: '宝2' },
      { avatar: 'assets/servant/oberon.png', np: '宝1' },
    ],
  },
];

const filteredTeams = computed(() => {
  const q = query.value.trim().toLowerCase();
  return teams.filter((t) => {
    if (t.server !== server.value) return false;
    if (!q) return true;
    return (
      t.id.toLowerCase().includes(q) ||
      t.author.toLowerCase().includes(q) ||
      t.quest.toLowerCase().includes(q) ||
      t.tags.some((tag) => tag.toLowerCase().includes(q))
    );
  });
});

function applyTeam(id: string) {
  importedId.value = id;
}
</script>

<template>
  <div class="replica-shell">
    <div class="replica-bar">
      <div class="replica-bar-left">
        <span class="replica-heading">Chaldea 编队库</span>
        <div class="seg-group">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: server === 'CN' }"
            @click="server = 'CN'"
          >
            国服
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: server === 'JP' }"
            @click="server = 'JP'"
          >
            日服
          </button>
        </div>
      </div>

      <div class="replica-bar-right">
        <input
          v-model="query"
          type="text"
          class="bb-input"
          placeholder="搜索关卡 / ID / 标签…"
          aria-label="搜索 Chaldea 编队"
        />
        <div class="seg-group">
          <button
            type="button"
            class="seg-btn"
            :class="{ active: mirror === 'global' }"
            @click="mirror = 'global'"
          >
            全球直连
          </button>
          <button
            type="button"
            class="seg-btn"
            :class="{ active: mirror === 'cn' }"
            @click="mirror = 'cn'"
          >
            国内镜像
          </button>
        </div>
      </div>
    </div>

    <div class="chaldea-list">
      <div v-for="team in filteredTeams" :key="team.id" class="chaldea-card">
        <div class="chaldea-card-top">
          <div class="chaldea-meta">
            <strong class="chaldea-author">{{ team.author }}</strong>
            <span class="mono muted-note">{{ team.id }}</span>
            <span
              v-for="tag in team.tags"
              :key="tag"
              class="mini-badge"
              :class="tag === '可运行' ? 'tone-q' : 'tone-a'"
            >
              {{ tag }}
            </span>
          </div>
          <span class="mono muted-note">▲ {{ team.votes }}</span>
        </div>

        <div class="chaldea-quest">{{ team.quest }}</div>

        <div class="chaldea-slots-row">
          <div class="chaldea-slots">
            <div v-for="(s, idx) in team.servants" :key="idx" class="c-slot">
              <img :src="asset(s.avatar)" alt="" />
              <span v-if="s.assist" class="c-assist">助</span>
              <span class="c-np mono">{{ s.np }}</span>
            </div>
          </div>

          <div class="chaldea-actions">
            <span class="muted-note mono">{{ team.summary }}</span>
            <button type="button" class="btn-cta compact" @click="applyTeam(team.id)">
              {{ importedId === team.id ? '已导入 ✓' : '一键应用' }}
            </button>
          </div>
        </div>
      </div>

      <div v-if="filteredTeams.length === 0" class="q-empty">
        未找到匹配编队，可清空搜索词或切换国/日服查看
      </div>
    </div>

    <div v-if="importedId" class="import-toast mono">
      ✓ 已将 {{ importedId }} 写入 1×6 编队、助战筛选、御主礼装与动态回合队列（数据源：{{
        mirror === 'cn' ? '国内镜像' : '全球直连'
      }}）
    </div>
  </div>
</template>
