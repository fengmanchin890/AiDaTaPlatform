const express = require('express');
const router = express.Router();
const ReportService = require('../../services/phase1/reportService');
const { authMiddleware } = require('../../middleware/auth');
const logger = require('../../services/logger');
const path = require('path');

const reportService = new ReportService();

/**
 * @route   POST /api/v1/reports/generate
 * @desc    生成供应链报表
 * @access  Private
 */
router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { data, format } = req.body;
    
    if (!data) {
      return res.status(400).json({ 
        success: false, 
        error: 'Report data is required' 
      });
    }

    const filepath = await reportService.generateSupplyChainReport(
      data, 
      format || 'pdf'
    );
    
    res.json({ 
      success: true,
      filepath,
      filename: path.basename(filepath),
      downloadUrl: `/api/v1/reports/download/${path.basename(filepath)}`,
      message: 'Report generated successfully'
    });
  } catch (error) {
    logger.error('Report generation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/reports/custom
 * @desc    生成自定义报表
 * @access  Private
 */
router.post('/custom', authMiddleware, async (req, res) => {
  try {
    const { config, data } = req.body;
    
    if (!config || !data) {
      return res.status(400).json({ 
        success: false, 
        error: 'Config and data are required' 
      });
    }

    const filepath = await reportService.generateCustomReport(config, data);
    
    res.json({ 
      success: true,
      filepath,
      filename: path.basename(filepath),
      downloadUrl: `/api/v1/reports/download/${path.basename(filepath)}`,
      message: 'Custom report generated successfully'
    });
  } catch (error) {
    logger.error('Custom report generation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   GET /api/v1/reports/download/:filename
 * @desc    下载报表文件
 * @access  Private
 */
router.get('/download/:filename', authMiddleware, (req, res) => {
  try {
    const { filename } = req.params;
    const filepath = path.join(reportService.reportsDir, filename);
    
    // 安全检查：确保文件在报表目录内
    if (!filepath.startsWith(reportService.reportsDir)) {
      return res.status(403).json({ 
        success: false, 
        error: 'Access denied' 
      });
    }

    res.download(filepath, (err) => {
      if (err) {
        logger.error('File download error:', err);
        res.status(404).json({ 
          success: false, 
          error: 'File not found' 
        });
      }
    });
  } catch (error) {
    logger.error('Download error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/reports/cleanup
 * @desc    清理旧报表
 * @access  Private (Admin only)
 */
router.post('/cleanup', authMiddleware, async (req, res) => {
  try {
    const daysOld = req.body.daysOld || 7;
    
    const deletedCount = await reportService.cleanupOldReports(daysOld);
    
    res.json({ 
      success: true,
      deletedCount,
      message: `Cleaned up ${deletedCount} old report files`
    });
  } catch (error) {
    logger.error('Cleanup error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   GET /api/v1/reports/formats
 * @desc    获取支持的报表格式
 * @access  Private
 */
router.get('/formats', authMiddleware, (req, res) => {
  res.json({ 
    success: true,
    formats: ['pdf', 'excel', 'xlsx', 'csv'],
    message: 'Supported report formats'
  });
});

module.exports = router;

