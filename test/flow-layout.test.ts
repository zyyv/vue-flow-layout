import type { VNode } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createApp, Fragment, h, nextTick, ref } from 'vue'
import FlowLayout from '../src/FlowLayout'

Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
  configurable: true,
  get(this: HTMLElement) {
    return Number.parseFloat(this.style.width) || 0
  },
})

Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
  configurable: true,
  get(this: HTMLElement) {
    return Number.parseFloat(this.style.height) || 0
  },
})

let nextRafId = 0
const rafCallbacks = new Map<number, FrameRequestCallback>()

const cancelAnimationFrameMock = vi.fn((id: number) => {
  rafCallbacks.delete(id)
})

class FakeResizeObserver {
  static latest: FakeResizeObserver | undefined
  observed = new Set<Element>()

  constructor(private callback: ResizeObserverCallback) {
    FakeResizeObserver.latest = this
  }

  observe(el: Element) {
    this.observed.add(el)
  }

  unobserve(el: Element) {
    this.observed.delete(el)
  }

  disconnect() {
    this.observed.clear()
  }

  trigger(target: Element, width: number, height: number) {
    this.callback(
      [
        {
          target,
          borderBoxSize: [
            { inlineSize: width, blockSize: height },
          ],
          contentRect: { width, height },
        } as unknown as ResizeObserverEntry,
      ],
      this as unknown as ResizeObserver,
    )
  }
}

function flushRaf() {
  const callbacks = Array.from(rafCallbacks.values())
  rafCallbacks.clear()
  for (const callback of callbacks)
    callback(0)
}

async function settle() {
  await nextTick()
  await new Promise(resolve => setTimeout(resolve, 0))
  flushRaf()
  await nextTick()
}

const cleanups: Array<() => void> = []

function mountFlowLayout(render: () => VNode) {
  const root = document.createElement('div')
  document.body.appendChild(root)
  const app = createApp({ render })
  app.mount(root)

  let unmounted = false
  const unmount = () => {
    if (unmounted)
      return
    unmounted = true
    app.unmount()
    root.remove()
  }
  cleanups.push(unmount)

  return { root, unmount }
}

beforeEach(() => {
  nextRafId = 0
  rafCallbacks.clear()
  FakeResizeObserver.latest = undefined
  cancelAnimationFrameMock.mockClear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = ++nextRafId
    rafCallbacks.set(id, callback)
    return id
  })
  vi.stubGlobal('cancelAnimationFrame', cancelAnimationFrameMock)
  vi.stubGlobal('ResizeObserver', FakeResizeObserver)
})

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse())
    cleanup()
  vi.unstubAllGlobals()
})

