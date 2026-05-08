import { useEffect, useState } from 'react'
import { Card, Select, Spin, Row, Col, Statistic } from 'antd'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { getNumericStats, getChurnByFeature, getCorrelation } from '../api/client'
import CorrelationHeatmap from '../components/EDA/CorrelationHeatmap'

const CATEGORICAL_FEATURES = [
  'Contract', 'InternetService', 'PaymentMethod', 'gender', 'Partner',
  'Dependents', 'PhoneService', 'MultipleLines', 'OnlineSecurity',
  'OnlineBackup', 'DeviceProtection', 'TechSupport', 'StreamingTV',
  'StreamingMovies', 'PaperlessBilling', 'SeniorCitizen',
]

export default function EDAPage() {
  const [stats, setStats] = useState(null)
  const [feature, setFeature] = useState('Contract')
  const [featureData, setFeatureData] = useState([])
  const [corrData, setCorrData] = useState([])
  const [loading, setLoading] = useState(true)
  const [featureLoading, setFeatureLoading] = useState(false)

  useEffect(() => {
    Promise.all([getNumericStats(), getChurnByFeature('Contract'), getCorrelation()])
      .then(([s, f, c]) => {
        setStats(s.data)
        setFeatureData(f.data)
        setCorrData(c.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const handleFeatureChange = (val) => {
    setFeature(val)
    setFeatureLoading(true)
    getChurnByFeature(val)
      .then((r) => setFeatureData(r.data))
      .finally(() => setFeatureLoading(false))
  }

  if (loading) return <div className="flex justify-center items-center h-64"><Spin size="large" /></div>

  return (
    <div>
      {stats && (
        <Row gutter={[16, 16]} className="mb-6">
          {Object.entries(stats).map(([col, s]) => (
            <Col xs={24} sm={8} key={col}>
              <Card>
                <Statistic title={`${col} — Mean`} value={s.mean} precision={2} />
                <div className="text-gray-500 text-sm mt-1">Std: {s.std} | Min: {s.min} | Max: {s.max}</div>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Card className="mb-6">
        <div className="flex items-center gap-4 mb-4">
          <span className="font-semibold">Chọn feature:</span>
          <Select value={feature} onChange={handleFeatureChange} style={{ width: 240 }}>
            {CATEGORICAL_FEATURES.map((f) => (
              <Select.Option key={f} value={f}>{f}</Select.Option>
            ))}
          </Select>
        </div>
        {featureLoading ? (
          <div className="flex justify-center py-12"><Spin /></div>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={featureData} margin={{ top: 5, right: 20, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="value" angle={-15} textAnchor="end" interval={0} />
              <YAxis />
              <Tooltip
                formatter={(value, name, props) => {
                  const total = props.payload.churn_yes + props.payload.churn_no
                  const pct = total > 0 ? ((props.payload.churn_yes / total) * 100).toFixed(1) : 0
                  return [value, name === 'churn_yes' ? `Churn Yes (${pct}% churn)` : 'Churn No']
                }}
              />
              <Legend />
              <Bar dataKey="churn_yes" name="Churn Yes" fill="#ff4d4f" />
              <Bar dataKey="churn_no" name="Churn No" fill="#52c41a" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      <Card title="Correlation Heatmap (tenure, MonthlyCharges, TotalCharges, Churn)">
        <CorrelationHeatmap data={corrData} />
      </Card>
    </div>
  )
}
