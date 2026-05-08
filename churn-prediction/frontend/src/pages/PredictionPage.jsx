import { useState } from 'react'
import { Row, Col } from 'antd'
import CustomerForm from '../components/Prediction/CustomerForm'
import PredictionResult from '../components/Prediction/PredictionResult'
import { predictSingle } from '../api/client'

export default function PredictionPage() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [formValues, setFormValues] = useState(null)

  const handlePredict = (values) => {
    setLoading(true)
    setFormValues(values)
    predictSingle(values)
      .then((r) => setResult(r.data))
      .finally(() => setLoading(false))
  }

  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} lg={14}>
        <CustomerForm onSubmit={handlePredict} loading={loading} />
      </Col>
      <Col xs={24} lg={10}>
        <div style={{ position: 'sticky', top: 88 }}>
          {result && <PredictionResult result={result} formValues={formValues} />}
        </div>
      </Col>
    </Row>
  )
}
