<script setup lang="ts">
import { computed, ref } from 'vue';

interface ServantUnit {
  id: string;
  slotOrigin: number;
  name: string;
  shortName: string;
  avatar: string;
  isAssist?: boolean;
  skills: { key: 'S1' | 'S2' | 'S3'; icon: string; label: string; target?: string }[];
}

interface QueueAction {
  id: string;
  actor: string;
  avatar: string;
  icon?: string;
  label: string;
  tag: string;
  tone: 'b' | 'a' | 'q' | 'gold' | 'bb';
  branchOptions?: string[];
  selectedBranch?: number;
}

const baseUrl = import.meta.env.BASE_URL || '/';
const asset = (p: string) => `${baseUrl}${p.replace(/^\/+/, '')}`;

const initialRoster: ServantUnit[] = [
  {
    id: 'morgan',
    slotOrigin: 1,
    name: '摩根',
    shortName: '摩根',
    avatar: 'assets/servant/morgan.png',
    skills: [
      { key: 'S1', icon: 'assets/skill/skill_00300.png', label: '渴求的魅力' },
      { key: 'S2', icon: 'assets/skill/skill_00302.png', label: '湖之加护', target: '1·摩根' },
      { key: 'S3', icon: 'assets/skill/skill_00303.png', label: '自尽的尽头' },
    ],
  },
  {
    id: 'koyan1',
    slotOrigin: 2,
    name: '光之高扬斯卡娅',
    shortName: '光狐',
    avatar: 'assets/servant/koyan.png',
    isAssist: true,
    skills: [
      { key: 'S1', icon: 'assets/skill/skill_00304.png', label: '杀戮技巧', target: '1·摩根' },
      { key: 'S2', icon: 'assets/skill/skill_00305.png', label: '特攻兵器', target: '1·摩根' },
      { key: 'S3', icon: 'assets/skill/skill_00306.png', label: '女神变生', target: '1·摩根' },
    ],
  },
  {
    id: 'koyan2',
    slotOrigin: 3,
    name: '光之高扬斯卡娅',
    shortName: '光狐',
    avatar: 'assets/servant/koyan.png',
    skills: [
      { key: 'S1', icon: 'assets/skill/skill_00304.png', label: '杀戮技巧', target: '1·摩根' },
      { key: 'S2', icon: 'assets/skill/skill_00305.png', label: '特攻兵器', target: '1·摩根' },
      { key: 'S3', icon: 'assets/skill/skill_00306.png', label: '女神变生', target: '1·摩根' },
    ],
  },
  {
    id: 'oberon',
    slotOrigin: 4,
    name: '奥伯龙',
    shortName: '奥伯龙',
    avatar: 'assets/servant/oberon.png',
    skills: [
      { key: 'S1', icon: 'assets/skill/skill_00300.png', label: '夜之帷幕' },
      { key: 'S2', icon: 'assets/skill/skill_00302.png', label: '晨曦云雀', target: '1·摩根' },
      { key: 'S3', icon: 'assets/skill/skill_00306.png', label: '梦之终结', target: '1·摩根' },
    ],
  },
  {
    id: 'castoria',
    slotOrigin: 5,
    name: '阿尔托莉雅·Caster',
    shortName: '术呆',
    avatar: 'assets/servant/castoria.png',
    skills: [
      { key: 'S1', icon: 'assets/skill/skill_00300.png', label: '希望的领袖气质' },
      { key: 'S2', icon: 'assets/skill/skill_00302.png', label: '湖之加护' },
      { key: 'S3', icon: 'assets/skill/skill_00305.png', label: '选定之杖' },
    ],
  },
  {
    id: 'mash',
    slotOrigin: 6,
    name: '玛修·基列莱特',
    shortName: '玛修',
    avatar: 'assets/servant/mash.png',
    skills: [
      { key: 'S1', icon: 'assets/skill/skill_00303.png', label: '雪花之壁' },
      { key: 'S2', icon: 'assets/skill/skill_00304.png', label: '时为朦胧' },
      { key: 'S3', icon: 'assets/skill/skill_00305.png', label: '奋起之盾' },
    ],
  },
];

const activeTurn = ref<1 | 2 | 3>(3);
const swapped = ref(true);
const enemyTarget = ref<'敌1 左' | '敌2 中' | '敌3 右'>('敌2 中');
const cardOverride = ref(false);
const cardOrder = ref<('B' | 'A' | 'Q')[]>(['B', 'B', 'A']);
const npOrder = ref<string[]>(['morgan']);

const usedSkills = ref<Record<string, boolean>>({
  'morgan-S1': true,
  'morgan-S2': true,
  'oberon-S2': true,
  'oberon-S3': true,
});

