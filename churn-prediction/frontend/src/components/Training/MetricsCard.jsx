import { Card, Progress, Row, Col } from 'antd'

function metricColor(v) {
  if (v >= 0.7) return '#52c41a'
  if (v >= 0.5) return '#faad14'
  return '#ff4d4f'
}

export default function MetricsCard({ metrics }) {
  const items = [
    { label: 'Accuracy', value: metrics.accuracy },
    { label: 'Precision', value: metrics.precision },
    { label: 'Recall', value: metrics.recall },
    { label: 'F1-score', value: metrics.f1_score },
  ]

  return (
    <Card title="Kết quả đánh giá">
      <Row gutter={[16, 16]}>
        {items.map(({ label, value }) => (
          <Col xs={12} sm={6} key={label} className="text-center">
            <Progress
              type="circle"
              percent={Math.round(value * 100)}
              strokeColor={metricColor(value)}
              size={88}
            />
            <div className="mt-2 font-semibold">{label}</div>
          </Col>
        ))}
      </Row>
      <div className="mt-4 text-gray-500 text-sm text-center">
        Cross-val F1: {(metrics.cross_val_f1_mean * 100).toFixed(2)}% ± {(metrics.cross_val_f1_std * 100).toFixed(2)}%
      </div>
    </Card>
  )
}
