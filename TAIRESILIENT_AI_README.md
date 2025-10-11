# TaiResilient AI - 台灣供應鏈智能風險管理平台

## 🎯 專案概述

TaiResilient AI 是一個專為台灣中小企業設計的智能供應鏈風險管理平台，結合 AI 技術與台灣在地數據，提供實時的風險預測、應急規劃和供應鏈優化建議。

### 核心價值主張
- **AI 驅動**：使用 XGBoost + LSTM 進行風險預測，LLaMA 3 生成應急規劃
- **台灣在地化**：整合中央氣象局、黑貓宅急便、7-11 等台灣特定 API
- **中小企業友善**：專為台灣 10 萬+ 中小企業設計的平價 SaaS 解決方案
- **即時監控**：99.9% 可用性的雲端平台，支援即時風險警報

## 🏗️ 技術架構

### 前端技術棧
- **React 18** + TypeScript：現代化響應式 UI
- **Tailwind CSS**：快速樣式開發
- **React Router**：單頁應用路由
- **Lucide React**：現代化圖標庫

### 後端技術棧
- **Node.js + Express**：高性能 API 服務器
- **MongoDB**：文檔數據庫，儲存供應鏈數據
- **Redis**：快取和會話管理
- **JWT**：安全認證機制

### AI/ML 技術
- **XGBoost**：供應鏈風險預測模型
- **LSTM**：時間序列需求預測
- **OpenAI GPT-4**：應急規劃生成
- **Hugging Face**：開源 AI 模型整合
- **TensorFlow.js**：客戶端 AI 推理

### 台灣 API 整合
- **中央氣象局**：天氣數據和颱風警報
- **黑貓宅急便**：物流狀態追蹤
- **7-11 物流**：便利商店配送網路
- **交通部 PTX**：交通狀況監控

### 部署架構
- **Kubernetes**：容器編排和自動擴展
- **AWS Taiwan**：雲端基礎設施（2025年6月後）
- **Docker**：容器化部署
- **Nginx**：反向代理和負載均衡

## 🚀 快速開始

### 環境需求
- Node.js 18+
- Docker & Docker Compose
- MongoDB 4.4+
- Redis 6.0+

### 本地開發設置

1. **克隆專案**
   ```bash
   git clone https://github.com/your-username/tairesilient-ai.git
   cd tairesilient-ai
   ```

2. **安裝依賴**
   ```bash
   # 前端依賴
   npm install
   
   # 後端依賴
   cd backend
   npm install
   cd ..
   ```

3. **環境配置**
   ```bash
   # 複製環境變數範本
   cp backend/.env.example backend/.env
   
   # 編輯環境變數
   nano backend/.env
   ```

4. **啟動服務**
   ```bash
   # 啟動基礎設施
   docker-compose up -d
   
   # 啟動後端
   cd backend
   npm run dev
   
   # 啟動前端（新終端）
   npm run dev
   ```

5. **訪問應用**
   - 前端：http://localhost:5173
   - 後端 API：http://localhost:8000
   - API 文檔：http://localhost:8000/docs

## 📊 核心功能

### 1. 供應鏈風險監控
- **即時儀表板**：供應鏈健康狀態一目了然
- **風險預測**：AI 預測 24小時、7天、30天風險
- **多維度監控**：天氣、物流、供應商、需求風險

### 2. AI 應急規劃生成
- **智能規劃**：基於 LLaMA 3 的應急策略生成
- **台灣在地化**：考慮台灣法規、文化、資源
- **成本評估**：詳細的成本效益分析
- **執行步驟**：分階段的可執行計劃

### 3. 台灣數據整合
- **氣象數據**：即時天氣和颱風警報
- **物流追蹤**：黑貓宅急便、7-11 配送狀態
- **交通狀況**：道路擁塞和事故監控
- **經濟指標**：台灣經濟數據整合

### 4. 智能預警系統
- **多層級警報**：低、中、高、緊急四級警報
- **即時通知**：WebSocket 即時推送
- **自定義規則**：企業可設定專屬預警條件
- **歷史分析**：警報趨勢和效果評估

## 🔧 API 文檔

### 風險預測 API
```bash
POST /api/v1/risk-prediction/predict
Content-Type: application/json

{
  "supplyChainId": "sc-001",
  "features": [0.3, 0.5, 0.2, 0.8, 0.1, 0.4, 0.6, 0.3],
  "includeTaiwanData": true
}
```

### 應急規劃 API
```bash
POST /api/v1/contingency/generate
Content-Type: application/json

{
  "riskScenario": "supplier_disruption",
  "context": "主要供應商因颱風影響無法供貨",
  "businessType": "retail",
  "location": "台北市",
  "urgency": "high"
}
```

### 台灣數據 API
```bash
GET /api/v1/taiwan-apis/integrated
Authorization: Bearer <token>

Response:
{
  "weather": { "temperature": 28, "riskLevel": "medium" },
  "logistics": { "status": "normal", "delays": 3 },
  "traffic": { "incidents": 2, "congestion": "medium" },
  "overallRisk": "medium"
}
```

