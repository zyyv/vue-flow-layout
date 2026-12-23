export interface FlowLayoutPosition {
  left: number
  top: number
}

export interface FlowLayoutResult {
  positions: FlowLayoutPosition[]
  height: number
}

export function computeFlowLayout(
  heights: number[],
  colWidth: number,
  cols: number,
  gapX: number,
  gapY: number,
): FlowLayoutResult {
  const positions: FlowLayoutPosition[] = []
  if (!heights.length)
    return { positions, height: 0 }

  const columnCount = Number.isFinite(cols)
    ? Math.max(1, Math.floor(cols))
    : 1
  const columnHeights = Array.from<number>({ length: columnCount }).fill(0)

  for (let i = 0; i < heights.length; i++) {
    let colIndex = 0
    let minHeight = columnHeights[0]
    for (let c = 1; c < columnCount; c++) {
      const height = columnHeights[c]
      if (height < minHeight) {
        minHeight = height
        colIndex = c
      }
    }

    positions.push({
      left: colIndex * (colWidth + gapX),
      top: minHeight,
    })
    columnHeights[colIndex] = minHeight + heights[i] + gapY
  }

  let maxHeight = 0
  for (const height of columnHeights) {
    if (height > maxHeight)
      maxHeight = height
  }

  return {
    positions,
    height: Math.max(0, maxHeight - gapY),
  }
}
