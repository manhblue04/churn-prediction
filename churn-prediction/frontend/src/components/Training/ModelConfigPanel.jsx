import { Card, Select, Slider, InputNumber, Checkbox } from 'antd'

const MODELS = [
  { value: 'decision_tree', label: 'Decision Tree' },
  { value: 'random_forest', label: 'Random Forest' },
  { value: 'logistic_regression', label: 'Logistic Regression' },
  { value: 'knn', label: 'KNN' },
]

function DTParams({ params, onChange }) {
  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm mb-1">max_depth: {params.max_depth ?? 5}</div>
        <Slider min={1} max={20} value={params.max_depth ?? 5} onChange={(v) => onChange({ ...params, max_depth: v })} />
      </div>
      <div>
        <div className="text-sm mb-1">min_samples_split</div>
        <InputNumber min={2} max={100} value={params.min_samples_split ?? 20} onChange={(v) => onChange({ ...params, min_samples_split: v })} />
      </div>
    </div>
  )
}

function RFParams({ params, onChange }) {
  return (
    <div className="space-y-3">
      <div>
        <div className="text-sm mb-1">n_estimators: {params.n_estimators ?? 100}</div>
        <Slider min={10} max={200} step={10} value={params.n_estimators ?? 100} onChange={(v) => onChange({ ...params, n_estimators: v })} />
      </div>
      <div>
        <div className="text-sm mb-1">max_depth: {params.max_depth ?? 10}</div>
        <Slider min={1} max={20} value={params.max_depth ?? 10} onChange={(v) => onChange({ ...params, max_depth: v })} />
      </div>
    </div>
  )
}

function LRParams({ params, onChange }) {
  return (
    <div>
      <div className="text-sm mb-1">C (regularization)</div>
      <Select value={params.C ?? 1} onChange={(v) => onChange({ ...params, C: v })} style={{ width: '100%' }}>
        {[0.01, 0.1, 1, 10].map((v) => <Select.Option key={v} value={v}>{v}</Select.Option>)}
      </Select>
    </div>
  )
}

function KNNParams({ params, onChange }) {
  return (
    <div>
      <div className="text-sm mb-1">n_neighbors: {params.n_neighbors ?? 5}</div>
      <Slider min={1} max={20} value={params.n_neighbors ?? 5} onChange={(v) => onChange({ ...params, n_neighbors: v })} />
    </div>
  )
}

const PARAM_COMPONENTS = {
  decision_tree: DTParams,
  random_forest: RFParams,
  logistic_regression: LRParams,
  knn: KNNParams,
}

export default function ModelConfigPanel({ model, onModelChange, params, onParamsChange }) {
  const ParamComp = PARAM_COMPONENTS[model]

  return (
    <Card title="Cấu hình mô hình" size="small">
      <div className="mb-4">
        <div className="text-sm font-medium mb-2">Chọn model</div>
        <Select value={model} onChange={(v) => { onModelChange(v); onParamsChange({}) }} style={{ width: '100%' }} options={MODELS} />
      </div>
      {ParamComp && (
        <div className="mb-4">
          <ParamComp params={params} onChange={onParamsChange} />
        </div>
      )}
      <Checkbox checked disabled>
        Dùng class_weight='balanced'
      </Checkbox>
    </Card>
  )
}
