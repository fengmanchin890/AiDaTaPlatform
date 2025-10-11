const mongoose = require('mongoose');
const logger = require('./logger');

class DatabaseService {
  constructor() {
    this._connected = false;
    this.connection = null;
  }

  async connect() {
    try {
      const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/tairesilient_ai';
      
      this.connection = await mongoose.connect(mongoUri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
      });

      this._connected = true;
      logger.info('Connected to MongoDB successfully');

      // Handle connection events
      mongoose.connection.on('error', (err) => {
        logger.error('MongoDB connection error:', err);
        this._connected = false;
      });

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected');
        this._connected = false;
      });

      mongoose.connection.on('reconnected', () => {
        logger.info('MongoDB reconnected');
        this._connected = true;
      });

    } catch (error) {
      logger.error('Failed to connect to MongoDB:', error);
      this._connected = false;
      throw error;
    }
  }

  async disconnect() {
    try {
      if (this.connection) {
        await mongoose.disconnect();
        this._connected = false;
        logger.info('Disconnected from MongoDB');
      }
    } catch (error) {
      logger.error('Error disconnecting from MongoDB:', error);
      throw error;
    }
  }

  getConnection() {
    return this.connection;
  }

  isConnected() {
    return this._connected;
  }

  // Health check
  async healthCheck() {
    try {
      if (!this._connected) {
        return { status: 'disconnected', message: 'Database not connected' };
      }

      // Ping the database
      await mongoose.connection.db.admin().ping();
      
      return { 
        status: 'healthy', 
        message: 'Database connection is healthy',
        connectionState: mongoose.connection.readyState
      };
    } catch (error) {
      return { 
        status: 'unhealthy', 
        message: error.message,
        connectionState: mongoose.connection.readyState
      };
    }
  }
}

module.exports = DatabaseService;