describe('flowLayout', () => {
  it('lays out children on mount', async () => {
    const { root } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 2, gap: 10 }, {
        default: () => [
          h('div', {
            class: 'item',
            style: { height: '100px' },
          }, 'a'),
          h('div', {
            class: 'item',
            style: { height: '200px' },
          }, 'b'),
          h('div', {
            class: 'item',
            style: { height: '50px' },
          }, 'c'),
        ],
      }),
    )
    await nextTick()
    const parent = root.firstElementChild as HTMLElement
    parent.style.width = '410px'
    flushRaf()

    const items = Array.from(parent.children) as HTMLElement[]
    for (const el of items) {
      expect(el.style.position).toBe('absolute')
      expect(el.style.boxSizing).toBe('border-box')
      expect(el.style.transition).toBe('transform 350ms')
    }
    expect(items.map(el => el.style.width)).toEqual(['200px', '200px', '200px'])
    expect(items.map(el => el.style.transform)).toEqual([
      'translate3d(0px, 0px, 0)',
      'translate3d(210px, 0px, 0)',
      'translate3d(0px, 110px, 0)',
    ])
    expect(parent.style.height).toBe('200px')
  })

  it('preserves string inline styles on children', async () => {
    const { root } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 1, gap: 0 }, {
        default: () => [
          h('div', { style: 'color: red; height: 100px' }, 'styled'),
        ],
      }),
    )
    await nextTick()
    const parent = root.firstElementChild as HTMLElement
    parent.style.width = '200px'
    flushRaf()

    const child = parent.firstElementChild as HTMLElement
    expect(child.style.color).toBe('red')
    expect(child.style.height).toBe('100px')
    expect(child.style.position).toBe('absolute')
    expect(child.style.width).toBe('200px')
    expect(parent.style.height).toBe('100px')
  })

  it('styles children nested in fragments', async () => {
    const { root } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 1, gap: 0 }, {
        default: () => [
          h(Fragment, null, [
            h(Fragment, null, [
              h('div', {
                class: 'item',
                style: { height: '80px' },
              }, 'nested'),
            ]),
          ]),
        ],
      }),
    )
    await nextTick()
    const parent = root.firstElementChild as HTMLElement
    parent.style.width = '200px'
    flushRaf()

    const child = parent.firstElementChild as HTMLElement
    expect(child.style.position).toBe('absolute')
    expect(child.style.width).toBe('200px')
    expect(child.style.transform).toBe('translate3d(0px, 0px, 0)')
    expect(parent.style.height).toBe('80px')
  })

  it('handles empty children and invalid props safely', async () => {
    const empty = mountFlowLayout(() => h(FlowLayout, { cols: 0, gap: 10 }))
    await nextTick()
    const emptyParent = empty.root.firstElementChild as HTMLElement
    emptyParent.style.width = '410px'
    flushRaf()
    expect(emptyParent.style.height).toBe('0px')

    const invalid = mountFlowLayout(() =>
      h(FlowLayout, {
        cols: 0,
        gap: [10] as unknown as [number, number],
      }, {
        default: () => [
          h('div', {
            style: { height: '100px' },
          }, 'a'),
        ],
      }),
    )
    await nextTick()
    const parent = invalid.root.firstElementChild as HTMLElement
    parent.style.width = '410px'
    flushRaf()

    const child = parent.firstElementChild as HTMLElement
    expect(child.style.width).toBe('410px')
    expect(child.style.transform).toBe('translate3d(0px, 0px, 0)')
    expect(parent.style.height).toBe('100px')
  })

  it('relayouts when children are added or removed', async () => {
    const items = ref([100, 100])
    const { root } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 2, gap: 10 }, {
        default: () => items.value.map((height, index) =>
          h('div', {
            key: index,
            class: 'item',
            style: { height: `${height}px` },
          }, String(index)),
        ),
      }),
    )
    await nextTick()
    const parent = root.firstElementChild as HTMLElement
    parent.style.width = '410px'
    flushRaf()
    expect(parent.style.height).toBe('100px')

    items.value.push(200)
    await settle()
    const added = parent.children[2] as HTMLElement
    expect(added.style.transform).toBe('translate3d(0px, 110px, 0)')
    expect(parent.style.height).toBe('310px')

    items.value.pop()
    await settle()
    expect(parent.style.height).toBe('100px')
  })

  it('relayouts when the container width changes', async () => {
    const { root } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 2, gap: 10 }, {
        default: () => [
          h('div', {
            style: { height: '100px' },
          }, 'a'),
          h('div', {
            style: { height: '100px' },
          }, 'b'),
        ],
      }),
    )
    await nextTick()
    const parent = root.firstElementChild as HTMLElement
    parent.style.width = '410px'
    flushRaf()
    const items = Array.from(parent.children) as HTMLElement[]
    expect(items[0].style.width).toBe('200px')

    parent.style.width = '210px'
    FakeResizeObserver.latest!.trigger(parent, 210, 100)
    flushRaf()

    expect(items[0].style.width).toBe('100px')
    expect(items[1].style.transform).toBe('translate3d(110px, 0px, 0)')
  })

  it('updates transitions when duration changes', async () => {
    const duration = ref<boolean | number>(true)
    const { root } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 1, gap: 0, duration: duration.value }, {
        default: () => [
          h('div', {
            style: { height: '10px' },
          }, 'a'),
        ],
      }),
    )
    await nextTick()
    const parent = root.firstElementChild as HTMLElement
    parent.style.width = '100px'
    flushRaf()
    const child = parent.firstElementChild as HTMLElement
    expect(child.style.transition).toBe('transform 350ms')

    duration.value = 500
    await nextTick()
    expect(child.style.transition).toBe('transform 500ms')

    duration.value = false
    await nextTick()
    expect(child.style.transition).toBe('')
  })

  it('handles unmount while a layout frame is pending', async () => {
    const { unmount } = mountFlowLayout(() =>
      h(FlowLayout, { cols: 1, gap: 0 }, {
        default: () => [
          h('div', {
            style: { height: '10px' },
          }, 'a'),
        ],
      }),
    )
    await nextTick()
    expect(rafCallbacks.size).toBe(1)

    const pending = Array.from(rafCallbacks.values())
    rafCallbacks.clear()
    unmount()

    expect(cancelAnimationFrameMock).toHaveBeenCalled()
    expect(() => pending.forEach(callback => callback(0))).not.toThrow()
  })
})
