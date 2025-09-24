// Pattern utilities: grid math, Bresenham, blue segments, and red movers

export function bresenhamIndices(startIndex, endIndex, columns) {
  // Kept for reference; not used by default rasterizer below.
  const x0 = startIndex % columns
  const y0 = Math.floor(startIndex / columns)
  const x1 = endIndex % columns
  const y1 = Math.floor(endIndex / columns)
  const points = []
  let dx = Math.abs(x1 - x0)
  let sx = x0 < x1 ? 1 : -1
  let dy = -Math.abs(y1 - y0)
  let sy = y0 < y1 ? 1 : -1
  let err = dx + dy
  let x = x0
  let y = y0
  // eslint-disable-next-line no-constant-condition
  while (true) {
    points.push(y * columns + x)
    if (x === x1 && y === y1) break
    const e2 = 2 * err
    if (e2 >= dy) {
      err += dy
      x += sx
    }
    if (e2 <= dx) {
      err += dx
      y += sy
    }
  }
  return points
}

function rasterizeThinLine(startIndex, endIndex, columns) {
  // One-cell-thin line by parametric sampling avoiding double-width artifacts
  const c0 = startIndex % columns
  const r0 = Math.floor(startIndex / columns)
  const c1 = endIndex % columns
  const r1 = Math.floor(endIndex / columns)
  const dc = c1 - c0
  const dr = r1 - r0
  const steps = Math.max(Math.abs(dc), Math.abs(dr))
  const set = new Set()
  if (steps === 0) {
    set.add(r0 * columns + c0)
    return Array.from(set)
  }
  for (let s = 0; s <= steps; s++) {
    const t = s / steps
    const cf = c0 + dc * t
    const rf = r0 + dr * t
    const col = Math.round(cf)
    const row = Math.round(rf)
    set.add(row * columns + col)
  }
  return Array.from(set)
}

function scaleIndexFromCanonical(n1Based, canonCols, canonRows, newCols, newRows) {
  const idx0 = n1Based - 1
  const rCanon = Math.floor(idx0 / canonCols)
  const cCanon = idx0 % canonCols
  const rNew = Math.floor(rCanon * (newRows - 1) / (canonRows - 1))
  const cNew = Math.round(cCanon * (newCols - 1) / (canonCols - 1))
  const rClamped = Math.max(0, Math.min(newRows - 1, rNew))
  const cClamped = Math.max(0, Math.min(newCols - 1, cNew))
  return rClamped * newCols + cClamped
}

export function makeBlueSet(columns, rows) {
  // Canonical grid is 20x10 (rows x cols) based on current default
  const CANON_ROWS = 20
  const CANON_COLS = 10
  // 1-based pairs matching current behavior on canonical grid
  const pairs = [
    [12, 89],
    [98, 152],
    [163, 185],
    [186, 159],
    [148, 82],
    [73, 19],
  ]
  const set = new Set()
  for (let i = 0; i < pairs.length; i++) {
    const [a, b] = pairs[i]
    const aScaled = scaleIndexFromCanonical(a, CANON_COLS, CANON_ROWS, columns, rows)
    const bScaled = scaleIndexFromCanonical(b, CANON_COLS, CANON_ROWS, columns, rows)
    const arr = rasterizeThinLine(aScaled, bScaled, columns)
    for (let j = 0; j < arr.length; j++) set.add(arr[j])
  }
  return set
}

export function makeInitialRedPoints(columns, rows) {
  const CANON_ROWS = 20
  const CANON_COLS = 10
  const segments = [
    [11, 110],
    [110, 182],
  ]
  const union = new Set()
  for (let i = 0; i < segments.length; i++) {
    const [a, b] = segments[i]
    const aScaled = scaleIndexFromCanonical(a, CANON_COLS, CANON_ROWS, columns, rows)
    const bScaled = scaleIndexFromCanonical(b, CANON_COLS, CANON_ROWS, columns, rows)
    const arr = rasterizeThinLine(aScaled, bScaled, columns)
    for (let j = 0; j < arr.length; j++) union.add(arr[j])
  }
  const points = []
  union.forEach((idx) => {
    points.push({
      row: Math.floor(idx / columns),
      col: idx % columns,
      dir: 1,
    })
  })
  return points
}

export function stepRedPoints(points, columns) {
  return points.map((p) => {
    let nextDir = p.dir
    if (p.col === columns - 1) nextDir = -1
    else if (p.col === 0) nextDir = 1
    const nextCol = p.col + nextDir
    return { row: p.row, col: nextCol, dir: nextDir }
  })
}