const queue = ref<QueueAction[]>([
  {
    id: 'oc',
    actor: '决战用迦勒底制服',
    avatar: 'assets/master/decisive.png',
    label: 'M3 换人：2号位 光狐 ⇄ 4号位 奥伯龙',
    tag: 'Order Change',
    tone: 'bb',
  },
  {
    id: 'oberon-S2',
    actor: '2·奥伯龙 S2',
    avatar: 'assets/servant/oberon.png',
    icon: 'assets/skill/skill_00302.png',
    label: '指向 1·摩根（NP +50%）',
    tag: '指向',
    tone: 'a',
  },
  {
    id: 'oberon-S3',
    actor: '2·奥伯龙 S3',
    avatar: 'assets/servant/oberon.png',
    icon: 'assets/skill/skill_00306.png',
    label: '梦之终结 → 1·摩根',
    tag: '分支 / 强化',
    tone: 'b',
    branchOptions: ['宝具威力提升', '不触发退场'],
    selectedBranch: 0,
  },
]);

const lineup = computed(() => {
  const list = [...initialRoster];
  if (swapped.value) {
    const tmp = list[1];
    list[1] = list[3];
    list[3] = tmp;
  }
  return list;
});

const frontLine = computed(() => lineup.value.slice(0, 3));
const backLine = computed(() => lineup.value.slice(3, 6));

function toggleOrderChange() {
  swapped.value = !swapped.value;
  const idx = queue.value.findIndex((q) => q.id === 'oc');
  if (swapped.value && idx === -1) {
    queue.value.unshift({
      id: 'oc',
      actor: '决战用迦勒底制服',
      avatar: 'assets/master/decisive.png',
      label: 'M3 换人：2号位 光狐 ⇄ 4号位 奥伯龙',
      tag: 'Order Change',
      tone: 'bb',
    });
  } else if (!swapped.value && idx !== -1) {
    queue.value.splice(idx, 1);
  }
}

function toggleSkill(unit: ServantUnit, slotIdx: number, sk: ServantUnit['skills'][number]) {
  const key = `${unit.id}-${sk.key}`;
  const isUsed = Boolean(usedSkills.value[key]);
  usedSkills.value[key] = !isUsed;
  if (!isUsed) {
    queue.value.push({
      id: key,
      actor: `${slotIdx + 1}·${unit.shortName} ${sk.key}`,
      avatar: unit.avatar,
      icon: sk.icon,
      label: sk.target ? `${sk.label} → ${sk.target}` : sk.label,
      tag: sk.target ? '指向' : '全体/自身',
      tone: sk.key === 'S1' ? 'b' : sk.key === 'S2' ? 'a' : 'q',
    });
  } else {
    queue.value = queue.value.filter((q) => q.id !== key);
  }
}

function toggleNP(unitId: string) {
  const idx = npOrder.value.indexOf(unitId);
  if (idx === -1) {
    npOrder.value.push(unitId);
  } else {
    npOrder.value.splice(idx, 1);
  }
}

function removeAction(id: string) {
  if (id === 'oc') {
    swapped.value = false;
  } else {
    usedSkills.value[id] = false;
  }
  queue.value = queue.value.filter((q) => q.id !== id);
}

function cycleEnemyTarget() {
  const order: ('敌1 左' | '敌2 中' | '敌3 右')[] = ['敌1 左', '敌2 中', '敌3 右'];
  const next = order[(order.indexOf(enemyTarget.value) + 1) % order.length];
  enemyTarget.value = next;
}

function cycleCard(index: number) {
  const seq: ('B' | 'A' | 'Q')[] = ['B', 'A', 'Q'];
  const next = seq[(seq.indexOf(cardOrder.value[index]) + 1) % seq.length];
  cardOrder.value[index] = next;
  cardOverride.value = true;
}

function resetCards() {
  cardOrder.value = ['B', 'B', 'A'];
  cardOverride.value = false;
}
</script>

