import { useEffect, useState } from 'react'
import { Card, Statistic, Spin, Row, Col } from 'antd'
import { PieChart, Pie, Cell, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer } from 'recharts'
import { getOverview, getChurnByFeature } from '../api/client'

export default function DashboardPage() {
  const [overview, setOverview] = useState(null)
  const [contractData, setContractData] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getOverview(), getChurnByFeature('Contract')])
      .then(([ovRes, ctRes]) => {
        setOverview(ovRes.data)
        setContractData(ctRes.data)
      })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="flex justify-center items-center h-64"><Spin size="large" /></div>

  const pieData = [
    { name: 'Rời bỏ', value: overview.churn_counts.Yes },
    { name: 'Tiếp tục', value: overview.churn_counts.No },
  ]

  return (
    <div>
      <Row gutter={[16, 16]} className="mb-6">
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tổng khách hàng" value={overview.total_records} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Tỉ lệ Churn" value={overview.churn_rate} suffix="%" valueStyle={{ color: '#ff4d4f' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Khách hàng có nguy cơ" value={overview.churn_counts.Yes} valueStyle={{ color: '#fa8c16' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Số features" value={overview.total_features} />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} lg={10}>
          <Card title="Phân phối Churn">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                  <Cell fill="#ff4d4f" />
                  <Cell fill="#52c41a" />
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={14}>
          <Card title="Churn theo Loại Hợp Đồng">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={contractData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="value" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="churn_yes" name="Churn Yes" fill="#ff4d4f" />
                <Bar dataKey="churn_no" name="Churn No" fill="#52c41a" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </div>
  )
}
