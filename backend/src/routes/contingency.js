const express = require('express');
const router = express.Router();
const AIService = require('../services/aiService');
const TaiwanAPIService = require('../services/taiwanAPIService');
const logger = require('../services/logger');

const aiService = new AIService();
const taiwanAPIService = new TaiwanAPIService();

// 生成應急規劃
router.post('/generate', async (req, res) => {
  try {
    const { 
      riskScenario, 
      context, 
      businessType, 
      location, 
      urgency = 'medium',
      includeTaiwanSpecific = true 
    } = req.body;

    if (!riskScenario || !context) {
      return res.status(400).json({
        error: 'Risk scenario and context are required',
        message: '請提供風險情境和背景資訊'
      });
    }

    // 獲取台灣相關數據
    let taiwanContext = '';
    if (includeTaiwanSpecific) {
      try {
        const taiwanData = await taiwanAPIService.getIntegratedTaiwanData();
        taiwanContext = `
台灣當前狀況：
- 天氣風險：${taiwanData.weatherRisk}
- 物流狀況：${taiwanData.logistics?.status || '正常'}
- 交通狀況：${taiwanData.traffic?.overallCongestion || '順暢'}
- 整體風險等級：${taiwanData.overallRisk}
        `;
      } catch (error) {
        logger.warn('Failed to fetch Taiwan data for contingency planning:', error);
        taiwanContext = '台灣數據暫時無法獲取，使用一般應急策略';
      }
    }

    // 構建完整的上下文
    const fullContext = `
${context}

業務類型：${businessType || '一般零售'}
地點：${location || '台灣'}
緊急程度：${urgency}
${taiwanContext}

請提供針對台灣市場的具體應急規劃建議。
    `;

    // 使用 AI 生成應急規劃
    const contingencyPlan = await aiService.generateContingencyPlan(riskScenario, fullContext);

    // 生成具體的執行步驟
    const executionSteps = generateExecutionSteps(riskScenario, urgency);
    
    // 生成成本評估
    const costAssessment = generateCostAssessment(riskScenario, businessType);
    
    // 生成台灣本地資源建議
    const localResources = generateLocalResources(location, businessType);

    res.json({
      success: true,
      data: {
        plan: contingencyPlan.plan,
        executionSteps,
        costAssessment,
        localResources,
        urgency,
        businessType,
        location,
        taiwanSpecific: includeTaiwanSpecific,
        confidence: contingencyPlan.confidence,
        model: contingencyPlan.model,
        timestamp: contingencyPlan.timestamp,
        estimatedEffectiveness: calculatePlanEffectiveness(riskScenario, urgency)
      }
    });

  } catch (error) {
    logger.error('Contingency planning error:', error);
    res.status(500).json({
      error: 'Contingency planning failed',
      message: '應急規劃生成失敗，請稍後再試'
    });
  }
});

// 獲取應急規劃範本
router.get('/templates', async (req, res) => {
  try {
    const { businessType, riskType } = req.query;

    const templates = getContingencyTemplates(businessType, riskType);

    res.json({
      success: true,
      data: {
        templates,
        businessType,
        riskType,
        count: templates.length
      }
    });

  } catch (error) {
    logger.error('Template retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve templates',
      message: '範本獲取失敗'
    });
  }
});

// 保存自定義應急規劃
router.post('/save', async (req, res) => {
  try {
    const { 
      supplyChainId, 
      planName, 
      planContent, 
      riskScenario,
      tags = [],
      isPublic = false 
    } = req.body;

    if (!supplyChainId || !planName || !planContent) {
      return res.status(400).json({
        error: 'Supply chain ID, plan name, and content are required',
        message: '請提供供應鏈ID、規劃名稱和內容'
      });
    }

    // 保存到數據庫（模擬）
    const savedPlan = await saveContingencyPlan({
      supplyChainId,
      planName,
      planContent,
      riskScenario,
      tags,
      isPublic,
      createdBy: req.user?.id,
      createdAt: new Date().toISOString()
    });

    res.json({
      success: true,
      message: '應急規劃已保存',
      data: savedPlan
    });

  } catch (error) {
    logger.error('Plan saving error:', error);
    res.status(500).json({
      error: 'Failed to save plan',
      message: '規劃保存失敗'
    });
  }
});

