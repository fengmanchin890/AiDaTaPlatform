const speakeasy = require('speakeasy');
const QRCode = require('qrcode');
const logger = require('../logger');

/**
 * Phase 1: Multi-Factor Authentication (MFA) Service
 * 多因素认证服务 - 支持 TOTP (Time-based One-Time Password)
 */
class MFAService {
  constructor() {
    this.appName = 'TaiResilient AI';
  }

  /**
   * 为用户生成 MFA 密钥
   * @param {string} userEmail - 用户邮箱
   * @returns {Object} secret 和 QR code URL
   */
  async generateMFASecret(userEmail) {
    try {
      const secret = speakeasy.generateSecret({
        name: `${this.appName} (${userEmail})`,
        length: 32
      });

      // 生成 QR code 供用户扫描
      const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

      logger.info(`MFA secret generated for user: ${userEmail}`);

      return {
        secret: secret.base32,
        qrCode: qrCodeUrl,
        otpauthUrl: secret.otpauth_url
      };
    } catch (error) {
      logger.error('Error generating MFA secret:', error);
      throw new Error('Failed to generate MFA secret');
    }
  }

  /**
   * 验证 MFA 令牌
   * @param {string} token - 用户输入的 6 位数字令牌
   * @param {string} secret - 用户的 MFA 密钥
   * @returns {boolean} 验证是否成功
   */
  verifyMFAToken(token, secret) {
    try {
      const verified = speakeasy.totp.verify({
        secret: secret,
        encoding: 'base32',
        token: token,
        window: 2 // 允许 2 个时间窗口的误差（约 60 秒）
      });

      if (verified) {
        logger.info('MFA token verified successfully');
      } else {
        logger.warn('MFA token verification failed');
      }

      return verified;
    } catch (error) {
      logger.error('Error verifying MFA token:', error);
      return false;
    }
  }

  /**
   * 生成备用恢复代码（用于 MFA 设备丢失的情况）
   * @param {number} count - 生成的恢复代码数量
   * @returns {Array} 恢复代码数组
   */
  generateRecoveryCodes(count = 10) {
    const codes = [];
    for (let i = 0; i < count; i++) {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      codes.push(code);
    }
    
    logger.info(`Generated ${count} recovery codes`);
    return codes;
  }

  /**
   * 验证恢复代码
   * @param {string} code - 用户输入的恢复代码
   * @param {Array} validCodes - 有效的恢复代码列表
   * @returns {boolean} 验证是否成功
   */
  verifyRecoveryCode(code, validCodes) {
    const isValid = validCodes.includes(code.toUpperCase());
    
    if (isValid) {
      logger.info('Recovery code verified successfully');
    } else {
      logger.warn('Invalid recovery code');
    }
    
    return isValid;
  }

  /**
   * 检查用户是否已启用 MFA
   * @param {Object} user - 用户对象
   * @returns {boolean}
   */
  isMFAEnabled(user) {
    return !!(user.mfaSecret && user.mfaEnabled);
  }
}

module.exports = MFAService;

