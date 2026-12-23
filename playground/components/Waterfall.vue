<script setup lang="ts">
// Each print is 120 units wide. A second identical strip makes the loop seamless.
const columns = [
  [
    ['arches', 146, '#eac4a9', '#a83820'],
    ['flower', 120, '#cb4324', '#fff1cb'],
    ['folds', 158, '#243c33', '#c4ce9d'],
    ['eclipse', 110, '#f4bd50', '#32271f'],
  ],
  [
    ['waves', 106, '#344838', '#f4edcc'],
    ['sun', 164, '#f8dfaf', '#de4925'],
    ['orbit', 132, '#292720', '#ffb587'],
    ['flower', 126, '#d7dfb3', '#3c5438'],
  ],
  [
    ['orbit', 116, '#f6bc50', '#593319'],
    ['folds', 144, '#df5831', '#642613'],
    ['arches', 152, '#c6d1ab', '#28483b'],
    ['waves', 124, '#ecb099', '#9c3821'],
  ],
] as const
</script>

<template>
  <div class="gallery" aria-hidden="true">
    <div v-for="(column, index) in columns" :key="index" class="track">
      <div v-for="copy in 2" :key="copy" class="strip">
        <svg
          v-for="[art, height, paper, ink] in column" :key="art"
          :viewBox="`0 0 120 ${height}`"
          :style="{ background: paper, color: ink }"
          fill="currentColor"
        >
          <g v-if="art === 'flower'" :transform="`translate(60 ${height / 2})`">
            <ellipse v-for="i in 12" :key="i" :transform="`rotate(${i * 30})`" cy="-26" rx="9" ry="26" />
            <circle r="10" :fill="paper" />
          </g>
          <g v-else-if="art === 'arches'" fill="none" stroke="currentColor" stroke-width="3">
            <path
              v-for="i in 10" :key="i"
              :d="`M${i * 5} 155V74a${60 - i * 5} ${60 - i * 5} 0 0 1 ${120 - i * 10} 0v81`"
            />
          </g>
          <g v-else-if="art === 'folds'">
            <g v-for="i in 4" :key="i" :transform="`translate(0 ${(i - 1) * 40 - 3})`">
              <path d="M0 0Q40 0 40 40Q0 40 0 0M40 0Q80 0 80 40Q40 40 40 0M80 0Q120 0 120 40Q80 40 80 0" />
            </g>
          </g>
          <g v-else-if="art === 'orbit'" fill="none" stroke="currentColor" stroke-width="1.2">
            <ellipse
              v-for="i in 18" :key="i" cx="60" cy="60" rx="50" ry="19"
              :transform="`translate(0 ${height / 2 - 60}) rotate(${10 * i} 60 60)`"
            />
          </g>
          <g v-else-if="art === 'sun'">
            <circle cx="60" cy="63" r="44" />
            <path v-for="i in 13" :key="i" :d="`M0 ${72 + i * 7}h120`" :stroke="paper" stroke-width="3" />
            <path v-for="i in 9" :key="i" :d="`M${i * 6} ${94 + i * 7}h${120 - i * 12}`" stroke="currentColor" stroke-width="3" />
          </g>
          <g v-else-if="art === 'eclipse'">
            <circle cx="43" cy="55" r="36" />
            <circle cx="77" cy="55" r="36" fill="#cf4726" />
          </g>
          <g v-else fill="none" stroke="currentColor" stroke-width="3">
            <path v-for="i in 24" :key="i" :transform="`translate(0 ${i * 7 - 20})`" d="M-5 0Q27 -25 60 0T125 0" />
          </g>
        </svg>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gallery {
  --gap: clamp(7px, 1vw, 14px);
  position: absolute;
  inset: 0 6%;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  align-items: start;
  gap: var(--gap);
}

.track {
  animation: drift 36s linear -4s infinite;
}

.track:nth-child(2) { animation: drift 42s linear -39s infinite reverse; }
.track:nth-child(3) { animation: drift 32s linear -1s infinite; }

.strip {
  display: grid;
  gap: var(--gap);
  padding-bottom: var(--gap);
}

.strip svg {
  display: block;
  width: 100%;
  border-radius: 5px;
}

@keyframes drift {
  to { transform: translateY(-50%); }
}

@media (prefers-reduced-motion: reduce) {
  .gallery .track { animation-play-state: paused; }
}
</style>
