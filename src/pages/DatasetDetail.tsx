import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { Dataset } from '../types/data';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  ArrowLeft,
  Download,
  Shield,
  Calendar,
  User,
  Database,
  FileText,
  Lock,
  Globe,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';

const DatasetDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { createAccessRequest } = useData();
  const [dataset, setDataset] = useState<Dataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAccessModal, setShowAccessModal] = useState(false);
  const [accessPurpose, setAccessPurpose] = useState('');
  const [submittingRequest, setSubmittingRequest] = useState(false);

  useEffect(() => {
    if (id) {
      fetchDataset(id);
    }
  }, [id]);

  const fetchDataset = async (datasetId: string) => {
    setLoading(true);
    try {
      // Mock data for demo - replace with actual API call
      const mockDataset: Dataset = {
        id: datasetId,
        name: 'Taiwan Traffic Flow Dataset',
        description: 'Comprehensive traffic flow data collected from major highways and urban areas across Taiwan. Includes vehicle counts, speed measurements, and traffic density patterns over multiple time periods.',
        category: 'transportation',
        sensitivity_level: 'internal',
        size_bytes: 2147483648, // 2GB
        file_count: 156,
        created_at: '2024-01-15T08:00:00Z',
        updated_at: '2024-01-20T14:30:00Z',
        created_by: 'user-123',
        created_by_name: 'Dr. Chen Wei-Ming',
        tags: ['traffic', 'transportation', 'taiwan', 'real-time', 'highways'],
        download_count: 24,
        access_requests_count: 8,
        fields: [
          { name: 'timestamp', type: 'datetime', description: 'When the measurement was taken', is_pii: false },
          { name: 'location_id', type: 'string', description: 'Unique identifier for measurement location', is_pii: false },
          { name: 'vehicle_count', type: 'integer', description: 'Number of vehicles detected', is_pii: false },
          { name: 'average_speed', type: 'float', description: 'Average speed in km/h', is_pii: false },
          { name: 'traffic_density', type: 'float', description: 'Traffic density score (0-1)', is_pii: false },
        ],
        consent: {
          type: 'implicit',
          purpose: 'Traffic analysis and urban planning research',
          retention_period: '5 years'
        },
        provenance: {
          source: 'Taiwan Department of Transportation',
          collection_method: 'Automated traffic sensors and cameras',
          last_updated: '2024-01-20T14:30:00Z'
        },
        access_control: {
          public: false,
          approved_organizations: ['National Taiwan University', 'Academia Sinica'],
          requires_approval: true
        }
      };
      setDataset(mockDataset);
    } catch (error) {
      toast.error('Failed to load dataset details');
    } finally {
      setLoading(false);
    }
  };

  const handleAccessRequest = async () => {
    if (!dataset || !accessPurpose.trim()) return;
    
    setSubmittingRequest(true);
    try {
      const success = await createAccessRequest(dataset.id, accessPurpose);
      if (success) {
        setShowAccessModal(false);
        setAccessPurpose('');
      }
    } finally {
      setSubmittingRequest(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getSensitivityIcon = (level: string) => {
    switch (level) {
      case 'public': return <Globe className="h-4 w-4" />;
      case 'internal': return <Shield className="h-4 w-4" />;
      case 'confidential': return <Lock className="h-4 w-4" />;
      case 'restricted': return <AlertTriangle className="h-4 w-4" />;
      default: return <Shield className="h-4 w-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!dataset) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">Dataset not found</p>
        <Link to="/datasets" className="text-blue-600 hover:text-blue-700 mt-2 inline-block">
          Back to Datasets
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Link
          to="/datasets"
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Datasets
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Info */}
          <Card>
            <div className="space-y-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{dataset.name}</h1>
                <p className="text-gray-600">{dataset.description}</p>
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="primary">{dataset.category}</Badge>
                <Badge 
                  variant={
                    dataset.sensitivity_level === 'public' ? 'success' :
                    dataset.sensitivity_level === 'internal' ? 'info' :
                    dataset.sensitivity_level === 'confidential' ? 'warning' : 'danger'
                  }
                >
                  <div className="flex items-center">
                    {getSensitivityIcon(dataset.sensitivity_level)}
                    <span className="ml-1">{dataset.sensitivity_level}</span>
                  </div>
                </Badge>
                {dataset.tags.map(tag => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          </Card>

          {/* Dataset Schema */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Schema</h3>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Field Name
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Description
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      PII
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {dataset.fields.map((field, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {field.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <Badge variant="secondary" size="sm">{field.type}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {field.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {field.is_pii ? (
                          <Badge variant="warning" size="sm">Yes</Badge>
                        ) : (
                          <Badge variant="success" size="sm">No</Badge>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Provenance & Consent */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Data Provenance</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Source</label>
                  <p className="text-sm text-gray-900">{dataset.provenance.source}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Collection Method</label>
                  <p className="text-sm text-gray-900">{dataset.provenance.collection_method}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Last Updated</label>
                  <p className="text-sm text-gray-900">{formatDate(dataset.provenance.last_updated)}</p>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Consent Information</h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Consent Type</label>
                  <p className="text-sm text-gray-900 capitalize">{dataset.consent.type}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Purpose</label>
                  <p className="text-sm text-gray-900">{dataset.consent.purpose}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Retention Period</label>
                  <p className="text-sm text-gray-900">{dataset.consent.retention_period}</p>
                </div>
              </div>
            </Card>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Dataset Stats */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Dataset Information</h3>
            <div className="space-y-4">
              <div className="flex items-center text-sm">
                <Database className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-2">Size:</span>
                <span className="font-medium">{formatFileSize(dataset.size_bytes)}</span>
              </div>
              
              <div className="flex items-center text-sm">
                <FileText className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-2">Files:</span>
                <span className="font-medium">{dataset.file_count}</span>
              </div>

              <div className="flex items-center text-sm">
                <Download className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-2">Downloads:</span>
                <span className="font-medium">{dataset.download_count}</span>
              </div>

              <div className="flex items-center text-sm">
                <Shield className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-2">Requests:</span>
                <span className="font-medium">{dataset.access_requests_count}</span>
              </div>

              <div className="flex items-center text-sm">
                <User className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-2">Created by:</span>
                <span className="font-medium">{dataset.created_by_name}</span>
              </div>

              <div className="flex items-center text-sm">
                <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                <span className="text-gray-600 mr-2">Created:</span>
                <span className="font-medium">{formatDate(dataset.created_at)}</span>
              </div>
            </div>
          </Card>

          {/* Access Control */}
          <Card>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Access Control</h3>
            <div className="space-y-4">
              {dataset.access_control.public ? (
                <div>
                  <Badge variant="success" className="mb-2">
                    <Globe className="h-3 w-3 mr-1" />
                    Public Access
                  </Badge>
                  <button className="w-full bg-emerald-600 text-white py-2 px-4 rounded-lg hover:bg-emerald-700 transition-colors duration-200 flex items-center justify-center">
                    <Download className="h-4 w-4 mr-2" />
                    Download Dataset
                  </button>
                </div>
              ) : (
                <div>
                  <Badge variant="warning" className="mb-2">
                    <Lock className="h-3 w-3 mr-1" />
                    Restricted Access
                  </Badge>
                  <button
                    onClick={() => setShowAccessModal(true)}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    Request Access
                  </button>
                </div>
              )}

              {dataset.access_control.approved_organizations.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Approved Organizations
                  </label>
                  <div className="space-y-1">
                    {dataset.access_control.approved_organizations.map((org, index) => (
                      <p key={index} className="text-sm text-gray-600">• {org}</p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Access Request Modal */}
      {showAccessModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Request Dataset Access</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Purpose of Use
                </label>
                <textarea
                  value={accessPurpose}
                  onChange={(e) => setAccessPurpose(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Please describe how you plan to use this dataset..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAccessModal(false)}
                  className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAccessRequest}
                  disabled={!accessPurpose.trim() || submittingRequest}
                  className="flex-1 py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
                >
                  {submittingRequest ? <LoadingSpinner size="sm" /> : 'Submit Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatasetDetail;