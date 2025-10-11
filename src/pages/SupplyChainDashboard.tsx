import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  Truck,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Shield,
  Clock,
  MapPin,
  Thermometer,
  CloudRain,
  Wind,
  Package,
  Factory,
  Users,
  DollarSign,
  BarChart3,
  RefreshCw,
  Settings,
  Bell
} from 'lucide-react';
import toast from 'react-hot-toast';

interface SupplyChainData {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  riskLevel: 'low' | 'medium' | 'high';
  lastUpdated: string;
  metrics: {
    onTimeDelivery: number;
    inventoryLevel: number;
    costEfficiency: number;
    supplierReliability: number;
  };
  alerts: Alert[];
  taiwanData: TaiwanData;
}

interface Alert {
  id: string;
  type: 'weather' | 'logistics' | 'supplier' | 'demand';
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: string;
  actionRequired: boolean;
}

interface TaiwanData {
  weather: {
    temperature: number;
    humidity: number;
    condition: string;
    riskLevel: string;
  };
  logistics: {
    status: string;
    delays: number;
    congestion: string;
  };
  traffic: {
    incidents: number;
    congestion: string;
  };
  typhoon: {
    active: boolean;
    riskLevel: string;
  };
}

const SupplyChainDashboard: React.FC = () => {
  const { user } = useAuth();
  const [supplyChains, setSupplyChains] = useState<SupplyChainData[]>([]);
  const [selectedChain, setSelectedChain] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [riskPredictions, setRiskPredictions] = useState<any>(null);

  useEffect(() => {
    fetchSupplyChainData();
  }, []);

  const fetchSupplyChainData = async () => {
    try {
      setLoading(true);
      // Mock data - in production, fetch from backend
      const mockData: SupplyChainData[] = [
        {
          id: 'sc-001',
          name: '台灣咖啡供應鏈',
          status: 'warning',
          riskLevel: 'medium',
          lastUpdated: new Date().toISOString(),
          metrics: {
            onTimeDelivery: 87,
            inventoryLevel: 65,
            costEfficiency: 78,
            supplierReliability: 92
          },
          alerts: [
            {
              id: 'alert-1',
              type: 'weather',
              severity: 'medium',
              message: '颱風警報：可能影響南部供應商配送',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
              actionRequired: true
            },
            {
              id: 'alert-2',
              type: 'supplier',
              severity: 'low',
              message: '供應商A庫存不足，建議尋找備用供應商',
              timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
              actionRequired: false
            }
          ],
          taiwanData: {
            weather: {
              temperature: 28,
              humidity: 75,
              condition: '多雲',
              riskLevel: 'medium'
            },
            logistics: {
              status: 'normal',
              delays: 3,
              congestion: 'low'
            },
            traffic: {
              incidents: 2,
              congestion: 'medium'
            },
            typhoon: {
              active: true,
              riskLevel: 'high'
            }
          }
        },
        {
          id: 'sc-002',
          name: '電子零件供應鏈',
          status: 'healthy',
          riskLevel: 'low',
          lastUpdated: new Date().toISOString(),
          metrics: {
            onTimeDelivery: 95,
            inventoryLevel: 78,
            costEfficiency: 85,
            supplierReliability: 96
          },
          alerts: [],
          taiwanData: {
            weather: {
              temperature: 26,
              humidity: 68,
              condition: '晴朗',
              riskLevel: 'low'
            },
            logistics: {
              status: 'normal',
              delays: 1,
              congestion: 'low'
            },
            traffic: {
              incidents: 0,
              congestion: 'low'
            },
            typhoon: {
              active: false,
              riskLevel: 'low'
            }
          }
        }
      ];

      setSupplyChains(mockData);
      if (mockData.length > 0) {
        setSelectedChain(mockData[0].id);
      }
    } catch (error) {
      console.error('Failed to fetch supply chain data:', error);
      toast.error('無法載入供應鏈數據');
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    try {
      await fetchSupplyChainData();
      await fetchRiskPredictions();
      toast.success('數據已更新');
    } catch (error) {
      toast.error('數據更新失敗');
    } finally {
      setRefreshing(false);
    }
  };

  const fetchRiskPredictions = async () => {
    try {
      // Mock risk prediction data
      const mockPrediction = {
        overallRisk: 'medium',
        predictions: [
          { period: '24小時', risk: 'low', confidence: 0.85 },
          { period: '7天', risk: 'medium', confidence: 0.72 },
          { period: '30天', risk: 'medium', confidence: 0.68 }
        ],
        factors: [
          { factor: '天氣風險', impact: 0.6, trend: 'increasing' },
          { factor: '供應商風險', impact: 0.3, trend: 'stable' },
          { factor: '物流風險', impact: 0.4, trend: 'decreasing' },
          { factor: '需求風險', impact: 0.2, trend: 'stable' }
        ]
      };
      setRiskPredictions(mockPrediction);
    } catch (error) {
      console.error('Failed to fetch risk predictions:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'critical': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'low': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'high': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const selectedChainData = supplyChains.find(chain => chain.id === selectedChain);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">供應鏈監控儀表板</h1>
          <p className="text-gray-600">TaiResilient AI - 智能供應鏈風險管理</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={refreshData}
            disabled={refreshing}
            className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            刷新數據
          </button>
          <button className="flex items-center px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
            <Settings className="h-4 w-4 mr-2" />
            設定
          </button>
        </div>
      </div>

      {/* Supply Chain Selector */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold">選擇供應鏈</h3>
          <Bell className="h-5 w-5 text-gray-400" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {supplyChains.map((chain) => (
            <div
              key={chain.id}
              onClick={() => setSelectedChain(chain.id)}
              className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                selectedChain === chain.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium text-gray-900">{chain.name}</h4>
                <Badge variant={chain.status === 'healthy' ? 'success' : chain.status === 'warning' ? 'warning' : 'danger'}>
                  {chain.status === 'healthy' ? '健康' : chain.status === 'warning' ? '警告' : '嚴重'}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>風險等級</span>
                <Badge variant={chain.riskLevel === 'low' ? 'success' : chain.riskLevel === 'medium' ? 'warning' : 'danger'}>
                  {chain.riskLevel === 'low' ? '低' : chain.riskLevel === 'medium' ? '中' : '高'}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {selectedChainData && (
        <>
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-l-4 border-l-green-500">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Truck className="h-8 w-8 text-green-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">準時配送率</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedChainData.metrics.onTimeDelivery}%</p>
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-blue-500">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Package className="h-8 w-8 text-blue-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">庫存水準</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedChainData.metrics.inventoryLevel}%</p>
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-purple-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">成本效率</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedChainData.metrics.costEfficiency}%</p>
                </div>
              </div>
            </Card>

            <Card className="border-l-4 border-l-amber-500">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Shield className="h-8 w-8 text-amber-500" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">供應商可靠性</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedChainData.metrics.supplierReliability}%</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Taiwan Data & Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Taiwan Real-time Data */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">台灣實時數據</h3>
              <div className="space-y-4">
                {/* Weather */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <CloudRain className="h-5 w-5 text-blue-500 mr-2" />
                    <span className="text-sm font-medium">天氣狀況</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{selectedChainData.taiwanData.weather.temperature}°C</p>
                    <p className="text-xs text-gray-500">{selectedChainData.taiwanData.weather.condition}</p>
                  </div>
                </div>

                {/* Logistics */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Truck className="h-5 w-5 text-green-500 mr-2" />
                    <span className="text-sm font-medium">物流狀況</span>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold">{selectedChainData.taiwanData.logistics.status}</p>
                    <p className="text-xs text-gray-500">{selectedChainData.taiwanData.logistics.delays} 延遲</p>
                  </div>
                </div>

                {/* Typhoon */}
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Wind className="h-5 w-5 text-red-500 mr-2" />
                    <span className="text-sm font-medium">颱風警報</span>
                  </div>
                  <div className="text-right">
                    <Badge variant={selectedChainData.taiwanData.typhoon.active ? 'danger' : 'success'}>
                      {selectedChainData.taiwanData.typhoon.active ? '活躍' : '無'}
                    </Badge>
                  </div>
                </div>
              </div>
            </Card>

            {/* Alerts */}
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">風險警報</h3>
              <div className="space-y-3">
                {selectedChainData.alerts.length > 0 ? (
                  selectedChainData.alerts.map((alert) => (
                    <div key={alert.id} className="flex items-start p-3 bg-red-50 border-l-4 border-red-400 rounded-r-lg">
                      <AlertTriangle className="h-5 w-5 text-red-500 mr-3 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <Badge variant={alert.severity === 'high' ? 'danger' : alert.severity === 'medium' ? 'warning' : 'info'}>
                            {alert.severity === 'high' ? '高' : alert.severity === 'medium' ? '中' : '低'}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(alert.timestamp).toLocaleString('zh-TW')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-900 mt-1">{alert.message}</p>
                        {alert.actionRequired && (
                          <button className="text-xs text-red-600 hover:text-red-800 mt-1">
                            需要處理
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Shield className="h-12 w-12 mx-auto mb-3 text-green-500" />
                    <p>目前沒有風險警報</p>
                  </div>
                )}
              </div>
            </Card>
          </div>

          {/* Risk Predictions */}
          {riskPredictions && (
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">AI 風險預測</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {riskPredictions.predictions.map((prediction: any, index: number) => (
                  <div key={index} className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">{prediction.period}</span>
                      <Badge variant={prediction.risk === 'low' ? 'success' : prediction.risk === 'medium' ? 'warning' : 'danger'}>
                        {prediction.risk === 'low' ? '低風險' : prediction.risk === 'medium' ? '中風險' : '高風險'}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500">信心度: {(prediction.confidence * 100).toFixed(0)}%</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
};

export default SupplyChainDashboard;
