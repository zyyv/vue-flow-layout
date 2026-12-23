import { describe, expect, it } from 'vitest'
import { computeFlowLayout } from '../src/layout'

describe('computeFlowLayout', () => {
  it('returns an empty layout when there are no items', () => {
    expect(computeFlowLayout([], 100, 2, 10, 10)).toEqual({
      positions: [],
      height: 0,
    })
  })

  it('places items in the shortest column', () => {
    const { positions, height } = computeFlowLayout([100, 200, 50, 30], 100, 2, 10, 10)

    expect(positions).toEqual([
      { left: 0, top: 0 },
      { left: 110, top: 0 },
      { left: 0, top: 110 },
      { left: 0, top: 170 },
    ])
    expect(height).toBe(200)
  })

  it('supports separate horizontal and vertical gaps', () => {
    const { positions, height } = computeFlowLayout([100, 100, 100], 100, 2, 20, 5)

    expect(positions).toEqual([
      { left: 0, top: 0 },
      { left: 120, top: 0 },
      { left: 0, top: 105 },
    ])
    expect(height).toBe(205)
  })

  it('lays out a single column', () => {
    const { positions, height } = computeFlowLayout([50, 60], 80, 1, 10, 10)

    expect(positions).toEqual([
      { left: 0, top: 0 },
      { left: 0, top: 60 },
    ])
    expect(height).toBe(120)
  })

  it('handles zero-height items without going negative', () => {
    expect(computeFlowLayout([0], 100, 2, 10, 10)).toEqual({
      positions: [
        { left: 0, top: 0 },
      ],
      height: 0,
    })
  })

  it('falls back to a single column for invalid cols', () => {
    const { positions, height } = computeFlowLayout([100, 100], 100, 0, 10, 10)

    expect(positions).toEqual([
      { left: 0, top: 0 },
      { left: 0, top: 110 },
    ])
    expect(height).toBe(210)
  })
})
