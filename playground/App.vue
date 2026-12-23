<script setup lang="ts">
import { computed, ref } from 'vue'
import { version } from '../package.json'
import FlowLayout from '../src/FlowLayout'
import SampleCard from './components/SampleCard.vue'
import Waterfall from './components/Waterfall.vue'
import { createSamples, makeSample } from './samples'

const columnOptions = [1, 2, 3, 4, 5]
const GAP_MAX = 24
const DURATION_MAX = 1000
const DURATION_STEP = 50

const isNarrow = window.matchMedia('(max-width: 639px)').matches
const wantsReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

const initialCount = isNarrow ? 8 : 10
const defaultCols = isNarrow ? 2 : 4
const defaultGap = 10
const defaultDuration = wantsReducedMotion ? 0 : 350

const list = ref(createSamples(initialCount))
const cols = ref(defaultCols)
const gapX = ref(defaultGap)
const gapY = ref(defaultGap)
const duration = ref(defaultDuration)

const gap = computed<[number, number]>(() => [gapX.value, gapY.value])
const animationDuration = computed<number | false>(() => duration.value > 0
  ? duration.value
  : false)
const durationLabel = computed(() => duration.value === 0
  ? 'Off'
  : `${duration.value} ms`)
const durationValueText = computed(() => duration.value === 0
  ? 'Off'
  : `${duration.value} milliseconds`)
const gapXValueText = computed(() => `${gapX.value} pixels`)
const gapYValueText = computed(() => `${gapY.value} pixels`)
const layoutSummary = computed(() => {
  const items = `${list.value.length} ${list.value.length === 1
    ? 'item'
    : 'items'}`
  const columns = `${cols.value} ${cols.value === 1
    ? 'column'
    : 'columns'}`
  return `${items} · ${columns}`
})

function addItem() {
  list.value.push(makeSample(list.value.length))
}

function resetAll() {
  list.value = createSamples(initialCount)
  cols.value = defaultCols
  gapX.value = defaultGap
  gapY.value = defaultGap
  duration.value = defaultDuration
}

function fillStyle(value: number, max: number) {
  return `--fill: ${(value / max) * 100}%`
}

const command = 'npm i vue-flow-layout'
const copyStatus = ref('')
let copyTimer: ReturnType<typeof setTimeout>

async function copyCommand() {
  try {
    await navigator.clipboard.writeText(command)
    copyStatus.value = 'Copied!'
  }
  catch {
    copyStatus.value = 'Select the command to copy manually'
  }
  clearTimeout(copyTimer)
  copyTimer = setTimeout(() => copyStatus.value = '', 2400)
}
</script>

