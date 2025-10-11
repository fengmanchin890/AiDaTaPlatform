import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  Database,
  Shield,
  TrendingUp,
  Download,
  Upload,
  Clock,
  CheckCircle,
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { datasets, accessRequests, fetchDatasets, fetchAccessRequests, loading } = useData();
  const [stats, setStats] = useState({
    totalDatasets: 0,
    pendingRequests: 0,
    approvedRequests: 0,
    totalDownloads: 0,
  });

  useEffect(() => {
    fetchDatasets();
    fetchAccessRequests();
  }, []);

  useEffect(() => {
    setStats({
      totalDatasets: Array.isArray(datasets) ? datasets.length : 0,
      pendingRequests: Array.isArray(accessRequests) ? accessRequests.filter(req => req.status === 'pending').length : 0,
      approvedRequests: Array.isArray(accessRequests) ? accessRequests.filter(req => req.status === 'approved').length : 0,
      totalDownloads: Array.isArray(datasets) ? datasets.reduce((sum, dataset) => sum + (dataset.download_count || 0), 0) : 0,
    });
  }, [datasets, accessRequests]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return '早安';
    if (hour < 17) return '午安';
    return '晚安';
  };

  const recentDatasets = Array.isArray(datasets) ? datasets.slice(0, 5) : [];
  const recentRequests = Array.isArray(accessRequests) ? accessRequests.slice(0, 5) : [];

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-emerald-600 rounded-lg p-6 text-white">
        <h1 className="text-2xl font-bold">
          {getGreeting()}, {user?.name}!
        </h1>
        <p className="mt-2 text-blue-100">
          歡迎使用台灣 AI 資料平台。以下是您今天的資料動態。
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="border-l-4 border-l-blue-500">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Database className="h-8 w-8 text-blue-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">總資料集數</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDatasets}</p>
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-amber-500">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-amber-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">待審核請求</p>
              <p className="text-2xl font-bold text-gray-900">{stats.pendingRequests}</p>
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-emerald-500">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">已核准請求</p>
              <p className="text-2xl font-bold text-gray-900">{stats.approvedRequests}</p>
            </div>
          </div>
        </Card>

        <Card className="border-l-4 border-l-purple-500">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Download className="h-8 w-8 text-purple-500" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">總下載次數</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalDownloads}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Datasets */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">最近的資料集</h3>
            <Database className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {recentDatasets.length > 0 ? (
              recentDatasets.map((dataset) => (
                <div key={dataset.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 truncate">{dataset.name}</p>
                    <p className="text-sm text-gray-500">{dataset.category}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Badge 
                      variant={
                        dataset.sensitivity_level === 'public' ? 'success' :
                        dataset.sensitivity_level === 'internal' ? 'info' :
                        dataset.sensitivity_level === 'confidential' ? 'warning' : 'danger'
                      }
                    >
                      {dataset.sensitivity_level}
                    </Badge>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">未找到資料集</p>
            )}
          </div>
        </Card>

        {/* Recent Access Requests */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">最近的存取請求</h3>
            <Shield className="h-5 w-5 text-gray-400" />
          </div>
          <div className="space-y-4">
            {recentRequests.length > 0 ? (
              recentRequests.map((request) => (
                <div key={request.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 truncate">{request.dataset_name}</p>
                    <p className="text-sm text-gray-500">{request.user_name}</p>
                  </div>
                  <Badge 
                    variant={
                      request.status === 'pending' ? 'warning' :
                      request.status === 'approved' ? 'success' : 'danger'
                    }
                  >
                    {request.status}
                  </Badge>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-center py-8">未找到存取請求</p>
            )}
          </div>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="flex flex-col items-center p-4 text-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Upload className="h-8 w-8 text-blue-500 mb-2" />
            <span className="text-sm font-medium text-gray-900">上傳資料集</span>
          </button>
          
          <button className="flex flex-col items-center p-4 text-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Database className="h-8 w-8 text-emerald-500 mb-2" />
            <span className="text-sm font-medium text-gray-900">瀏覽資料</span>
          </button>
          
          <button className="flex flex-col items-center p-4 text-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Shield className="h-8 w-8 text-amber-500 mb-2" />
            <span className="text-sm font-medium text-gray-900">管理存取權限</span>
          </button>
          
          <button className="flex flex-col items-center p-4 text-center border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <TrendingUp className="h-8 w-8 text-purple-500 mb-2" />
            <span className="text-sm font-medium text-gray-900">查看分析</span>
          </button>
        </div>
      </Card>
    </div>
  );
};

export default Dashboard;