const express = require('express');
const router = express.Router();
const MLPipelineService = require('../services/mlPipelineService');
const logger = require('../services/logger');

const mlPipelineService = new MLPipelineService();

// 初始化 ML Pipeline 服務
mlPipelineService.initialize();

// 開始新實驗
router.post('/experiments/start', async (req, res) => {
  try {
    const { experimentName, description } = req.body;
    
    if (!experimentName) {
      return res.status(400).json({
        success: false,
        error: 'Experiment name required',
        message: '需要提供實驗名稱'
      });
    }
    
    const experimentId = await mlPipelineService.startExperiment(experimentName, description || '');
    
    res.json({
      success: true,
      data: {
        experimentId,
        message: '實驗已開始'
      }
    });
  } catch (error) {
    logger.error('Failed to start experiment:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to start experiment',
      message: '實驗啟動失敗'
    });
  }
});

// 記錄實驗參數
router.post('/experiments/:experimentId/parameters', async (req, res) => {
  try {
    const { experimentId } = req.params;
    const { parameters } = req.body;
    
    if (!parameters || typeof parameters !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Parameters object required',
        message: '需要提供參數物件'
      });
    }
    
    await mlPipelineService.logParameters(experimentId, parameters);
    
    res.json({
      success: true,
      message: '參數已記錄'
    });
  } catch (error) {
    logger.error('Failed to log parameters:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to log parameters',
      message: '參數記錄失敗'
    });
  }
});

// 記錄實驗指標
router.post('/experiments/:experimentId/metrics', async (req, res) => {
  try {
    const { experimentId } = req.params;
    const { metrics } = req.body;
    
    if (!metrics || typeof metrics !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'Metrics object required',
        message: '需要提供指標物件'
      });
    }
    
    await mlPipelineService.logMetrics(experimentId, metrics);
    
    res.json({
      success: true,
      message: '指標已記錄'
    });
  } catch (error) {
    logger.error('Failed to log metrics:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to log metrics',
      message: '指標記錄失敗'
    });
  }
});

// 訓練模型
router.post('/experiments/:experimentId/train', async (req, res) => {
  try {
    const { experimentId } = req.params;
    const { modelType, trainingData, validationData, hyperparameters } = req.body;
    
    if (!modelType || !trainingData || !validationData) {
      return res.status(400).json({
        success: false,
        error: 'Model type, training data, and validation data required',
        message: '需要提供模型類型、訓練數據和驗證數據'
      });
    }
    
    const run = await mlPipelineService.trainModel(
      experimentId,
      modelType,
      trainingData,
      validationData,
      hyperparameters || {}
    );
    
    res.json({
      success: true,
      data: run
    });
  } catch (error) {
    logger.error('Model training failed:', error);
    res.status(500).json({
      success: false,
      error: 'Model training failed',
      message: '模型訓練失敗'
    });
  }
});

// 模型版本管理
router.post('/models/version', async (req, res) => {
  try {
    const { model, version, description } = req.body;
    
    if (!model || !version) {
      return res.status(400).json({
        success: false,
        error: 'Model and version required',
        message: '需要提供模型和版本'
      });
    }
    
    const versionedModel = await mlPipelineService.versionModel(model, version, description || '');
    
    res.json({
      success: true,
      data: versionedModel
    });
  } catch (error) {
    logger.error('Model versioning failed:', error);
    res.status(500).json({
      success: false,
      error: 'Model versioning failed',
      message: '模型版本管理失敗'
    });
  }
});

// 模型部署
router.post('/models/deploy', async (req, res) => {
  try {
    const { modelId, version, deploymentConfig } = req.body;
    
    if (!modelId || !version) {
      return res.status(400).json({
        success: false,
        error: 'Model ID and version required',
        message: '需要提供模型ID和版本'
      });
    }
    
    const deployment = await mlPipelineService.deployModel(modelId, version, deploymentConfig || {});
    
    res.json({
      success: true,
      data: deployment
    });
  } catch (error) {
    logger.error('Model deployment failed:', error);
    res.status(500).json({
      success: false,
      error: 'Model deployment failed',
      message: '模型部署失敗'
    });
  }
});

