const express = require('express');
const router = express.Router();
const NotificationService = require('../../services/phase1/notificationService');
const { authMiddleware } = require('../../middleware/auth');
const logger = require('../../services/logger');

const notificationService = new NotificationService();

/**
 * @route   POST /api/v1/notifications/email
 * @desc    发送邮件通知
 * @access  Private
 */
router.post('/email', authMiddleware, async (req, res) => {
  try {
    const { to, subject, html, text } = req.body;
    
    if (!to || !subject) {
      return res.status(400).json({ 
        success: false, 
        error: 'To and subject are required' 
      });
    }

    const result = await notificationService.sendEmail({ to, subject, html, text });
    
    res.json(result);
  } catch (error) {
    logger.error('Email sending error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/notifications/sms
 * @desc    发送 SMS 通知
 * @access  Private
 */
router.post('/sms', authMiddleware, async (req, res) => {
  try {
    const { to, message } = req.body;
    
    if (!to || !message) {
      return res.status(400).json({ 
        success: false, 
        error: 'To and message are required' 
      });
    }

    const result = await notificationService.sendSMS(to, message);
    
    res.json(result);
  } catch (error) {
    logger.error('SMS sending error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/notifications/line
 * @desc    发送 LINE Notify
 * @access  Private
 */
router.post('/line', authMiddleware, async (req, res) => {
  try {
    const { message, token } = req.body;
    
    if (!message) {
      return res.status(400).json({ 
        success: false, 
        error: 'Message is required' 
      });
    }

    const result = await notificationService.sendLineNotify(message, token);
    
    res.json(result);
  } catch (error) {
    logger.error('LINE Notify error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/notifications/webhook
 * @desc    发送 Webhook
 * @access  Private
 */
router.post('/webhook', authMiddleware, async (req, res) => {
  try {
    const { url, payload, options } = req.body;
    
    if (!url || !payload) {
      return res.status(400).json({ 
        success: false, 
        error: 'URL and payload are required' 
      });
    }

    const result = await notificationService.sendWebhook(url, payload, options);
    
    res.json(result);
  } catch (error) {
    logger.error('Webhook error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/notifications/risk-alert
 * @desc    发送风险警报（多渠道）
 * @access  Private
 */
router.post('/risk-alert', authMiddleware, async (req, res) => {
  try {
    const { alert, channels, recipients } = req.body;
    
    if (!alert || !channels || !recipients) {
      return res.status(400).json({ 
        success: false, 
        error: 'Alert, channels, and recipients are required' 
      });
    }

    const results = await notificationService.sendRiskAlert(alert, channels, recipients);
    
    res.json({ 
      success: true,
      results,
      message: 'Risk alert sent through multiple channels'
    });
  } catch (error) {
    logger.error('Risk alert error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/notifications/welcome
 * @desc    发送欢迎邮件
 * @access  Private
 */
router.post('/welcome', authMiddleware, async (req, res) => {
  try {
    const user = req.body.user || req.user;
    
    if (!user || !user.email) {
      return res.status(400).json({ 
        success: false, 
        error: 'User information is required' 
      });
    }

    const result = await notificationService.sendWelcomeEmail(user);
    
    res.json(result);
  } catch (error) {
    logger.error('Welcome email error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;

