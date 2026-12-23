<script setup lang="ts">
import type { SampleItem } from '../samples'
import { computed } from 'vue'

const props = defineProps<{
  item: SampleItem
}>()

const patternId = computed(() => `dots-${props.item.id}`)
const ratioLabel = computed(() => props.item.ratio.replace(/\s*\/\s*/, ':'))
</script>

<template>
  <figure class="card">
    <div class="card__art" :style="{ aspectRatio: item.ratio, backgroundColor: item.bg }">
      <svg viewBox="0 0 200 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <template v-if="item.art === 'sun'">
          <circle cx="124" cy="71" r="42" :fill="item.accent" />
          <path
            v-for="i in 25" :key="i" :transform="`translate(0 ${i * 5})`"
            d="M-10 116Q40 90 100 116T210 116" fill="none" :stroke="item.fg" stroke-width="1.5"
          />
        </template>

        <template v-else-if="item.art === 'wave'">
          <circle cx="148" cy="62" r="18" :fill="item.accent" />
          <path
            v-for="i in 26" :key="i" :transform="`translate(0 ${i * 5})`"
            d="M-10 83C70 17 95 158 210 66" fill="none" :stroke="item.fg" stroke-width="1.4"
          />
        </template>

        <template v-else-if="item.art === 'leaf'">
          <path
            v-for="i in 21" :key="i"
            :d="`M36 164 Q${36 + i * 6} ${36 + i * 6} 164 36`"
            fill="none" :stroke="item.fg" stroke-width="1.5"
          />
          <circle cx="144" cy="151" r="18" :fill="item.accent" />
        </template>

        <template v-else-if="item.art === 'arch'">
          <path
            v-for="i in 14" :key="i"
            :d="`M${18 + i * 5} 205V110a${82 - i * 5} ${82 - i * 5} 0 0 1 ${164 - i * 10} 0v95`"
            fill="none" :stroke="item.fg" stroke-width="1.6"
          />
          <circle cx="100" cy="148" r="12" :fill="item.accent" />
        </template>

        <template v-else-if="item.art === 'steps'">
          <circle cx="56" cy="60" r="24" :fill="item.accent" />
          <rect x="24" y="146" width="50" height="60" rx="5" :fill="item.fg" opacity=".3" />
          <rect x="74" y="112" width="50" height="94" rx="5" :fill="item.fg" opacity=".55" />
          <rect x="124" y="78" width="50" height="128" rx="5" :fill="item.fg" opacity=".92" />
        </template>

        <template v-else-if="item.art === 'ripple'">
          <g fill="none" :stroke="item.fg" stroke-width="2">
            <circle cx="100" cy="100" r="24" opacity=".92" />
            <circle cx="100" cy="100" r="46" opacity=".62" />
            <circle cx="100" cy="100" r="70" opacity=".38" />
            <circle cx="100" cy="100" r="94" opacity=".2" />
          </g>
          <circle cx="100" cy="100" r="10" :fill="item.accent" />
        </template>

        <template v-else-if="item.art === 'grid'">
          <defs>
            <pattern :id="patternId" width="26" height="26" patternUnits="userSpaceOnUse">
              <circle cx="13" cy="13" r="2.2" :fill="item.fg" opacity=".55" />
            </pattern>
          </defs>
          <rect width="200" height="200" :fill="`url(#${patternId})`" />
          <circle cx="132" cy="68" r="36" :fill="item.accent" />
        </template>

        <template v-else-if="item.art === 'bloom'">
          <g :fill="item.fg">
            <circle cx="80" cy="84" r="42" opacity=".88" />
            <circle cx="120" cy="92" r="42" opacity=".58" />
            <circle cx="94" cy="128" r="42" opacity=".36" />
          </g>
          <circle cx="116" cy="110" r="22" :fill="item.accent" />
        </template>

        <template v-else-if="item.art === 'orbit'">
          <g fill="none" :stroke="item.fg" stroke-width="2">
            <circle cx="100" cy="100" r="56" opacity=".65" />
            <circle cx="100" cy="100" r="84" opacity=".3" />
          </g>
          <circle cx="100" cy="100" r="28" :fill="item.fg" />
          <circle cx="156" cy="100" r="14" :fill="item.accent" />
          <circle cx="44" cy="100" r="7" :fill="item.accent" opacity=".85" />
        </template>
      </svg>
    </div>

    <figcaption class="card__caption">
      <span class="card__name">{{ item.name }}</span>
      <span class="card__ratio">{{ ratioLabel }}</span>
    </figcaption>
  </figure>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  margin: 0;
  container-type: inline-size;
  background: var(--page);
  outline: 1px solid var(--line);
  outline-offset: -1px;
  animation: card-in 280ms var(--ease-out) both;
}

.card__art {
  width: 100%;
  overflow: hidden;
}

.card__art svg {
  display: block;
  width: 100%;
  height: 100%;
}

.card__caption {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  padding: 10px;
  line-height: 1.2;
}

.card__name {
  overflow: hidden;
  font-size: 13px;
  font-weight: 560;
  letter-spacing: -0.01em;
  color: var(--ink);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__ratio {
  flex-shrink: 0;
  font: 11px var(--mono);
  font-weight: 500;
  color: var(--ink-faint);
  font-variant-numeric: tabular-nums;
}

@container (width < 115px) {
  .card__ratio { display: none; }
  .card__caption { padding: 6px; }
}

@container (width < 64px) {
  .card__caption { display: none; }
}

@keyframes card-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .card {
    animation: none;
  }
}
</style>
