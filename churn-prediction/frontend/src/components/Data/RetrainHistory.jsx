import { Card, Timeline, Empty, Tag } from 'antd'

export default function RetrainHistory({ history }) {
  if (!history || history.length === 0) {
    return (
      <Card title="Lịch sử cập nhật mô hình">
        <Empty description="Chưa có lần retrain nào" />
      </Card>
    )
  }

  const items = [...history].reverse().map((item, i) => ({
    color: i === 0 ? 'green' : 'blue',
    children: (
      <div>
        <div className="font-semibold">{item.timestamp}</div>
        <div className="text-sm text-gray-600 space-x-2 mt-1">
          <Tag color="blue">{item.model}</Tag>
          <span>{item.rows_used?.toLocaleString()} hàng</span>
          <span>· Sample: {Math.round((item.sample_ratio ?? 1) * 100)}%</span>
          <span>· F1: <strong>{(item.f1_score * 100).toFixed(2)}%</strong></span>
          <span>· Acc: {(item.accuracy * 100).toFixed(2)}%</span>
        </div>
        {item.excluded_features?.length > 0 && (
          <div className="text-xs text-gray-400 mt-1">
            Bỏ features: {item.excluded_features.join(', ')}
          </div>
        )}
      </div>
    ),
  }))

  return (
    <Card title="Lịch sử cập nhật mô hình">
      <Timeline items={items} />
    </Card>
  )
}
