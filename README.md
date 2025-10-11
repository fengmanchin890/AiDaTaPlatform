# Taiwan AI Data Platform

A comprehensive AI Data Platform designed to address Taiwan's AI readiness gaps by providing secure data sharing, affordable compute resources, and collaborative development tools.

## 🎯 Project Overview

This platform aims to democratize AI development in Taiwan by:
- **Secure Data Sharing**: Enterprise-grade data catalog with privacy-preserving technologies
- **Access Control**: Role-based permissions with approval workflows
- **Data Governance**: Comprehensive metadata management and compliance tracking
- **Privacy Protection**: Built-in anonymization and consent management
- **Collaborative Development**: Shared resources for researchers and organizations

## 🏗️ Architecture

### Core Components
- **Frontend**: React 18 + TypeScript + Vite (现代化 UI/UX)
- **Backend**: Node.js + Express.js (RESTful API)
- **Database**: MongoDB (数据存储), Redis (缓存和实时数据)
- **Authentication**: JWT + MFA (多因素认证)
- **Real-time**: WebSocket (实时仪表板推送)

### Current Implementation Status
✅ **Phase 1 MVP + 强化功能 (已完成)**
- Metadata catalog system
- Secure authentication & authorization
- Dataset upload and management
- Access request workflow
- Data privacy classification
- Modern responsive UI
- **🆕 多因素认证 (MFA)**
- **🆕 多渠道通知系统 (邮件/SMS/LINE/Webhook)**
- **🆕 报表导出 (PDF/Excel/CSV)**
- **🆕 实时WebSocket仪表板**

✅ **Phase 2: AI 能力提升 (已完成)**
- **🆕 深度学习风险预测 (Transformer + LSTM)**
- **🆕 NLP 智能合同分析**
- **🆕 计算机视觉仓库监控**

✅ **Phase 3: 平台生态建设 (已完成)**
- **🆕 API 市场平台 (模型/数据集/插件)**
- **🆕 No-Code 解决方案 (拖拽式界面)**
- **🆕 合作伙伴集成 (ERP/物流/会计)**

🔄 **Planned Phases**
- Phase 4: Model registry and marketplace enhancement
- Phase 5: International interoperability and expansion

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- Git

