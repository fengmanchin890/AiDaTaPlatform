const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');
const { createObjectCsvStringifier } = require('csv-writer');
const logger = require('../logger');
const fs = require('fs');
const path = require('path');

/**
 * Phase 1: Report Export Service
 * 报表导出服务 - 支持 PDF, Excel, CSV 格式
 */
class ReportService {
  constructor() {
    this.reportsDir = path.join(__dirname, '../../../reports');
    this.ensureReportsDirectory();
  }

  /**
   * 确保报表目录存在
   */
  ensureReportsDirectory() {
    if (!fs.existsSync(this.reportsDir)) {
      fs.mkdirSync(this.reportsDir, { recursive: true });
    }
  }

  /**
   * 生成供应链风险报表 (PDF)
   * @param {Object} data - 报表数据
   * @param {string} format - 格式 (pdf, excel, csv)
   * @returns {string} 文件路径
   */
  async generateSupplyChainReport(data, format = 'pdf') {
    try {
      switch (format.toLowerCase()) {
        case 'pdf':
          return await this.generatePDFReport(data);
        case 'excel':
        case 'xlsx':
          return await this.generateExcelReport(data);
        case 'csv':
          return await this.generateCSVReport(data);
        default:
          throw new Error(`Unsupported format: ${format}`);
      }
    } catch (error) {
      logger.error('Error generating report:', error);
      throw error;
    }
  }

  /**
   * 生成 PDF 报表
   */
  async generatePDFReport(data) {
    return new Promise((resolve, reject) => {
      const filename = `supply-chain-report-${Date.now()}.pdf`;
      const filepath = path.join(this.reportsDir, filename);
      const doc = new PDFDocument({ margin: 50 });
      const stream = fs.createWriteStream(filepath);

      doc.pipe(stream);

      // 标题
      doc
        .fontSize(20)
        .text('TaiResilient AI', { align: 'center' })
        .fontSize(16)
        .text('供应链风险分析报表', { align: 'center' })
        .moveDown();

      // 基本信息
      doc
        .fontSize(12)
        .text(`生成时间: ${new Date().toLocaleString('zh-TW')}`)
        .text(`报表期间: ${data.startDate} - ${data.endDate}`)
        .moveDown();

      // 风险概览
      doc
        .fontSize(14)
        .text('风险概览', { underline: true })
        .moveDown(0.5);

      doc
        .fontSize(10)
        .text(`整体风险评分: ${data.overallRisk || 'N/A'}`)
        .text(`高风险项目: ${data.highRiskItems || 0}`)
        .text(`中风险项目: ${data.mediumRiskItems || 0}`)
        .text(`低风险项目: ${data.lowRiskItems || 0}`)
        .moveDown();

      // 关键指标
      if (data.metrics) {
        doc
          .fontSize(14)
          .text('关键指标', { underline: true })
          .moveDown(0.5);

        Object.entries(data.metrics).forEach(([key, value]) => {
          doc.fontSize(10).text(`${key}: ${value}`);
        });
        doc.moveDown();
      }

      // 风险详情表格
      if (data.risks && data.risks.length > 0) {
        doc
          .fontSize(14)
          .text('风险详情', { underline: true })
          .moveDown(0.5);

        data.risks.forEach((risk, index) => {
          doc
            .fontSize(10)
            .text(`${index + 1}. ${risk.title}`)
            .fontSize(9)
            .text(`   级别: ${risk.level} | 类型: ${risk.type}`)
            .text(`   描述: ${risk.description}`)
            .moveDown(0.3);
        });
      }

      // 页脚
      doc
        .fontSize(8)
        .text(
          `© ${new Date().getFullYear()} TaiResilient AI. All rights reserved.`,
          50,
          doc.page.height - 50,
          { align: 'center' }
        );

      doc.end();

      stream.on('finish', () => {
        logger.info(`PDF report generated: ${filename}`);
        resolve(filepath);
      });

      stream.on('error', reject);
    });
  }

