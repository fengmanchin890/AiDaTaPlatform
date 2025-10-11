const express = require('express');
const router = express.Router();
const logger = require('../services/logger');

// 模拟数据库 - 实际应该使用 MongoDB
let accessRequests = [
  {
    id: '1',
    datasetId: '3',
    datasetName: '物流运输时效数据',
    requesterId: 'user123',
    requesterName: '张三',
    requesterOrg: '台湾大学',
    requesterEmail: 'zhang@ntu.edu.tw',
    purpose: '研究台湾物流网络优化',
    status: 'pending',
    requestDate: '2024-03-18',
    reviewedBy: null,
    reviewDate: null,
    comments: null
  },
  {
    id: '2',
    datasetId: '1',
    datasetName: '台湾供应链风险数据集 2024',
    requesterId: 'user456',
    requesterName: '李四',
    requesterOrg: '中山大学',
    requesterEmail: 'li@nsysu.edu.tw',
    purpose: '供应链韧性分析研究',
    status: 'approved',
    requestDate: '2024-03-15',
    reviewedBy: 'admin',
    reviewDate: '2024-03-16',
    comments: '研究目的明确，批准访问'
  },
  {
    id: '3',
    datasetId: '3',
    datasetName: '物流运输时效数据',
    requesterId: 'user789',
    requesterName: '王五',
    requesterOrg: '阳明交通大学',
    requesterEmail: 'wang@nycu.edu.tw',
    purpose: 'AI 物流预测模型开发',
    status: 'rejected',
    requestDate: '2024-03-10',
    reviewedBy: 'admin',
    reviewDate: '2024-03-12',
    comments: '需要提供更详细的研究计划'
  }
];

/**
 * @route   GET /api/v1/access-requests
 * @desc    获取所有访问请求
 * @access  Private
 */
router.get('/', async (req, res) => {
  try {
    const { status, datasetId } = req.query;
    
    let filteredRequests = [...accessRequests];
    
    // 按状态筛选
    if (status) {
      filteredRequests = filteredRequests.filter(r => r.status === status);
    }
    
    // 按数据集筛选
    if (datasetId) {
      filteredRequests = filteredRequests.filter(r => r.datasetId === datasetId);
    }
    
    // 按时间倒序排列
    filteredRequests.sort((a, b) => 
      new Date(b.requestDate) - new Date(a.requestDate)
    );
    
    logger.info(`Fetched ${filteredRequests.length} access requests`);
    
    res.json({
      success: true,
      count: filteredRequests.length,
      requests: filteredRequests
    });
  } catch (error) {
    logger.error('Error fetching access requests:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/access-requests/:id
 * @desc    获取单个访问请求详情
 * @access  Private
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const request = accessRequests.find(r => r.id === id);
    
    if (!request) {
      return res.status(404).json({
        success: false,
        error: 'Access request not found'
      });
    }
    
    logger.info(`Fetched access request: ${id}`);
    
    res.json({
      success: true,
      request
    });
  } catch (error) {
    logger.error('Error fetching access request:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   POST /api/v1/access-requests
 * @desc    创建新的访问请求
 * @access  Private
 */
router.post('/', async (req, res) => {
  try {
    const newRequest = {
      id: String(accessRequests.length + 1),
      ...req.body,
      status: 'pending',
      requestDate: new Date().toISOString().split('T')[0],
      reviewedBy: null,
      reviewDate: null,
      comments: null
    };
    
    accessRequests.push(newRequest);
    
    logger.info(`Created new access request for dataset: ${newRequest.datasetId}`);
    
    res.status(201).json({
      success: true,
      request: newRequest,
      message: 'Access request submitted successfully'
    });
  } catch (error) {
    logger.error('Error creating access request:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/v1/access-requests/:id/approve
 * @desc    批准访问请求
 * @access  Private (Admin only)
 */
router.put('/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;
    const index = accessRequests.findIndex(r => r.id === id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Access request not found'
      });
    }
    
    accessRequests[index] = {
      ...accessRequests[index],
      status: 'approved',
      reviewedBy: req.user?.id || 'admin',
      reviewDate: new Date().toISOString().split('T')[0],
      comments: comments || '请求已批准'
    };
    
    logger.info(`Approved access request: ${id}`);
    
    res.json({
      success: true,
      request: accessRequests[index],
      message: 'Access request approved'
    });
  } catch (error) {
    logger.error('Error approving access request:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   PUT /api/v1/access-requests/:id/reject
 * @desc    拒绝访问请求
 * @access  Private (Admin only)
 */
router.put('/:id/reject', async (req, res) => {
  try {
    const { id } = req.params;
    const { comments } = req.body;
    const index = accessRequests.findIndex(r => r.id === id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Access request not found'
      });
    }
    
    if (!comments) {
      return res.status(400).json({
        success: false,
        error: 'Rejection reason is required'
      });
    }
    
    accessRequests[index] = {
      ...accessRequests[index],
      status: 'rejected',
      reviewedBy: req.user?.id || 'admin',
      reviewDate: new Date().toISOString().split('T')[0],
      comments
    };
    
    logger.info(`Rejected access request: ${id}`);
    
    res.json({
      success: true,
      request: accessRequests[index],
      message: 'Access request rejected'
    });
  } catch (error) {
    logger.error('Error rejecting access request:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   DELETE /api/v1/access-requests/:id
 * @desc    删除访问请求
 * @access  Private
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const index = accessRequests.findIndex(r => r.id === id);
    
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: 'Access request not found'
      });
    }
    
    const deletedRequest = accessRequests.splice(index, 1)[0];
    
    logger.info(`Deleted access request: ${id}`);
    
    res.json({
      success: true,
      message: 'Access request deleted successfully',
      request: deletedRequest
    });
  } catch (error) {
    logger.error('Error deleting access request:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/access-requests/stats/overview
 * @desc    获取访问请求统计
 * @access  Private
 */
router.get('/stats/overview', async (req, res) => {
  try {
    const stats = {
      total: accessRequests.length,
      pending: accessRequests.filter(r => r.status === 'pending').length,
      approved: accessRequests.filter(r => r.status === 'approved').length,
      rejected: accessRequests.filter(r => r.status === 'rejected').length
    };
    
    res.json({
      success: true,
      stats
    });
  } catch (error) {
    logger.error('Error fetching access request stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * @route   GET /api/v1/access-requests/my-requests
 * @desc    获取当前用户的访问请求
 * @access  Private
 */
router.get('/my-requests', async (req, res) => {
  try {
    const userId = req.user?.id || 'user123';
    const userRequests = accessRequests.filter(r => r.requesterId === userId);
    
    res.json({
      success: true,
      count: userRequests.length,
      requests: userRequests
    });
  } catch (error) {
    logger.error('Error fetching user requests:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;