### Development Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/fengmanchin890/AiDaTaPlatform.git
   cd AiDaTaPlatform
   ```

2. **Install dependencies**
   ```bash
   # 安装前端依赖
   npm install
   
   # 安装后端依赖
   cd backend
   npm install
   cd ..
   ```

3. **Configure environment variables (重要)**
   ```bash
   # 复制环境变量模板
   cp .env.example .env
   cp backend/.env.example backend/.env
   
   # 编辑 .env 文件，配置必要的参数
   ```

4. **Start infrastructure services**
   ```bash
   # 启动 MongoDB 和 Redis
   docker-compose up -d
   ```

5. **Start development servers**
   ```bash
   # 终端 1: 启动前端
   npm run dev
   
   # 终端 2: 启动后端
   cd backend
   npm run dev
   ```

6. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000
   - MongoDB Express: http://localhost:8081

### Demo Credentials
- **Admin**: admin@taiwanai.gov.tw / password
- **Researcher**: researcher@ntu.edu.tw / password
- **Data Provider**: provider@sinica.edu.tw / password

## 🔧 Technology Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **React Router** for navigation
- **React Hot Toast** for notifications
- **Lucide React** for icons

### Backend
- **Node.js 18+** with Express.js
- **MongoDB** for data persistence
- **Redis** for caching and real-time features
- **JWT + MFA** for authentication
- **WebSocket** for real-time updates
- **Winston** for logging
- **Express Rate Limit** for API protection

### AI & ML Integration
- **OpenAI API** for NLP and contract analysis
- **HuggingFace** for transformer models
- **TensorFlow.js** for deep learning predictions
- **Computer Vision APIs** for warehouse monitoring

### Infrastructure
- **Docker Compose** for local development
- **Kubernetes** deployment ready (k8s/)
- **MongoDB** for scalable data storage
- **Redis** for high-performance caching

## 📊 Features

### Data Management
- **Dataset Catalog**: Comprehensive metadata with search and filtering
- **Privacy Classification**: Public, Internal, Confidential, Restricted levels
- **Access Control**: Organization-based permissions and approval workflows
- **Data Lineage**: Track data provenance and transformations
- **Anonymization**: Built-in PII detection and anonymization pipelines

### Phase 1-3 新功能 🆕
#### 认证与安全
- **双因素认证 (MFA)**: TOTP 基础，支持 Google Authenticator
- **恢复代码**: 10 组备用访问代码

#### 通知系统
- **多渠道支持**: 邮件、SMS、LINE Notify、Webhook
- **风险警报**: 自动多渠道警报分发
- **模板化通知**: 欢迎邮件、风险通知等

#### 报表导出
- **多格式支持**: PDF（专业报表）、Excel（数据分析）、CSV（轻量级）
- **自定义报表**: 可配置的报表生成
- **自动清理**: 旧报表自动删除

#### 实时仪表板
- **WebSocket 推送**: 5秒自动更新
- **Redis 缓存**: 高性能数据访问
- **实时警报**: 即时推送到所有客户端

#### AI 能力
- **深度学习预测**: 30天风险展望，不确定性估计
- **合同分析**: AI 提取条款、识别风险、合规检查
- **计算机视觉**: 自动库存盘点、安全监控、设备检查

#### 生态系统
- **API 市场**: 买卖 AI 模型、数据集、插件
- **No-Code 工具**: 拖拽式应用构建，AI 助手
- **合作伙伴集成**: 连接金蝶、鼎新、黑猫宅急便等

### User Management
- **Role-Based Access**: Admin, Researcher, Data Provider roles
- **Organization Management**: Multi-tenant support
- **Audit Logging**: Comprehensive access and activity tracking
- **Profile Management**: User preferences and settings

### Security & Privacy
- **Authentication**: Multi-factor authentication support
- **Authorization**: Fine-grained permissions
- **Data Encryption**: At-rest and in-transit encryption
- **Privacy Compliance**: GDPR-ready consent management
- **Audit Trail**: Complete activity logging

## 🎨 Design System

### Color Palette
- **Primary**: Blue (#1E40AF) - Trust and reliability
- **Secondary**: Emerald (#059669) - Growth and innovation
- **Accent**: Amber (#D97706) - Energy and attention
- **Neutral**: Gray scale for balance

### Design Principles
- **Accessibility First**: WCAG 2.1 AA compliance
- **Mobile Responsive**: Optimized for all screen sizes
- **Performance**: Fast loading and smooth interactions
- **Consistency**: Unified design language throughout

## 📈 Roadmap

### Phase 1: MVP (Current - 3-6 months)
- [x] Basic data catalog and metadata management
- [x] User authentication and role-based access
- [x] Dataset upload and basic privacy controls
- [x] Access request workflow
- [x] Modern responsive UI

### Phase 2: Enhanced Privacy (6-12 months)
- [ ] Advanced anonymization techniques
- [ ] Differential privacy implementation
- [ ] Consent management system
- [ ] Data governance dashboard

### Phase 3: Compute Platform (12-24 months)
- [ ] Shared GPU cluster integration
- [ ] Jupyter notebook environments
- [ ] ML pipeline orchestration
- [ ] Cost monitoring and billing

### Phase 4: Model Ecosystem (24-48 months)
- [ ] Model registry and versioning
- [ ] Model serving infrastructure
- [ ] API marketplace
- [ ] Automated evaluation systems

## 🤝 Contributing

We welcome contributions from the Taiwan AI community! Please see our [Contributing Guidelines](CONTRIBUTING.md) for details.

### Development Workflow
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests and documentation
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🌟 Acknowledgments

- Taiwan's Ministry of Digital Affairs for AI strategy guidance
- Academia Sinica for research collaboration
- National Taiwan University for technical expertise
- Open source community for foundational technologies

## 📞 Contact

- **Project Lead**: Taiwan AI Platform Team
- **Email**: contact@taiwanai.gov.tw
- **Website**: https://ai-platform.taiwan.gov.tw
- **GitHub**: https://github.com/fengmanchin890/AiDaTaPlatform

---

**Built with ❤️ for Taiwan's AI Future**

*Empowering researchers, organizations, and developers to build the next generation of AI applications with secure, accessible, and collaborative data resources.*

---

## 📚 Additional Documentation

- 📖 [完整实施指南](PHASE1-3_IMPLEMENTATION_GUIDE.md) - Phase 1-3 详细实施文档
- 📊 [完成总结](PHASE1-3_COMPLETION_SUMMARY.md) - 项目完成情况概览
- 🚀 [快速启动指南](QUICK_START_GUIDE.md) - 快速上手指南
- 🔧 [API 文档](backend/README.md) - Backend API 详细说明

## 🔌 API Endpoints

### Phase 1 功能
- `/api/v1/auth/*` - 认证与授权
- `/api/v1/datasets/*` - 数据集管理
- `/api/v1/access-requests/*` - 访问请求管理
- `/api/v1/mfa/*` - 多因素认证
- `/api/v1/notifications/*` - 通知系统
- `/api/v1/reports/*` - 报表导出
- `/api/v1/dashboard/*` - 实时仪表板

### Phase 2 AI 功能
- `/api/v1/risk-prediction/*` - 深度学习风险预测
- `/api/v1/contract-analysis/*` - NLP 合同分析
- `/api/v1/computer-vision/*` - 计算机视觉

### Phase 3 生态功能
- `/api/v1/api-marketplace/*` - API 市场平台
- `/api/v1/no-code/*` - No-Code 解决方案
- `/api/v1/partners/*` - 合作伙伴集成

## 🎯 Frontend Routes

- `/` - 首页/登录
- `/dashboard` - 控制面板
- `/datasets` - 数据集浏览
- `/upload` - 数据上传
- `/access-requests` - 访问请求
- `/supply-chain` - 供应链仪表板
- `/contingency` - 应急计划
- `/mfa-setup` - MFA 设置
- `/profile` - 个人资料

## 🧪 Testing

```bash
# 测试 Phase 1-3 服务
node backend/test-phase-services.js

# 运行前端开发服务器
npm run dev

# 运行后端开发服务器
cd backend && npm run dev
```

---

## 🔐 安全提醒

### ⚠️ 生产环境部署检查清单

在部署到生产环境之前，请务必完成以下安全配置：

**1. 环境变量配置**
- [ ] 更改所有默认密码 (MongoDB, Redis, Mongo Express)
- [ ] 生成强随机 JWT_SECRET 密钥
- [ ] 配置邮件服务器 (SMTP)
- [ ] 配置 API Keys (OpenAI, HuggingFace 等)

**2. 网络安全**
- [ ] 启用 HTTPS/TLS 加密
- [ ] 配置 CORS 白名单
- [ ] 启用防火墙
- [ ] 设置 API 速率限制

**3. 数据库安全**
- [ ] 更改 MongoDB 默认密码
- [ ] 启用 MongoDB 访问控制
- [ ] 配置 Redis 密码
- [ ] 定期备份数据库

**4. 应用安全**
- [ ] 启用 MFA 多因素认证
- [ ] 定期更新依赖包
- [ ] 审查安全日志
- [ ] 实施最小权限原则

**5. 监控与日志**
- [ ] 配置日志聚合
- [ ] 设置错误警报
- [ ] 监控系统资源
- [ ] 审计用户活动

### 📖 更多信息

- [安全最佳实践](docs/SECURITY.md)
- [部署指南](docs/DEPLOYMENT.md)
- [环境变量配置](backend/.env.example)

---

## 📝 演示账号

**仅用于开发和演示环境:**

- 管理员: `admin@taiwanai.gov.tw` / `password`
- 研究员: `researcher@ntu.edu.tw` / `password`
- 数据提供者: `provider@sinica.edu.tw` / `password`

⚠️ **生产环境请勿使用这些凭证！**