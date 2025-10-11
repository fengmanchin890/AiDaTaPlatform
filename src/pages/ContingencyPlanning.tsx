import React, { useState } from 'react';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  AlertTriangle,
  Lightbulb,
  Clock,
  DollarSign,
  MapPin,
  Phone,
  Mail,
  FileText,
  Download,
  Save,
  Send,
  Brain,
  Shield,
  Zap,
  TrendingUp
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ContingencyPlan {
  id: string;
  name: string;
  riskScenario: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  businessType: string;
  location: string;
  plan: string;
  executionSteps: ExecutionStep[];
  costAssessment: CostAssessment;
  localResources: LocalResources;
  effectiveness: number;
  timestamp: string;
}

interface ExecutionStep {
  phase: string;
  timeframe: string;
  steps: string[];
}

interface CostAssessment {
  estimatedCost: {
    min: number;
    max: number;
  };
  currency: string;
  costBreakdown: {
    inventory: number;
    logistics: number;
    communication: number;
    contingency: number;
  };
  roi: {
    timeframe: string;
    expectedReturn: number;
  };
}

interface LocalResources {
  location: string;
  resources: {
    suppliers: string[];
    logistics: string[];
    government: string[];
    financial: string[];
  };
  contactInfo: {
    emergency: string;
    business: string;
    government: string;
  };
}

