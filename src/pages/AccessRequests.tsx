import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import Card from '../components/Common/Card';
import Badge from '../components/Common/Badge';
import LoadingSpinner from '../components/Common/LoadingSpinner';
import {
  Shield,
  Clock,
  CheckCircle,
  XCircle,
  User,
  Calendar,
  FileText,
  Eye,
  Check,
  X,
} from 'lucide-react';

const AccessRequests: React.FC = () => {
  const { user } = useAuth();
  const { accessRequests, fetchAccessRequests, approveAccessRequest, rejectAccessRequest, loading } = useData();
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchAccessRequests();
  }, []);

  const filteredRequests = accessRequests.filter(request => {
    if (filter === 'all') return true;
    return request.status === filter;
  });

  const handleApprove = async (requestId: string) => {
    setIsProcessing(true);
    try {
      await approveAccessRequest(requestId);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (requestId: string) => {
    if (!rejectReason.trim()) return;
    
    setIsProcessing(true);
    try {
      await rejectAccessRequest(requestId, rejectReason);
      setSelectedRequest(null);
      setRejectReason('');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="h-4 w-4 text-amber-500" />;
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-emerald-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Shield className="h-4 w-4 text-gray-500" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  const getFilterCounts = () => {
    return {
      all: accessRequests.length,
      pending: accessRequests.filter(r => r.status === 'pending').length,
      approved: accessRequests.filter(r => r.status === 'approved').length,
      rejected: accessRequests.filter(r => r.status === 'rejected').length,
    };
  };

  const counts = getFilterCounts();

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
          <h1 className="text-2xl font-bold text-gray-900">Access Requests</h1>
          <p className="text-gray-600">Manage dataset access requests from researchers and organizations</p>
        </div>
        <div className="flex items-center space-x-2">
          {getStatusIcon('pending')}
          <span className="text-sm text-gray-600">
            {counts.pending} pending request{counts.pending !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`flex-1 px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                filter === status
                  ? 'bg-white text-blue-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)} ({counts[status]})
            </button>
          ))}
        </div>
      </Card>

      {/* Requests List */}
      <div className="space-y-4">
        {filteredRequests.length > 0 ? (
          filteredRequests.map((request) => (
            <Card key={request.id} className="hover:shadow-md transition-shadow duration-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-3">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {request.dataset_name || 'Unknown Dataset'}
                    </h3>
                    <Badge
                      variant={
                        request.status === 'pending' ? 'warning' :
                        request.status === 'approved' ? 'success' : 'danger'
                      }
                    >
                      <div className="flex items-center">
                        {getStatusIcon(request.status)}
                        <span className="ml-1 capitalize">{request.status}</span>
                      </div>
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="h-4 w-4 mr-2" />
                      <span>{request.user_name}</span>
                      {request.user_organization && (
                        <span className="ml-1 text-gray-400">({request.user_organization})</span>
                      )}
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-2" />
                      <span>Requested on {formatDate(request.requested_at)}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="flex items-start">
                      <FileText className="h-4 w-4 mr-2 mt-1 text-gray-400 flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Purpose:</p>
                        <p className="text-sm text-gray-600 mt-1">{request.purpose}</p>
                      </div>
                    </div>
                  </div>

                  {request.reason && (
                    <div className="mb-4 p-3 bg-red-50 rounded-lg">
                      <p className="text-sm font-medium text-red-800">Rejection Reason:</p>
                      <p className="text-sm text-red-700 mt-1">{request.reason}</p>
                    </div>
                  )}
                </div>

                {/* Action Buttons */}
                {request.status === 'pending' && user?.role === 'admin' && (
                  <div className="flex space-x-2 ml-4">
                    <button
                      onClick={() => handleApprove(request.id)}
                      disabled={isProcessing}
                      className="bg-emerald-600 text-white px-3 py-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center"
                    >
                      {isProcessing ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <>
                          <Check className="h-4 w-4 mr-1" />
                          Approve
                        </>
                      )}
                    </button>
                    
                    <button
                      onClick={() => setSelectedRequest(request.id)}
                      disabled={isProcessing}
                      className="bg-red-600 text-white px-3 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center"
                    >
                      <X className="h-4 w-4 mr-1" />
                      Reject
                    </button>
                  </div>
                )}

                {request.status !== 'pending' && (
                  <div className="ml-4">
                    <button className="text-gray-400 hover:text-gray-600 p-2">
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))
        ) : (
          <Card>
            <div className="text-center py-12">
              <Shield className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No {filter === 'all' ? '' : filter} access requests
              </h3>
              <p className="text-gray-500">
                {filter === 'pending' 
                  ? 'All requests have been processed'
                  : `No ${filter === 'all' ? '' : filter} requests found`
                }
              </p>
            </div>
          </Card>
        )}
      </div>

      {/* Reject Modal */}
      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Reject Access Request</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason for Rejection *
                </label>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Please provide a reason for rejecting this request..."
                />
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setSelectedRequest(null);
                    setRejectReason('');
                  }}
                  className="flex-1 py-2 px-4 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={() => selectedRequest && handleReject(selectedRequest)}
                  disabled={!rejectReason.trim() || isProcessing}
                  className="flex-1 py-2 px-4 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200 flex items-center justify-center"
                >
                  {isProcessing ? <LoadingSpinner size="sm" /> : 'Reject Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AccessRequests;