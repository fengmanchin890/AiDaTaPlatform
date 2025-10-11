const express = require('express');
const router = express.Router();
const SatelliteService = require('../services/satelliteService');
const logger = require('../services/logger');

const satelliteService = new SatelliteService();

// 初始化衛星服務
satelliteService.initialize();

// 獲取台灣地區衛星影像
router.get('/taiwan-image', async (req, res) => {
  try {
    const { bounds, dateRange, imageType } = req.query;
    
    const boundsArray = bounds ? JSON.parse(bounds) : null;
    const dateRangeObj = dateRange ? JSON.parse(dateRange) : null;
    
    const result = await satelliteService.getTaiwanSatelliteImage(
      boundsArray,
      dateRangeObj,
      imageType || 'natural'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Taiwan satellite image retrieval failed:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve satellite image',
      message: '衛星影像獲取失敗'
    });
  }
});

// 農業監控分析
router.post('/agricultural-analysis', async (req, res) => {
  try {
    const { bounds, timeRange } = req.body;
    
    if (!bounds) {
      return res.status(400).json({
        success: false,
        error: 'Bounds required',
        message: '需要提供分析區域邊界'
      });
    }
    
    const result = await satelliteService.analyzeAgriculturalArea(bounds, timeRange || '30d');
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Agricultural analysis failed:', error);
    res.status(500).json({
      success: false,
      error: 'Agricultural analysis failed',
      message: '農業分析失敗'
    });
  }
});

// 災害影響評估
router.post('/disaster-assessment', async (req, res) => {
  try {
    const { affectedArea, disasterType } = req.body;
    
    if (!affectedArea) {
      return res.status(400).json({
        success: false,
        error: 'Affected area required',
        message: '需要提供受影響區域'
      });
    }
    
    const result = await satelliteService.assessDisasterImpact(
      affectedArea,
      disasterType || 'typhoon'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Disaster assessment failed:', error);
    res.status(500).json({
      success: false,
      error: 'Disaster assessment failed',
      message: '災害評估失敗'
    });
  }
});

// IoT 感測器數據
router.get('/iot-data', async (req, res) => {
  try {
    const { deviceIds, timeRange } = req.query;
    
    const deviceIdsArray = deviceIds ? JSON.parse(deviceIds) : ['default-device'];
    
    const result = await satelliteService.getIoTData(deviceIdsArray, timeRange || '24h');
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('IoT data retrieval failed:', error);
    res.status(500).json({
      success: false,
      error: 'IoT data retrieval failed',
      message: 'IoT 數據獲取失敗'
    });
  }
});

// 環境監控
router.get('/environmental-monitoring', async (req, res) => {
  try {
    const { region } = req.query;
    
    const result = await satelliteService.getEnvironmentalMonitoring(region || 'northern');
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Environmental monitoring failed:', error);
    res.status(500).json({
      success: false,
      error: 'Environmental monitoring failed',
      message: '環境監控失敗'
    });
  }
});

module.exports = router;