const ContingencyPlanning: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<ContingencyPlan | null>(null);
  const [formData, setFormData] = useState({
    riskScenario: '',
    context: '',
    businessType: 'retail',
    location: '台北市',
    urgency: 'medium' as 'low' | 'medium' | 'high' | 'critical'
  });

  const riskScenarios = [
    { value: 'supplier_disruption', label: '供應商中斷' },
    { value: 'natural_disaster', label: '自然災害' },
    { value: 'logistics_delay', label: '物流延遲' },
    { value: 'demand_surge', label: '需求激增' },
    { value: 'quality_issue', label: '品質問題' },
    { value: 'cyber_attack', label: '網路攻擊' }
  ];

  const businessTypes = [
    { value: 'retail', label: '零售業' },
    { value: 'manufacturing', label: '製造業' },
    { value: 'food_beverage', label: '餐飲業' },
    { value: 'logistics', label: '物流業' },
    { value: 'technology', label: '科技業' },
    { value: 'healthcare', label: '醫療業' }
  ];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const generateContingencyPlan = async () => {
    if (!formData.riskScenario || !formData.context) {
      toast.error('請填寫風險情境和背景資訊');
      return;
    }

    setIsGenerating(true);
    try {
      // Mock API call - in production, call the backend
      await new Promise(resolve => setTimeout(resolve, 3000));

      const mockPlan: ContingencyPlan = {
        id: `plan_${Date.now()}`,
        name: `${formData.riskScenario}_${formData.businessType}_應急規劃`,
        riskScenario: formData.riskScenario,
        urgency: formData.urgency,
        businessType: formData.businessType,
        location: formData.location,
        plan: generateMockPlanContent(formData),
        executionSteps: [
          {
            phase: 'immediate',
            timeframe: '24小時內',
            steps: [
              '評估當前庫存狀況和供應商狀態',
              '聯繫主要供應商確認供貨狀況',
              '啟動應急溝通機制通知客戶',
              '評估替代供應商的可用性',
              '制定臨時庫存分配策略'
            ]
          },
          {
            phase: 'short_term',
            timeframe: '1-2週',
            steps: [
              '與備用供應商建立臨時合作關係',
              '調整生產計劃和庫存管理策略',
              '實施客戶溝通和服務調整方案',
              '啟動成本控制措施',
              '監控市場變化並調整策略'
            ]
          },
          {
            phase: 'medium_term',
            timeframe: '1-3個月',
            steps: [
              '建立供應商多元化長期策略',
              '實施供應鏈風險監控系統',
              '優化庫存管理和配送網路',
              '建立長期合作夥伴關係',
              '制定業務持續性計劃'
            ]
          }
        ],
        costAssessment: {
          estimatedCost: {
            min: 500000,
            max: 1500000
          },
          currency: 'TWD',
          costBreakdown: {
            inventory: 150000,
            logistics: 200000,
            communication: 50000,
            contingency: 100000
          },
          roi: {
            timeframe: '6-12個月',
            expectedReturn: 2250000
          }
        },
        localResources: {
          location: formData.location,
          resources: {
            suppliers: [
              '台灣製造業供應商網絡',
              '新竹科學園區科技供應商',
              '台中精密機械供應商',
              '高雄石化供應商'
            ],
            logistics: [
              '黑貓宅急便緊急配送服務',
              '7-11 便利商店配送網絡',
              '台灣鐵路貨運服務',
              '高雄港海運服務'
            ],
            government: [
              '經濟部中小企業處',
              '交通部物流支援',
              '地方政府產業輔導',
              '台灣貿易中心'
            ],
            financial: [
              '中小企業信用保證基金',
              '台灣銀行緊急融資',
              '政府紓困貸款',
              '產業升級轉型貸款'
            ]
          },
          contactInfo: {
            emergency: '02-2343-1234',
            business: '0800-000-123',
            government: '02-2396-1234'
          }
        },
        effectiveness: 0.85,
        timestamp: new Date().toISOString()
      };

      setGeneratedPlan(mockPlan);
      toast.success('應急規劃生成成功！');
    } catch (error) {
      console.error('Failed to generate contingency plan:', error);
      toast.error('應急規劃生成失敗');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateMockPlanContent = (data: typeof formData) => {
    return `
# ${data.riskScenario} 應急規劃

## 情境分析
${data.context}

## 立即行動方案（24小時內）
1. **緊急評估**：立即評估當前供應鏈狀況和影響範圍
2. **供應商聯絡**：聯繫所有主要供應商確認供貨狀況
3. **客戶溝通**：通知客戶可能的延遲情況和替代方案
4. **庫存盤點**：詳細盤點現有庫存並制定分配策略

## 短期策略（1-2週）
1. **供應商多元化**：快速建立與備用供應商的合作關係
2. **生產調整**：調整生產計劃以適應新的供應狀況
3. **成本控制**：實施臨時成本控制措施
4. **市場監控**：密切監控市場變化並及時調整策略

## 中期規劃（1-3個月）
1. **系統建設**：建立完善的供應鏈風險監控系統
2. **關係建立**：與多家供應商建立長期合作關係
3. **流程優化**：優化庫存管理和配送網路
4. **持續改進**：制定業務持續性計劃和定期檢討機制

## 台灣在地化建議
- 利用台灣密集的物流網路，建立區域配送中心
- 建立颱風季節的應急庫存策略
- 確保符合台灣個資法和食品安全法規
- 與台灣本地供應商建立長期合作關係
    `;
  };

  const savePlan = () => {
    if (!generatedPlan) return;
    
    // Mock save functionality
    toast.success('應急規劃已保存');
  };

  const downloadPlan = () => {
    if (!generatedPlan) return;
    
    const content = `
應急規劃報告
================

規劃名稱: ${generatedPlan.name}
風險情境: ${generatedPlan.riskScenario}
業務類型: ${generatedPlan.businessType}
地點: ${generatedPlan.location}
緊急程度: ${generatedPlan.urgency}
生成時間: ${new Date(generatedPlan.timestamp).toLocaleString('zh-TW')}

${generatedPlan.plan}
    `;
    
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${generatedPlan.name}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    toast.success('應急規劃已下載');
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'high': return 'text-orange-600 bg-orange-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">AI 應急規劃生成器</h1>
          <p className="text-gray-600">TaiResilient AI - 智能應急規劃與風險應對</p>
        </div>
        <div className="flex items-center space-x-2">
          <Brain className="h-6 w-6 text-blue-500" />
          <span className="text-sm text-gray-500">Powered by LLaMA 3</span>
        </div>
      </div>

      {/* Planning Form */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">風險情境設定</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                風險情境 *
              </label>
              <select
                name="riskScenario"
                value={formData.riskScenario}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">選擇風險情境</option>
                {riskScenarios.map(scenario => (
                  <option key={scenario.value} value={scenario.value}>
                    {scenario.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                業務類型
              </label>
              <select
                name="businessType"
                value={formData.businessType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {businessTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                地點
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="例如：台北市、新竹市..."
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                緊急程度
              </label>
              <select
                name="urgency"
                value={formData.urgency}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="low">低</option>
                <option value="medium">中</option>
                <option value="high">高</option>
                <option value="critical">緊急</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              背景資訊 *
            </label>
            <textarea
              name="context"
              value={formData.context}
              onChange={handleInputChange}
              rows={8}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="請詳細描述當前情況、影響範圍、時間緊迫性等..."
            />
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={generateContingencyPlan}
            disabled={isGenerating || !formData.riskScenario || !formData.context}
            className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isGenerating ? (
              <>
                <LoadingSpinner size="sm" />
                <span className="ml-2">AI 生成中...</span>
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                生成應急規劃
              </>
            )}
          </button>
        </div>
      </Card>

      {/* Generated Plan */}
      {generatedPlan && (
        <Card>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">{generatedPlan.name}</h3>
              <div className="flex items-center space-x-4 mt-2">
                <Badge variant="info">{generatedPlan.riskScenario}</Badge>
                <Badge className={getUrgencyColor(generatedPlan.urgency)}>
                  {generatedPlan.urgency === 'critical' ? '緊急' : 
                   generatedPlan.urgency === 'high' ? '高' :
                   generatedPlan.urgency === 'medium' ? '中' : '低'}
                </Badge>
                <span className="text-sm text-gray-500">
                  效果預期: {(generatedPlan.effectiveness * 100).toFixed(0)}%
                </span>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={savePlan}
                className="flex items-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
              >
                <Save className="h-4 w-4 mr-2" />
                保存
              </button>
              <button
                onClick={downloadPlan}
                className="flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                <Download className="h-4 w-4 mr-2" />
                下載
              </button>
            </div>
          </div>

          {/* Plan Content */}
          <div className="prose max-w-none">
            <pre className="whitespace-pre-wrap text-sm text-gray-700 bg-gray-50 p-4 rounded-lg">
              {generatedPlan.plan}
            </pre>
          </div>

          {/* Execution Steps */}
          <div className="mt-8">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">執行步驟</h4>
            <div className="space-y-6">
              {generatedPlan.executionSteps.map((step, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-gray-900">{step.phase === 'immediate' ? '立即行動' : 
                                                              step.phase === 'short_term' ? '短期策略' : '中期規劃'}</h5>
                    <Badge variant="info">{step.timeframe}</Badge>
                  </div>
                  <ul className="space-y-2">
                    {step.steps.map((action, actionIndex) => (
                      <li key={actionIndex} className="flex items-start">
                        <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xs font-medium mr-3 mt-0.5">
                          {actionIndex + 1}
                        </span>
                        <span className="text-sm text-gray-700">{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Cost Assessment */}
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-3 flex items-center">
                <DollarSign className="h-4 w-4 mr-2" />
                成本評估
              </h5>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">預估成本</span>
                  <span className="text-sm font-medium">
                    NT$ {generatedPlan.costAssessment.estimatedCost.min.toLocaleString()} - 
                    {generatedPlan.costAssessment.estimatedCost.max.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">預期回報</span>
                  <span className="text-sm font-medium text-green-600">
                    NT$ {generatedPlan.costAssessment.roi.expectedReturn.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">回報期</span>
                  <span className="text-sm font-medium">{generatedPlan.costAssessment.roi.timeframe}</span>
                </div>
              </div>
            </div>

            <div className="border border-gray-200 rounded-lg p-4">
              <h5 className="font-medium text-gray-900 mb-3 flex items-center">
                <MapPin className="h-4 w-4 mr-2" />
                台灣在地資源
              </h5>
              <div className="space-y-2">
                <div>
                  <span className="text-sm font-medium text-gray-900">緊急聯絡</span>
                  <p className="text-sm text-gray-600">{generatedPlan.localResources.contactInfo.emergency}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-900">政府支援</span>
                  <p className="text-sm text-gray-600">{generatedPlan.localResources.contactInfo.government}</p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-900">商業諮詢</span>
                  <p className="text-sm text-gray-600">{generatedPlan.localResources.contactInfo.business}</p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default ContingencyPlanning;
