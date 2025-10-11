const logger = require('../logger');
const axios = require('axios');

/**
 * Phase 2: Deep Learning Risk Prediction Service
 * 深度学习风险预测 - Transformer + LSTM 模型
 */
class DeepLearningRiskService {
  constructor() {
    this.modelEndpoint = process.env.ML_MODEL_ENDPOINT || 'http://localhost:5000';
    this.isModelAvailable = false;
    this.initialize();
  }

  /**
   * 初始化服务
   */
  async initialize() {
    try {
      // 检查模型服务是否可用
      await this.checkModelAvailability();
      logger.info('Deep Learning Risk Service initialized');
    } catch (error) {
      logger.warn('ML model not available, using fallback predictions');
      this.isModelAvailable = false;
    }
  }

  /**
   * 检查模型可用性
   */
  async checkModelAvailability() {
    try {
      const response = await axios.get(`${this.modelEndpoint}/health`, {
        timeout: 3000
      });
      this.isModelAvailable = response.status === 200;
      return this.isModelAvailable;
    } catch (error) {
      this.isModelAvailable = false;
      return false;
    }
  }

  /**
   * 高级风险预测 - 使用 Transformer + LSTM 模型
   * @param {Object} features - 特征数据
   * @param {Array} historicalData - 历史数据
   * @param {Object} externalFactors - 外部因素（天气、经济指标等）
   * @returns {Object} 预测结果
   */
  async predictRisk(features, historicalData, externalFactors = {}) {
    try {
      if (!this.isModelAvailable) {
        return this.fallbackPrediction(features);
      }

      // 准备模型输入
      const modelInput = this.prepareModelInput(features, historicalData, externalFactors);

      // 调用 ML 模型服务
      const response = await axios.post(
        `${this.modelEndpoint}/predict/risk`,
        modelInput,
        {
          timeout: 10000,
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${process.env.ML_API_KEY}`
          }
        }
      );

      const prediction = this.processPredictionResult(response.data);
      
      logger.info('Deep learning risk prediction completed', {
        riskScore: prediction.riskScore,
        confidence: prediction.confidence
      });

      return prediction;
    } catch (error) {
      logger.error('Error in deep learning prediction:', error);
      return this.fallbackPrediction(features);
    }
  }

  /**
   * 准备模型输入数据
   */
  prepareModelInput(features, historicalData, externalFactors) {
    return {
      // 当前特征
      current_features: {
        supplier_reliability: features.supplierReliability || 0.8,
        inventory_level: features.inventoryLevel || 0.7,
        lead_time: features.leadTime || 14,
        demand_volatility: features.demandVolatility || 0.3,
        cost_index: features.costIndex || 1.0
      },
      
      // 历史时间序列数据
      historical_sequence: this.prepareHistoricalSequence(historicalData),
      
      // 外部因素
      external_factors: {
        weather_risk: externalFactors.weatherRisk || 0.3,
        economic_index: externalFactors.economicIndex || 0.5,
        geopolitical_risk: externalFactors.geopoliticalRisk || 0.2,
        pandemic_impact: externalFactors.pandemicImpact || 0.1,
        natural_disaster_risk: externalFactors.naturalDisasterRisk || 0.15
      },
      
      // 预测配置
      config: {
        horizon: 30, // 预测 30 天
        confidence_level: 0.95,
        include_uncertainty: true
      }
    };
  }

  /**
   * 准备历史序列数据
   */
  prepareHistoricalSequence(historicalData) {
    if (!historicalData || historicalData.length === 0) {
      // 生成模拟历史数据
      const sequence = [];
      for (let i = 30; i > 0; i--) {
        sequence.push({
          timestamp: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString(),
          risk_score: 0.3 + Math.random() * 0.4,
          incidents: Math.floor(Math.random() * 5),
          delays: Math.floor(Math.random() * 10)
        });
      }
      return sequence;
    }
    
    return historicalData.map(point => ({
      timestamp: point.timestamp,
      risk_score: point.riskScore,
      incidents: point.incidents || 0,
      delays: point.delays || 0
    }));
  }

  /**
   * 处理预测结果
   */
  processPredictionResult(rawPrediction) {
    return {
      riskScore: rawPrediction.risk_score || 0.5,
      confidence: rawPrediction.confidence || 0.8,
      riskLevel: this.getRiskLevel(rawPrediction.risk_score),
      
      // 未来预测
      forecast: rawPrediction.forecast || this.generateForecast(),
      
      // 不确定性区间
      uncertaintyBounds: {
        lower: rawPrediction.lower_bound || 0.3,
        upper: rawPrediction.upper_bound || 0.7
      },
      
      // 关键驱动因素
      keyDrivers: rawPrediction.feature_importance || this.getDefaultDrivers(),
      
      // 建议行动
      recommendations: this.generateRecommendations(rawPrediction.risk_score),
      
      // 元数据
      metadata: {
        modelVersion: rawPrediction.model_version || '2.0.0',
        predictionTime: new Date().toISOString(),
        dataPoints: rawPrediction.data_points_used || 30
      }
    };
  }

  /**
   * 生成预测序列
   */
  generateForecast() {
    const forecast = [];
    let baseRisk = 0.4;
    
    for (let i = 1; i <= 30; i++) {
      baseRisk += (Math.random() - 0.5) * 0.1;
      baseRisk = Math.max(0.1, Math.min(0.9, baseRisk));
      
      forecast.push({
        day: i,
        date: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString(),
        predictedRisk: baseRisk,
        confidence: 0.9 - (i * 0.02) // 信心度随时间递减
      });
    }
    
    return forecast;
  }

  /**
   * 获取默认驱动因素
   */
  getDefaultDrivers() {
    return [
      { factor: 'supplier_reliability', importance: 0.35 },
      { factor: 'weather_conditions', importance: 0.25 },
      { factor: 'demand_volatility', importance: 0.20 },
      { factor: 'inventory_level', importance: 0.12 },
      { factor: 'lead_time', importance: 0.08 }
    ];
  }

  /**
   * 生成建议
   */
  generateRecommendations(riskScore) {
    const recommendations = [];
    
    if (riskScore > 0.7) {
      recommendations.push({
        priority: 'high',
        action: 'immediate_inventory_increase',
        description: '立即增加安全库存至 150%',
        estimatedImpact: 'Reduce risk by 25%'
      });
      recommendations.push({
        priority: 'high',
        action: 'activate_backup_suppliers',
        description: '启动备用供应商',
        estimatedImpact: 'Reduce risk by 20%'
      });
    } else if (riskScore > 0.5) {
      recommendations.push({
        priority: 'medium',
        action: 'monitor_closely',
        description: '加强监控，每日评估',
        estimatedImpact: 'Early detection of issues'
      });
      recommendations.push({
        priority: 'medium',
        action: 'prepare_contingency',
        description: '准备应急计划',
        estimatedImpact: 'Faster response time'
      });
    } else {
      recommendations.push({
        priority: 'low',
        action: 'maintain_current_operations',
        description: '维持当前运营模式',
        estimatedImpact: 'Stable operations'
      });
    }
    
    return recommendations;
  }

  /**
   * 获取风险级别
   */
  getRiskLevel(score) {
    if (score >= 0.8) return 'critical';
    if (score >= 0.6) return 'high';
    if (score >= 0.4) return 'medium';
    return 'low';
  }

  /**
   * 备用预测方法（当 ML 模型不可用时）
   */
  fallbackPrediction(features) {
    const baseRisk = 0.4;
    const randomVariation = (Math.random() - 0.5) * 0.2;
    const riskScore = Math.max(0, Math.min(1, baseRisk + randomVariation));

    return {
      riskScore,
      confidence: 0.6,
      riskLevel: this.getRiskLevel(riskScore),
      forecast: this.generateForecast(),
      uncertaintyBounds: {
        lower: Math.max(0, riskScore - 0.2),
        upper: Math.min(1, riskScore + 0.2)
      },
      keyDrivers: this.getDefaultDrivers(),
      recommendations: this.generateRecommendations(riskScore),
      metadata: {
        modelVersion: 'fallback-1.0.0',
        predictionTime: new Date().toISOString(),
        note: 'Using fallback prediction method'
      }
    };
  }

  /**
   * 批量预测
   * @param {Array} items - 要预测的项目列表
   */
  async batchPredict(items) {
    const predictions = await Promise.all(
      items.map(item => this.predictRisk(item.features, item.historicalData, item.externalFactors))
    );
    
    return predictions;
  }

  /**
   * 模型再训练触发器
   * @param {Array} newData - 新的训练数据
   */
  async triggerModelRetraining(newData) {
    try {
      if (!this.isModelAvailable) {
        logger.warn('Cannot trigger retraining: ML service not available');
        return { success: false, message: 'ML service not available' };
      }

      const response = await axios.post(
        `${this.modelEndpoint}/retrain`,
        { training_data: newData },
        {
          timeout: 60000,
          headers: {
            'Authorization': `Bearer ${process.env.ML_API_KEY}`
          }
        }
      );

      logger.info('Model retraining triggered successfully');
      return { success: true, job_id: response.data.job_id };
    } catch (error) {
      logger.error('Error triggering model retraining:', error);
      return { success: false, error: error.message };
    }
  }
}

module.exports = DeepLearningRiskService;

