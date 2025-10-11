# TaiResilient AI - Phase 1-3 实施指南

## 📋 目录
- [概述](#概述)
- [Phase 1: MVP 强化](#phase-1-mvp-强化)
- [Phase 2: AI 能力提升](#phase-2-ai-能力提升)
- [Phase 3: 平台生态建设](#phase-3-平台生态建设)
- [安装和配置](#安装和配置)
- [API 文档](#api-文档)
- [最佳实践](#最佳实践)

---

## 概述

本文档详细说明 TaiResilient AI 平台 Phase 1-3 的功能实现和使用方法。

### 已实现功能

#### ✅ Phase 1: MVP 强化
- **多因素认证 (MFA)** - TOTP 基础的双因素认证
- **通知系统** - 邮件、SMS、LINE Notify、Webhook
- **报表导出** - PDF、Excel、CSV 格式
- **实时仪表板** - WebSocket 实时数据推送

#### ✅ Phase 2: AI 能力提升
- **深度学习风险预测** - Transformer + LSTM 模型
- **NLP 合同分析** - 智能条款提取、风险识别
- **计算机视觉** - 仓库监控、库存盘点、安全检测

#### ✅ Phase 3: 平台生态建设
- **API 市场** - 模型、数据集、插件交易平台
- **No-Code 解决方案** - 拖拽式界面构建
- **合作伙伴集成** - ERP、物流、会计系统连接器

---

## Phase 1: MVP 强化

### 1.1 多因素认证 (MFA)

#### 启用 MFA

```javascript
// 后端示例
const MFAService = require('./services/phase1/mfaService');
const mfaService = new MFAService();

// 为用户生成 MFA 密钥
const mfaSecret = await mfaService.generateMFASecret('user@example.com');

// 返回给前端显示 QR code
res.json({
  secret: mfaSecret.secret,
  qrCode: mfaSecret.qrCode
});
```

#### 验证 MFA 令牌

```javascript
// 用户登录时验证
const isValid = mfaService.verifyMFAToken(userInputToken, userSecretFromDB);

if (isValid) {
  // 允许登录
} else {
  // 拒绝登录
}
```

#### 恢复代码

```javascript
// 生成恢复代码
const recoveryCodes = mfaService.generateRecoveryCodes(10);

// 保存到数据库
await saveRecoveryCodes(userId, recoveryCodes);
```

### 1.2 通知系统

#### 发送邮件通知

```javascript
const NotificationService = require('./services/phase1/notificationService');
const notificationService = new NotificationService();

// 发送单个邮件
await notificationService.sendEmail({
  to: 'user@example.com',
  subject: '风险警报',
  html: '<h1>您有新的风险警报</h1>',
  text: '您有新的风险警报'
});
```

#### 发送 SMS

```javascript
// 需要配置 Twilio 凭据
await notificationService.sendSMS(
  '+886912345678',
  '您的供应链有高风险警报'
);
```

#### 发送 LINE Notify

```javascript
// 需要 LINE Notify token
await notificationService.sendLineNotify(
  '⚠️ 风险警报: 供应商延迟交货'
);
```

#### 多渠道风险警报

```javascript
// 一次发送到多个渠道
const alert = {
  title: '供应商延迟',
  level: 'high',
  type: 'supplier_disruption',
  description: '主要供应商交货延迟 3 天',
  timestamp: new Date()
};

await notificationService.sendRiskAlert(
  alert,
  ['email', 'sms', 'line', 'webhook'],
  {
    email: 'manager@company.com',
    phone: '+886912345678',
    webhookUrl: 'https://your-webhook-url.com'
  }
);
```

### 1.3 报表导出

#### 生成 PDF 报表

```javascript
const ReportService = require('./services/phase1/reportService');
const reportService = new ReportService();

const reportData = {
  startDate: '2025-01-01',
  endDate: '2025-01-31',
  overallRisk: 0.65,
  highRiskItems: 12,
  mediumRiskItems: 34,
  lowRiskItems: 56,
  risks: [
    {
      title: '供应商延迟',
      level: 'high',
      type: 'supplier',
      description: '关键供应商交货延迟',
      timestamp: new Date()
    }
  ]
};

const pdfPath = await reportService.generateSupplyChainReport(reportData, 'pdf');
```

#### 生成 Excel 报表

```javascript
const excelPath = await reportService.generateSupplyChainReport(reportData, 'excel');
```

#### 生成 CSV 报表

```javascript
const csvPath = await reportService.generateSupplyChainReport(reportData, 'csv');
```

### 1.4 实时仪表板

#### 初始化实时服务

```javascript
const RealTimeDashboardService = require('./services/phase1/realTimeDashboardService');

// 传入 Socket.IO 实例
const realtimeService = new RealTimeDashboardService(io);
await realtimeService.initialize();
```

#### 前端订阅更新

```javascript
// 前端代码
import io from 'socket.io-client';

const socket = io('http://localhost:8000');

// 订阅仪表板更新
socket.on('dashboard:update', (data) => {
  console.log('Dashboard updated:', data);
  updateDashboard(data);
});

// 订阅实时警报
socket.on('dashboard:alert', (alert) => {
  console.log('New alert:', alert);
  showAlert(alert);
});
```

---

## Phase 2: AI 能力提升

### 2.1 深度学习风险预测

#### 使用高级预测模型

```javascript
const DeepLearningRiskService = require('./services/phase2/deepLearningRiskService');
const dlService = new DeepLearningRiskService();

const prediction = await dlService.predictRisk(
  {
    supplierReliability: 0.85,
    inventoryLevel: 0.70,
    leadTime: 14,
    demandVolatility: 0.3
  },
  historicalData,
  {
    weatherRisk: 0.6,
    economicIndex: 0.5
  }
);

console.log('Risk Score:', prediction.riskScore);
console.log('Forecast:', prediction.forecast);
console.log('Recommendations:', prediction.recommendations);
```

#### 批量预测

```javascript
const items = [
  { features: {...}, historicalData: [...] },
  { features: {...}, historicalData: [...] }
];

const predictions = await dlService.batchPredict(items);
```

### 2.2 NLP 合同分析

#### 分析合同文件

```javascript
const ContractAnalysisService = require('./services/phase2/contractAnalysisService');
const contractService = new ContractAnalysisService();

const analysis = await contractService.analyzeContract(
  '/path/to/contract.pdf'
);

console.log('Summary:', analysis.summary);
console.log('Key Terms:', analysis.keyTerms);
console.log('Risks:', analysis.risks);
console.log('Overall Risk Score:', analysis.overallRiskScore);
console.log('Recommendations:', analysis.recommendations);
```

#### 比较两份合同

```javascript
const comparison = await contractService.compareContracts(
  '/path/to/contract1.pdf',
  '/path/to/contract2.pdf'
);

console.log('Risk Comparison:', comparison.riskComparison);
console.log('Key Differences:', comparison.keyDifferences);
```

### 2.3 计算机视觉仓库监控

#### 自动库存盘点

```javascript
const WarehouseVisionService = require('./services/phase2/warehouseVisionService');
const visionService = new WarehouseVisionService();

const inventoryResult = await visionService.inventoryCount(
  '/path/to/warehouse-image.jpg'
);

console.log('Total Items:', inventoryResult.totalItems);
console.log('Items by Category:', inventoryResult.itemsByCategory);
console.log('Accuracy:', inventoryResult.accuracy);
```

#### 安全违规检测

```javascript
const safetyResult = await visionService.safetyViolationDetection(
  '/path/to/camera-feed.jpg'
);

console.log('Violations:', safetyResult.violations);
console.log('Safety Score:', safetyResult.overallSafetyScore);
```

#### 设备故障预警

```javascript
const equipmentResult = await visionService.equipmentInspection(
  '/path/to/equipment-image.jpg'
);

console.log('Equipment Status:', equipmentResult.equipmentStatus);
console.log('Issues:', equipmentResult.issues);
```

---

## Phase 3: 平台生态建设

### 3.1 API 市场

#### 发布 AI 模型

```javascript
const APIMarketplaceService = require('./services/phase3/apiMarketplaceService');
const marketplace = new APIMarketplaceService();

const modelListing = await marketplace.publishModel({
  name: '供应链风险预测模型 v2.0',
  description: '基于 LSTM 的高精度风险预测模型',
  category: 'risk_prediction',
  version: '2.0.0',
  framework: 'tensorflow',
  price: 500,
  pricingModel: 'pay-per-use',
  providerId: 'provider_123',
  providerName: '您的公司名称'
});

console.log('Listing ID:', modelListing.listingId);
```

#### 发布数据集

```javascript
const datasetListing = await marketplace.publishDataset({
  name: '台湾制造业供应链数据 2020-2024',
  description: '匿名化的供应链历史数据',
  category: 'supply_chain',
  format: 'csv',
  size: '500MB',
  recordCount: 1000000,
  price: 2000,
  isAnonymized: true,
  providerId: 'provider_123'
});
```

#### 搜索市场商品

```javascript
const results = await marketplace.search({
  category: 'models',
  keyword: '风险预测',
  priceRange: { min: 0, max: 1000 }
});
```

#### 购买商品

```javascript
const purchase = await marketplace.purchase(
  'model_001',
  'user_456'
);

console.log('API Key:', purchase.apiKey);
```

### 3.2 No-Code 解决方案

#### 使用模板创建应用

```javascript
const SMENoCodeService = require('./services/phase3/smeNoCodeService');
const noCodeService = new SMENoCodeService();

const app = await noCodeService.createAppFromTemplate(
  'supplierManagement',
  {
    name: '我的供应商管理系统',
    theme: 'professional'
  }
);

console.log('App URL:', app.deploymentUrl);
```

#### AI 助手生成工作流

```javascript
const workflow = await noCodeService.aiAssistant(
  '我想创建一个当库存低于20%时自动发送邮件通知的工作流'
);

console.log('Suggested Workflow:', workflow.suggestedWorkflow);
```

#### 获取组件库

```javascript
const components = noCodeService.getComponentLibrary();

components.forEach(comp => {
  console.log(`${comp.name} (${comp.category})`);
});
```

### 3.3 合作伙伴集成

#### 连接 ERP 系统

```javascript
const PartnerIntegrationService = require('./services/phase3/partnerIntegrationService');
const integration = new PartnerIntegrationService();

// 连接金蝶 K/3
const erpConnection = await integration.connectERP({
  system: 'kingdee',
  credentials: {
    apiKey: 'your-api-key',
    endpoint: 'https://api.kingdee.com'
  },
  syncEnabled: true,
  syncFrequency: 'hourly',
  syncEntities: ['orders', 'inventory', 'suppliers']
});

console.log('Integration ID:', erpConnection.integrationId);
```

#### 连接物流系统

```javascript
// 连接黑猫宅急便
const logisticsConnection = await integration.connectLogistics({
  system: 'blackcat',
  credentials: {
    apiKey: 'your-blackcat-api-key'
  },
  autoTrack: true,
  updateFrequency: '30min'
});
```

#### 连接会计系统

```javascript
const accountingConnection = await integration.connectAccounting({
  system: 'xero',
  credentials: {
    clientId: 'your-client-id',
    clientSecret: 'your-client-secret'
  },
  syncEnabled: true,
  syncEntities: ['invoices', 'payments']
});
```

#### 同步数据

```javascript
const syncResult = await integration.syncData(erpConnection.integrationId);

console.log('Records Synced:', syncResult.recordsSynced);
console.log('Duration:', syncResult.duration, 'ms');
```

---

## 安装和配置

### 1. 安装依赖

```bash
# 后端依赖
cd backend
npm install speakeasy qrcode nodemailer axios pdfkit exceljs csv-writer pdf-parse form-data

# 前端依赖
cd ..
npm install socket.io-client
```

### 2. 环境变量配置

在 `backend/.env` 文件中添加：

```env
# MFA 配置
MFA_ISSUER=TaiResilient AI

# 邮件配置
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=noreply@tairesilient.ai

# SMS 配置 (Twilio)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+886912345678

# LINE Notify
LINE_NOTIFY_TOKEN=your-line-notify-token

# AI/ML 模型端点
ML_MODEL_ENDPOINT=http://localhost:5000
ML_API_KEY=your-ml-api-key

# 计算机视觉端点
VISION_API_ENDPOINT=http://localhost:5001

# OpenAI (用于合同分析)
OPENAI_API_KEY=your-openai-api-key
```

### 3. 数据库迁移

```javascript
// 创建必要的数据库集合
const mongoose = require('mongoose');

// MFA Schema
const mfaSchema = new mongoose.Schema({
  userId: String,
  secret: String,
  enabled: Boolean,
  recoveryCodes: [String],
  createdAt: Date
});

// 市场商品 Schema
const marketplaceListingSchema = new mongoose.Schema({
  type: String, // model, dataset, plugin
  name: String,
  description: String,
  price: Number,
  provider: Object,
  stats: Object,
  metadata: Object
});
```

---

## API 文档

### Phase 1 API 端点

```
POST   /api/v1/auth/mfa/setup          - 设置 MFA
POST   /api/v1/auth/mfa/verify         - 验证 MFA
POST   /api/v1/notifications/email     - 发送邮件
POST   /api/v1/notifications/sms       - 发送 SMS
POST   /api/v1/reports/generate        - 生成报表
GET    /api/v1/dashboard/realtime      - 获取实时数据
```

### Phase 2 API 端点

```
POST   /api/v1/ai/predict/advanced     - 高级风险预测
POST   /api/v1/contracts/analyze       - 分析合同
POST   /api/v1/vision/inventory        - 库存盘点
POST   /api/v1/vision/safety           - 安全检测
POST   /api/v1/vision/equipment        - 设备检查
```

### Phase 3 API 端点

```
GET    /api/v1/marketplace/search      - 搜索市场
POST   /api/v1/marketplace/publish     - 发布商品
POST   /api/v1/marketplace/purchase    - 购买商品
POST   /api/v1/nocode/create-app       - 创建 No-Code 应用
POST   /api/v1/integrations/connect    - 连接合作伙伴系统
POST   /api/v1/integrations/sync       - 同步数据
```

---

## 最佳实践

### 1. 安全性

- **始终使用 HTTPS** 在生产环境
- **定期轮换 API 密钥**
- **启用 MFA** 对所有管理员账户
- **加密敏感数据** 在数据库中

### 2. 性能优化

- **使用 Redis 缓存** 频繁访问的数据
- **实施速率限制** 防止 API 滥用
- **批量处理** 大量数据操作
- **异步处理** 耗时任务

### 3. 监控和日志

- **记录所有关键操作**
- **设置警报** 对异常情况
- **定期备份** 数据和配置
- **监控系统性能** 和资源使用

### 4. 用户体验

- **提供清晰的错误消息**
- **实施进度指示器** 对长时间操作
- **提供帮助文档** 和教程
- **收集用户反馈** 持续改进

---

## 技术支持

如有问题或需要帮助，请联系：
- **Email**: tech@tairesilient-ai.com
- **GitHub**: https://github.com/your-username/tairesilient-ai
- **文档**: https://docs.tairesilient-ai.com

---

**© 2025 TaiResilient AI. All rights reserved.**

