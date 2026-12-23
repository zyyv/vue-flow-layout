<h1 align="center">vue-flow-layout</h1>

<p align="center">🌊 The Vue waterfall layout component.</p>

<p align="center">
<a>
<img src="https://img.shields.io/npm/v/vue-flow-layout?style=flat&colorA=080f12&colorB=1fa669" alt="npm version" />
</a>
<a>
<img src="https://img.shields.io/npm/dm/vue-flow-layout?style=flat&colorA=080f12&colorB=1fa669" alt="npm downloads" />
</a>
<img src="https://img.shields.io/github/license/zyyv/vue-flow-layout.svg?style=flat&colorA=080f12&colorB=1fa669" alt="License" />
</a>
</p>

## Features

- 🌊 Waterfall layout
- 📦 Lightweight
- 🎨 Elegant transition
- 📱 Responsive

## Install

```bash
pnpm add vue-flow-layout
```

## Usage

```ts
import { createApp } from 'vue'
import VueFlowLayout from 'vue-flow-layout'
import App from './App.vue'

createApp(App).use(VueFlowLayout).mount('#app')
```

Use in your component:

```vue
<template>
  <FlowLayout>
    <div v-for="i in 100" :key="i" class="item">
      {{ i }}
    </div>
  </FlowLayout>
</template>
```

## Props

| Name     | Type                       | Default        | Description                                  |
| -------- | -------------------------- | -------------- | -------------------------------------------- |
| cols     | number                     | 2              | The number of columns                        |
| gap      | number \| [number, number] | 4              | The gap between items for X \| Y             |
| duration | boolean \| number          | true (350ms)   | The transition duration; `false` disables it |

## Notes

- Slot children are laid out as direct element nodes; text nodes are ignored.
- Multiple instances of `FlowLayout` can be used on the same page.

## Development

```bash
pnpm install
pnpm dev      # start the playground
pnpm test     # run unit tests
pnpm build    # build the library
```

## Credits

- [wc-flow-layout](https://github.com/huodoushigemi/wc-flow-layout)

## license

[MIT](./LICENSE)
