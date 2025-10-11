const logger = require('../logger');
const RedisService = require('../redis');

/**
 * Phase 1: Real-Time Dashboard Service
 * 实时仪表板服务 - WebSocket 数据推送和缓存优化
 */
class RealTimeDashboardService {
  constructor(io) {
    this.io = io; // Socket.IO instance
    this.redis = new RedisService();
    this.updateInterval = 5000; // 5秒更新一次
    this.activeConnections = new Map();
  }

  /**
   * 初始化实时数据推送
   */
  async initialize() {
    try {
      await this.redis.connect();
      this.startRealTimeUpdates();
      logger.info('Real-time dashboard service initialized');
    } catch (error) {
      logger.error('Error initializing real-time dashboard service:', error);
    }
  }

  /**
   * 开始实时更新循环
   */
  startRealTimeUpdates() {
    setInterval(async () => {
      try {
        await this.broadcastDashboardUpdates();
      } catch (error) {
        logger.error('Error in real-time update cycle:', error);
      }
    }, this.updateInterval);
  }

  /**
   * 广播仪表板更新到所有连接的客户端
   */
  async broadcastDashboardUpdates() {
    try {
      // 从缓存获取或计算最新数据
      const dashboardData = await this.getDashboardData();
      
      // 广播到所有订阅的客户端
      this.io.emit('dashboard:update', dashboardData);
      
      logger.debug('Dashboard updates broadcasted');
    } catch (error) {
      logger.error('Error broadcasting dashboard updates:', error);
    }
  }

  /**
   * 获取仪表板数据（带缓存）
   */
  async getDashboardData() {
    const cacheKey = 'dashboard:realtime:data';
    
    // 尝试从 Redis 缓存获取
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return cached;
    }

    // 如果缓存未命中，计算新数据
    const data = await this.calculateDashboardData();
    
    // 缓存 5 秒
    await this.redis.set(cacheKey, data, 5);
    
    return data;
  }

  /**
   * 计算仪表板数据
   */
  async calculateDashboardData() {
    // 这里应该从数据库或其他服务获取真实数据
    // 现在使用模拟数据
    return {
      timestamp: new Date().toISOString(),
      metrics: {
        overallRisk: this.calculateOverallRisk(),
        activeAlerts: Math.floor(Math.random() * 10),
        supplyChainHealth: Math.floor(Math.random() * 30) + 70,
        predictionsAccuracy: 0.85 + Math.random() * 0.1
      },
      recentAlerts: await this.getRecentAlerts(),
      riskTrend: await this.getRiskTrend(),
      supplyChainStatus: await this.getSupplyChainStatus()
    };
  }

  /**
   * 计算整体风险
   */
  calculateOverallRisk() {
    const risks = ['low', 'medium', 'high'];
    return risks[Math.floor(Math.random() * risks.length)];
  }

  /**
   * 获取最近的警报
   */
  async getRecentAlerts() {
    // 从缓存或数据库获取
    return [
      {
        id: '1',
        title: '供应商延迟警报',
        level: 'medium',
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString()
      },
      {
        id: '2',
        title: '天气风险提升',
        level: 'high',
        timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString()
      }
    ];
  }

  /**
   * 获取风险趋势数据
   */
  async getRiskTrend() {
    const days = 7;
    const trend = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      trend.push({
        date: date.toLocaleDateString('zh-TW'),
        risk: Math.random() * 0.5 + 0.3 // 0.3 - 0.8
      });
    }
    
    return trend;
  }

  /**
   * 获取供应链状态
   */
  async getSupplyChainStatus() {
    return {
      suppliers: {
        total: 150,
        active: 142,
        delayed: 8,
        critical: 2
      },
      logistics: {
        inTransit: 234,
        delivered: 1567,
        delayed: 15
      },
      inventory: {
        stockLevel: 0.78,
        lowStockItems: 23,
        outOfStockItems: 3
      }
    };
  }

  /**
   * 发送实时风险警报
   * @param {Object} alert - 警报信息
   */
  async sendRealTimeAlert(alert) {
    try {
      // 存储到缓存
      const alertsKey = 'dashboard:alerts:recent';
      const alerts = await this.redis.get(alertsKey) || [];
      alerts.unshift(alert);
      
      // 只保留最近 50 条
      if (alerts.length > 50) {
        alerts.splice(50);
      }
      
      await this.redis.set(alertsKey, alerts, 3600); // 缓存 1 小时
      
      // 实时推送到所有客户端
      this.io.emit('dashboard:alert', alert);
      
      logger.info(`Real-time alert sent: ${alert.title}`);
    } catch (error) {
      logger.error('Error sending real-time alert:', error);
    }
  }

  /**
   * 用户订阅特定的仪表板数据流
   * @param {string} userId - 用户 ID
   * @param {string} socketId - Socket ID
   * @param {Array} subscriptions - 订阅的数据流
   */
  subscribeUser(userId, socketId, subscriptions) {
    this.activeConnections.set(socketId, {
      userId,
      subscriptions,
      connectedAt: new Date()
    });
    
    logger.info(`User ${userId} subscribed to dashboard updates`);
  }

  /**
   * 用户取消订阅
   * @param {string} socketId - Socket ID
   */
  unsubscribeUser(socketId) {
    const connection = this.activeConnections.get(socketId);
    if (connection) {
      logger.info(`User ${connection.userId} unsubscribed from dashboard updates`);
      this.activeConnections.delete(socketId);
    }
  }

  /**
   * 获取活跃连接统计
   */
  getConnectionStats() {
    return {
      activeConnections: this.activeConnections.size,
      connections: Array.from(this.activeConnections.values()).map(conn => ({
        userId: conn.userId,
        subscriptions: conn.subscriptions,
        duration: Date.now() - conn.connectedAt.getTime()
      }))
    };
  }

  /**
   * 清理缓存
   */
  async clearCache() {
    try {
      await this.redis.del('dashboard:realtime:data');
      await this.redis.del('dashboard:alerts:recent');
      logger.info('Dashboard cache cleared');
    } catch (error) {
      logger.error('Error clearing dashboard cache:', error);
    }
  }
}

module.exports = RealTimeDashboardService;

