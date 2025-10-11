import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Dataset, AccessRequest } from '../types/data';
import { dataService } from '../services/dataService';
import toast from 'react-hot-toast';

interface DataContextType {
  datasets: Dataset[];
  accessRequests: AccessRequest[];
  loading: boolean;
  fetchDatasets: () => Promise<void>;
  fetchAccessRequests: () => Promise<void>;
  createAccessRequest: (datasetId: string, purpose: string) => Promise<boolean>;
  approveAccessRequest: (requestId: string) => Promise<boolean>;
  rejectAccessRequest: (requestId: string, reason: string) => Promise<boolean>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const [datasets, setDatasets] = useState<Dataset[]>([]);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchDatasets = async () => {
    setLoading(true);
    try {
      const data = await dataService.getDatasets();
      setDatasets(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch datasets:', error);
      setDatasets([]);
      // Don't show error toast if backend is not running
    } finally {
      setLoading(false);
    }
  };

  const fetchAccessRequests = async () => {
    setLoading(true);
    try {
      const data = await dataService.getAccessRequests();
      setAccessRequests(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch access requests:', error);
      setAccessRequests([]);
      // Don't show error toast if backend is not running
    } finally {
      setLoading(false);
    }
  };

  const createAccessRequest = async (datasetId: string, purpose: string): Promise<boolean> => {
    try {
      await dataService.createAccessRequest({ dataset_id: datasetId, purpose });
      await fetchAccessRequests();
      toast.success('Access request submitted successfully!');
      return true;
    } catch (error) {
      toast.error('Failed to create access request');
      return false;
    }
  };

  const approveAccessRequest = async (requestId: string): Promise<boolean> => {
    try {
      await dataService.updateAccessRequest(requestId, { status: 'approved' });
      await fetchAccessRequests();
      toast.success('Access request approved!');
      return true;
    } catch (error) {
      toast.error('Failed to approve access request');
      return false;
    }
  };

  const rejectAccessRequest = async (requestId: string, reason: string): Promise<boolean> => {
    try {
      await dataService.updateAccessRequest(requestId, { status: 'rejected', reason });
      await fetchAccessRequests();
      toast.success('Access request rejected');
      return true;
    } catch (error) {
      toast.error('Failed to reject access request');
      return false;
    }
  };

  const value = {
    datasets,
    accessRequests,
    loading,
    fetchDatasets,
    fetchAccessRequests,
    createAccessRequest,
    approveAccessRequest,
    rejectAccessRequest,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};