const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middleware/auth');
const logger = require('../../services/logger');

/**
 * @route   GET /api/v1/dashboard/realtime
 * @desc    获取实时仪表板数据
 * @access  Private
 */
router.get('/realtime', authMiddleware, async (req, res) => {
  try {
    // 从请求获取仪表板服务实例
    const realtimeService = req.app.get('realtimeService');
    
    if (!realtimeService) {
      return res.status(503).json({ 
        success: false, 
        error: 'Real-time service not available' 
      });
    }

    const data = await realtimeService.getDashboardData();
    
    res.json({ 
      success: true,
      data,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    logger.error('Dashboard data error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/dashboard/alert
 * @desc    发送实时警报
 * @access  Private
 */
router.post('/alert', authMiddleware, async (req, res) => {
  try {
    const { alert } = req.body;
    
    if (!alert) {
      return res.status(400).json({ 
        success: false, 
        error: 'Alert data is required' 
      });
    }

    const realtimeService = req.app.get('realtimeService');
    
    if (!realtimeService) {
      return res.status(503).json({ 
        success: false, 
        error: 'Real-time service not available' 
      });
    }

    await realtimeService.sendRealTimeAlert(alert);
    
    res.json({ 
      success: true,
      message: 'Alert sent to all connected clients'
    });
  } catch (error) {
    logger.error('Alert sending error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   GET /api/v1/dashboard/connections
 * @desc    获取活跃连接统计
 * @access  Private (Admin only)
 */
router.get('/connections', authMiddleware, (req, res) => {
  try {
    const realtimeService = req.app.get('realtimeService');
    
    if (!realtimeService) {
      return res.status(503).json({ 
        success: false, 
        error: 'Real-time service not available' 
      });
    }

    const stats = realtimeService.getConnectionStats();
    
    res.json({ 
      success: true,
      stats
    });
  } catch (error) {
    logger.error('Connection stats error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/dashboard/clear-cache
 * @desc    清理仪表板缓存
 * @access  Private (Admin only)
 */
router.post('/clear-cache', authMiddleware, async (req, res) => {
  try {
    const realtimeService = req.app.get('realtimeService');
    
    if (!realtimeService) {
      return res.status(503).json({ 
        success: false, 
        error: 'Real-time service not available' 
      });
    }

    await realtimeService.clearCache();
    
    res.json({ 
      success: true,
      message: 'Dashboard cache cleared'
    });
  } catch (error) {
    logger.error('Cache clearing error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;

