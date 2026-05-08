const COLS = ['tenure', 'MonthlyCharges', 'TotalCharges', 'Churn']
const CELL = 72

function colorForValue(v) {
  if (v > 0) {
    const t = Math.min(v, 1)
    const r = Math.round(255 * (1 - t))
    const g = Math.round(255 * (1 - t))
    return `rgb(${r}, ${g}, 255)`
  } else {
    const t = Math.min(Math.abs(v), 1)
    const g = Math.round(255 * (1 - t))
    const b = Math.round(255 * (1 - t))
    return `rgb(255, ${g}, ${b})`
  }
}

export default function CorrelationHeatmap({ data }) {
  if (!data || data.length === 0) return null

  const lookup = {}
  data.forEach(({ x, y, value }) => { lookup[`${x}|${y}`] = value })

  const w = CELL * COLS.length + 90
  const h = CELL * COLS.length + 50

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg width={w} height={h}>
        {COLS.map((col, ci) => (
          <text key={`xl-${ci}`} x={90 + ci * CELL + CELL / 2} y={30} textAnchor="middle" fontSize={11} fill="#333">
            {col}
          </text>
        ))}
        {COLS.map((row, ri) => (
          <text key={`yl-${ri}`} x={85} y={50 + ri * CELL + CELL / 2 + 4} textAnchor="end" fontSize={11} fill="#333">
            {row}
          </text>
        ))}
        {COLS.map((row, ri) =>
          COLS.map((col, ci) => {
            const v = lookup[`${col}|${row}`] ?? 0
            return (
              <g key={`${ri}-${ci}`}>
                <rect
                  x={90 + ci * CELL}
                  y={40 + ri * CELL}
                  width={CELL - 2}
                  height={CELL - 2}
                  fill={colorForValue(v)}
                  stroke="#fff"
                  strokeWidth={1}
                />
                <text
                  x={90 + ci * CELL + CELL / 2}
                  y={40 + ri * CELL + CELL / 2 + 4}
                  textAnchor="middle"
                  fontSize={11}
                  fill={Math.abs(v) > 0.5 ? '#fff' : '#333'}
                >
                  {v.toFixed(2)}
                </text>
              </g>
            )
          })
        )}
      </svg>
    </div>
  )
}
