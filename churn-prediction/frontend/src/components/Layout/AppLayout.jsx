import { Layout, Menu } from 'antd'
import {
  DashboardOutlined,
  BarChartOutlined,
  DatabaseOutlined,
  ExperimentOutlined,
  RobotOutlined,
} from '@ant-design/icons'
import { useNavigate, useLocation } from 'react-router-dom'

const { Sider, Header, Content } = Layout

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/eda': 'Khám phá dữ liệu',
  '/data': 'Dữ liệu & Cập nhật',
  '/training': 'Huấn luyện mô hình',
  '/prediction': 'Dự đoán khách hàng',
}

const menuItems = [
  { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
  { key: '/eda', icon: <BarChartOutlined />, label: 'Khám phá dữ liệu' },
  { key: '/data', icon: <DatabaseOutlined />, label: 'Dữ liệu & Cập nhật' },
  { key: '/training', icon: <ExperimentOutlined />, label: 'Huấn luyện mô hình' },
  { key: '/prediction', icon: <RobotOutlined />, label: 'Dự đoán' },
]

export default function AppLayout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={240} style={{ background: '#001529', position: 'fixed', height: '100vh', left: 0, top: 0, zIndex: 100 }}>
        <div style={{ color: '#fff', fontSize: 18, fontWeight: 700, padding: '20px 24px', borderBottom: '1px solid #112240' }}>
          🔮 Churn Predictor
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
          style={{ marginTop: 8 }}
        />
      </Sider>

      <Layout style={{ marginLeft: 240 }}>
        <Header style={{ background: '#fff', padding: '0 24px', boxShadow: '0 1px 4px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center' }}>
          <span style={{ fontSize: 18, fontWeight: 600, color: '#001529' }}>
            {PAGE_TITLES[location.pathname] || 'Churn Predictor'}
          </span>
        </Header>
        <Content style={{ padding: 24, background: '#f0f2f5', minHeight: 'calc(100vh - 64px)' }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  )
}
