const express = require('express');
const router = express.Router();
const MFAService = require('../../services/phase1/mfaService');
const { authMiddleware } = require('../../middleware/auth');
const logger = require('../../services/logger');

const mfaService = new MFAService();

/**
 * @route   POST /api/v1/mfa/setup
 * @desc    设置 MFA - 生成密钥和 QR code
 * @access  Private
 */
router.post('/setup', authMiddleware, async (req, res) => {
  try {
    const userEmail = req.user.email || req.body.email;
    
    if (!userEmail) {
      return res.status(400).json({ 
        success: false, 
        error: 'Email is required' 
      });
    }

    const result = await mfaService.generateMFASecret(userEmail);
    
    res.json({ 
      success: true,
      secret: result.secret,
      qrCode: result.qrCode,
      otpauthUrl: result.otpauthUrl
    });
  } catch (error) {
    logger.error('MFA setup error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/mfa/verify
 * @desc    验证 MFA 令牌
 * @access  Private
 */
router.post('/verify', authMiddleware, async (req, res) => {
  try {
    const { token, secret } = req.body;
    
    if (!token || !secret) {
      return res.status(400).json({ 
        success: false, 
        error: 'Token and secret are required' 
      });
    }

    const isValid = mfaService.verifyMFAToken(token, secret);
    
    res.json({ 
      success: true,
      valid: isValid,
      message: isValid ? 'MFA token verified successfully' : 'Invalid MFA token'
    });
  } catch (error) {
    logger.error('MFA verification error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/mfa/recovery-codes
 * @desc    生成恢复代码
 * @access  Private
 */
router.post('/recovery-codes', authMiddleware, async (req, res) => {
  try {
    const count = req.body.count || 10;
    const recoveryCodes = mfaService.generateRecoveryCodes(count);
    
    res.json({ 
      success: true,
      recoveryCodes,
      message: '请安全保存这些恢复代码'
    });
  } catch (error) {
    logger.error('Recovery codes generation error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

/**
 * @route   POST /api/v1/mfa/verify-recovery
 * @desc    验证恢复代码
 * @access  Private
 */
router.post('/verify-recovery', authMiddleware, async (req, res) => {
  try {
    const { code, validCodes } = req.body;
    
    if (!code || !validCodes) {
      return res.status(400).json({ 
        success: false, 
        error: 'Code and validCodes are required' 
      });
    }

    const isValid = mfaService.verifyRecoveryCode(code, validCodes);
    
    res.json({ 
      success: true,
      valid: isValid,
      message: isValid ? 'Recovery code verified' : 'Invalid recovery code'
    });
  } catch (error) {
    logger.error('Recovery code verification error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message 
    });
  }
});

module.exports = router;

