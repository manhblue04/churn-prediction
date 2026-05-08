import { useEffect, useState, useRef } from 'react'
import { Tabs, Card, Badge, Button, Alert, Spin, Modal, Empty, Typography } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import { getDataSource, getRetrainHistory, retrainModel } from '../api/client'
import UploadPanel from '../components/Data/UploadPanel'
import RetrainHistory from '../components/Data/RetrainHistory'

const { Text } = Typography

export default function DataPage() {
  const [sourceInfo, setSourceInfo] = useState(null)
  const [history, setHistory] = useState([])
  const [retraining, setRetraining] = useState(false)
  const [activeTab, setActiveTab] = useState('1')
  const historyRef = useRef(null)

  const loadSource = () => getDataSource().then((r) => setSourceInfo(r.data))
  const loadHistory = () => getRetrainHistory().then((r) => setHistory(r.data))

  useEffect(() => {
    loadSource()
    loadHistory()
  }, [])

  const handleRetrain = () => {
    setRetraining(true)
    const oldF1 = history.length > 0 ? history[history.length - 1].f1_score : null
    retrainModel()
      .then((r) => {
        loadHistory()
        Modal.success({
          title: 'Cập nhật mô hình thành công',
          content: (
            <div>
              <p>F1-score mới: <strong>{(r.data.f1_score * 100).toFixed(2)}%</strong></p>
              {oldF1 && <p>F1-score cũ: {(oldF1 * 100).toFixed(2)}%</p>}
            </div>
          ),
        })
      })
      .finally(() => setRetraining(false))
  }

  const handleUploadSuccess = () => {
    loadSource()
    setActiveTab('2')
  }

  const tabs = [
    {
      key: '1',
      label: 'Dữ liệu hiện tại',
      children: (
        <div>
          {sourceInfo && (
            <Card className="mb-4">
              <div className="flex items-center gap-3 mb-3">
                <Badge
                  color={sourceInfo.source === 'uploaded' ? 'purple' : 'green'}
                  text={sourceInfo.source === 'uploaded' ? 'Dataset tùy chỉnh' : 'Dataset gốc'}
                />
              </div>
              <div className="text-gray-600 space-y-1">
                <div>File: <Text code>{sourceInfo.filename}</Text></div>
                <div>Số hàng: <strong>{sourceInfo.rows.toLocaleString()}</strong></div>
                <div>Số cột: <strong>{sourceInfo.cols}</strong></div>
                <div>Cập nhật lúc: {sourceInfo.updated_at}</div>
              </div>
            </Card>
          )}
          <UploadPanel onSuccess={handleUploadSuccess} onSourceChange={loadSource} />
        </div>
      ),
    },
    {
      key: '2',
      label: 'Cập nhật mô hình',
      children: (
        <div>
          <Alert
            type="info"
            message="Khi có dữ liệu mới, hệ thống cần được huấn luyện lại để cập nhật mô hình dự đoán."
            className="mb-4"
          />

          <div className="mb-6 text-center">
            <Button
              type="primary"
              size="large"
              icon={<ReloadOutlined />}
              loading={retraining}
              disabled={retraining}
              onClick={handleRetrain}
            >
              {retraining ? 'Đang cập nhật mô hình...' : 'Cập nhật mô hình ngay'}
            </Button>
          </div>

          <RetrainHistory history={history} />
        </div>
      ),
    },
  ]

  return <Tabs activeKey={activeTab} onChange={setActiveTab} items={tabs} />
}