<template>
  <div id="top" class="page">
    <header class="topbar">
      <a class="wordmark" href="#top"><img src="/mark.svg" alt="">Vue Flow Layout</a>
      <span class="version">v{{ version }}</span>
      <a class="github" href="https://github.com/zyyv/vue-flow-layout" target="_blank" rel="noreferrer" aria-label="Vue Flow Layout on GitHub">
        <svg width="23" height="23" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 0a8 8 0 0 0-2.53 15.59c.4.07.55-.17.55-.38v-1.49c-2.23.48-2.7-.95-2.7-.95-.36-.93-.89-1.17-.89-1.17-.73-.5.06-.49.06-.49.8.06 1.22.83 1.22.83.72 1.22 1.88.87 2.34.66.07-.52.28-.87.51-1.07-1.78-.2-3.65-.89-3.65-3.96 0-.88.31-1.59.82-2.15-.08-.2-.35-1.02.08-2.12 0 0 .67-.21 2.2.82a7.65 7.65 0 0 1 4 0c1.53-1.03 2.2-.82 2.2-.82.43 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.08-1.87 3.75-3.66 3.95.29.25.54.74.54 1.5v2.19c0 .21.15.46.55.38A8 8 0 0 0 8 0Z" />
        </svg>
      </a>
    </header>

    <main>
      <section class="intro joints" aria-labelledby="intro-title">
        <div class="intro__text">
          <h1 id="intro-title">
            Waterfall<br><em>layouts.</em>
          </h1>
          <p>Arrange cards of any height in Vue&nbsp;3. Each new item flows into the shortest column.</p>
          <button type="button" class="btn copy" aria-label="Copy install command" @click="copyCommand">
            <code>{{ command }}</code>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
              <rect x="5.5" y="5.5" width="9" height="9" rx="1.5" />
              <path d="M3.5 10.5H3A1.5 1.5 0 0 1 1.5 9V3A1.5 1.5 0 0 1 3 1.5h6A1.5 1.5 0 0 1 10.5 3v.5" />
            </svg>
            <span role="status">{{ copyStatus }}</span>
          </button>
        </div>
        <div class="illustration">
          <Waterfall />
        </div>
      </section>
      <div class="hatch joints" />
      <section id="playground" class="workspace joints" aria-label="Interactive playground">
        <aside class="panel" aria-labelledby="controls-title">
          <h2 id="controls-title" class="panel__title">
            Controls
          </h2>

          <fieldset class="section section--columns">
            <legend class="sr-only">
              Columns
            </legend>
            <div class="row">
              <span class="row__label" aria-hidden="true">Columns</span>
              <span class="row__value" aria-hidden="true">{{ cols }}</span>
            </div>
            <div class="segments">
              <label v-for="n in columnOptions" :key="n" class="segment">
                <input
                  v-model="cols"
                  class="segment__input"
                  type="radio"
                  name="columns"
                  :value="n"
                >
                <span class="segment__face">{{ n }}</span>
              </label>
            </div>
          </fieldset>

          <div class="section section--gaps">
            <div class="gap-grid">
              <div class="field">
                <div class="row">
                  <label class="row__label" for="gap-x">Gap X</label>
                  <span class="row__value" aria-hidden="true">{{ gapX }} px</span>
                </div>
                <input
                  id="gap-x"
                  v-model.number="gapX"
                  class="range"
                  type="range"
                  min="0"
                  :max="GAP_MAX"
                  step="1"
                  :aria-valuetext="gapXValueText"
                  :style="fillStyle(gapX, GAP_MAX)"
                >
              </div>

              <div class="field">
                <div class="row">
                  <label class="row__label" for="gap-y">Gap Y</label>
                  <span class="row__value" aria-hidden="true">{{ gapY }} px</span>
                </div>
                <input
                  id="gap-y"
                  v-model.number="gapY"
                  class="range"
                  type="range"
                  min="0"
                  :max="GAP_MAX"
                  step="1"
                  :aria-valuetext="gapYValueText"
                  :style="fillStyle(gapY, GAP_MAX)"
                >
              </div>
            </div>
          </div>

          <div class="section section--motion">
            <div class="field">
              <div class="row">
                <label class="row__label" for="duration">Duration</label>
                <span class="row__value" aria-hidden="true">{{ durationLabel }}</span>
              </div>
              <input
                id="duration"
                v-model.number="duration"
                class="range"
                type="range"
                min="0"
                :max="DURATION_MAX"
                :step="DURATION_STEP"
                :aria-valuetext="durationValueText"
                :style="fillStyle(duration, DURATION_MAX)"
              >
            </div>
          </div>

          <div class="section section--items">
            <div class="row">
              <span class="row__label">Items</span>
              <span class="row__value" aria-live="polite" aria-atomic="true">{{ list.length }}</span>
            </div>
            <div class="actions">
              <button class="btn btn--primary" type="button" @click="addItem">
                ＋ Add item
              </button>
              <button
                class="btn btn--ghost"
                type="button"
                aria-label="Reset items and controls"
                @click="resetAll"
              >
                Reset
              </button>
            </div>
          </div>
        </aside>

        <div class="stage">
          <div class="stage__bar">
            <h2 class="stage__title">
              Live preview
            </h2>
            <span class="stage__meta">{{ layoutSummary }}</span>
          </div>
          <div class="canvas">
            <FlowLayout :cols="cols" :gap="gap" :duration="animationDuration">
              <SampleCard v-for="item in list" :key="item.id" :item="item" />
            </FlowLayout>
          </div>
        </div>
      </section>
    </main>

    <div class="hatch joints" />
    <footer class="footer joints">
      <a class="wordmark" href="#top"><img src="/mark.svg" alt="">Vue Flow Layout</a>
      <span>Made by <a href="https://github.com/zyyv" target="_blank" rel="noreferrer">Chris</a></span>
    </footer>
  </div>
