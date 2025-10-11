const jwt = require('jsonwebtoken');
const RedisService = require('../services/redis');
const logger = require('../services/logger');

const redisService = new RedisService();

// JWT Authentication Middleware
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Access token required',
        message: '請提供有效的訪問令牌'
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix
    
    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Check if token is blacklisted (for logout functionality)
    try {
      const isBlacklisted = await redisService.exists(`blacklist:${token}`);
      if (isBlacklisted) {
        return res.status(401).json({
          error: 'Token has been revoked',
          message: '令牌已被撤銷'
        });
      }
    } catch (error) {
      logger.warn('Redis blacklist check failed, continuing with JWT validation');
    }

    // Try to get user session from Redis
    let sessionData = null;
    try {
      sessionData = await redisService.getSession(`user:${decoded.userId}`);
    } catch (error) {
      logger.warn('Redis session fetch failed, using JWT data only');
    }

    // Attach user info to request
    // If Redis session doesn't exist, use JWT decoded data (fallback for development)
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role,
      organization: decoded.organization,
      name: decoded.name || 'User',
      ...(sessionData || {})
    };

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        error: 'Invalid token',
        message: '無效的令牌'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        error: 'Token expired',
        message: '令牌已過期'
      });
    }

    logger.error('Authentication error:', error);
    return res.status(500).json({
      error: 'Authentication failed',
      message: '認證失敗'
    });
  }
};

// Role-based authorization middleware
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: '需要認證'
      });
    }

    const userRole = req.user.role;
    const allowedRoles = Array.isArray(roles) ? roles : [roles];

    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        message: '權限不足'
      });
    }

    next();
  };
};

// Organization-based access control
const requireOrganization = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      error: 'Authentication required',
      message: '需要認證'
    });
  }

  const userOrg = req.user.organization;
  const requestedOrg = req.params.organizationId || req.body.organizationId;

  // Admin can access any organization
  if (req.user.role === 'admin') {
    return next();
  }

  // Users can only access their own organization
  if (userOrg !== requestedOrg) {
    return res.status(403).json({
      error: 'Organization access denied',
      message: '無權訪問該組織數據'
    });
  }

  next();
};

// Supply chain access control
const requireSupplyChainAccess = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        error: 'Authentication required',
        message: '需要認證'
      });
    }

    const supplyChainId = req.params.supplyChainId || req.body.supplyChainId;
    
    if (!supplyChainId) {
      return res.status(400).json({
        error: 'Supply chain ID required',
        message: '需要供應鏈ID'
      });
    }

    // Check if user has access to this supply chain
    const hasAccess = await checkSupplyChainAccess(req.user.id, supplyChainId);
    
    if (!hasAccess) {
      return res.status(403).json({
        error: 'Supply chain access denied',
        message: '無權訪問該供應鏈'
      });
    }

    next();
  } catch (error) {
    logger.error('Supply chain access check error:', error);
    return res.status(500).json({
      error: 'Access check failed',
      message: '權限檢查失敗'
    });
  }
};

// Helper function to check supply chain access
async function checkSupplyChainAccess(userId, supplyChainId) {
  try {
    // In a real implementation, this would query the database
    // For now, we'll use a simple check based on user role
    
    // Mock implementation - in production, check database
    const userAccess = await redisService.get(`user_access:${userId}:${supplyChainId}`);
    
    if (userAccess) {
      return JSON.parse(userAccess);
    }

    // Default access based on role (mock)
    return true; // For development, allow all access
  } catch (error) {
    logger.error('Error checking supply chain access:', error);
    return false;
  }
}

// API Key authentication for external integrations
const apiKeyAuth = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  
  if (!apiKey) {
    return res.status(401).json({
      error: 'API key required',
      message: '需要API密鑰'
    });
  }

  // Validate API key
  const validApiKeys = process.env.VALID_API_KEYS?.split(',') || [];
  
  if (!validApiKeys.includes(apiKey)) {
    return res.status(401).json({
      error: 'Invalid API key',
      message: '無效的API密鑰'
    });
  }

  // Set API client info
  req.apiClient = {
    key: apiKey,
    type: 'external'
  };

  next();
};

// Rate limiting middleware
const rateLimiter = async (req, res, next) => {
  try {
    const identifier = req.user?.id || req.ip;
    const window = parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 900000; // 15 minutes
    const limit = parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100;
    
    const rateLimitKey = `rate_limit:${identifier}:${Math.floor(Date.now() / window)}`;
    
    const result = await redisService.incrementRateLimit(rateLimitKey, window, limit);
    
    // Set rate limit headers
    res.set({
      'X-RateLimit-Limit': limit,
      'X-RateLimit-Remaining': result.remaining,
      'X-RateLimit-Reset': new Date(result.resetTime).toISOString()
    });
    
    if (!result.success) {
      return res.status(429).json({
        error: 'Rate limit exceeded',
        message: '請求頻率過高，請稍後再試',
        retryAfter: Math.ceil((result.resetTime - Date.now()) / 1000)
      });
    }
    
    next();
  } catch (error) {
    logger.error('Rate limiting error:', error);
    // Continue without rate limiting if Redis is unavailable
    next();
  }
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      const sessionData = await redisService.getSession(`user:${decoded.userId}`);
      if (sessionData) {
        req.user = {
          id: decoded.userId,
          email: decoded.email,
          role: decoded.role,
          organization: decoded.organization,
          ...sessionData
        };
      }
    }
    
    next();
  } catch (error) {
    // Ignore authentication errors for optional auth
    next();
  }
};

module.exports = {
  authMiddleware,
  requireRole,
  requireOrganization,
  requireSupplyChainAccess,
  apiKeyAuth,
  rateLimiter,
  optionalAuth
};
