import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  Search,
  Filter,
  Download,
  Eye,
  Calendar,
  Database,
  User,
} from 'lucide-react';

const Datasets: React.FC = () => {
  const { datasets, fetchDatasets, loading } = useData();
  const [filteredDatasets, setFilteredDatasets] = useState(datasets);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedSensitivity, setSelectedSensitivity] = useState('');

  useEffect(() => {
    fetchDatasets();
  }, []);

  useEffect(() => {
    let filtered = datasets;

    if (searchTerm) {
      filtered = filtered.filter(dataset =>
        dataset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dataset.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        dataset.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    if (selectedCategory) {
      filtered = filtered.filter(dataset => dataset.category === selectedCategory);
    }

    if (selectedSensitivity) {
      filtered = filtered.filter(dataset => dataset.sensitivity_level === selectedSensitivity);
    }

    setFilteredDatasets(filtered);
  }, [datasets, searchTerm, selectedCategory, selectedSensitivity]);

  const categories = [
    'healthcare', 'transportation', 'finance', 'education', 'environment', 'other'
  ];
  
  const sensitivityLevels = [
    'public', 'internal', 'confidential', 'restricted'
  ];

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">資料集</h1>
          <p className="text-gray-600">探索並存取來自台灣各地的 AI 資料集</p>
        </div>
        <Link
          to="/upload"
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center space-x-2"
        >
          <Database className="h-4 w-4" />
          <span>上傳資料集</span>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="搜尋資料集..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">所有類別</option>
            {categories.map(category => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={selectedSensitivity}
            onChange={(e) => setSelectedSensitivity(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">所有敏感度等級</option>
            {sensitivityLevels.map(level => (
              <option key={level} value={level}>
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </option>
            ))}
          </select>

          <button className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors duration-200">
            <Filter className="h-4 w-4 mr-2" />
            進階篩選
          </button>
        </div>
      </Card>

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <p className="text-gray-600">
          顯示 {filteredDatasets.length} 個資料集，共 {datasets.length} 個
        </p>
      </div>

      {/* Dataset Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDatasets.map((dataset) => (
          <Card key={dataset.id} className="hover:shadow-lg transition-shadow duration-200">
            <div className="space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {dataset.name}
                  </h3>
                  <p className="text-gray-600 text-sm line-clamp-3">
                    {dataset.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">{dataset.category || '未分类'}</Badge>
                {dataset.sensitivity_level && (
                  <Badge 
                    variant={
                      dataset.sensitivity_level === 'public' ? 'success' :
                      dataset.sensitivity_level === 'internal' ? 'info' :
                      dataset.sensitivity_level === 'confidential' ? 'warning' : 'danger'
                    }
                  >
                    {dataset.sensitivity_level}
                  </Badge>
                )}
                {(dataset.tags || []).map(tag => (
                  <Badge key={tag} variant="secondary" size="sm">
                    {tag}
                  </Badge>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                <div className="flex items-center">
                  <Database className="h-4 w-4 mr-1" />
                  {dataset.size || dataset.size_bytes ? formatFileSize(dataset.size_bytes || 0) : '未知大小'}
                </div>
                <div className="flex items-center">
                  <Download className="h-4 w-4 mr-1" />
                  {dataset.download_count || dataset.downloadCount || 0} 次下載
                </div>
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-1" />
                  {dataset.created_by_name || dataset.provider || '未知'}
                </div>
                <div className="flex items-center">
                  <Calendar className="h-4 w-4 mr-1" />
                  {dataset.created_at ? formatDate(dataset.created_at) : (dataset.lastUpdated || '未知')}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                <Link
                  to={`/datasets/${dataset.id}`}
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center"
                >
                  <Eye className="h-4 w-4 mr-1" />
                  查看詳情
                </Link>
                
                {(dataset.access_control?.public || dataset.privacy === 'public') && (
                  <button className="text-emerald-600 hover:text-emerald-700 font-medium text-sm flex items-center">
                    <Download className="h-4 w-4 mr-1" />
                    下載
                  </button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {filteredDatasets.length === 0 && (
        <Card>
          <div className="text-center py-12">
            <Database className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">未找到資料集</h3>
            <p className="text-gray-500">請嘗試調整您的搜尋或篩選條件</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default Datasets;