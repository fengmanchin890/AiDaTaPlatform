import { Dataset, AccessRequest, CreateAccessRequestData, UpdateAccessRequestData } from '../types/data';
import { apiClient } from './apiClient';

class DataService {
  async getDatasets(params?: {
    category?: string;
    sensitivity_level?: string;
    search?: string;
  }): Promise<Dataset[]> {
    const response = await apiClient.get('/datasets', { params });
    // Backend returns { success: true, datasets: [...] }
    return response.data.datasets || response.data || [];
  }

  async getDataset(id: string): Promise<Dataset> {
    const response = await apiClient.get(`/datasets/${id}`);
    return response.data;
  }

  async createDataset(datasetData: Partial<Dataset>): Promise<Dataset> {
    const response = await apiClient.post('/datasets', datasetData);
    return response.data;
  }

  async updateDataset(id: string, datasetData: Partial<Dataset>): Promise<Dataset> {
    const response = await apiClient.put(`/datasets/${id}`, datasetData);
    return response.data;
  }

  async deleteDataset(id: string): Promise<void> {
    await apiClient.delete(`/datasets/${id}`);
  }

  async uploadDatasetFile(datasetId: string, file: File, onProgress?: (progress: number) => void): Promise<void> {
    const formData = new FormData();
    formData.append('file', file);

    await apiClient.post(`/datasets/${datasetId}/upload`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(percentCompleted);
        }
      },
    });
  }

  async downloadDataset(id: string): Promise<Blob> {
    const response = await apiClient.get(`/datasets/${id}/download`, {
      responseType: 'blob',
    });
    return response.data;
  }

  async getAccessRequests(): Promise<AccessRequest[]> {
    const response = await apiClient.get('/access-requests');
    // Backend returns { success: true, requests: [...] }
    return response.data.requests || response.data || [];
  }

  async createAccessRequest(data: CreateAccessRequestData): Promise<AccessRequest> {
    const response = await apiClient.post('/access-requests', data);
    return response.data;
  }

  async updateAccessRequest(id: string, data: UpdateAccessRequestData): Promise<AccessRequest> {
    const response = await apiClient.put(`/access-requests/${id}`, data);
    return response.data;
  }

  async anonymizeDataset(id: string, options: {
    fields_to_anonymize: string[];
    anonymization_method: 'pseudonymize' | 'generalize' | 'suppress';
  }): Promise<{ job_id: string }> {
    const response = await apiClient.post(`/datasets/${id}/anonymize`, options);
    return response.data;
  }
}

export const dataService = new DataService();