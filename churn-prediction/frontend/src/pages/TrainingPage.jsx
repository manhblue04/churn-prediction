import { useState } from 'react'
import { Row, Col, Tabs, Button, Spin, Card } from 'antd'
import { trainModel, compareModels } from '../api/client'
import DataConfigPanel from '../components/Training/DataConfigPanel'
import ModelConfigPanel from '../components/Training/ModelConfigPanel'
import MetricsCard from '../components/Training/MetricsCard'
import ConfusionMatrix from '../components/Training/ConfusionMatrix'
import ModelComparisonTable from '../components/Training/ModelComparisonTable'
import { getFeatureImportance } from '../api/client'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function TrainingPage() {
  const [model, setModel] = useState('decision_tree')
  const [modelParams, setModelParams] = useState({})
  const [dataConfig, setDataConfig] = useState({ sample_ratio: 1.0, excluded_features: [] })
  const [training, setTraining] = useState(false)
  const [result, setResult] = useState(null)
  const [featureImportance, setFeatureImportance] = useState([])

  const [comparing, setComparing] = useState(false)
  const [compareResult, setCompareResult] = useState([])

  const handleTrain = () => {
    setTraining(true)
    trainModel({ model_name: model, params: modelParams, data_config: dataConfig })
      .then((r) => {
        setResult(r.data)
        if (['decision_tree', 'random_forest'].includes(model)) {
          getFeatureImportance(model).then((fi) => setFeatureImportance(fi.data))
        } else {
          setFeatureImportance([])
        }
      })
      .finally(() => setTraining(false))
  }

  const handleCompare = () => {
    setComparing(true)
    compareModels()
      .then((r) => setCompareResult(r.data))
      .finally(() => setComparing(false))
  }

  const tabs = [
    {
      key: 'train',
      label: 'Huấn luyện',
      children: (
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={10}>
            <DataConfigPanel value={dataConfig} onChange={setDataConfig} />
            <div className="mt-4">
              <ModelConfigPanel
                model={model}
                onModelChange={setModel}
                params={modelParams}
                onParamsChange={setModelParams}
              />
            </div>
            <Button
              type="primary"
              size="large"
              block
              className="mt-4"
              loading={training}
              onClick={handleTrain}
            >
              {training ? 'Đang huấn luyện...' : 'Huấn luyện'}
            </Button>
          </Col>
          <Col xs={24} lg={14}>
            {training && (
              <div className="flex flex-col items-center justify-center h-48 gap-4">
                <Spin size="large" />
                <span className="text-gray-500">Đang huấn luyện...</span>
              </div>
            )}
            {result && !training && (
              <div className="space-y-4">
                <MetricsCard metrics={result} />
                <ConfusionMatrix matrix={result.confusion_matrix} />
                {featureImportance.length > 0 && (
                  <Card title="Top 10 Feature Importance">
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={featureImportance} layout="vertical" margin={{ left: 120, right: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis type="category" dataKey="feature" width={120} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="importance" fill="#1890ff" />
                      </BarChart>
                    </ResponsiveContainer>
                  </Card>
                )}
              </div>
            )}
          </Col>
        </Row>
      ),
    },
    {
      key: 'compare',
      label: 'So sánh tất cả model',
      children: (
        <div>
          <Button
            type="primary"
            loading={comparing}
            onClick={handleCompare}
            className="mb-4"
          >
            {comparing ? 'Đang chạy so sánh...' : 'Chạy so sánh'}
          </Button>
          {comparing && <div className="flex justify-center py-8"><Spin size="large" /></div>}
          {compareResult.length > 0 && !comparing && (
            <ModelComparisonTable data={compareResult} />
          )}
        </div>
      ),
    },
  ]

  return <Tabs items={tabs} />
}
