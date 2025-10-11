const express = require('express');
const router = express.Router();
const logger = require('../services/logger');

// 模拟数据库 - 实际应该使用 MongoDB
let datasets = [
  {
    id: '1',
    name: '台湾供应链风险数据集 2024',
    description: '包含台湾地区主要供应商的风险评估数据',
    category: '供应链管理',
    privacy: 'internal',
    sensitivity_level: 'internal',
    size: '2.5GB',
    size_bytes: 2684354560,
    format: 'CSV, JSON',
    records: 150000,
    lastUpdated: '2024-03-15',
    created_at: '2024-03-15T10:00:00Z',
    created_by_name: '中央研究院',
    provider: '中央研究院',
    tags: ['供应链', '风险评估', '台湾'],
    downloadCount: 245,
    download_count: 245,
    accessRequests: 12,
    status: 'active',
    access_control: {
      public: false,
      requires_approval: true
    }
  },
  {
    id: '2',
    name: '气象灾害预警数据',
    description: '台湾中央气象署历史灾害预警数据',
    category: '气象数据',
    privacy: 'public',
    sensitivity_level: 'public',
    size: '1.8GB',
    size_bytes: 1932735283,
    format: 'JSON, XML',
    records: 85000,
    lastUpdated: '2024-03-10',
    created_at: '2024-03-10T08:00:00Z',
    created_by_name: '中央气象署',
    provider: '中央气象署',
    tags: ['气象', '灾害', '预警'],
    downloadCount: 532,
    download_count: 532,
    accessRequests: 5,
    status: 'active',
    access_control: {
      public: true,
      requires_approval: false
    }
  },
  {
    id: '3',
    name: '物流运输时效数据',
    description: '黑猫宅急便、7-11 等物流商运输时效统计',
    category: '物流数据',
    privacy: 'confidential',
    sensitivity_level: 'confidential',
    size: '3.2GB',
    size_bytes: 3435973836,
    format: 'CSV',
    records: 220000,
    lastUpdated: '2024-03-20',
    created_at: '2024-03-20T14:00:00Z',
    created_by_name: '物流协会',
    provider: '物流协会',
    tags: ['物流', '运输', '时效'],
    downloadCount: 128,
    download_count: 128,
    accessRequests: 28,
    status: 'active',
    access_control: {
      public: false,
      requires_approval: true
    }
  }
];

/**
 * @route   GET /api/v1/datasets
 * @desc    获取所有数据集
 * @access  Private
 */
router.get('/', async (req, res) => {
  try {
    const { category, privacy, search } = req.query;
    
    let filteredDatasets = [...datasets];
    
    // 按类别筛选
    if (category) {
      filteredDatasets = filteredDatasets.filter(d => d.category === category);
    }
    
    // 按隐私级别筛选
    if (privacy) {
      filteredDatasets = filteredDatasets.filter(d => d.privacy === privacy);
    }
    
    // 搜索
    if (search) {
      const searchLower = search.toLowerCase();
      filteredDatasets = filteredDatasets.filter(d => 
        d.name.toLowerCase().includes(searchLower) ||
        d.description.toLowerCase().includes(searchLower) ||
        d.tags.some(tag => tag.toLowerCase().includes(searchLower))
      );
    }
    
    logger.info(`Fetched ${filteredDatasets.length} datasets`);
    
    res.json({
      success: true,
      count: filteredDatasets.length,
      datasets: filteredDatasets
    });
  } catch (error) {
    logger.error('Error fetching datasets:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/datasets/:id
 * @desc    获取单个数据集详情
 * @access  Private
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }
    
    logger.info(`Fetched dataset: ${id}`);
    
    res.json({
      success: true,
      dataset
    });
  } catch (error) {
    logger.error('Error fetching dataset:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/v1/datasets
 * @desc    创建新数据集
 * @access  Private
 */
router.post('/', async (req, res) => {
  try {
    const newDataset = {
      id: String(datasets.length + 1),
      ...req.body,
      lastUpdated: new Date().toISOString().split('T')[0],
      downloadCount: 0,
      accessRequests: 0,
      status: 'active'
    };
    
    datasets.push(newDataset);
    
    logger.info(`Created new dataset: ${newDataset.name}`);
    
    res.status(201).json({
      success: true,
      dataset: newDataset,
      message: 'Dataset created successfully'
    });
  } catch (error) {
    logger.error('Error creating dataset:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/v1/datasets/:id
 * @desc    更新数据集
 * @access  Private
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const index = datasets.findIndex(d => d.id === id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }
    
    datasets[index] = {
      ...datasets[index],
      ...req.body,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    
    logger.info(`Updated dataset: ${id}`);
    
    res.json({
      success: true,
      dataset: datasets[index],
      message: 'Dataset updated successfully'
    });
  } catch (error) {
    logger.error('Error updating dataset:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/v1/datasets/:id
 * @desc    删除数据集
 * @access  Private
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const index = datasets.findIndex(d => d.id === id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }
    
    const deletedDataset = datasets.splice(index, 1)[0];
    
    logger.info(`Deleted dataset: ${id}`);
    
    res.json({
      success: true,
      message: 'Dataset deleted successfully',
      dataset: deletedDataset
    });
  } catch (error) {
    logger.error('Error deleting dataset:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/datasets/:id/download
 * @desc    下载数据集
 * @access  Private
 */
router.get('/:id/download', async (req, res) => {
  try {
    const { id } = req.params;
    const dataset = datasets.find(d => d.id === id);
    
    if (!dataset) {
      return res.status(404).json({
        success: false,
        error: 'Dataset not found'
      });
    }
    
    // 增加下载计数
    dataset.downloadCount++;
    
    logger.info(`Dataset download initiated: ${id}`);
    
    // 实际应该返回文件，这里返回下载链接
    res.json({
      success: true,
      downloadUrl: `/files/datasets/${id}.zip`,
      dataset: {
        id: dataset.id,
        name: dataset.name,
        size: dataset.size
      }
    });
  } catch (error) {
    logger.error('Error downloading dataset:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/datasets/stats/overview
 * @desc    获取数据集统计概览
 * @access  Private
 */
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = {
      total: datasets.length,
      byCategory: {},
      byPrivacy: {},
      totalDownloads: datasets.reduce((sum, d) => sum + d.downloadCount, 0),
      totalRecords: datasets.reduce((sum, d) => sum + d.records, 0)
    };
    
    datasets.forEach(d => {
      stats.byCategory[d.category] = (stats.byCategory[d.category] || 0) + 1;
      stats.byPrivacy[d.privacy] = (stats.byPrivacy[d.privacy] || 0) + 1;
    });
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    logger.error('Error fetching dataset stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

