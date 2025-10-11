const OpenAI = require('openai');
const logger = require('../logger');
const pdf = require('pdf-parse');
const fs = require('fs');

/**
 * Phase 2: NLP Contract Analysis Service
 * NLP 智能合同分析服务 - 条款提取、风险识别、合规性检查
 */
class ContractAnalysisService {
  constructor() {
    this.openai = null;
    this.initialize();
  }

  /**
   * 初始化 OpenAI 客户端
   */
  initialize() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      });
      logger.info('Contract Analysis Service initialized with OpenAI');
    } else {
      logger.warn('OpenAI API key not found, using mock analysis');
    }
  }

  /**
   * 分析合同文件
   * @param {string} filePath - 合同文件路径
   * @param {Object} options - 分析选项
   * @returns {Object} 分析结果
   */
  async analyzeContract(filePath, options = {}) {
    try {
      // 提取合同文本
      const contractText = await this.extractText(filePath);
      
      // 执行多维度分析
      const [
        keyTerms,
        risks,
        compliance,
        obligations,
        summary
      ] = await Promise.all([
        this.extractKeyTerms(contractText),
        this.identifyRisks(contractText),
        this.checkCompliance(contractText),
        this.extractObligations(contractText),
        this.generateSummary(contractText)
      ]);

      const analysis = {
        summary,
        keyTerms,
        risks,
        compliance,
        obligations,
        overallRiskScore: this.calculateOverallRisk(risks),
        recommendations: this.generateRecommendations(risks, compliance),
        metadata: {
          analysisDate: new Date().toISOString(),
          documentLength: contractText.length,
          model: 'gpt-4'
        }
      };

      logger.info('Contract analysis completed', {
        riskScore: analysis.overallRiskScore,
        risksFound: risks.length
      });

      return analysis;
    } catch (error) {
      logger.error('Error analyzing contract:', error);
      throw error;
    }
  }

  /**
   * 从文件提取文本
   */
  async extractText(filePath) {
    try {
      const fileBuffer = fs.readFileSync(filePath);
      
      if (filePath.endsWith('.pdf')) {
        const data = await pdf(fileBuffer);
        return data.text;
      } else if (filePath.endsWith('.txt')) {
        return fileBuffer.toString('utf-8');
      } else {
        throw new Error(`Unsupported file type: ${filePath}`);
      }
    } catch (error) {
      logger.error('Error extracting text from file:', error);
      throw error;
    }
  }

  /**
   * 提取关键条款
   */
  async extractKeyTerms(contractText) {
    if (!this.openai) {
      return this.mockKeyTerms();
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert contract analyst. Extract key terms from the contract including:
- Payment terms
- Delivery terms
- Warranties
- Liability clauses
- Termination conditions
- Governing law
Format as JSON array.`
          },
          {
            role: 'user',
            content: `Analyze this contract and extract key terms:\n\n${contractText.substring(0, 8000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1500
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result.keyTerms || result;
    } catch (error) {
      logger.error('Error extracting key terms:', error);
      return this.mockKeyTerms();
    }
  }

  /**
   * 识别合同风险
   */
  async identifyRisks(contractText) {
    if (!this.openai) {
      return this.mockRisks();
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are an expert contract risk analyst. Identify potential risks in the contract including:
- Financial risks
- Legal risks
- Operational risks
- Compliance risks
- Performance risks
For each risk, provide: type, description, severity (low/medium/high/critical), and mitigation strategy.
Format as JSON array.`
          },
          {
            role: 'user',
            content: `Analyze this contract for risks:\n\n${contractText.substring(0, 8000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 2000
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result.risks || result;
    } catch (error) {
      logger.error('Error identifying risks:', error);
      return this.mockRisks();
    }
  }

  /**
   * 合规性检查
   */
  async checkCompliance(contractText) {
    if (!this.openai) {
      return this.mockCompliance();
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `You are a legal compliance expert. Check if the contract complies with:
- Taiwan Contract Law (台灣民法)
- Consumer Protection Act
- Personal Information Protection Act
- Labor Standards Act (if applicable)
- Industry-specific regulations
Format as JSON with compliance status and issues.`
          },
          {
            role: 'user',
            content: `Check compliance for this contract:\n\n${contractText.substring(0, 8000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1500
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result;
    } catch (error) {
      logger.error('Error checking compliance:', error);
      return this.mockCompliance();
    }
  }

  /**
   * 提取义务和责任
   */
  async extractObligations(contractText) {
    if (!this.openai) {
      return this.mockObligations();
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: `Extract all obligations and responsibilities from the contract.
Categorize by party (our company vs. counterparty) and include:
- What needs to be done
- Timeline/deadline
- Conditions
- Penalties for non-compliance
Format as JSON.`
          },
          {
            role: 'user',
            content: `Extract obligations from this contract:\n\n${contractText.substring(0, 8000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 1500
      });

      const result = JSON.parse(response.choices[0].message.content);
      return result;
    } catch (error) {
      logger.error('Error extracting obligations:', error);
      return this.mockObligations();
    }
  }

  /**
   * 生成合同摘要
   */
  async generateSummary(contractText) {
    if (!this.openai) {
      return {
        brief: '这是一份供应链合作合同，包含标准条款和条件。',
        parties: ['甲方', '乙方'],
        effectiveDate: new Date().toISOString(),
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
      };
    }

    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4',
        messages: [
          {
            role: 'system',
            content: 'Provide a concise summary of the contract including: parties involved, purpose, key dates, main terms, and total value if mentioned. Format as JSON.'
          },
          {
            role: 'user',
            content: `Summarize this contract:\n\n${contractText.substring(0, 8000)}`
          }
        ],
        temperature: 0.3,
        max_tokens: 500
      });

      return JSON.parse(response.choices[0].message.content);
    } catch (error) {
      logger.error('Error generating summary:', error);
      return { brief: 'Unable to generate summary' };
    }
  }

  /**
   * 计算整体风险分数
   */
  calculateOverallRisk(risks) {
    if (!risks || risks.length === 0) return 0.2;

    const severityScores = {
      low: 0.25,
      medium: 0.5,
      high: 0.75,
      critical: 1.0
    };

    const totalScore = risks.reduce((sum, risk) => {
      return sum + (severityScores[risk.severity] || 0.5);
    }, 0);

    return Math.min(totalScore / risks.length, 1.0);
  }

  /**
   * 生成建议
   */
  generateRecommendations(risks, compliance) {
    const recommendations = [];

    // 基于风险的建议
    const criticalRisks = risks.filter(r => r.severity === 'critical');
    const highRisks = risks.filter(r => r.severity === 'high');

    if (criticalRisks.length > 0) {
      recommendations.push({
        priority: 'critical',
        title: '立即处理严重风险',
        description: `发现 ${criticalRisks.length} 个严重风险，建议在签署前解决`,
        action: 'Review and renegotiate critical terms'
      });
    }

    if (highRisks.length > 0) {
      recommendations.push({
        priority: 'high',
        title: '评估高风险条款',
        description: `发现 ${highRisks.length} 个高风险项目，需要法律审查`,
        action: 'Seek legal counsel before proceeding'
      });
    }

    // 基于合规性的建议
    if (compliance.issues && compliance.issues.length > 0) {
      recommendations.push({
        priority: 'high',
        title: '合规性问题',
        description: `发现 ${compliance.issues.length} 个合规性问题`,
        action: 'Address compliance issues before signing'
      });
    }

    if (recommendations.length === 0) {
      recommendations.push({
        priority: 'low',
        title: '合同风险可控',
        description: '未发现重大风险，可以考虑签署',
        action: 'Proceed with standard approval process'
      });
    }

    return recommendations;
  }

  // Mock 数据方法
  mockKeyTerms() {
    return [
      {
        term: 'Payment Terms',
        description: '净 30 天付款',
        clause: 'Article 5.1'
      },
      {
        term: 'Delivery Terms',
        description: 'FOB 台北港',
        clause: 'Article 3.2'
      },
      {
        term: 'Warranty',
        description: '12 个月产品保固',
        clause: 'Article 7.1'
      }
    ];
  }

  mockRisks() {
    return [
      {
        type: 'financial',
        description: '付款条件可能导致现金流压力',
        severity: 'medium',
        mitigation: '协商延长付款期限'
      },
      {
        type: 'operational',
        description: '交货时间过于紧迫',
        severity: 'high',
        mitigation: '评估生产能力并申请延期'
      }
    ];
  }

  mockCompliance() {
    return {
      overallStatus: 'compliant',
      issues: [],
      recommendations: ['添加数据保护条款']
    };
  }

  mockObligations() {
    return {
      ourObligations: [
        {
          description: '按时交付产品',
          deadline: '签约后 30 天',
          penalty: '延迟每日 1% 罚款'
        }
      ],
      theirObligations: [
        {
          description: '验收并付款',
          deadline: '交付后 30 天',
          penalty: '无'
        }
      ]
    };
  }

  /**
   * 比较两份合同
   */
  async compareContracts(filePath1, filePath2) {
    try {
      const [contract1, contract2] = await Promise.all([
        this.analyzeContract(filePath1),
        this.analyzeContract(filePath2)
      ]);

      return {
        contract1Summary: contract1.summary,
        contract2Summary: contract2.summary,
        riskComparison: {
          contract1Risk: contract1.overallRiskScore,
          contract2Risk: contract2.overallRiskScore,
          difference: Math.abs(contract1.overallRiskScore - contract2.overallRiskScore)
        },
        keyDifferences: this.findKeyDifferences(contract1, contract2)
      };
    } catch (error) {
      logger.error('Error comparing contracts:', error);
      throw error;
    }
  }

  /**
   * 找出关键差异
   */
  findKeyDifferences(contract1, contract2) {
    // 简化版本，实际应该使用更复杂的比较算法
    return [
      {
        aspect: 'Risk Level',
        contract1: contract1.overallRiskScore,
        contract2: contract2.overallRiskScore
      },
      {
        aspect: 'Number of Risks',
        contract1: contract1.risks.length,
        contract2: contract2.risks.length
      }
    ];
  }
}

module.exports = ContractAnalysisService;

