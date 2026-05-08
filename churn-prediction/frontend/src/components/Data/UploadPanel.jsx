import { useState } from 'react'
import { Card, Upload, Button, Alert, Progress, message } from 'antd'
import { InboxOutlined } from '@ant-design/icons'
import { uploadDataset, deleteUploadedDataset } from '../../api/client'

const { Dragger } = Upload

export default function UploadPanel({ onSuccess, onSourceChange }) {
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [successMsg, setSuccessMsg] = useState('')

  const handleUpload = async ({ file }) => {
    if (!file.name.endsWith('.csv')) {
      message.error('Chỉ chấp nhận file .csv')
      return
    }
    setUploading(true)
    setProgress(10)
    const formData = new FormData()
    formData.append('file', file)
    try {
      setProgress(50)
      const res = await uploadDataset(formData)
      setProgress(100)
      setSuccessMsg(res.data.message)
      onSuccess?.()
      onSourceChange?.()
    } catch {
      // error already shown via interceptor
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = () => {
    deleteUploadedDataset().then(() => {
      setSuccessMsg('')
      onSourceChange?.()
      message.success('Đã xóa dataset tùy chỉnh')
    })
  }

  return (
    <Card title="Upload dataset mới">
      {successMsg && (
        <Alert
          type="success"
          message={successMsg}
          className="mb-4"
          closable
          onClose={() => setSuccessMsg('')}
          action={
            <Button size="small" danger onClick={handleDelete}>
              Xóa & về mặc định
            </Button>
          }
        />
      )}
      <Dragger
        customRequest={handleUpload}
        accept=".csv"
        showUploadList={false}
        disabled={uploading}
      >
        <p className="ant-upload-drag-icon"><InboxOutlined /></p>
        <p className="ant-upload-text">Kéo thả hoặc click để chọn file CSV</p>
        <p className="ant-upload-hint">File phải có cột Churn và ít nhất 500 hàng</p>
      </Dragger>
      {uploading && <Progress percent={progress} className="mt-3" />}
    </Card>
  )
}
