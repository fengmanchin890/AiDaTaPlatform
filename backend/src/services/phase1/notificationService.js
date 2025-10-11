const nodemailer = require('nodemailer');
const axios = require('axios');
const logger = require('../logger');

/**
 * Phase 1: Notification Service
 * 综合通知服务 - 支持邮件、SMS、LINE Notify、Webhook
 */
class NotificationService {
  constructor() {
    this.emailTransporter = this.initializeEmailTransporter();
    this.lineNotifyToken = process.env.LINE_NOTIFY_TOKEN;
    this.twilioAccountSid = process.env.TWILIO_ACCOUNT_SID;
    this.twilioAuthToken = process.env.TWILIO_AUTH_TOKEN;
    this.twilioPhoneNumber = process.env.TWILIO_PHONE_NUMBER;
  }

  /**
   * 初始化邮件传输器
   */
  initializeEmailTransporter() {
    if (!process.env.EMAIL_HOST) {
      logger.warn('Email configuration not found, email notifications will be disabled');
      return null;
    }

    return nodemailer.createTransporter({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT || 587,
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }

  /**
   * 发送邮件通知
   * @param {Object} options - 邮件选项
   * @param {string} options.to - 收件人
   * @param {string} options.subject - 主题
   * @param {string} options.html - HTML 内容
   * @param {string} options.text - 纯文本内容
   */
  async sendEmail({ to, subject, html, text }) {
    try {
      if (!this.emailTransporter) {
        logger.warn('Email transporter not initialized');
        return { success: false, error: 'Email not configured' };
      }

      const info = await this.emailTransporter.sendMail({
        from: `"TaiResilient AI" <${process.env.EMAIL_FROM || process.env.EMAIL_USER}>`,
        to,
        subject,
        text,
        html
      });

      logger.info(`Email sent successfully to ${to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      logger.error('Error sending email:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * 发送 SMS 通知（使用 Twilio）
   * @param {string} to - 收件人手机号码 (格式: +886912345678)
   * @param {string} message - 消息内容
   */
  async sendSMS(to, message) {
    try {
      if (!this.twilioAccountSid || !this.twilioAuthToken) {
        logger.warn('Twilio not configured, SMS notifications disabled');
        return { success: false, error: 'SMS not configured' };
      }

      const response = await axios.post(
        `https://api.twilio.com/2010-04-01/Accounts/${this.twilioAccountSid}/Messages.json`,
        new URLSearchParams({
          To: to,
          From: this.twilioPhoneNumber,
          Body: message
        }),
        {
          auth: {
            username: this.twilioAccountSid,
            password: this.twilioAuthToken
          }
        }
      );

      logger.info(`SMS sent successfully to ${to}`);
      return { success: true, sid: response.data.sid };
    } catch (error) {
      logger.error('Error sending SMS:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * 发送 LINE Notify 通知
   * @param {string} message - 消息内容
   * @param {string} token - LINE Notify token (可选，使用默认 token)
   */
  async sendLineNotify(message, token = null) {
    try {
      const notifyToken = token || this.lineNotifyToken;
      
      if (!notifyToken) {
        logger.warn('LINE Notify token not configured');
        return { success: false, error: 'LINE Notify not configured' };
      }

      const response = await axios.post(
        'https://notify-api.line.me/api/notify',
        new URLSearchParams({ message }),
        {
          headers: {
            'Authorization': `Bearer ${notifyToken}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      logger.info('LINE Notify sent successfully');
      return { success: true, status: response.data.status };
    } catch (error) {
      logger.error('Error sending LINE Notify:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * 发送 Webhook 通知
   * @param {string} url - Webhook URL
   * @param {Object} payload - 要发送的数据
   * @param {Object} options - 额外选项
   */
  async sendWebhook(url, payload, options = {}) {
    try {
      const response = await axios.post(url, payload, {
        headers: options.headers || {},
        timeout: options.timeout || 10000
      });

      logger.info(`Webhook sent successfully to ${url}`);
      return { success: true, status: response.status, data: response.data };
    } catch (error) {
      logger.error('Error sending webhook:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * 发送风险警报通知（多渠道）
   * @param {Object} alert - 警报信息
   * @param {Array} channels - 通知渠道 ['email', 'sms', 'line', 'webhook']
   * @param {Object} recipients - 收件人信息
   */
  async sendRiskAlert(alert, channels, recipients) {
    const results = {};

    // 准备消息内容
    const subject = `⚠️ 风险警报: ${alert.title}`;
    const message = `
风险级别: ${alert.level}
风险类型: ${alert.type}
详情: ${alert.description}
时间: ${new Date(alert.timestamp).toLocaleString('zh-TW')}

请立即查看系统以获取更多信息。
`;

    const htmlMessage = `
<html>
<body style="font-family: Arial, sans-serif; line-height: 1.6;">
  <h2 style="color: #d97706;">⚠️ 风险警报</h2>
  <p><strong>${alert.title}</strong></p>
  <table style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>风险级别:</strong></td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd; color: ${this.getRiskColor(alert.level)};">
        ${alert.level}
      </td>
    </tr>
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>风险类型:</strong></td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;">${alert.type}</td>
    </tr>
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>详情:</strong></td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;">${alert.description}</td>
    </tr>
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;"><strong>时间:</strong></td>
      <td style="padding: 10px; border-bottom: 1px solid #ddd;">
        ${new Date(alert.timestamp).toLocaleString('zh-TW')}
      </td>
    </tr>
  </table>
  <p style="margin-top: 20px;">
    <a href="${process.env.FRONTEND_URL}/supply-chain" 
       style="background-color: #1e40af; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">
      查看详情
    </a>
  </p>
</body>
</html>
`;

    // 发送到各个渠道
    if (channels.includes('email') && recipients.email) {
      results.email = await this.sendEmail({
        to: recipients.email,
        subject,
        text: message,
        html: htmlMessage
      });
    }

    if (channels.includes('sms') && recipients.phone) {
      results.sms = await this.sendSMS(recipients.phone, message);
    }

    if (channels.includes('line')) {
      results.line = await this.sendLineNotify(`⚠️ ${subject}\n\n${message}`);
    }

    if (channels.includes('webhook') && recipients.webhookUrl) {
      results.webhook = await this.sendWebhook(recipients.webhookUrl, {
        type: 'risk_alert',
        alert,
        timestamp: new Date().toISOString()
      });
    }

    logger.info('Risk alert sent through multiple channels', { results });
    return results;
  }

  /**
   * 获取风险级别对应的颜色
   */
  getRiskColor(level) {
    const colors = {
      'low': '#059669',
      'medium': '#d97706',
      'high': '#dc2626',
      'critical': '#991b1b'
    };
    return colors[level] || '#6b7280';
  }

  /**
   * 发送欢迎邮件
   */
  async sendWelcomeEmail(user) {
    return await this.sendEmail({
      to: user.email,
      subject: '欢迎使用 TaiResilient AI 平台！',
      html: `
        <h2>欢迎，${user.name}！</h2>
        <p>感谢您注册 TaiResilient AI 供应链风险管理平台。</p>
        <p>您现在可以开始使用我们的 AI 驱动功能来优化您的供应链管理。</p>
        <p><a href="${process.env.FRONTEND_URL}/login">立即登录</a></p>
      `,
      text: `欢迎，${user.name}！感谢您注册 TaiResilient AI 平台。`
    });
  }
}

module.exports = NotificationService;

