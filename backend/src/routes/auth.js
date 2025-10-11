const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const RedisService = require('../services/redis');
const logger = require('../services/logger');

const redisService = new RedisService();

// 初始化 Redis 连接
(async () => {
  try {
    await redisService.connect();
    logger.info('Auth route: Redis connected');
  } catch (error) {
    logger.warn('Auth route: Redis connection failed, using in-memory fallback');
  }
})();

// 模拟用户数据库
const mockUsers = {
  'admin@taiwanai.gov.tw': {
    id: '1',
    email: 'admin@taiwanai.gov.tw',
    name: '系统管理员',
    role: 'admin',
    organization: '台湾 AI 平台',
    password: 'password' // 实际应该是加密的
  },
  'researcher@ntu.edu.tw': {
    id: '2',
    email: 'researcher@ntu.edu.tw',
    name: '研究员',
    role: 'researcher',
    organization: '台湾大学',
    password: 'password'
  },
  'provider@sinica.edu.tw': {
    id: '3',
    email: 'provider@sinica.edu.tw',
    name: '数据提供者',
    role: 'provider',
    organization: '中央研究院',
    password: 'password'
  }
};

// 登录路由
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 验证用户
    const user = mockUsers[email];
    
    if (!user || user.password !== password) {
      return res.status(401).json({
        success: false,
        error: '邮箱或密码错误'
      });
    }
    
    // 生成 JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email,
        role: user.role,
        organization: user.organization
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '24h' }
    );
    
    // 创建 Redis 会话
    await redisService.setSession(`user:${user.id}`, {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organization: user.organization,
      lastLogin: new Date().toISOString()
    }, 86400); // 24小时过期
    
    logger.info(`User logged in: ${user.email}`);
    
    res.json({
      success: true,
      access_token: token,
      token_type: 'bearer',
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        organization: user.organization,
        created_at: new Date().toISOString(),
        is_active: true
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 注册路由
router.post('/register', async (req, res) => {
  try {
    const { email, password, name } = req.body;
    
    // TODO: 实现用户注册逻辑
    // 验证输入
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }
    
    // 临时返回成功响应
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: Date.now().toString(),
        email,
        name
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 登出路由
router.post('/logout', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        
        // 删除 Redis 会话
        await redisService.deleteSession(`user:${decoded.userId}`);
        
        // 将 token 加入黑名单
        await redisService.set(`blacklist:${token}`, '1', 86400);
        
        logger.info(`User logged out: ${decoded.email}`);
      } catch (error) {
        // Token 无效，忽略错误
      }
    }
    
    res.json({
      success: true,
      message: '登出成功'
    });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 验证 token 路由
router.get('/verify', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    res.json({
      success: true,
      user: decoded
    });
  } catch (error) {
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
});

// 获取当前用户信息
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // 尝试从 Redis 获取完整用户信息
    let sessionData = null;
    try {
      sessionData = await redisService.getSession(`user:${decoded.userId}`);
    } catch (error) {
      logger.warn('Redis session fetch failed in /me endpoint');
    }
    
    const user = {
      id: decoded.userId,
      email: decoded.email,
      name: decoded.name || sessionData?.name || 'User',
      role: decoded.role || sessionData?.role || 'researcher',
      organization: decoded.organization || sessionData?.organization || '',
      created_at: new Date().toISOString(),
      is_active: true,
      ...(sessionData || {})
    };
    
    logger.info(`User info fetched: ${user.email}`);
    
    res.json(user);
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(401).json({
      success: false,
      error: 'Invalid token'
    });
  }
});

module.exports = router;