</template>

<style scoped>
.page {
  width: min(92%, 1200px);
  margin: auto;
  border-inline: 1px solid var(--line);
}

.topbar, a, .footer, .btn, .stage__bar, .row {
  display: flex;
  align-items: center;
}

.topbar, .footer {
  padding-left: 3%;
  gap: 16px;
  height: 74px;
}

a {
  text-decoration: none;
  gap: 10px;
}

a:hover {
  color: var(--accent);
}

.wordmark {
  font-size: 22px;
  letter-spacing: -.05em;
  font-weight: 680;
}

.wordmark img {
  width: 34px;
}

.version, .stage__meta, .row__value, code {
  font: 13px var(--mono);
  color: var(--ink-faint);
}

.github {
  margin-left: auto;
  margin-right: 3%;
  width: 44px;
  height: 44px;
  justify-content: center;
}

.footer span a {
  display: inline;
  font-weight: 650;
  color: var(--accent);
}

.footer span a:hover { text-decoration: underline; }

.joints {
  position: relative;
  border-top: 1px solid var(--line);
}

.joints::before, .joints::after {
  content: '';
  position: absolute;
  z-index: 1;
  top: -6px;
  width: 11px;
  height: 11px;
  background: linear-gradient(currentColor 0 0) center/100% 1px no-repeat,
    linear-gradient(currentColor 0 0) center/1px 100% no-repeat;
}

.joints::before { left: -6px; }
.joints::after { right: -6px; }

.intro {
  display: grid;
  grid-template-columns: 1fr 1fr;
}

.intro__text {
  padding: clamp(42px, 4.5vw, 64px) 9%;
}

h1 {
  font-size: clamp(66px, 7.6vw, 100px);
  line-height: .96;
  letter-spacing: -.038em;
}

em {
  font: italic 1.06em/.94 'Times New Roman', serif;
  color: var(--accent);
  letter-spacing: -.045em;
}

.intro p {
  margin: 24px 0 30px;
  color: var(--ink-soft);
  font-size: 18px;
  max-width: 39ch;
  text-wrap: pretty;
}

.illustration {
  position: relative;
  overflow: hidden;
  background: #f5efe5;
  border-left: 1px solid var(--line);
}

.actions {
  gap: 12px;
  flex-wrap: wrap;
}

.btn {
  position: relative;
  justify-content: center;
  min-height: 44px;
  padding: 0 16px;
  border: 1px solid var(--line);
  border-radius: 6px;
  background: var(--page);
  font-size: 14px;
  font-weight: 600;
  gap: 8px;
  cursor: pointer;
  transition: background-color .16s;
}

.btn:hover, .segment:hover span { background: var(--wash); }

.btn--primary {
  background: var(--accent);
  border-color: transparent;
  color: white;
}

.btn--primary:hover {
  background: var(--ink);
  color: white;
}

.copy { gap: 16px; }
code { color: var(--ink); user-select: all; }
code::before { content: '$ '; color: var(--ink-faint); }
.copy span:not(:empty) {
  position: absolute;
  bottom: 110%;
  right: 0;
  background: var(--ink);
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
}

.hatch {
  height: 23px;
  background: repeating-linear-gradient(-45deg, transparent 0 5px, var(--line) 5px 6px);
}

.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
}

.stage {
  grid-area: 1 / 1;
  border-right: 1px solid var(--line);
}

