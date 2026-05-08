import { Card } from 'antd'

const CELLS = [
  { label: 'True Negative', color: '#d9f7be' },
  { label: 'False Positive', color: '#fff1f0' },
  { label: 'False Negative', color: '#fff1f0' },
  { label: 'True Positive', color: '#b7eb8f' },
]

export default function ConfusionMatrix({ matrix }) {
  if (!matrix) return null
  const [[tn, fp], [fn, tp]] = matrix
  const values = [tn, fp, fn, tp]

  return (
    <Card title="Confusion Matrix">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, maxWidth: 320, margin: '0 auto' }}>
        {CELLS.map(({ label, color }, i) => (
          <div key={i} style={{ background: color, padding: '16px 8px', borderRadius: 8, textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{values[i]}</div>
            <div style={{ fontSize: 12, color: '#555', marginTop: 4 }}>{label}</div>
          </div>
        ))}
      </div>
    </Card>
  )
}
