import { BrowserRouter, Routes, Route } from 'react-router-dom'
import AppLayout from './components/Layout/AppLayout'
import DashboardPage from './pages/DashboardPage'
import EDAPage from './pages/EDAPage'
import DataPage from './pages/DataPage'
import TrainingPage from './pages/TrainingPage'
import PredictionPage from './pages/PredictionPage'

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/eda" element={<EDAPage />} />
          <Route path="/data" element={<DataPage />} />
          <Route path="/training" element={<TrainingPage />} />
          <Route path="/prediction" element={<PredictionPage />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}
