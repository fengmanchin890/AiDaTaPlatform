const express = require('express');
const router = express.Router();
const AIService = require('../services/aiService');
const TaiwanAPIService = require('../services/taiwanAPIService');
const logger = require('../services/logger');

const aiService = new AIService();
const taiwanAPIService = new TaiwanAPIService();

// 供應鏈風險預測
router.post('/predict', async (req, res) => {
  try {
    const { supplyChainId, features, includeTaiwanData } = req.body;

    if (!features || !Array.isArray(features)) {
      return res.status(400).json({
        error: 'Features array is required',
        message: '請提供有效的風險特徵數據'
      });
    }

    // 如果需要台灣數據，先獲取實時數據
    let taiwanData = {};
    if (includeTaiwanData) {
      try {
        taiwanData = await taiwanAPIService.getIntegratedTaiwanData();
        // 將台灣數據整合到特徵中
        const enhancedFeatures = [...features, taiwanData.weatherRisk, taiwanData.logisticsRisk];
        
        const prediction = await aiService.predictSupplyChainRisk(enhancedFeatures);
        
        res.json({
          success: true,
          data: {
            ...prediction,
            taiwanData,
            supplyChainId,
            model: 'XGBoost + Taiwan Data Integration'
          }
        });
      } catch (taiwanError) {
        logger.warn('Failed to fetch Taiwan data, using base features:', taiwanError);
        const prediction = await aiService.predictSupplyChainRisk(features);
        res.json({
          success: true,
          data: {
            ...prediction,
            supplyChainId,
            model: 'XGBoost (Base)',
            warning: '台灣數據暫時無法獲取'
          }
        });
      }
    } else {
      const prediction = await aiService.predictSupplyChainRisk(features);
      res.json({
        success: true,
        data: {
          ...prediction,
          supplyChainId,
          model: 'XGBoost'
        }
      });
    }

  } catch (error) {
    logger.error('Risk prediction error:', error);
    res.status(500).json({
      error: 'Risk prediction failed',
      message: '風險預測失敗，請稍後再試'
    });
  }
});

// 需求預測（LSTM 時間序列）
router.post('/forecast-demand', async (req, res) => {
  try {
    const { timeSeriesData, forecastPeriod } = req.body;

    if (!timeSeriesData || !Array.isArray(timeSeriesData)) {
      return res.status(400).json({
        error: 'Time series data is required',
        message: '請提供有效的時間序列數據'
      });
    }

    const forecast = await aiService.forecastDemand(timeSeriesData);
    
    res.json({
      success: true,
      data: {
        ...forecast,
        forecastPeriod: forecastPeriod || '30 days',
        model: 'LSTM',
        recommendations: generateDemandRecommendations(forecast.forecast)
      }
    });

  } catch (error) {
    logger.error('Demand forecasting error:', error);
    res.status(500).json({
      error: 'Demand forecasting failed',
      message: '需求預測失敗，請稍後再試'
    });
  }
});

// 供應鏈優化分析
router.post('/optimize', async (req, res) => {
  try {
    const { supplyChainData, optimizationGoals } = req.body;

    if (!supplyChainData) {
      return res.status(400).json({
        error: 'Supply chain data is required',
        message: '請提供供應鏈數據'
      });
    }

    const optimization = await aiService.analyzeSupplyChainOptimization(supplyChainData);
    
    res.json({
      success: true,
      data: {
        ...optimization,
        optimizationGoals: optimizationGoals || ['cost_reduction', 'risk_mitigation', 'efficiency'],
        taiwanSpecific: generateTaiwanSpecificRecommendations(supplyChainData)
      }
    });

  } catch (error) {
    logger.error('Supply chain optimization error:', error);
    res.status(500).json({
      error: 'Optimization analysis failed',
      message: '優化分析失敗，請稍後再試'
    });
  }
});

