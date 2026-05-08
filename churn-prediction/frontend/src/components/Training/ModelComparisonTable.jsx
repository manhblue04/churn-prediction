import { Card, Table } from 'antd'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Legend, ResponsiveContainer, Tooltip } from 'recharts'

const MODEL_LABELS = {
  decision_tree: 'Decision Tree',
  random_forest: 'Random Forest',
  logistic_regression: 'Logistic Regression',
  knn: 'KNN',
}

const COLORS = ['#1890ff', '#52c41a', '#fa8c16', '#722ed1']

export default function ModelComparisonTable({ data }) {
  const maxF1 = Math.max(...data.filter((d) => d.f1_score).map((d) => d.f1_score))

  const columns = [
    { title: 'Model', dataIndex: 'model_name', render: (v) => MODEL_LABELS[v] || v },
    { title: 'Accuracy', dataIndex: 'accuracy', render: (v) => v ? (v * 100).toFixed(2) + '%' : '-' },
    { title: 'Precision', dataIndex: 'precision', render: (v) => v ? (v * 100).toFixed(2) + '%' : '-' },
    { title: 'Recall', dataIndex: 'recall', render: (v) => v ? (v * 100).toFixed(2) + '%' : '-' },
    { title: 'F1-score', dataIndex: 'f1_score', render: (v) => v ? (v * 100).toFixed(2) + '%' : '-' },
  ]

  const radarData = ['accuracy', 'precision', 'recall', 'f1_score'].map((metric) => {
    const row = { metric: metric.replace('_', ' ').toUpperCase() }
    data.forEach((d) => { row[d.model_name] = d[metric] ? Math.round(d[metric] * 100) : 0 })
    return row
  })

  return (
    <div className="space-y-6">
      <Table
        dataSource={data}
        columns={columns}
        rowKey="model_name"
        pagination={false}
        rowClassName={(record) => record.f1_score === maxF1 ? 'bg-green-50' : ''}
        size="middle"
      />
      <Card title="Radar Chart so sánh">
        <ResponsiveContainer width="100%" height={320}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="metric" />
            <PolarRadiusAxis domain={[0, 100]} />
            <Tooltip />
            <Legend />
            {data.map((d, i) => (
              <Radar
                key={d.model_name}
                name={MODEL_LABELS[d.model_name]}
                dataKey={d.model_name}
                stroke={COLORS[i % COLORS.length]}
                fill={COLORS[i % COLORS.length]}
                fillOpacity={0.15}
              />
            ))}
          </RadarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  )
}
