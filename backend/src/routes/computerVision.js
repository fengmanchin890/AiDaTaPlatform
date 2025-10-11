const express = require('express');
const multer = require('multer');
const router = express.Router();
const ComputerVisionService = require('../services/computerVisionService');
const logger = require('../services/logger');

const computerVisionService = new ComputerVisionService();

// 初始化電腦視覺服務
computerVisionService.initialize();

// 配置 multer 用於檔案上傳
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('只支援圖片檔案'), false);
    }
  }
});

// 產品品質檢測
router.post('/quality-inspection', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Image file required',
        message: '需要提供圖片檔案'
      });
    }

    const { productType } = req.body;
    
    const result = await computerVisionService.detectProductDefects(
      req.file.buffer,
      productType || 'electronics'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Quality inspection failed:', error);
    res.status(500).json({
      success: false,
      error: 'Quality inspection failed',
      message: '品質檢測失敗'
    });
  }
});

// 製造業品質控制
router.post('/manufacturing-inspection', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Image file required',
        message: '需要提供圖片檔案'
      });
    }

    const { inspectionType } = req.body;
    
    const result = await computerVisionService.qualityControlInspection(
      req.file.buffer,
      inspectionType || 'surface'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Manufacturing inspection failed:', error);
    res.status(500).json({
      success: false,
      error: 'Manufacturing inspection failed',
      message: '製造業檢測失敗'
    });
  }
});

// 農業病蟲害檢測
router.post('/agricultural-pest-detection', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Image file required',
        message: '需要提供圖片檔案'
      });
    }

    const { cropType } = req.body;
    
    const result = await computerVisionService.detectAgriculturalPests(
      req.file.buffer,
      cropType || 'rice'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Agricultural pest detection failed:', error);
    res.status(500).json({
      success: false,
      error: 'Agricultural pest detection failed',
      message: '農業病蟲害檢測失敗'
    });
  }
});

// 物流包裝檢測
router.post('/logistics-packaging', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Image file required',
        message: '需要提供圖片檔案'
      });
    }

    const { packageType } = req.body;
    
    const result = await computerVisionService.inspectLogisticsPackaging(
      req.file.buffer,
      packageType || 'general'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Logistics packaging inspection failed:', error);
    res.status(500).json({
      success: false,
      error: 'Logistics packaging inspection failed',
      message: '物流包裝檢測失敗'
    });
  }
});

// 食品品質檢測
router.post('/food-quality', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Image file required',
        message: '需要提供圖片檔案'
      });
    }

    const { foodType } = req.body;
    
    const result = await computerVisionService.inspectFoodQuality(
      req.file.buffer,
      foodType || 'fruits'
    );
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    logger.error('Food quality inspection failed:', error);
    res.status(500).json({
      success: false,
      error: 'Food quality inspection failed',
      message: '食品品質檢測失敗'
    });
  }
});

// 批次影像處理
router.post('/batch-processing', upload.array('images', 10), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Image files required',
        message: '需要提供圖片檔案'
      });
    }

    const { processingType, productType } = req.body;
    
    const results = await Promise.all(
      req.files.map(async (file, index) => {
        try {
          let result;
          switch (processingType) {
            case 'quality':
              result = await computerVisionService.detectProductDefects(file.buffer, productType);
              break;
            case 'agricultural':
              result = await computerVisionService.detectAgriculturalPests(file.buffer, productType);
              break;
            case 'logistics':
              result = await computerVisionService.inspectLogisticsPackaging(file.buffer, productType);
              break;
            default:
              throw new Error('Unsupported processing type');
          }
          
          return {
            fileIndex: index,
            fileName: file.originalname,
            success: true,
            result
          };
        } catch (error) {
          return {
            fileIndex: index,
            fileName: file.originalname,
            success: false,
            error: error.message
          };
        }
      })
    );
    
    const successCount = results.filter(r => r.success).length;
    
    res.json({
      success: true,
      data: {
        totalFiles: req.files.length,
        successCount,
        failureCount: req.files.length - successCount,
        results
      }
    });
  } catch (error) {
    logger.error('Batch processing failed:', error);
    res.status(500).json({
      success: false,
      error: 'Batch processing failed',
      message: '批次處理失敗'
    });
  }
});

// 模型狀態檢查
router.get('/model-status', async (req, res) => {
  try {
    const status = await computerVisionService.getModelStatus();
    
    res.json({
      success: true,
      data: {
        isReady: computerVisionService.isReady(),
        models: status,
        capabilities: [
          'product_quality_inspection',
          'manufacturing_inspection',
          'agricultural_pest_detection',
          'logistics_packaging_inspection',
          'food_quality_inspection'
        ]
      }
    });
  } catch (error) {
    logger.error('Model status check failed:', error);
    res.status(500).json({
      success: false,
      error: 'Model status check failed',
      message: '模型狀態檢查失敗'
    });
  }
});

module.exports = router;
