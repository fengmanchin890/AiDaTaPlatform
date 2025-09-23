export interface Dataset {
  id: string;
  name: string;
  description: string;
  category: 'healthcare' | 'transportation' | 'finance' | 'education' | 'environment' | 'other';
  sensitivity_level: 'public' | 'internal' | 'confidential' | 'restricted';
  size_bytes: number;
  file_count: number;
  created_at: string;
  updated_at: string;
  created_by: string;
  created_by_name?: string;
  tags: string[];
  fields: DatasetField[];
  consent: ConsentInfo;
  provenance: ProvenanceInfo;
  access_control: AccessControlInfo;
  download_count: number;
  access_requests_count: number;
}

export interface DatasetField {
  name: string;
  type: string;
  description: string;
  is_pii: boolean;
}

export interface ConsentInfo {
  type: 'explicit' | 'implicit' | 'opt-out';
  purpose: string;
  retention_period: string;
}

export interface ProvenanceInfo {
  source: string;
  collection_method: string;
  last_updated: string;
}

export interface AccessControlInfo {
  public: boolean;
  approved_organizations: string[];
  requires_approval: boolean;
}

export interface AccessRequest {
  id: string;
  dataset_id: string;
  dataset_name?: string;
  user_id: string;
  user_name?: string;
  user_organization?: string;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
  processed_at?: string;
  processed_by?: string;
  reason?: string;
}

export interface CreateAccessRequestData {
  dataset_id: string;
  purpose: string;
}

export interface UpdateAccessRequestData {
  status: 'approved' | 'rejected';
  reason?: string;
}