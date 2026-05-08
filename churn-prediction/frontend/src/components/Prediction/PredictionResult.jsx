import { Card, Progress, List } from 'antd'

const RISK_CONFIG = {
  Cao:       { color: '#ff4d4f', icon: '🚨', bg: '#fff1f0' },
  'Trung bình': { color: '#fa8c16', icon: '⚠️', bg: '#fff7e6' },
  Thấp:      { color: '#52c41a', icon: '✅', bg: '#f6ffed' },
}

const FEATURE_LABELS = {
  tenure: 'Số tháng sử dụng',
  MonthlyCharges: 'Phí hàng tháng',
  TotalCharges: 'Tổng phí',
  'Contract_One year': 'Hợp đồng 1 năm',
  'Contract_Two year': 'Hợp đồng 2 năm',
  'Contract_Month-to-month': 'Hợp đồng month-to-month',
  'InternetService_Fiber optic': 'Internet Fiber optic',
  'PaymentMethod_Electronic check': 'Thanh toán séc điện tử',
  'PaperlessBilling_Yes': 'Hóa đơn điện tử',
  'OnlineSecurity_No': 'Không có bảo mật trực tuyến',
  'TechSupport_No': 'Không có hỗ trợ kỹ thuật',
}

function translateFeature(f) {
  return FEATURE_LABELS[f] || f
}

function getSuggestions(result, formValues) {
  const suggestions = []
  if (result.risk_level !== 'Cao') return suggestions
  const kf = result.key_factors || []
  if (formValues?.Contract === 'Month-to-month' || kf.some((f) => f.includes('Contract'))) {
    suggestions.push('Đề xuất nâng cấp lên hợp đồng 1-2 năm với ưu đãi')
  }
  if ((formValues?.tenure || 0) < 12) {
    suggestions.push('Khách hàng mới — cần chương trình onboarding tốt hơn')
  }
  if ((formValues?.MonthlyCharges || 0) > 80) {
    suggestions.push('Xem xét gói cước phù hợp hơn với nhu cầu')
  }
  return suggestions
}

export default function PredictionResult({ result, formValues }) {
  const cfg = RISK_CONFIG[result.risk_level] || RISK_CONFIG['Thấp']
  const pct = Math.round(result.churn_probability * 100)
  const suggestions = getSuggestions(result, formValues)

  return (
    <Card className="fade-in" style={{ borderColor: cfg.color, borderWidth: 2 }}>
      <div style={{ background: cfg.bg, borderRadius: 8, padding: '16px', textAlign: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 40 }}>{cfg.icon}</div>
        <div style={{ fontSize: 20, fontWeight: 700, color: cfg.color }}>{result.risk_level} Nguy Cơ</div>
      </div>

      <div className="mb-4">
        <div className="text-sm text-gray-500 mb-1">Xác suất rời bỏ</div>
        <Progress percent={pct} strokeColor={cfg.color} size={['100%', 16]} />
        <div style={{ fontSize: 24, fontWeight: 700, color: cfg.color, textAlign: 'center', marginTop: 8 }}>{pct}%</div>
      </div>

      <div className="mb-4 text-center" style={{ fontSize: 15 }}>
        {result.prediction === 'Yes'
          ? <span>Khách hàng này <strong>CÓ NGUY CƠ</strong> rời bỏ dịch vụ ({pct}%)</span>
          : <span>Khách hàng này <strong>KHÔNG CÓ NGUY CƠ</strong> rời bỏ dịch vụ ({100 - pct}%)</span>
        }
      </div>

      {result.key_factors?.length > 0 && (
        <div className="mb-4">
          <div className="font-semibold mb-2">Yếu tố chính</div>
          <List
            size="small"
            dataSource={result.key_factors}
            renderItem={(f) => <List.Item>{translateFeature(f)}</List.Item>}
          />
        </div>
      )}

      {suggestions.length > 0 && (
        <div>
          <div className="font-semibold mb-2" style={{ color: '#fa8c16' }}>Đề xuất giữ chân khách hàng</div>
          <List
            size="small"
            dataSource={suggestions}
            renderItem={(s) => <List.Item>• {s}</List.Item>}
          />
        </div>
      )}
    </Card>
  )
}