// 風險監控儀表板數據
router.get('/dashboard/:supplyChainId', async (req, res) => {
  try {
    const { supplyChainId } = req.params;
    const { timeframe = '7d' } = req.query;

    // 獲取歷史風險數據
    const historicalRisks = await getHistoricalRiskData(supplyChainId, timeframe);
    
    // 獲取台灣實時數據
    const taiwanData = await taiwanAPIService.getIntegratedTaiwanData();
    
    // 生成風險趨勢
    const riskTrend = generateRiskTrend(historicalRisks);
    
    res.json({
      success: true,
      data: {
        supplyChainId,
        timeframe,
        currentRisk: {
          overall: taiwanData.overallRisk || 'medium',
          weather: taiwanData.weatherRisk || 0.3,
          logistics: taiwanData.logisticsRisk || 0.4,
          supplier: taiwanData.supplierRisk || 0.2
        },
        riskTrend,
        taiwanData,
        alerts: generateRiskAlerts(taiwanData),
        lastUpdated: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Dashboard data error:', error);
    res.status(500).json({
      error: 'Failed to fetch dashboard data',
      message: '儀表板數據獲取失敗'
    });
  }
});

// 風險預警設定
router.post('/alerts/configure', async (req, res) => {
  try {
    const { supplyChainId, alertRules } = req.body;

    // 儲存預警設定
    await saveAlertConfiguration(supplyChainId, alertRules);
    
    res.json({
      success: true,
      message: '風險預警設定已更新',
      data: {
        supplyChainId,
        alertRules,
        configuredAt: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Alert configuration error:', error);
    res.status(500).json({
      error: 'Failed to configure alerts',
      message: '預警設定失敗'
    });
  }
});

// 輔助函數
function generateDemandRecommendations(forecast) {
  const avgForecast = forecast.reduce((a, b) => a + b, 0) / forecast.length;
  
  if (avgForecast > 1.2) {
    return [
      '需求預測上升，建議增加庫存準備',
      '考慮與供應商提前協商增加產能',
      '評估擴展生產線的可能性'
    ];
  } else if (avgForecast < 0.8) {
    return [
      '需求預測下降，建議減少庫存',
      '考慮促銷活動刺激需求',
      '評估是否需要調整生產計劃'
    ];
  } else {
    return [
      '需求預測穩定，維持現有策略',
      '持續監控市場變化',
      '定期檢討供應鏈效率'
    ];
  }
}

function generateTaiwanSpecificRecommendations(data) {
  return [
    {
      category: '台灣本地化',
      recommendation: '利用台灣密集的物流網路，建立區域配送中心',
      benefit: '減少配送時間 30-40%',
      effort: 'medium'
    },
    {
      category: '氣候適應',
      recommendation: '建立颱風季節的應急庫存策略',
      benefit: '降低氣候風險影響 50%',
      effort: 'low'
    },
    {
      category: '法規合規',
      recommendation: '確保符合台灣個資法和食品安全法規',
      benefit: '避免合規風險',
      effort: 'high'
    }
  ];
}

async function getHistoricalRiskData(supplyChainId, timeframe) {
  // Mock historical data - in production, fetch from database
  const days = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : 90;
  const data = [];
  
  for (let i = days; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    
    data.push({
      date: date.toISOString().split('T')[0],
      riskScore: Math.random() * 0.8 + 0.1,
      weatherRisk: Math.random() * 0.6 + 0.2,
      logisticsRisk: Math.random() * 0.5 + 0.3,
      supplierRisk: Math.random() * 0.4 + 0.1
    });
  }
  
  return data;
}

function generateRiskTrend(historicalData) {
  if (historicalData.length < 2) return 'stable';
  
  const recent = historicalData.slice(-3);
  const older = historicalData.slice(-6, -3);
  
  const recentAvg = recent.reduce((sum, d) => sum + d.riskScore, 0) / recent.length;
  const olderAvg = older.reduce((sum, d) => sum + d.riskScore, 0) / older.length;
  
  const change = (recentAvg - olderAvg) / olderAvg;
  
  if (change > 0.1) return 'increasing';
  if (change < -0.1) return 'decreasing';
  return 'stable';
}

function generateRiskAlerts(taiwanData) {
  const alerts = [];
  
  if (taiwanData.weatherRisk > 0.7) {
    alerts.push({
      type: 'weather',
      level: 'high',
      message: '氣象風險較高，建議準備應急方案',
      timestamp: new Date().toISOString()
    });
  }
  
  if (taiwanData.logisticsRisk > 0.6) {
    alerts.push({
      type: 'logistics',
      level: 'medium',
      message: '物流風險上升，建議檢查配送路線',
      timestamp: new Date().toISOString()
    });
  }
  
  return alerts;
}

async function saveAlertConfiguration(supplyChainId, alertRules) {
  // In production, save to database
  logger.info(`Alert configuration saved for supply chain ${supplyChainId}:`, alertRules);
  return true;
}

module.exports = router;