// 模型監控
router.get('/models/:modelId/:version/monitor', async (req, res) => {
  try {
    const { modelId, version } = req.params;
    const { timeRange } = req.query;
    
    const monitoring = await mlPipelineService.monitorModel(modelId, version, timeRange || '24h');
    
    res.json({
      success: true,
      data: monitoring
    });
  } catch (error) {
    logger.error('Model monitoring failed:', error);
    res.status(500).json({
      success: false,
      error: 'Model monitoring failed',
      message: '模型監控失敗'
    });
  }
});

// 自動化 ML 管道
router.post('/automl', async (req, res) => {
  try {
    const { experimentName, data, targetColumn, taskType } = req.body;
    
    if (!experimentName || !data || !targetColumn) {
      return res.status(400).json({
        success: false,
        error: 'Experiment name, data, and target column required',
        message: '需要提供實驗名稱、數據和目標欄位'
      });
    }
    
    const result = await mlPipelineService.runAutoMLPipeline(
      experimentName,
      data,
      targetColumn,
      taskType || 'classification'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('AutoML pipeline failed:', error);
    res.status(500).json({
      success: false,
      error: 'AutoML pipeline failed',
      message: '自動化ML管道失敗'
    });
  }
});

// 獲取實驗列表
router.get('/experiments', async (req, res) => {
  try {
    const experiments = mlPipelineService.getExperiments();
    
    res.json({
      success: true,
      data: experiments
    });
  } catch (error) {
    logger.error('Failed to get experiments:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get experiments',
      message: '獲取實驗列表失敗'
    });
  }
});

// 獲取模型列表
router.get('/models', async (req, res) => {
  try {
    const models = mlPipelineService.getModels();
    
    res.json({
      success: true,
      data: models
    });
  } catch (error) {
    logger.error('Failed to get models:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get models',
      message: '獲取模型列表失敗'
    });
  }
});

// 獲取實驗詳情
router.get('/experiments/:experimentId', async (req, res) => {
  try {
    const { experimentId } = req.params;
    const experiments = mlPipelineService.getExperiments();
    const experiment = experiments.find(exp => exp.id === experimentId);
    
    if (!experiment) {
      return res.status(404).json({
        success: false,
        error: 'Experiment not found',
        message: '實驗不存在'
      });
    }
    
    res.json({
      success: true,
      data: experiment
    });
  } catch (error) {
    logger.error('Failed to get experiment details:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get experiment details',
      message: '獲取實驗詳情失敗'
    });
  }
});

// 模型比較
router.post('/models/compare', async (req, res) => {
  try {
    const { modelIds } = req.body;
    
    if (!modelIds || !Array.isArray(modelIds) || modelIds.length < 2) {
      return res.status(400).json({
        success: false,
        error: 'At least 2 model IDs required for comparison',
        message: '需要至少2個模型ID進行比較'
      });
    }
    
    const models = mlPipelineService.getModels();
    const comparisonModels = modelIds.map(id => 
      models.find(model => model.id === id)
    ).filter(Boolean);
    
    if (comparisonModels.length !== modelIds.length) {
      return res.status(404).json({
        success: false,
        error: 'Some models not found',
        message: '部分模型不存在'
      });
    }
    
    // 模擬模型比較
    const comparison = {
      models: comparisonModels.map(model => ({
        id: model.id,
        type: model.type,
        version: model.version,
        accuracy: Math.random() * 0.2 + 0.8,
        precision: Math.random() * 0.2 + 0.75,
        recall: Math.random() * 0.2 + 0.78,
        f1_score: Math.random() * 0.2 + 0.76,
        trainingTime: Math.random() * 1000 + 500,
        inferenceTime: Math.random() * 100 + 50
      })),
      bestModel: comparisonModels[0].id,
      recommendation: '建議使用準確率最高的模型進行生產部署'
    };
    
    res.json({
      success: true,
      data: comparison
    });
  } catch (error) {
    logger.error('Model comparison failed:', error);
    res.status(500).json({
      success: false,
      error: 'Model comparison failed',
      message: '模型比較失敗'
    });
  }
});

module.exports = router;
