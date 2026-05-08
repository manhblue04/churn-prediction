import axios from 'axios'
import { message } from 'antd'

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
})

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const msg = err.response?.data?.detail || err.message || 'Có lỗi xảy ra'
    message.error(msg)
    return Promise.reject(err)
  }
)

export const getOverview = () => api.get('/data/overview')
export const getChurnByFeature = (feature) => api.get(`/data/eda/churn-by-feature?feature=${feature}`)
export const getNumericStats = () => api.get('/data/eda/numeric-stats')
export const getCorrelation = () => api.get('/data/eda/correlation')
export const getDataSource = () => api.get('/data/source')
export const uploadDataset = (formData) =>
  api.post('/data/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } })
export const deleteUploadedDataset = () => api.delete('/data/upload')

export const trainModel = (body) => api.post('/model/train', body)
export const retrainModel = () => api.post('/model/retrain')
export const compareModels = () => api.get('/model/compare')
export const getFeatureImportance = (model) => api.get(`/model/feature-importance?model=${model}`)
export const getRetrainHistory = () => api.get('/model/retrain-history')

export const predictSingle = (customer) => api.post('/prediction/single', customer)