<template>
  <div class="replica-shell">
    <!-- 顶部回合栏（复刻 BB 回合编排顶条） -->
    <div class="replica-bar">
      <div class="replica-bar-left">
        <span class="replica-heading">回合编排</span>
        <div class="turn-tabs" role="tablist" aria-label="演示回合切换">
          <button
            v-for="t in [1, 2, 3] as const"
            :key="t"
            type="button"
            class="turn-tab mono"
            :class="{ active: activeTurn === t }"
            @click="activeTurn = t"
          >
            T{{ t }}
          </button>
        </div>
      </div>
      <div class="replica-bar-right mono">
        <button
          type="button"
          class="bb-ctrl-btn"
          :class="{ active: swapped }"
          @click="toggleOrderChange"
        >
          {{ swapped ? '已换人 · 2⇄4 (点击还原)' : '触发 Order Change (2⇄4)' }}
        </button>
      </div>
    </div>

    <div class="composer-split">
      <!-- 左侧：前排 1–3 + 后排 4–6 实时站位 -->
      <div class="composer-left">
        <div class="front-list">
          <div v-for="(unit, idx) in frontLine" :key="unit.id" class="servant-row">
            <div class="servant-id">
              <img class="servant-avatar" :src="asset(unit.avatar)" :alt="unit.name" />
              <div class="servant-meta">
                <span class="servant-name">
                  <span class="mono">{{ idx + 1 }}·</span>{{ unit.shortName }}
                </span>
                <span v-if="unit.isAssist" class="mini-badge tone-gold">助战</span>
                <span v-else-if="unit.slotOrigin !== idx + 1" class="mini-badge tone-bb mono">
                  原{{ unit.slotOrigin }}
                </span>
              </div>
            </div>

            <div class="skill-controls">
              <button
                v-for="sk in unit.skills"
                :key="sk.key"
                type="button"
                class="skill-btn"
                :class="{ used: usedSkills[`${unit.id}-${sk.key}`] }"
                :title="`${sk.key} ${sk.label}`"
                @click="toggleSkill(unit, idx, sk)"
              >
                <img :src="asset(sk.icon)" :alt="sk.key" />
                <span class="mono">{{ sk.key }}</span>
              </button>

              <button
                type="button"
                class="np-btn"
                :class="{ active: npOrder.includes(unit.id) }"
                @click="toggleNP(unit.id)"
              >
                {{ npOrder.includes(unit.id) ? `宝具 ${npOrder.indexOf(unit.id) + 1}` : '宝具' }}
              </button>
            </div>
          </div>
        </div>

        <!-- 后排 4–6 实时联动条 -->
        <div class="backline-strip">
          <span class="backline-label">后排</span>
          <div class="backline-units">
            <span v-for="(unit, idx) in backLine" :key="unit.id" class="backline-chip">
              <img :src="asset(unit.avatar)" :alt="unit.shortName" />
              <span class="mono">{{ idx + 4 }}·</span>{{ unit.shortName }}
              <span v-if="unit.slotOrigin !== idx + 4" class="origin-tag mono">
                原{{ unit.slotOrigin }}
              </span>
            </span>
          </div>
        </div>

        <!-- 底部御主礼装 + 出卡策略行 -->
        <div class="composer-footer-row">
          <div class="mc-inline">
            <img :src="asset('assets/master/decisive.png')" alt="决战用迦勒底制服" />
            <span>决战用迦勒底制服</span>
          </div>
          <div class="cards-inline">
            <span class="mini-badge" :class="cardOverride ? 'tone-gold' : 'tone-a'">
              {{ cardOverride ? '自定义' : '默认' }}
            </span>
            <button
              v-for="(c, idx) in cardOrder"
              :key="idx"
              type="button"
              class="card-chip mono"
              :class="`card-${c.toLowerCase()}`"
              title="点击切换色卡优先级"
              @click="cycleCard(idx)"
            >
              {{ idx + 1 }}号 {{ c }}
            </button>
            <button v-if="cardOverride" type="button" class="reset-link" @click="resetCards">
              重置
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：实时动作队列 + 同回合切敌目标 + 宝具顺位 -->
      <div class="composer-right">
        <div class="queue-scroll">
          <div v-for="(act, idx) in queue" :key="act.id" class="q-row">
            <span class="q-num mono">{{ idx + 1 }}</span>
            <img class="q-avatar" :src="asset(act.avatar)" :alt="act.actor" />
            <div class="q-main">
              <div class="q-actor">{{ act.actor }}</div>
              <div class="q-sub">{{ act.label }}</div>
              <div v-if="act.branchOptions" class="branch-row">
                <button
                  v-for="(opt, bIdx) in act.branchOptions"
                  :key="opt"
                  type="button"
                  class="branch-chip"
                  :class="{ active: act.selectedBranch === bIdx }"
                  @click="act.selectedBranch = bIdx"
                >
                  {{ opt }}
                </button>
              </div>
            </div>
            <span class="mini-badge mono" :class="`tone-${act.tone}`">{{ act.tag }}</span>
            <button
              type="button"
              class="q-del"
              aria-label="移除该步骤"
              @click="removeAction(act.id)"
            >
              ×
            </button>
          </div>
          <div v-if="queue.length === 0" class="q-empty">
            点击左侧任意技能或上方「触发 Order Change」加入动作队列
          </div>
        </div>

        <div class="queue-bottom-bar">
          <button type="button" class="bb-ctrl-btn mono" @click="cycleEnemyTarget">
            目标：{{ enemyTarget }} ↻
          </button>
          <div class="np-chain">
            <span v-if="npOrder.length === 0" class="muted-note">未选择宝具（按默认出卡）</span>
            <span v-for="(uid, idx) in npOrder" :key="uid" class="np-chain-pill">
              <span class="mono">{{ idx + 1 }}.</span>
              {{ initialRoster.find((u) => u.id === uid)?.shortName }} 宝具
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
