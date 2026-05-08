import { Form, Card, Divider, Radio, Select, InputNumber, Button, Tooltip } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import { useEffect } from 'react'

const RI = ({ children }) => <Radio.Group>{children}</Radio.Group>
const yn = [<Radio key="y" value="Yes">Yes</Radio>, <Radio key="n" value="No">No</Radio>]

export default function CustomerForm({ onSubmit, loading }) {
  const [form] = Form.useForm()

  const handleValuesChange = (changed, all) => {
    if ('tenure' in changed || 'MonthlyCharges' in changed) {
      const t = all.tenure || 0
      const m = all.MonthlyCharges || 0
      form.setFieldValue('TotalCharges', parseFloat((t * m).toFixed(2)))
    }
  }

  const handleFinish = (values) => {
    onSubmit({
      ...values,
      SeniorCitizen: values.SeniorCitizen === 'yes' ? 1 : 0,
    })
  }

  return (
    <Card title="Thông tin khách hàng">
      <Form
        form={form}
        layout="vertical"
        onFinish={handleFinish}
        onValuesChange={handleValuesChange}
        initialValues={{
          gender: 'Male', SeniorCitizen: 'no', Partner: 'No', Dependents: 'No',
          tenure: 12, PhoneService: 'Yes', MultipleLines: 'No',
          InternetService: 'Fiber optic', OnlineSecurity: 'No', OnlineBackup: 'No',
          DeviceProtection: 'No', TechSupport: 'No', StreamingTV: 'No', StreamingMovies: 'No',
          Contract: 'Month-to-month', PaperlessBilling: 'Yes',
          PaymentMethod: 'Electronic check', MonthlyCharges: 70.35, TotalCharges: 844.2,
        }}
      >
        <Divider orientation="left">Thông tin cơ bản</Divider>
        <Form.Item name="gender" label="Giới tính">
          <Radio.Group>
            <Radio value="Male">Nam</Radio>
            <Radio value="Female">Nữ</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item name="SeniorCitizen" label="Người cao tuổi">
          <Radio.Group>
            <Radio value="yes">Có</Radio>
            <Radio value="no">Không</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item name="Partner" label="Có đối tác">
          <Radio.Group>{yn}</Radio.Group>
        </Form.Item>
        <Form.Item name="Dependents" label="Có người phụ thuộc">
          <Radio.Group>{yn}</Radio.Group>
        </Form.Item>
        <Form.Item name="tenure" label="Số tháng sử dụng">
          <InputNumber min={0} max={72} addonAfter="tháng" style={{ width: '100%' }} />
        </Form.Item>

        <Divider orientation="left">Dịch vụ sử dụng</Divider>
        <Form.Item name="PhoneService" label="Dịch vụ điện thoại">
          <Radio.Group>{yn}</Radio.Group>
        </Form.Item>
        <Form.Item name="MultipleLines" label="Nhiều đường điện thoại">
          <Select options={['No', 'Yes', 'No phone service'].map((v) => ({ label: v, value: v }))} />
        </Form.Item>
        <Form.Item name="InternetService" label="Dịch vụ Internet">
          <Select options={['DSL', 'Fiber optic', 'No'].map((v) => ({ label: v, value: v }))} />
        </Form.Item>
        {['OnlineSecurity', 'OnlineBackup', 'DeviceProtection', 'TechSupport', 'StreamingTV', 'StreamingMovies'].map((f) => (
          <Form.Item key={f} name={f} label={f}>
            <Select options={['No', 'Yes', 'No internet service'].map((v) => ({ label: v, value: v }))} />
          </Form.Item>
        ))}

        <Divider orientation="left">Thanh toán</Divider>
        <Form.Item
          name="Contract"
          label={
            <span>
              Contract&nbsp;
              <Tooltip title="Month-to-month có nguy cơ churn cao nhất">
                <InfoCircleOutlined style={{ color: '#fa8c16' }} />
              </Tooltip>
            </span>
          }
        >
          <Select options={['Month-to-month', 'One year', 'Two year'].map((v) => ({ label: v, value: v }))} />
        </Form.Item>
        <Form.Item name="PaperlessBilling" label="Hóa đơn điện tử">
          <Radio.Group>{yn}</Radio.Group>
        </Form.Item>
        <Form.Item name="PaymentMethod" label="Phương thức thanh toán">
          <Select options={['Electronic check', 'Mailed check', 'Bank transfer (automatic)', 'Credit card (automatic)'].map((v) => ({ label: v, value: v }))} />
        </Form.Item>
        <Form.Item name="MonthlyCharges" label="Phí hàng tháng">
          <InputNumber min={0} max={120} addonBefore="$" style={{ width: '100%' }} />
        </Form.Item>
        <Form.Item name="TotalCharges" label="Tổng phí (tự tính từ tenure × phí tháng)">
          <InputNumber min={0} max={9000} addonBefore="$" style={{ width: '100%' }} />
        </Form.Item>

        <Button type="primary" size="large" block htmlType="submit" loading={loading}>
          Dự đoán ngay
        </Button>
      </Form>
    </Card>
  )
}