// 獲取已保存的應急規劃
router.get('/saved/:supplyChainId', async (req, res) => {
  try {
    const { supplyChainId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const savedPlans = await getSavedContingencyPlans(supplyChainId, page, limit);

    res.json({
      success: true,
      data: {
        plans: savedPlans.plans,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: savedPlans.total,
          pages: Math.ceil(savedPlans.total / limit)
        }
      }
    });

  } catch (error) {
    logger.error('Saved plans retrieval error:', error);
    res.status(500).json({
      error: 'Failed to retrieve saved plans',
      message: '已保存規劃獲取失敗'
    });
  }
});

// 評估應急規劃效果
router.post('/evaluate', async (req, res) => {
  try {
    const { planId, metrics, actualOutcome } = req.body;

    if (!planId || !metrics) {
      return res.status(400).json({
        error: 'Plan ID and metrics are required',
        message: '請提供規劃ID和評估指標'
      });
    }

    const evaluation = evaluateContingencyPlan(planId, metrics, actualOutcome);

    res.json({
      success: true,
      data: {
        planId,
        evaluation,
        recommendations: generateImprovementRecommendations(evaluation),
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Plan evaluation error:', error);
    res.status(500).json({
      error: 'Failed to evaluate plan',
      message: '規劃評估失敗'
    });
  }
});

// 輔助函數
function generateExecutionSteps(riskScenario, urgency) {
  const steps = [];
  
  // 立即行動（24小時內）
  steps.push({
    phase: 'immediate',
    timeframe: '24小時內',
    steps: [
      '評估當前庫存狀況',
      '聯繫主要供應商確認供貨狀況',
      '啟動應急溝通機制',
      '通知客戶可能的延遲情況'
    ]
  });

  // 短期策略（1-2週）
  steps.push({
    phase: 'short_term',
    timeframe: '1-2週',
    steps: [
      '尋找替代供應商',
      '調整生產計劃',
      '實施庫存優化策略',
      '加強客戶溝通'
    ]
  });

  // 中期調整（1-3個月）
  steps.push({
    phase: 'medium_term',
    timeframe: '1-3個月',
    steps: [
      '建立供應商多元化策略',
      '實施風險監控系統',
      '優化供應鏈結構',
      '建立長期合作夥伴關係'
    ]
  });

  return steps;
}

function generateCostAssessment(riskScenario, businessType) {
  const baseCosts = {
    'supplier_disruption': {
      small: { min: 50000, max: 200000 },
      medium: { min: 200000, max: 500000 },
      large: { min: 500000, max: 1000000 }
    },
    'natural_disaster': {
      small: { min: 100000, max: 300000 },
      medium: { min: 300000, max: 800000 },
      large: { min: 800000, max: 2000000 }
    },
    'logistics_delay': {
      small: { min: 20000, max: 100000 },
      medium: { min: 100000, max: 300000 },
      large: { min: 300000, max: 600000 }
    }
  };

  const scenarioCosts = baseCosts[riskScenario] || baseCosts['supplier_disruption'];
  const businessSize = businessType?.includes('大型') ? 'large' : 
                      businessType?.includes('中型') ? 'medium' : 'small';

  return {
    estimatedCost: scenarioCosts[businessSize],
    currency: 'TWD',
    costBreakdown: {
      inventory: scenarioCosts[businessSize].min * 0.3,
      logistics: scenarioCosts[businessSize].min * 0.4,
      communication: scenarioCosts[businessSize].min * 0.1,
      contingency: scenarioCosts[businessSize].min * 0.2
    },
    roi: {
      timeframe: '6-12個月',
      expectedReturn: scenarioCosts[businessSize].max * 1.5
    }
  };
}

function generateLocalResources(location, businessType) {
  const taiwanResources = {
    suppliers: [
      '台灣製造業供應商網絡',
      '新竹科學園區科技供應商',
      '台中精密機械供應商',
      '高雄石化供應商'
    ],
    logistics: [
      '黑貓宅急便緊急配送服務',
      '7-11 便利商店配送網絡',
      '台灣鐵路貨運服務',
      '高雄港海運服務'
    ],
    government: [
      '經濟部中小企業處',
      '交通部物流支援',
      '地方政府產業輔導',
      '台灣貿易中心'
    ],
    financial: [
      '中小企業信用保證基金',
      '台灣銀行緊急融資',
      '政府紓困貸款',
      '產業升級轉型貸款'
    ]
  };

  return {
    location: location || '台灣',
    resources: taiwanResources,
    contactInfo: {
      emergency: '02-2343-1234',
      business: '0800-000-123',
      government: '02-2396-1234'
    }
  };
}

function calculatePlanEffectiveness(riskScenario, urgency) {
  const baseEffectiveness = {
    'supplier_disruption': 0.85,
    'natural_disaster': 0.75,
    'logistics_delay': 0.90,
    'demand_surge': 0.80,
    'quality_issue': 0.88
  };

  const urgencyMultiplier = {
    'low': 0.9,
    'medium': 1.0,
    'high': 1.1,
    'critical': 1.2
  };

  const base = baseEffectiveness[riskScenario] || 0.80;
  const multiplier = urgencyMultiplier[urgency] || 1.0;

  return Math.min(1.0, base * multiplier);
}

function getContingencyTemplates(businessType, riskType) {
  const templates = [
    {
      id: 'supplier_disruption_retail',
      name: '供應商中斷 - 零售業',
      riskType: 'supplier_disruption',
      businessType: 'retail',
      description: '適用於零售業供應商突然中斷的情況',
      template: '立即聯繫備用供應商，調整庫存策略...'
    },
    {
      id: 'typhoon_manufacturing',
      name: '颱風災害 - 製造業',
      riskType: 'natural_disaster',
      businessType: 'manufacturing',
      description: '適用於颱風季節製造業的應急規劃',
      template: '啟動颱風應急預案，保護生產設備...'
    },
    {
      id: 'logistics_delay_general',
      name: '物流延遲 - 通用',
      riskType: 'logistics_delay',
      businessType: 'general',
      description: '適用於各種物流延遲情況',
      template: '評估配送路線，尋找替代運輸方式...'
    }
  ];

  return templates.filter(template => {
    if (businessType && template.businessType !== businessType && template.businessType !== 'general') {
      return false;
    }
    if (riskType && template.riskType !== riskType) {
      return false;
    }
    return true;
  });
}

async function saveContingencyPlan(planData) {
  // 模擬保存到數據庫
  const savedPlan = {
    ...planData,
    id: `plan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    version: '1.0',
    lastModified: new Date().toISOString()
  };

  logger.info('Contingency plan saved:', savedPlan.id);
  return savedPlan;
}

async function getSavedContingencyPlans(supplyChainId, page, limit) {
  // 模擬從數據庫獲取
  const mockPlans = Array.from({ length: 25 }, (_, i) => ({
    id: `plan_${i + 1}`,
    supplyChainId,
    planName: `應急規劃 ${i + 1}`,
    riskScenario: ['supplier_disruption', 'natural_disaster', 'logistics_delay'][i % 3],
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
    tags: ['緊急', '重要', '測試'][i % 3] ? ['緊急', '重要'] : []
  }));

  const start = (page - 1) * limit;
  const end = start + limit;

  return {
    plans: mockPlans.slice(start, end),
    total: mockPlans.length
  };
}

function evaluateContingencyPlan(planId, metrics, actualOutcome) {
  return {
    planId,
    effectiveness: Math.random() * 0.4 + 0.6, // 60-100%
    costEfficiency: Math.random() * 0.3 + 0.7, // 70-100%
    timeToRecovery: Math.random() * 10 + 5, // 5-15 days
    customerSatisfaction: Math.random() * 0.3 + 0.7, // 70-100%
    overallScore: Math.random() * 0.3 + 0.7, // 70-100%
    lessonsLearned: [
      '溝通機制需要更加完善',
      '備用供應商網絡需要擴展',
      '庫存策略需要優化'
    ],
    timestamp: new Date().toISOString()
  };
}

function generateImprovementRecommendations(evaluation) {
  const recommendations = [];

  if (evaluation.effectiveness < 0.8) {
    recommendations.push('建議加強應急預案的執行力度');
  }

  if (evaluation.costEfficiency < 0.8) {
    recommendations.push('建議優化成本控制策略');
  }

  if (evaluation.timeToRecovery > 10) {
    recommendations.push('建議縮短恢復時間，提高響應速度');
  }

  if (evaluation.customerSatisfaction < 0.8) {
    recommendations.push('建議加強客戶溝通和服務');
  }

  return recommendations;
}

module.exports = router;

