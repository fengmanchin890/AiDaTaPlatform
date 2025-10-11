const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const datasetsRoutes = require('./routes/datasets');
const accessRequestsRoutes = require('./routes/accessRequests');
const supplyChainRoutes = require('./routes/supplyChain');
const aiRoutes = require('./routes/ai');
const taiwanApiRoutes = require('./routes/taiwanApis');
const riskPredictionRoutes = require('./routes/riskPrediction');
const contingencyRoutes = require('./routes/contingency');
const satelliteRoutes = require('./routes/satellite');
const computerVisionRoutes = require('./routes/computerVision');
const rfmAnalysisRoutes = require('./routes/rfmAnalysis');
const mlPipelineRoutes = require('./routes/mlPipeline');

// Phase 1 Routes
const phase1MFARoutes = require('./routes/phase1/mfa');
const phase1NotificationRoutes = require('./routes/phase1/notifications');
const phase1ReportRoutes = require('./routes/phase1/reports');
const phase1DashboardRoutes = require('./routes/phase1/dashboard');

// Import middleware
const { authMiddleware } = require('./middleware/auth');
const { errorHandler } = require('./middleware/errorHandler');
const rateLimiter = require('./middleware/rateLimiter');

// Import services
const DatabaseService = require('./services/database');
const RedisService = require('./services/redis');
const logger = require('./services/logger');
const AIService = require('./services/aiService');
const TaiwanAPIService = require('./services/taiwanAPIService');

// Phase 1 Services
const RealTimeDashboardService = require('./services/phase1/realTimeDashboardService');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 8000;

// Initialize services
const dbService = new DatabaseService();
const redisService = new RedisService();
const aiService = new AIService();
const taiwanAPIService = new TaiwanAPIService();

// Global middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));

app.use(compression());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Rate limiting
app.use('/api/', rateLimiter);

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    services: {
      database: dbService.isConnected(),
      redis: redisService.isConnected(),
      ai: aiService.isReady(),
      taiwanApis: taiwanAPIService.isReady()
    }
  });
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/datasets', authMiddleware, datasetsRoutes);
app.use('/api/v1/access-requests', authMiddleware, accessRequestsRoutes);
app.use('/api/v1/supply-chain', authMiddleware, supplyChainRoutes);
app.use('/api/v1/ai', authMiddleware, aiRoutes);
app.use('/api/v1/taiwan-apis', authMiddleware, taiwanApiRoutes);
app.use('/api/v1/risk-prediction', authMiddleware, riskPredictionRoutes);
app.use('/api/v1/contingency', authMiddleware, contingencyRoutes);
app.use('/api/v1/satellite', authMiddleware, satelliteRoutes);
app.use('/api/v1/computer-vision', authMiddleware, computerVisionRoutes);
app.use('/api/v1/rfm-analysis', authMiddleware, rfmAnalysisRoutes);
app.use('/api/v1/ml-pipeline', authMiddleware, mlPipelineRoutes);

// Phase 1 Routes
app.use('/api/v1/mfa', phase1MFARoutes);
app.use('/api/v1/notifications', authMiddleware, phase1NotificationRoutes);
app.use('/api/v1/reports', authMiddleware, phase1ReportRoutes);
app.use('/api/v1/dashboard', authMiddleware, phase1DashboardRoutes);

// WebSocket connection handling
io.on('connection', (socket) => {
  logger.info(`Client connected: ${socket.id}`);
  
  // Join supply chain monitoring room
  socket.on('join-supply-chain', (supplyChainId) => {
    socket.join(`supply-chain-${supplyChainId}`);
    logger.info(`Client ${socket.id} joined supply chain ${supplyChainId}`);
  });
  
  // Handle real-time risk alerts
  socket.on('subscribe-risk-alerts', (userId) => {
    socket.join(`risk-alerts-${userId}`);
  });
  
  socket.on('disconnect', () => {
    logger.info(`Client disconnected: ${socket.id}`);
  });
});

// Make io available to routes
app.set('io', io);

// Error handling middleware
app.use(errorHandler);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'API endpoint not found',
    path: req.originalUrl,
    method: req.method
  });
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Start server
async function startServer() {
  try {
    // Initialize services
    await dbService.connect();
    await redisService.connect();
    await aiService.initialize();
    await taiwanAPIService.initialize();
    
    // Initialize Phase 1 Real-Time Dashboard Service
    const realtimeService = new RealTimeDashboardService(io);
    await realtimeService.initialize();
    app.set('realtimeService', realtimeService);
    logger.info('✅ Real-Time Dashboard Service initialized');
    
    server.listen(PORT, () => {
      logger.info(`🚀 TaiResilient AI Backend Server running on port ${PORT}`);
      logger.info(`📊 Health check: http://localhost:${PORT}/health`);
      logger.info(`🔗 API Base URL: http://localhost:${PORT}/api/v1`);
      logger.info(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`✨ Phase 1-3 功能已启用`);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
startServer();

module.exports = { app, server, io };
