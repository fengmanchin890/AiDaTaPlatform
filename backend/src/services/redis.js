const redis = require('redis');
const logger = require('./logger');

class RedisService {
  constructor() {
    this.client = null;
    this._connected = false;
  }

  async connect() {
    try {
      const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
      const password = process.env.REDIS_PASSWORD || undefined;

      this.client = redis.createClient({
        url: redisUrl,
        password: password,
        retry_strategy: (options) => {
          if (options.error && options.error.code === 'ECONNREFUSED') {
            logger.error('Redis server connection refused');
            return new Error('Redis server connection refused');
          }
          if (options.total_retry_time > 1000 * 60 * 60) {
            logger.error('Redis retry time exhausted');
            return new Error('Retry time exhausted');
          }
          if (options.attempt > 10) {
            logger.error('Redis max retry attempts reached');
            return undefined;
          }
          return Math.min(options.attempt * 100, 3000);
        }
      });

      this.client.on('error', (err) => {
        logger.error('Redis client error:', err);
        this._connected = false;
      });

      this.client.on('connect', () => {
        logger.info('Redis client connected');
        this._connected = true;
      });

      this.client.on('ready', () => {
        logger.info('Redis client ready');
        this._connected = true;
      });

      this.client.on('end', () => {
        logger.warn('Redis client connection ended');
        this._connected = false;
      });

      await this.client.connect();
      
    } catch (error) {
      logger.error('Failed to connect to Redis:', error);
      this._connected = false;
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.client) {
        await this.client.quit();
        this._connected = false;
        logger.info('Redis client disconnected');
      }
    } catch (error) {
      logger.error('Error disconnecting from Redis:', error);
      throw error;
    }
  }

  getClient() {
    return this.client;
  }

  isConnected() {
    return this._connected;
  }

  // Cache operations
  async set(key, value, ttl = 3600) {
    try {
      if (!this._connected) {
        logger.warn('Redis not connected, skipping cache set');
        return false;
      }

      const serializedValue = JSON.stringify(value);
      await this.client.setEx(key, ttl, serializedValue);
      return true;
    } catch (error) {
      logger.error('Redis set error:', error);
      return false;
    }
  }

  async get(key) {
    try {
      if (!this._connected) {
        logger.warn('Redis not connected, skipping cache get');
        return null;
      }

      const value = await this.client.get(key);
      return value ? JSON.parse(value) : null;
    } catch (error) {
      logger.error('Redis get error:', error);
      return null;
    }
  }

  async del(key) {
    try {
      if (!this._connected) {
        logger.warn('Redis not connected, skipping cache delete');
        return false;
      }

      await this.client.del(key);
      return true;
    } catch (error) {
      logger.error('Redis delete error:', error);
      return false;
    }
  }

  async exists(key) {
    try {
      if (!this._connected) {
        return false;
      }

      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error('Redis exists error:', error);
      return false;
    }
  }

  // Session operations
  async setSession(sessionId, sessionData, ttl = 86400) {
    return await this.set(`session:${sessionId}`, sessionData, ttl);
  }

  async getSession(sessionId) {
    return await this.get(`session:${sessionId}`);
  }

  async deleteSession(sessionId) {
    return await this.del(`session:${sessionId}`);
  }

  // Rate limiting
  async incrementRateLimit(key, window = 3600, limit = 100) {
    try {
      if (!this._connected) {
        return { success: true, count: 1, remaining: limit - 1 };
      }

      const current = await this.client.incr(key);
      
      if (current === 1) {
        await this.client.expire(key, window);
      }

      const ttl = await this.client.ttl(key);
      const remaining = Math.max(0, limit - current);

      return {
        success: current <= limit,
        count: current,
        remaining: remaining,
        resetTime: Date.now() + (ttl * 1000)
      };
    } catch (error) {
      logger.error('Redis rate limit error:', error);
      return { success: true, count: 1, remaining: limit - 1 };
    }
  }

  // Health check
  async healthCheck() {
    try {
      if (!this._connected) {
        return { status: 'disconnected', message: 'Redis not connected' };
      }

      await this.client.ping();
      
      return { 
        status: 'healthy', 
        message: 'Redis connection is healthy'
      };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        message: error.message
      };
    }
  }
}

module.exports = RedisService;
