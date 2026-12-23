import type { PropType } from 'vue'
import { defineComponent, h, onMounted, onUnmounted, ref, watch } from 'vue'
import { computeFlowLayout } from './layout'

interface ElementSize {
  width: number
  height: number
}

interface ElementStyleSnapshot {
  width: string
  transform: string
}

const parentStyle = {
  position: 'relative',
  display: 'block',
  boxSizing: 'border-box',
} as const

function normalizeCols(cols: number): number {
  return Number.isFinite(cols)
    ? Math.max(1, Math.floor(cols))
    : 1
}

function normalizeGap(gap: number | [number, number]): [number, number] {
  if (Array.isArray(gap)) {
    const gapX = Number(gap[0])
    const gapY = gap.length > 1
      ? Number(gap[1])
      : gapX
    return [
      Number.isFinite(gapX)
        ? gapX
        : 0,
      Number.isFinite(gapY)
        ? gapY
        : 0,
    ]
  }
  const value = Number(gap)
  const safe = Number.isFinite(value)
    ? value
    : 0
  return [safe, safe]
}

function getEntrySize(entry: ResizeObserverEntry): [number, number] {
  const box = entry.borderBoxSize?.[0]
  if (box) {
    return [
      Math.round(box.inlineSize),
      Math.round(box.blockSize),
    ]
  }
  const rect = entry.contentRect
  return [
    Math.round(rect.width),
    Math.round(rect.height),
  ]
}

export default /* #__PURE__ */ defineComponent({
  name: 'FlowLayout',
  props: {
    cols: {
      type: Number as PropType<number>,
      default: 2,
    },
    gap: {
      type: [Number, Array] as PropType<number | [number, number]>,
      default: 4,
    },
    duration: {
      type: [Boolean, Number] as PropType<boolean | number>,
      default: true,
    },
  },
  setup(props, { slots }) {
    let sizeObs: ResizeObserver | undefined
    let childrenObs: MutationObserver | undefined
    let layouting = false
    let rafId = 0

    const layout = ref<HTMLDivElement | null>(null)

    const prevSizes = new WeakMap<Element, ElementSize>()
    const prevStyles = new WeakMap<HTMLElement, ElementStyleSnapshot>()
    const styled = new WeakSet<HTMLElement>()

    const getTransition = () => {
      if (!props.duration)
        return ''
      const duration = typeof props.duration === 'number'
        ? props.duration
        : 350
      return `transform ${duration}ms`
    }

    const applyBaseStyle = (el: HTMLElement) => {
      el.style.position = 'absolute'
      el.style.boxSizing = 'border-box'
      el.style.left = '0px'
      el.style.top = '0px'
      el.style.transition = getTransition()
      styled.add(el)
    }

    const ensureStyled = (el: HTMLElement) => {
      if (!styled.has(el))
        applyBaseStyle(el)
    }

    const updateTransitions = () => {
      const parent = layout.value
      if (!parent)
        return
      const transition = getTransition()
      for (const el of Array.from(parent.children) as HTMLElement[]) {
        if (styled.has(el))
          el.style.transition = transition
        else
          applyBaseStyle(el)
      }
    }

    const reLayout = () => {
      if (layouting || !layout.value)
        return
      layouting = true

      rafId = requestAnimationFrame(() => {
        rafId = 0
        const parent = layout.value
        if (!parent) {
          layouting = false
          return
        }

        try {
          const children = Array.from(parent.children) as HTMLElement[]
          for (const el of children)
            ensureStyled(el)

          const cols = normalizeCols(props.cols)
          const [gapX, gapY] = normalizeGap(props.gap)
          const colWidth = Math.max(0, (parent.offsetWidth - (cols - 1) * gapX) / cols)
          const width = `${colWidth}px`

          for (const el of children) {
            const prev = prevStyles.get(el)
            if (prev?.width !== width) {
              el.style.width = width
              prevStyles.set(el, { width, transform: prev?.transform ?? '' })
            }
          }

          const heights: number[] = []
          for (const el of children) {
            const height = el.offsetHeight
            heights.push(height)
            prevSizes.set(el, { width: el.offsetWidth, height })
          }

          const { positions, height } = computeFlowLayout(heights, colWidth, cols, gapX, gapY)

          for (let i = 0; i < children.length; i++) {
            const el = children[i]
            const { left, top } = positions[i]
            const transform = `translate3d(${left}px, ${top}px, 0)`
            const prev = prevStyles.get(el)
            if (prev?.transform !== transform) {
              el.style.transform = transform
              prevStyles.set(el, { width: prev?.width ?? width, transform })
            }
          }

          const heightValue = `${height}px`
          if (parent.style.height !== heightValue)
            parent.style.height = heightValue

          prevSizes.set(parent, { width: parent.offsetWidth, height: parent.offsetHeight })
        }
        finally {
          layouting = false
        }
      })
    }

    const sizeListener = () => {
      const parent = layout.value
      if (!parent)
        return
      sizeObs = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const [width, height] = getEntrySize(entry)
          const prev = prevSizes.get(entry.target)
          if (!prev || prev.width !== width || prev.height !== height) {
            reLayout()
            break
          }
        }
      })
      sizeObs.observe(parent)
      for (const el of parent.children)
        sizeObs.observe(el)
    }

    const childrenListener = () => {
      const parent = layout.value
      if (!parent)
        return
      childrenObs = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === 1) {
              const el = node as HTMLElement
              ensureStyled(el)
              sizeObs?.observe(el)
            }
          }
          for (const node of mutation.removedNodes) {
            if (node.nodeType === 1) {
              const el = node as HTMLElement
              sizeObs?.unobserve(el)
              prevSizes.delete(el)
              prevStyles.delete(el)
            }
          }
        }
        reLayout()
      })
      childrenObs.observe(parent, { childList: true })
    }

    watch(
      () => {
        const gap = props.gap
        return Array.isArray(gap)
          ? [props.cols, gap[0], gap[1]]
          : [props.cols, gap]
      },
      reLayout,
    )

    watch(() => props.duration, updateTransitions)

    onMounted(() => {
      reLayout()
      sizeListener()
      childrenListener()
    })

    onUnmounted(() => {
      if (rafId)
        cancelAnimationFrame(rafId)
      rafId = 0
      layouting = false
      sizeObs?.disconnect()
      childrenObs?.disconnect()
    })

    return () => h(
      'div',
      {
        ref: layout,
        style: parentStyle,
      },
      slots.default?.(),
    )
  },
})
