<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  value: string | number;
  suffix?: string;
}>();

const tokens = computed(() => {
  const raw = String(props.value);
  return Array.from(raw).map((ch, idx) => ({
    key: `${raw.length - idx}`,
    ch,
    isDigit: ch >= '0' && ch <= '9',
    digit: ch >= '0' && ch <= '9' ? Number(ch) : 0,
  }));
});
</script>

<template>
  <span class="bb-roll-wrap">
    <template v-for="tk in tokens" :key="tk.key">
      <span v-if="tk.isDigit" class="bb-roll-col" aria-hidden="true">
        <span
          class="bb-roll-strip"
          :style="{ transform: `translateY(${-tk.digit * 10}%)` }"
        >
          <span v-for="n in 10" :key="n - 1" class="bb-roll-digit">{{ n - 1 }}</span>
        </span>
      </span>
      <span v-else class="bb-roll-char">{{ tk.ch }}</span>
    </template>
    <span v-if="suffix" class="bb-roll-suffix">{{ suffix }}</span>
    <span class="sr-only">{{ value }}{{ suffix ?? '' }}</span>
  </span>
</template>