.stage__bar, .panel__title {
  height: 58px;
  padding: 0 24px;
  border-bottom: 1px solid var(--line);
  display: flex;
  align-items: center;
}

h2 {
  font: 15px var(--mono);
}

h2::before {
  content: '//';
  color: var(--accent);
  margin-right: 10px;
  font-weight: bold;
  letter-spacing: -2px;
}

.stage__bar, .row, .footer { justify-content: space-between; }
.canvas { padding: 24px; }

.panel {
  position: sticky;
  top: 0;
  align-self: start;
  max-height: 100svh;
  overflow: auto;
}

.section {
  margin: 0;
  min-width: 0;
  padding: 20px 24px;
  border: none;
  border-bottom: 1px solid var(--line);
}

.row {
  font-size: 15px;
  font-weight: 550;
  margin-bottom: 10px;
}

.row__value { color: var(--accent); }

.segments, .actions, .gap-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
}

.segments {
  border: 1px solid var(--line);
  border-radius: 6px;
  overflow: hidden;
}

.segment {
  position: relative;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
}

.segment + .segment { border-left: 1px solid var(--line); }

.segment__input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.segment__face { display: block; line-height: 40px; }
.segment__input:checked + span { background: var(--accent); color: white; }
.segment__input:focus-visible + span { outline: 2px solid var(--ink); outline-offset: -3px; }

.gap-grid { grid-template-columns: 1fr 1fr; gap: 20px; }
.field { min-width: 0; }

.range {
  width: 100%;
  margin: 0;
  display: block;
  appearance: none;
  height: 24px;
  background: linear-gradient(to right, var(--accent) var(--fill), var(--line) var(--fill)) center / 100% 3px no-repeat;
  cursor: pointer;
}

.range::-webkit-slider-thumb {
  appearance: none;
  background: var(--accent);
  border-radius: 50%;
  width: 15px;
  height: 15px;
}

.range::-moz-range-thumb {
  border: none;
  background: var(--accent);
}

.actions { grid-template-columns: 1fr auto; }
.footer { padding-right: 3%; font-size: 14px; color: var(--ink-soft); }
.footer .wordmark { font-size: 16px; }
.footer img { width: 24px; }

@media (max-width: 1050px) {
  .intro__text { padding-inline: 6%; }
  .btn { padding-inline: 12px; }
  .copy { gap: 8px; }
  code { font-size: 12px; }
  .workspace { grid-template-columns: minmax(0, 1fr) 280px; }
  .section, .canvas { padding: 16px; }
}

@media (max-width: 850px) {
  .workspace { display: flex; flex-direction: column; }
  .panel {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    width: 100%;
    max-height: none;
    position: static;
  }
  .panel__title { grid-column: 1 / -1; }
  .stage { border-right: none; }
  .stage__bar { border-top: 1px solid var(--line); }
  .version { display: none; }
}

@media (max-width: 740px) {
  .intro { grid-template-columns: 1fr; }
  .intro__text { padding: 36px 6% 30px; }
  h1 { font-size: min(17vw, 84px); }
  .intro p { font-size: 16px; margin: 18px 0 22px; }
  .illustration { height: min(69vw, 340px); border: none; }
  .topbar { height: 60px; }
  .wordmark { font-size: 17px; gap: 6px; }
  .wordmark img { width: 26px; }
  .hatch { height: 16px; }
  .stage__bar, .panel__title { height: 48px; padding: 0 14px; }
  .stage__meta { font-size: 11px; }
}

@media (max-width: 590px) {
  .panel { display: block; }
  .section { padding: 12px 16px; }
  .section--items { border-bottom: none; }
  .row { margin-bottom: 6px; }
  .footer { font-size: 12px; }
  .copy { padding-inline: 9px; font-size: 13px; gap: 5px; }
  code { font-size: 11px; }
  code::before { content: none; }
}

@media (max-width: 365px) {
  .stage__meta { font-size: 10px; }
}
</style>