## 🛡️ 安全性

### 數據保護
- **端到端加密**：所有敏感數據加密傳輸
- **GDPR 合規**：符合歐盟數據保護法規
- **台灣個資法**：符合台灣個人資料保護法
- **數據匿名化**：自動 PII 檢測和匿名化

### 認證授權
- **JWT 認證**：安全的會話管理
- **角色權限**：細粒度的訪問控制
- **API 密鑰**：外部整合安全認證
- **速率限制**：防止 API 濫用

### 合規性
- **SOC 2**：安全控制合規
- **ISO 27001**：資訊安全管理
- **定期審計**：安全漏洞掃描
- **災難恢復**：數據備份和恢復計劃

## 📈 部署指南

### Kubernetes 部署

1. **創建命名空間**
   ```bash
   kubectl create namespace tairesilient-ai
   ```

2. **配置密鑰**
   ```bash
   kubectl create secret generic tairesilient-secrets \
     --from-literal=mongodb-uri="mongodb://..." \
     --from-literal=redis-url="redis://..." \
     --from-literal=jwt-secret="your-secret" \
     --from-literal=openai-api-key="sk-..." \
     --namespace=tairesilient-ai
   ```

3. **部署應用**
   ```bash
   kubectl apply -f k8s/deployment.yaml
   ```

4. **檢查狀態**
   ```bash
   kubectl get pods -n tairesilient-ai
   kubectl get services -n tairesilient-ai
   ```

### AWS Taiwan 部署（2025年6月後）

1. **創建 EKS 集群**
   ```bash
   eksctl create cluster \
     --name tairesilient-ai \
     --region ap-northeast-1 \
     --version 1.28
   ```

2. **配置負載均衡器**
   ```bash
   kubectl apply -f k8s/ingress.yaml
   ```

3. **設置監控**
   ```bash
   # Prometheus + Grafana
   helm install monitoring prometheus-community/kube-prometheus-stack
   ```

## 🔄 開發工作流程

### 分支策略
- `main`：生產環境代碼
- `develop`：開發環境整合
- `feature/*`：功能開發分支
- `hotfix/*`：緊急修復分支

### CI/CD 流程
1. **代碼提交** → GitHub Actions 觸發
2. **自動測試** → 單元測試、整合測試
3. **代碼檢查** → ESLint、TypeScript 檢查
4. **構建鏡像** → Docker 鏡像構建
5. **部署測試** → 自動部署到測試環境
6. **人工審核** → 生產部署審批

### 測試策略
- **單元測試**：Jest + React Testing Library
- **整合測試**：Supertest API 測試
- **端到端測試**：Playwright 瀏覽器測試
- **負載測試**：Artillery 性能測試

## 📊 監控和日誌

### 應用監控
- **Prometheus**：指標收集
- **Grafana**：可視化儀表板
- **AlertManager**：警報管理

### 日誌管理
- **ELK Stack**：Elasticsearch + Logstash + Kibana
- **Winston**：Node.js 日誌庫
- **日誌輪轉**：自動日誌清理

### 健康檢查
- **存活探針**：應用健康狀態
- **就緒探針**：服務可用性
- **啟動探針**：應用啟動狀態

## 🤝 貢獻指南

### 開發環境設置
1. Fork 專案到你的 GitHub
2. 克隆你的 fork：`git clone https://github.com/your-username/tairesilient-ai.git`
3. 創建功能分支：`git checkout -b feature/amazing-feature`
4. 提交變更：`git commit -m 'Add amazing feature'`
5. 推送分支：`git push origin feature/amazing-feature`
6. 創建 Pull Request

### 代碼規範
- 使用 ESLint + Prettier 格式化代碼
- 遵循 TypeScript 嚴格模式
- 撰寫清晰的 commit message
- 添加適當的註釋和文檔

### 測試要求
- 新功能必須包含測試用例
- 代碼覆蓋率不低於 80%
- 所有測試必須通過

## 📞 支援和聯絡

### 技術支援
- **GitHub Issues**：技術問題回報
- **Discord**：開發者社群討論
- **Email**：tech@tairesilient-ai.com

### 商業合作
- **官網**：https://tairesilient-ai.com
- **Email**：business@tairesilient-ai.com
- **電話**：+886-2-2343-1234

### 社群
- **LinkedIn**：TaiResilient AI
- **Twitter**：@TaiResilientAI
- **YouTube**：TaiResilient AI Channel

## 📄 授權

本專案採用 MIT 授權條款 - 詳見 [LICENSE](LICENSE) 檔案。

## 🙏 致謝

- **台灣數位發展部**：AI 策略指導
- **中央研究院**：研究合作
- **國立台灣大學**：技術支援
- **開源社群**：基礎技術貢獻

---

**Built with ❤️ for Taiwan's AI Future**

*讓台灣的中小企業在 AI 時代中茁壯成長，建立更具韌性的供應鏈生態系統。*
