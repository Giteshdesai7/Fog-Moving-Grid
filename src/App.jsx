import './App.css'
import { useEffect, useMemo, useState } from 'react'
import { makeBlueSet, makeInitialRedPoints, stepRedPoints } from './pattern'

function App() {
  const [rows, setRows] = useState(20)
  const [cols, setCols] = useState(10)
  const [rowsInput, setRowsInput] = useState(20)
  const [colsInput, setColsInput] = useState(10)
  const [running, setRunning] = useState(true)

  const totalColumns = cols
  const totalRows = rows
  const totalCells = totalColumns * totalRows

  const blueSet = useMemo(() => makeBlueSet(totalColumns, totalRows), [totalColumns, totalRows])
  const [movingRedPoints, setMovingRedPoints] = useState(() => makeInitialRedPoints(totalColumns, totalRows))

  // Re-initialize moving reds when columns change via Apply
  useEffect(() => {
    setMovingRedPoints(makeInitialRedPoints(totalColumns, totalRows))
  }, [totalColumns, totalRows])

  // Advance red points horizontally, bouncing at edges
  useEffect(() => {
    if (!running || movingRedPoints.length === 0) return
    const id = setInterval(() => {
      setMovingRedPoints((prev) => stepRedPoints(prev, totalColumns))
    }, 250)
    return () => clearInterval(id)
  }, [running, totalColumns, movingRedPoints.length])

  const movingRedSet = useMemo(() => {
    const s = new Set()
    for (let i = 0; i < movingRedPoints.length; i++) {
      const p = movingRedPoints[i]
      s.add(p.row * totalColumns + p.col)
    }
    return s
  }, [movingRedPoints, totalColumns])

  function handleApplySize() {
    const r = Math.max(5, Number(rowsInput) || 5)
    const c = Math.max(5, Number(colsInput) || 5)
    setRows(r)
    setCols(c)
  }

  return (
    <div className="app">
      <aside className="sidebar">
        <h2>Controls</h2>
        <div className="control-group">
          <label htmlFor="rows">Rows</label>
          <input id="rows" type="number" min={5} value={rowsInput} onChange={(e) => setRowsInput(e.target.value)} />
        </div>
        <div className="control-group">
          <label htmlFor="cols">Columns</label>
          <input id="cols" type="number" min={5} value={colsInput} onChange={(e) => setColsInput(e.target.value)} />
        </div>
        <div className="buttons">
          <button onClick={handleApplySize}>Apply Size</button>
          <button onClick={() => setRunning(true)}>Start</button>
          <button onClick={() => setRunning(false)}>Stop</button>
        </div>
        <div className="meta">
          <span>{rows} × {cols}</span>
        </div>
      </aside>
      <div className="grid-wrapper">
        <div
          className="grid"
          style={{
            gridTemplateColumns: `repeat(${totalColumns}, 1fr)`,
            // scale font based on column density to reduce clutter
            // 12/cols rem, clamped between 0.55rem and 1.1rem
            ['--cell-font']: `${Math.max(0.55, Math.min(1.1, 12 / totalColumns))}rem`,
          }}
        >
          {Array.from({ length: totalCells }).map((_, index) => {
            const rowIndex = Math.floor(index / totalColumns)
            const isTopRow = rowIndex === 0
            const isBottomRow = rowIndex === totalRows - 1
            const indexIsBlue = blueSet.has(index)
            const indexIsRed = movingRedSet.has(index)
            const cellClass = `cell${isTopRow ? ' row-top' : ''}${isBottomRow ? ' row-bottom' : ''}${indexIsBlue ? ' diag-blue' : ''}${indexIsRed ? ' diag-red' : ''}`
            return (
              <div key={index} className={cellClass}>
                {index + 1}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default App