  /**
   * 生成 Excel 报表
   */
  async generateExcelReport(data) {
    const filename = `supply-chain-report-${Date.now()}.xlsx`;
    const filepath = path.join(this.reportsDir, filename);

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'TaiResilient AI';
    workbook.created = new Date();

    // 概览工作表
    const overviewSheet = workbook.addWorksheet('概览');
    
    overviewSheet.columns = [
      { header: '指标', key: 'metric', width: 30 },
      { header: '值', key: 'value', width: 20 }
    ];

    overviewSheet.addRows([
      { metric: '生成时间', value: new Date().toLocaleString('zh-TW') },
      { metric: '报表期间', value: `${data.startDate} - ${data.endDate}` },
      { metric: '整体风险评分', value: data.overallRisk || 'N/A' },
      { metric: '高风险项目', value: data.highRiskItems || 0 },
      { metric: '中风险项目', value: data.mediumRiskItems || 0 },
      { metric: '低风险项目', value: data.lowRiskItems || 0 }
    ]);

    // 风险详情工作表
    if (data.risks && data.risks.length > 0) {
      const risksSheet = workbook.addWorksheet('风险详情');
      
      risksSheet.columns = [
        { header: '标题', key: 'title', width: 30 },
        { header: '级别', key: 'level', width: 15 },
        { header: '类型', key: 'type', width: 15 },
        { header: '描述', key: 'description', width: 50 },
        { header: '时间', key: 'timestamp', width: 20 }
      ];

      risksSheet.addRows(data.risks.map(risk => ({
        ...risk,
        timestamp: new Date(risk.timestamp).toLocaleString('zh-TW')
      })));

      // 样式设置
      risksSheet.getRow(1).font = { bold: true };
      risksSheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF1E40AF' }
      };
      risksSheet.getRow(1).font.color = { argb: 'FFFFFFFF' };
    }

    await workbook.xlsx.writeFile(filepath);
    logger.info(`Excel report generated: ${filename}`);
    return filepath;
  }

  /**
   * 生成 CSV 报表
   */
  async generateCSVReport(data) {
    const filename = `supply-chain-report-${Date.now()}.csv`;
    const filepath = path.join(this.reportsDir, filename);

    if (!data.risks || data.risks.length === 0) {
      throw new Error('No data available for CSV export');
    }

    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'title', title: '标题' },
        { id: 'level', title: '级别' },
        { id: 'type', title: '类型' },
        { id: 'description', title: '描述' },
        { id: 'timestamp', title: '时间' }
      ]
    });

    const records = data.risks.map(risk => ({
      ...risk,
      timestamp: new Date(risk.timestamp).toLocaleString('zh-TW')
    }));

    const csvContent = 
      csvStringifier.getHeaderString() +
      csvStringifier.stringifyRecords(records);

    fs.writeFileSync(filepath, '\ufeff' + csvContent, 'utf8'); // BOM for Excel compatibility
    logger.info(`CSV report generated: ${filename}`);
    return filepath;
  }

  /**
   * 生成自定义报表
   * @param {Object} config - 报表配置
   * @param {Object} data - 数据
   */
  async generateCustomReport(config, data) {
    const reportData = {
      ...data,
      startDate: config.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toLocaleDateString('zh-TW'),
      endDate: config.endDate || new Date().toLocaleDateString('zh-TW')
    };

    return await this.generateSupplyChainReport(reportData, config.format || 'pdf');
  }

  /**
   * 清理旧报表文件
   * @param {number} daysOld - 删除多少天前的文件
   */
  async cleanupOldReports(daysOld = 7) {
    try {
      const files = fs.readdirSync(this.reportsDir);
      const now = Date.now();
      const maxAge = daysOld * 24 * 60 * 60 * 1000;

      let deletedCount = 0;

      files.forEach(file => {
        const filepath = path.join(this.reportsDir, file);
        const stats = fs.statSync(filepath);
        
        if (now - stats.mtimeMs > maxAge) {
          fs.unlinkSync(filepath);
          deletedCount++;
        }
      });

      logger.info(`Cleaned up ${deletedCount} old report files`);
      return deletedCount;
    } catch (error) {
      logger.error('Error cleaning up old reports:', error);
      throw error;
    }
  }
}

module.exports = ReportService;

