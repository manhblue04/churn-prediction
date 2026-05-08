import { Card, Slider, Select, Button, Tooltip } from 'antd'
import { DatabaseOutlined, InfoCircleOutlined } from '@ant-design/icons'

const ALL_FEATURES = [
  'gender', 'SeniorCitizen', 'Partner', 'Dependents', 'PhoneService',
  'MultipleLines', 'InternetService', 'OnlineSecurity', 'OnlineBackup',
  'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies',
  'PaperlessBilling', 'PaymentMethod',
]

const TOTAL_ROWS = 7043

export default function DataConfigPanel({ value, onChange }) {
  const { sample_ratio, excluded_features } = value

  const estimatedRows = Math.round(TOTAL_ROWS * sample_ratio)

  return (
    <Card
      title={<span><DatabaseOutlined className="mr-2" />Cấu hình dữ liệu</span>}
      size="small"
    >
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium">Tỉ lệ dữ liệu dùng để train</span>
          <Tooltip title="Giảm tỉ lệ để xem mô hình hoạt động với ít dữ liệu hơn">
            <InfoCircleOutlined className="text-gray-400" />
          </Tooltip>
        </div>
        <Slider
          min={30}
          max={100}
          step={10}
          value={Math.round(sample_ratio * 100)}
          onChange={(v) => onChange({ ...value, sample_ratio: v / 100 })}
          marks={{ 30: '30%', 50: '50%', 70: '70%', 100: '100%' }}
        />
        <div className="text-xs text-gray-500 mt-1">
          Sử dụng {Math.round(sample_ratio * 100)}% dữ liệu (~{estimatedRows.toLocaleString()} bản ghi)
        </div>
      </div>

      <div className="mb-3">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-sm font-medium">Bỏ các features</span>
          <Tooltip title="Bỏ features để đánh giá tầm quan trọng của từng thuộc tính">
            <InfoCircleOutlined className="text-gray-400" />
          </Tooltip>
        </div>
        <Select
          mode="multiple"
          placeholder="Chọn features muốn loại bỏ"
          value={excluded_features}
          onChange={(v) => onChange({ ...value, excluded_features: v })}
          style={{ width: '100%' }}
          options={ALL_FEATURES.map((f) => ({ label: f, value: f }))}
          maxTagCount={3}
        />
      </div>

      <Button size="small" onClick={() => onChange({ sample_ratio: 1.0, excluded_features: [] })}>
        Reset mặc định
      </Button>
    </Card>
  )
}
