const express = require('express');
const router = express.Router();
const RFMAnalysisService = require('../services/rfmAnalysisService');
const logger = require('../services/logger');

const rfmAnalysisService = new RFMAnalysisService();

// RFM 分析
router.post('/analyze', async (req, res) => {
  try {
    const { customerData, analysisDate } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    const analysisDateObj = analysisDate ? new Date(analysisDate) : new Date();
    
    const result = await rfmAnalysisService.performRFMAnalysis(customerData, analysisDateObj);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('RFM analysis failed:', error);
    res.status(500).json({
      success: false,
      error: 'RFM analysis failed',
      message: 'RFM 分析失敗'
    });
  }
});

// 客戶流失預測
router.post('/predict-churn', async (req, res) => {
  try {
    const { customerData } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    const result = await rfmAnalysisService.predictCustomerChurn(customerData);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Customer churn prediction failed:', error);
    res.status(500).json({
      success: false,
      error: 'Customer churn prediction failed',
      message: '客戶流失預測失敗'
    });
  }
});

// 客戶終身價值預測
router.post('/predict-lifetime-value', async (req, res) => {
  try {
    const { customerData } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    const result = await rfmAnalysisService.predictCustomerLifetimeValue(customerData);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Customer lifetime value prediction failed:', error);
    res.status(500).json({
      success: false,
      error: 'Customer lifetime value prediction failed',
      message: '客戶終身價值預測失敗'
    });
  }
});

// 購買行為預測
router.post('/predict-purchase-behavior', async (req, res) => {
  try {
    const { customerData, timeHorizon } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    const result = await rfmAnalysisService.predictPurchaseBehavior(
      customerData,
      timeHorizon || 30
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Purchase behavior prediction failed:', error);
    res.status(500).json({
      success: false,
      error: 'Purchase behavior prediction failed',
      message: '購買行為預測失敗'
    });
  }
});

// 獲取客戶分群建議
router.post('/customer-segments', async (req, res) => {
  try {
    const { customerData } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    const rfmResult = await rfmAnalysisService.performRFMAnalysis(customerData);
    
    // 提取分群資訊
    const segmentInfo = {
      totalCustomers: rfmResult.totalCustomers,
      segmentDistribution: rfmResult.segmentDistribution,
      recommendations: rfmResult.recommendations,
      insights: rfmResult.insights
    };
    
    res.json({
      success: true,
      data: segmentInfo
    });
  } catch (error) {
    logger.error('Customer segments analysis failed:', error);
    res.status(500).json({
      success: false,
      error: 'Customer segments analysis failed',
      message: '客戶分群分析失敗'
    });
  }
});

// 行銷活動效果分析
router.post('/marketing-analysis', async (req, res) => {
  try {
    const { customerData, campaignData } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    // 模擬行銷活動分析
    const marketingAnalysis = {
      campaignEffectiveness: {
        openRate: Math.random() * 20 + 20, // 20-40%
        clickRate: Math.random() * 5 + 5,  // 5-10%
        conversionRate: Math.random() * 3 + 2, // 2-5%
        revenueImpact: Math.random() * 50000 + 10000 // NT$10K-60K
      },
      segmentResponse: {
        'champions': { response: 85, revenue: 25000 },
        'loyal_customers': { response: 72, revenue: 18000 },
        'potential_loyalists': { response: 45, revenue: 8000 },
        'new_customers': { response: 38, revenue: 5000 },
        'at_risk': { response: 28, revenue: 3000 }
      },
      recommendations: [
        '針對高價值客戶提供個性化優惠',
        '加強對潛在忠誠客戶的溝通',
        '為流失風險客戶制定挽留策略'
      ],
      nextSteps: [
        '優化郵件內容和發送時間',
        '增加社交媒體互動',
        '推出分群專屬產品'
      ]
    };
    
    res.json({
      success: true,
      data: marketingAnalysis
    });
  } catch (error) {
    logger.error('Marketing analysis failed:', error);
    res.status(500).json({
      success: false,
      error: 'Marketing analysis failed',
      message: '行銷分析失敗'
    });
  }
});

// 客戶健康度評分
router.post('/customer-health-score', async (req, res) => {
  try {
    const { customerData } = req.body;
    
    if (!customerData || !Array.isArray(customerData)) {
      return res.status(400).json({
        success: false,
        error: 'Customer data required',
        message: '需要提供客戶數據'
      });
    }
    
    // 計算客戶健康度評分
    const healthScores = customerData.map(customer => {
      const recencyScore = Math.max(0, 100 - (customer.recency || 0));
      const frequencyScore = Math.min(100, (customer.frequency || 0) * 10);
      const monetaryScore = Math.min(100, (customer.monetary || 0) / 1000);
      
      const healthScore = (recencyScore * 0.4 + frequencyScore * 0.3 + monetaryScore * 0.3);
      
      return {
        customerId: customer.id,
        customerName: customer.name,
        healthScore: Math.round(healthScore),
        recencyScore: Math.round(recencyScore),
        frequencyScore: Math.round(frequencyScore),
        monetaryScore: Math.round(monetaryScore),
        healthLevel: healthScore > 80 ? 'excellent' : 
                    healthScore > 60 ? 'good' : 
                    healthScore > 40 ? 'fair' : 'poor'
      };
    });
    
    const avgHealthScore = healthScores.reduce((sum, c) => sum + c.healthScore, 0) / healthScores.length;
    
    res.json({
      success: true,
      data: {
        customerHealthScores: healthScores,
        averageHealthScore: Math.round(avgHealthScore),
        distribution: {
          excellent: healthScores.filter(c => c.healthLevel === 'excellent').length,
          good: healthScores.filter(c => c.healthLevel === 'good').length,
          fair: healthScores.filter(c => c.healthLevel === 'fair').length,
          poor: healthScores.filter(c => c.healthLevel === 'poor').length
        }
      }
    });
  } catch (error) {
    logger.error('Customer health score calculation failed:', error);
    res.status(500).json({
      success: false,
      error: 'Customer health score calculation failed',
      message: '客戶健康度評分計算失敗'
    });
  }
});

module.exports = router;
