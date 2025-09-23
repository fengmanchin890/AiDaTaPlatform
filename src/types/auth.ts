export interface User {
  id: string;
  email: string;
  name: string;
  organization: string;
  role: 'admin' | 'researcher' | 'data_provider';
  created_at: string;
  is_active: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  organization: string;
  role: 'researcher' | 'data_provider';
}