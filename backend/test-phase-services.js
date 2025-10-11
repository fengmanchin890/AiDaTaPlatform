/**
 * Phase 1-3 服务测试脚本
 * 运行: node test-phase-services.js
 */

const MFAService = require('./src/services/phase1/mfaService');
const NotificationService = require('./src/services/phase1/notificationService');
const ReportService = require('./src/services/phase1/reportService');
const DeepLearningRiskService = require('./src/services/phase2/deepLearningRiskService');
const APIMarketplaceService = require('./src/services/phase3/apiMarketplaceService');
const SMENoCodeService = require('./src/services/phase3/smeNoCodeService');

async function testPhase1() {
  console.log('\n=== 🧪 测试 Phase 1: MVP 强化 ===\n');
  
  // 1. 测试 MFA
  console.log('1️⃣ 测试 MFA 服务...');
  const mfaService = new MFAService();
  const mfaSecret = await mfaService.generateMFASecret('test@tairesilient.ai');
  console.log('✅ MFA Secret 生成成功');
  console.log('   Secret:', mfaSecret.secret.substring(0, 15) + '...');
  console.log('   QR Code:', mfaSecret.qrCode ? '已生成 QR Code (Base64)' : '无');
  
  // 测试验证
  const testToken = '123456'; // 示例令牌
  const isValid = mfaService.verifyMFAToken(testToken, mfaSecret.secret);
  console.log(`   验证测试令牌: ${isValid ? '有效' : '无效 (预期)'}` );
  
  // 2. 测试通知
  console.log('\n2️⃣ 测试通知服务...');
  const notificationService = new NotificationService();
  console.log('✅ 通知服务初始化成功');
  console.log('   支持渠道: 邮件, SMS, LINE Notify, Webhook');
  
  // 3. 测试报表
  console.log('\n3️⃣ 测试报表服务...');
  const reportService = new ReportService();
  const testData = {
    startDate: '2025-01-01',
    endDate: '2025-01-31',
    overallRisk: 0.65,
    highRiskItems: 5,
    mediumRiskItems: 12,
    lowRiskItems: 20,
    risks: [
      { title: '供应商延迟风险', level: 'high', type: 'supplier', description: '关键供应商交货延迟', timestamp: new Date() },
      { title: '库存不足风险', level: 'medium', type: 'inventory', description: '部分SKU库存偏低', timestamp: new Date() }
    ],
    metrics: {
      '供应商数量': 150,
      '平均交货时间': '14 天',
      '准时交货率': '85%',
      '质量合格率': '98%'
    }
  };
  
  try {
    const pdfPath = await reportService.generateSupplyChainReport(testData, 'pdf');
    console.log('✅ PDF 报表生成成功:', pdfPath);
    
    const excelPath = await reportService.generateSupplyChainReport(testData, 'excel');
    console.log('✅ Excel 报表生成成功:', excelPath);
    
    const csvPath = await reportService.generateSupplyChainReport(testData, 'csv');
    console.log('✅ CSV 报表生成成功:', csvPath);
  } catch (error) {
    console.log('⚠️  报表生成错误:', error.message);
  }
}

async function testPhase2() {
  console.log('\n=== 🤖 测试 Phase 2: AI 能力提升 ===\n');
  
  // 1. 测试深度学习风险预测
  console.log('1️⃣ 测试深度学习风险预测...');
  const dlService = new DeepLearningRiskService();
  
  const features = {
    supplierReliability: 0.85,
    inventoryLevel: 0.70,
    leadTime: 14,
    demandVolatility: 0.3,
    costIndex: 1.0
  };
  
  const externalFactors = {
    weatherRisk: 0.6,
    economicIndex: 0.5
  };
  
  const prediction = await dlService.predictRisk(features, [], externalFactors);
  console.log('✅ 风险预测完成');
  console.log(`   风险分数: ${prediction.riskScore.toFixed(2)}`);
  console.log(`   风险级别: ${prediction.riskLevel}`);
  console.log(`   信心度: ${(prediction.confidence * 100).toFixed(1)}%`);
  console.log(`   预测天数: ${prediction.forecast.length} 天`);
  console.log(`   建议数量: ${prediction.recommendations.length} 条`);
}

async function testPhase3() {
  console.log('\n=== 🌐 测试 Phase 3: 平台生态建设 ===\n');
  
  // 1. 测试 API 市场
  console.log('1️⃣ 测试 API 市场服务...');
  const marketplace = new APIMarketplaceService();
  
  const modelListing = await marketplace.publishModel({
    name: '供应链风险预测模型 v2.0',
    description: '基于 LSTM 的高精度风险预测模型',
    category: 'risk_prediction',
    version: '2.0.0',
    framework: 'tensorflow',
    price: 500,
    providerId: 'test_provider',
    providerName: '测试供应商'
  });
  console.log('✅ 模型发布成功');
  console.log(`   Listing ID: ${modelListing.listingId}`);
  console.log(`   状态: ${modelListing.status}`);
  
  // 2. 测试 No-Code 服务
  console.log('\n2️⃣ 测试 No-Code 服务...');
  const noCodeService = new SMENoCodeService();
  
  const app = await noCodeService.createAppFromTemplate('supplierManagement', {
    name: '我的供应商管理系统'
  });
  console.log('✅ No-Code 应用创建成功');
  console.log(`   应用 ID: ${app.appId}`);
  console.log(`   组件数量: ${app.app.components.length}`);
  console.log(`   部署 URL: ${app.deploymentUrl}`);
  
  // 测试 AI 助手
  const workflow = await noCodeService.aiAssistant(
    '我想创建一个监控库存的工作流'
  );
  console.log('\n✅ AI 助手生成工作流建议');
  console.log(`   意图类型: ${workflow.intent.type}`);
  console.log(`   信心度: ${(workflow.confidence * 100).toFixed(1)}%`);
  console.log(`   建议步骤数: ${workflow.suggestedWorkflow.steps?.length || 0}`);
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   TaiResilient AI - Phase 1-3 服务测试              ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  
  try {
    await testPhase1();
    await testPhase2();
    await testPhase3();
    
    console.log('\n╔════════════════════════════════════════════════════════╗');
    console.log('║   ✅ 所有测试完成！                                  ║');
    console.log('╚════════════════════════════════════════════════════════╝\n');
    
    console.log('📝 下一步:');
    console.log('   1. 查看生成的报表: backend/reports/');
    console.log('   2. 启动后端: cd backend && npm run dev');
    console.log('   3. 测试 API: curl http://localhost:8000/health');
    console.log('   4. 查看文档: PHASE1-3_IMPLEMENTATION_GUIDE.md\n');
    
  } catch (error) {
    console.error('\n❌ 测试过程中出错:', error.message);
    console.error(error.stack);
  }
}

main();

